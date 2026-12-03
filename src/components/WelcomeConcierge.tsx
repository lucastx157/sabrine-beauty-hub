import { useEffect, useRef, useState } from "react";
import { CalendarDays, MessageCircle, Sparkles, Volume2, X } from "lucide-react";
import { ConstellationAvatar, ConstellationBg } from "@/components/Constellation";
import { loadClient, saveClient } from "@/lib/client-storage";
import { playBoot, playSuccess, playTap } from "@/lib/sound";

const SEEN_KEY = "sb_concierge_seen";

function firstName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

/**
 * Escolhe a voz mais fluida disponível no aparelho.
 * Vozes locais (instaladas no aparelho) não travam; as de rede (Google) podem engasgar,
 * por isso ficam por último.
 */
function pickVoice(): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices();
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
  const pt = all.filter((v) => norm(v).startsWith("pt"));
  const br = pt.filter((v) => norm(v) === "pt-br");
  const pool = br.length ? br : pt;
  const soft = /francisca|thalita|luciana|leila|vitoria|vitória|maria|camila|natural|neural/i;
  return (
    pool.find((v) => v.localService && soft.test(v.name)) ??
    pool.find((v) => soft.test(v.name)) ??
    pool.find((v) => v.localService) ??
    pool[0]
  );
}

function waitVoices(): Promise<void> {
  return new Promise((resolve) => {
    if (window.speechSynthesis.getVoices().length) return resolve();
    const done = () => resolve();
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    window.setTimeout(done, 800);
  });
}

/** Fala em frases curtas, o que evita cortes e travadas no Chrome e no celular. */
async function speak(text: string, onState: (speaking: boolean) => void) {
  try {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) synth.cancel();
    await waitVoices();
    const voice = pickVoice();
    const parts = text
      .replace(/✨/g, "")
      .split(/(?<=[.!?])\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice?.lang ?? "pt-BR";
      if (voice) u.voice = voice;
      u.rate = 0.96;
      u.pitch = 1.04;
      u.volume = 0.95;
      if (i === 0) u.onstart = () => onState(true);
      if (i === parts.length - 1) {
        u.onend = () => onState(false);
        u.onerror = () => onState(false);
      }
      synth.speak(u);
    });
  } catch {
    onState(false);
  }
}

type Stage = "hidden" | "ask" | "greeted";

/** Recepção com a IA da Sabrine Beauty: mesma identidade do teste (constelação + mascote SB). */
export function WelcomeConcierge() {
  const [stage, setStage] = useState<Stage>("hidden");
  const [name, setName] = useState("");
  const [input, setInput] = useState("");
  const [typed, setTyped] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const spoken = useRef(false);

  const message =
    stage === "ask"
      ? "Olá! Eu sou a inteligência artificial da Sabrine Beauty. Seja muito bem-vinda. ✨ Como posso te chamar?"
      : `${name ? `Que alegria ter você aqui, ${name}!` : "Que alegria ter você aqui!"} O que você deseja hoje?`;

  const say = (text: string) => {
    spoken.current = true;
    playBoot();
    window.setTimeout(() => void speak(text, setSpeaking), 450);
  };

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* segue */
    }
    if (seen) return;
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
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

  useEffect(() => {
    if (stage === "hidden") return;
    setTyped("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(message.slice(0, i));
      if (i >= message.length) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, [stage, message]);

  // Os navegadores só liberam a voz depois do primeiro toque na página.
  useEffect(() => {
    if (stage === "hidden" || spoken.current) return;
    const onFirst = (event: Event) => {
      if (spoken.current) return;
      if ((event.target as HTMLElement | null)?.closest?.("[data-concierge-close]")) return;
      say(message);
    };
    window.addEventListener("pointerdown", onFirst, { once: true });
    window.addEventListener("keydown", onFirst, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirst);
      window.removeEventListener("keydown", onFirst);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    window.setTimeout(
      () =>
        say(
          `Que alegria ter você aqui, ${first}! Seja bem-vinda à Sabrine Beauty. Posso te ajudar a agendar o seu horário ou te mostrar as transformações.`,
        ),
      500,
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
      aria-label="Boas-vindas da inteligência artificial Sabrine Beauty"
      className="dark fixed bottom-4 left-4 z-40 w-[calc(100vw-6rem)] max-w-sm overflow-hidden rounded-3xl border border-gold/40 bg-[#0d0a08] text-[#f3ebdf] shadow-[0_20px_60px_rgba(0,0,0,0.55)] motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-6 md:bottom-6 md:left-6"
    >
      <ConstellationBg density={1.4} />
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center">
            <span
              className={`absolute inset-0 rounded-full border border-gold/40 ${speaking ? "motion-safe:animate-ping" : ""}`}
              aria-hidden="true"
            />
            <span
              className="absolute inset-[-4px] rounded-full border border-dashed border-[#ff4f7b]/40 motion-safe:animate-[spin_12s_linear_infinite]"
              aria-hidden="true"
            />
            <ConstellationAvatar
              size={64}
              className="relative drop-shadow-[0_0_24px_rgba(255,79,123,0.35)]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              <Sparkles className="h-3 w-3" aria-hidden="true" /> IA Sabrine Beauty
            </p>
            <p className="mt-1 min-h-[3rem] text-sm leading-relaxed" aria-live="polite">
              {typed}
              {typed.length < message.length && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-gold motion-safe:animate-pulse" />
              )}
            </p>
            <div className="mt-1 flex h-4 items-end gap-[3px]" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-gradient-to-t from-gold to-[#ff4f7b] transition-all duration-150"
                  style={{
                    height: speaking ? `${30 + ((i * 37) % 70)}%` : "18%",
                    animation: speaking
                      ? `pulse ${0.5 + (i % 4) * 0.15}s ease-in-out infinite`
                      : undefined,
                    opacity: speaking ? 1 : 0.45,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              data-concierge-close
              onClick={close}
              aria-label="Fechar"
              className="rounded-full p-1 text-[#cfc0ae] hover:text-[#f3ebdf]"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => say(message)}
              aria-label="Ouvir mensagem"
              className="rounded-full p-1 text-gold hover:text-[#f3ebdf]"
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
              className="h-10 min-w-0 flex-1 rounded-full border border-gold/30 bg-black/40 px-4 text-sm text-[#f3ebdf] placeholder:text-[#cfc0ae]/70 focus:border-gold focus:outline-none"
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
            {[
              { hash: "#agendamento", label: "Agendar", Icon: CalendarDays },
              { hash: "#transformacoes", label: "Transformações", Icon: Sparkles },
              { hash: "#assistente", label: "Tirar dúvidas", Icon: MessageCircle },
            ].map(({ hash, label, Icon }) => (
              <button
                key={hash}
                type="button"
                onClick={() => go(hash)}
                className="flex flex-col items-center gap-1 rounded-2xl border border-gold/30 bg-black/40 px-2 py-2.5 text-[11px] font-medium transition-transform hover:border-gold active:scale-95"
              >
                <Icon className="h-4 w-4 text-gold" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
