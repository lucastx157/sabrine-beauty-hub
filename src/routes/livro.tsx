import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Copy, Gift, Heart, MessageCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pixCopiaECola, pixQrImageUrl } from "@/lib/pix";

const WHATSAPP_NUMBER = "5537998598753";

export const Route = createFileRoute("/livro")({
  head: () => ({
    meta: [
      { title: "A mulher que se reconstrói | Livro de Sabrine Silveira" },
      {
        name: "description",
        content:
          "O livro de Sabrine Silveira: dez anos de beleza, o silêncio, a fé e a reconstrução. Edição digital com fotografias da autora.",
      },
      { property: "og:title", content: "A mulher que se reconstrói" },
      { property: "og:description", content: "Uma história real sobre recomeçar sem apagar a própria história." },
      { property: "og:image", content: "/images/livro/capa.jpg" },
      { property: "og:type", content: "book" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LivroPage,
});

type OfertaId = "livro" | "kit";

const OFERTAS: Record<OfertaId, { nome: string; preco: number; txid: string; itens: string[] }> = {
  livro: {
    nome: "Livro digital",
    preco: 4700,
    txid: "LIVRO",
    itens: ["Livro completo em PDF, 61 páginas", "Fotografias da autora", "Roteiros de reflexão em cada capítulo"],
  },
  kit: {
    nome: "Kit Reconstrução",
    preco: 9700,
    txid: "KIT",
    itens: ["Livro completo em PDF", "Caderno da Reconstrução", "Agenda 2027"],
  },
};

const PARTES = [
  { n: "I", t: "A mulher antes da marca", f: "Antes do estúdio, havia uma menina que vendia bijuteria a cinquenta centavos." },
  { n: "II", t: "Dez anos de beleza", f: "Dez anos de profissão, nove de empresa e mais de seis mil atendimentos." },
  { n: "III", t: "Quando o corpo e a mente pedem atenção", f: "A parte que eu nunca imaginei ter coragem de contar." },
  { n: "IV", t: "A reconstrução", f: "O que mudou quando eu voltei." },
  { n: "V", t: "O que vem agora", f: "Um capítulo novo." },
];

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function LivroPage() {
  const [oferta, setOferta] = useState<OfertaId>("livro");
  const [presente, setPresente] = useState(false);
  const [nome, setNome] = useState("");
  const [presenteada, setPresenteada] = useState("");

  const o = OFERTAS[oferta];
  const codigo = useMemo(() => pixCopiaECola(o.preco, o.txid + (presente ? "PRESENTE" : "")), [o, presente]);

  const mensagem = [
    `Olá, Sabrine! Acabei de pagar o ${o.nome} (${brl(o.preco)}) pelo site.`,
    nome ? `Meu nome: ${nome}.` : "",
    presente ? `É para presentear${presenteada ? `: ${presenteada}` : ""}. Quero o cartão-presente.` : "",
    "Segue o comprovante.",
  ]
    .filter(Boolean)
    .join(" ");
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      toast.success("Código Pix copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o código manualmente.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <img
          src="/images/livro/sol_praia.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-gold">
            <ArrowLeft className="h-4 w-4" /> Voltar ao site
          </Link>
          <div className="mt-12 grid items-center gap-12 md:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold">O livro de Sabrine Silveira</p>
              <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">A mulher que se reconstrói</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/80">
                Dez anos de beleza, mais de seis mil atendimentos e uma pausa que mudou tudo. Uma história real sobre
                recomeçar sem apagar a própria história.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-gold text-primary hover:bg-gold/90">
                  <a href="#comprar">Quero o meu</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-gold/50 bg-transparent text-primary-foreground hover:bg-gold/10"
                >
                  <a href="#comprar" onClick={() => setPresente(true)}>
                    <Gift className="mr-2 h-4 w-4" /> Dar de presente
                  </a>
                </Button>
              </div>
            </div>
            <div className="mx-auto w-64 md:w-80">
              <img
                src="/images/livro/capa.jpg"
                alt="Capa do livro A mulher que se reconstrói"
                className="w-full rounded-sm shadow-[0_30px_60px_-15px_rgba(0,0,0,0.7)] ring-1 ring-gold/30"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sobre */}
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Sparkles className="mx-auto h-6 w-6 text-gold" />
        <blockquote className="mt-6 font-serif text-2xl italic leading-relaxed text-foreground md:text-3xl">
          “Existe uma parte da vida de uma mulher que quase nunca aparece na fotografia.”
        </blockquote>
        <p className="mt-8 leading-relaxed text-muted-foreground">
          Este livro não é um manual de beleza. É o relato de uma mulher que construiu uma marca do zero, viveu o
          glamour da vitrine e a realidade do negócio, encontrou o silêncio e decidiu voltar. Cada capítulo termina com
          uma reflexão e um exercício para você aplicar na sua própria vida.
        </p>
      </section>

      {/* Partes */}
      <section className="bg-muted/40 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center font-serif text-3xl text-foreground">O que você vai ler</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {PARTES.map((p) => (
              <div key={p.n} className="rounded-2xl border border-border bg-card p-6">
                <p className="font-serif text-3xl text-gold">{p.n}</p>
                <p className="mt-3 font-medium text-foreground">{p.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.f}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            16 capítulos, prólogo, epílogo, carta à leitora e um bloco prático para vencer as crenças que seguram você.
          </p>
        </div>
      </section>

      {/* Autora */}
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-20 md:grid-cols-2">
        <img
          src="/images/livro/autora.jpg"
          alt="Sabrine Silveira"
          className="w-full rounded-2xl object-cover"
          loading="lazy"
        />
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold-dark">A autora</p>
          <h2 className="mt-3 font-serif text-3xl text-foreground">Sabrine Silveira</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Especialista em sobrancelhas e micropigmentação, fundadora da Sabrine Beauty. Dez anos de profissão, nove de
            empresa e mais de seis mil atendimentos. Escreveu este livro para a mulher que está pensando em desistir e
            precisa ouvir que ainda existe caminho.
          </p>
        </div>
      </section>

      {/* Compra */}
      <section id="comprar" className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center font-serif text-4xl">Escolha a sua edição</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {(Object.keys(OFERTAS) as OfertaId[]).map((id) => {
              const of = OFERTAS[id];
              const ativo = oferta === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOferta(id)}
                  className={`rounded-2xl border p-8 text-left transition ${
                    ativo ? "border-gold bg-gold/10" : "border-primary-foreground/15 hover:border-gold/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-serif text-2xl">{of.nome}</p>
                    {id === "kit" && (
                      <span className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-primary">Completo</span>
                    )}
                  </div>
                  <p className="mt-4 font-serif text-4xl text-gold">{brl(of.preco)}</p>
                  <ul className="mt-6 space-y-2 text-sm text-primary-foreground/80">
                    {of.itens.map((i) => (
                      <li key={i} className="flex gap-2">
                        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {i}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div className="mt-10 rounded-2xl border border-primary-foreground/15 p-8">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={presente}
                onChange={(e) => setPresente(e.target.checked)}
                className="h-5 w-5 accent-[#C5A36B]"
              />
              <span className="flex items-center gap-2 font-medium">
                <Gift className="h-4 w-4 text-gold" /> É para presentear (inclui cartão-presente personalizado)
              </span>
            </label>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="border-primary-foreground/20 bg-transparent text-primary-foreground placeholder:text-primary-foreground/40"
              />
              {presente && (
                <Input
                  placeholder="Nome de quem vai receber"
                  value={presenteada}
                  onChange={(e) => setPresenteada(e.target.value)}
                  className="border-primary-foreground/20 bg-transparent text-primary-foreground placeholder:text-primary-foreground/40"
                />
              )}
            </div>

            <div className="mt-8 grid items-center gap-8 md:grid-cols-[auto_1fr]">
              <img
                src={pixQrImageUrl(codigo)}
                alt="QR Code Pix"
                className="mx-auto h-48 w-48 rounded-xl bg-white p-2"
              />
              <div>
                <p className="text-sm text-primary-foreground/70">
                  1. Pague {brl(o.preco)} pelo Pix (QR Code ou copia e cola).
                </p>
                <div className="mt-3 flex gap-2">
                  <Input
                    readOnly
                    value={codigo}
                    className="border-primary-foreground/20 bg-transparent font-mono text-xs text-primary-foreground"
                  />
                  <Button onClick={copiar} className="bg-gold text-primary hover:bg-gold/90">
                    <Copy className="mr-2 h-4 w-4" /> Copiar
                  </Button>
                </div>
                <p className="mt-6 text-sm text-primary-foreground/70">
                  2. Envie o comprovante pelo WhatsApp. Você recebe o material no mesmo dia.
                </p>
                <Button asChild size="lg" className="mt-3 w-full bg-[#25D366] text-white hover:bg-[#1ebe5b]">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-5 w-5" /> Enviar comprovante
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <p className="mt-10 flex items-center justify-center gap-2 text-sm text-primary-foreground/60">
            <Heart className="h-4 w-4 text-gold" /> Quem compra entra no Clube de Leitura de 7 dias com a autora.
          </p>
        </div>
      </section>
    </div>
  );
}
