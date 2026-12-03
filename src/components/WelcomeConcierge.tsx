import { useEffect, useRef, useState } from "react";
import { CalendarDays, MessageCircle, Sparkles, Volume2, X } from "lucide-react";
import { ConstellationAvatar } from "@/components/Constellation";
import { loadClient, saveClient } from "@/lib/client-storage";
import { playSuccess, playTap } from "@/lib/sound";

const SEEN_KEY = "sb_concierge_seen";

function firstName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function speak(text: string) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = 1.02;
    u.pitch = 1.08;
    const voices = window.speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith("pt"));
    const preferred =
      voices.find((v) => /luciana|francisca|maria|vitoria|google português/i.test(v.name)) ??
      voices.find((v) => v.lang.toLowerCase() === "pt-br") ??
      voices[0];
    if (preferred) u.voice = preferred;
    window.speechSynthesis.speak(u);
  } catch {
    /* navegador sem voz: o texto continua na tela */
  }
}

type Stage = "hidden" | "ask" | "greeted";

/** Recepção inteligente: pergunta o nome, guarda no aparelho e dá boas-vindas falando. */
export function WelcomeConcierge() {
  const [stage, setStage] = useState<Stage>("hidden");
  const [name, setName] = useState("");
  const [input, setInput] = useState("");
  const [typed, setTyped] = useState("");
  const spoken = useRef(false);

  const message =
    stage === "ask"
      ? "Olá! Seja muito bem-vinda à Sabrine Beauty. ✨ Como posso te chamar?"
      : `${name ? `Que alegria ter você aqui, ${name}!` : "Que alegria ter você aqui!"} O que você deseja hoje?`;

  // Aparece logo após a página abrir.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* segue */
    }
    if (seen) return;
    const saved = loadClient().name;
    const timer = window.setTimeout(() => {
      if (saved) {
        setName(firstName(saved));
        setStage("greeted");
      } else {
        setStage("ask");
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Efeito de digitação da mensagem.
  useEffect(() => {
    if (stage === "hidden") return;
    setTyped("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setTyped(message.slice(0, i));
      if (i >= message.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [stage, message]);

  // A voz só pode tocar depois do primeiro toque da cliente na página (regra dos navegadores).
  useEffect(() => {
    if (stage === "hidden" || spoken.current) return;
    const onFirst = () => {
      if (spoken.current) return;
      spoken.current = true;
      speak(message.replace("✨", ""));
    };
    window.addEventListener("pointerdown", onFirst, { once: true });
    window.addEventListener("keydown", onFirst, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirst);
      window.removeEventListener("keydown", onFirst);
    };
  }, [stage, message]);

  const close = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* segue */
    }
    window.speechSynthesis?.cancel();
    setStage("hidden");
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const clean = input.trim().slice(0, 60);
    if (!clean) return;
    const first = firstName(clean);
    saveClient({ name: clean });
    setName(first);
    setStage("greeted");
    playSuccess();
    spoken.current = true;
    speak(
      `Que alegria ter você aqui, ${first}! Seja bem-vinda à Sabrine Beauty. Posso te ajudar a agendar seu horário ou te mostrar as transformações.`,
    );
  };

  const go = (hash: string) => {
    playTap();
    close();
    (document.querySelector(hash) ?? document.querySelector("#resultados"))?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (stage === "hidden") return null;

  return (
    <div
      role="dialog"
      aria-label="Boas-vindas da Sabrine Beauty"
      className="dark fixed bottom-4 left-4 z-40 w-[calc(100vw-6rem)] max-w-sm rounded-3xl border border-gold/40 bg-background/95 p-4 text-foreground shadow-2xl backdrop-blur motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 md:bottom-6 md:left-6"
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <span
            className="absolute inset-0 rounded-full bg-gold/30 motion-safe:animate-ping"
            aria-hidden="true"
          />
          <ConstellationAvatar size={44} className="relative" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> Assistente Sabrine Beauty
          </p>
          <p className="mt-1 min-h-[2.5rem] text-sm leading-relaxed" aria-live="polite">
            {typed}
            {typed.length < message.length && (
              <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-gold motion-safe:animate-pulse" />
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="rounded-full p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              spoken.current = true;
              speak(message.replace("✨", ""));
            }}
            aria-label="Ouvir mensagem"
            className="rounded-full p-1 text-gold hover:text-foreground"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {stage === "ask" ? (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite seu nome"
            autoComplete="given-name"
            maxLength={60}
            className="h-10 min-w-0 flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 shrink-0 rounded-full bg-gold px-4 text-sm font-semibold text-brown transition-transform active:scale-95"
          >
            Entrar
          </button>
        </form>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => go("#agendamento")}
            className="flex flex-col items-center gap-1 rounded-2xl border border-gold/40 bg-gold/10 px-2 py-2.5 text-[11px] font-medium transition-transform active:scale-95"
          >
            <CalendarDays className="h-4 w-4 text-gold" aria-hidden="true" /> Agendar
          </button>
          <button
            type="button"
            onClick={() => go("#transformacoes")}
            className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card px-2 py-2.5 text-[11px] font-medium transition-transform active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" /> Transformações
          </button>
          <button
            type="button"
            onClick={() => go("#assistente")}
            className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card px-2 py-2.5 text-[11px] font-medium transition-transform active:scale-95"
          >
            <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" /> Tirar dúvidas
          </button>
        </div>
      )}
    </div>
  );
}
