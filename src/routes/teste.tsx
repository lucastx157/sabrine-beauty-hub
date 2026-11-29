import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Download, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConstellationAvatar, ConstellationBg } from "@/components/Constellation";

const WHATSAPP_NUMBER = "5537998598753";

export const Route = createFileRoute("/teste")({
  head: () => ({
    meta: [
      { title: "Quem está dirigindo a sua vida? | Teste gratuito Sabrine Beauty" },
      {
        name: "description",
        content:
          "Descubra em 3 minutos até onde o piloto automático e as dores guardadas estão dirigindo a sua vida. Gratuito, com plano de 7 dias.",
      },
      { property: "og:title", content: "Quem está dirigindo a sua vida?" },
      { property: "og:description", content: "Teste gratuito com resultado na hora e plano de 7 dias para sair do piloto automático." },
      { property: "og:image", content: "/images/livro/capa.jpg" },
    ],
  }),
  component: TestePage,
});

const PERGUNTAS: { q: string; o: [string, string, string, string] }[] = [
  { q: "Como você costuma terminar o seu dia?", o: ["Com a sensação de que vivi o dia", "Cansada, mas em paz", "Exausta e sem lembrar de um momento meu", "Esgotada, como se só tivesse sobrevivido"] },
  { q: "Quando alguém pede algo que você não quer fazer…", o: ["Digo não com tranquilidade", "Penso antes de responder", "Aceito e me arrependo depois", "Aceito sempre: tenho medo de decepcionar"] },
  { q: "Há quanto tempo você não faz algo só por você?", o: ["Esta semana", "Este mês", "Não lembro", "Sinto culpa só de pensar nisso"] },
  { q: "Uma situação de hoje lembra algo doloroso do passado. Você…", o: ["Percebo e sigo em frente", "Fico mexida, mas consigo conversar", "Reajo maior do que a situação pedia", "Travo, me fecho e me isolo"] },
  { q: "Sobre as dores que você já viveu…", o: ["Já falei sobre elas e hoje pesam pouco", "Algumas ainda pesam, mas estou cuidando", "Guardo comigo, prefiro não mexer", "Elas ainda decidem muita coisa por mim"] },
  { q: "O seu corpo tem dado sinais, como cansaço, insônia ou aperto no peito?", o: ["Raramente", "Às vezes", "Com frequência", "Quase todos os dias, e eu ignoro"] },
  { q: "Quando você pensa nos seus sonhos…", o: ["Estou caminhando para eles", "Estão um pouco parados", "Ficaram para depois", "Nem me permito mais sonhar"] },
  { q: "Para você, pedir ajuda é…", o: ["Natural", "Difícil, mas eu peço", "Só em último caso", "Sinal de fraqueza"] },
  { q: "Quanto da sua rotina você escolheu de verdade?", o: ["Quase tudo", "Boa parte", "Pouco", "Quase nada, só vou cumprindo"] },
  { q: "Diante de uma mudança ou de um recomeço…", o: ["Sinto medo, mas vou", "Planejo bastante antes", "Vivo adiando", "Acho que já passou da minha hora"] },
  { q: "A opinião dos outros…", o: ["Eu escuto e decido por mim", "Pesa de vez em quando", "Pesa muito", "Decide por mim"] },
  { q: "Se a sua vida fosse um carro hoje, quem estaria dirigindo?", o: ["Eu", "Eu, mas no automático", "A rotina e as obrigações", "O medo e as dores do passado"] },
];

type Resultado = {
  nome: string;
  frase: string;
  texto: string;
  ateOnde: string;
  agenda: string[];
};

const RESULTADOS: Resultado[] = [
  {
    nome: "No volante",
    frase: "Você está dirigindo a sua vida.",
    texto: "Você percebe o que sente, escolhe boa parte da sua rotina e sabe dizer não. Isso não quer dizer que a vida esteja fácil, e sim que você está presente nela.",
    ateOnde: "O risco aqui é a fase de sobrecarga: quando tudo aperta, até quem está no volante volta para o automático sem perceber. Cuide para que o descanso não vire prêmio.",
    agenda: ["Anote três momentos do dia que foram só seus.", "Agradeça a você mesma por uma decisão difícil que tomou.", "Reserve uma hora da semana na agenda só para você.", "Escreva uma dor antiga que você já superou e o que aprendeu com ela.", "Ajude alguém a sair do automático com uma conversa sincera.", "Escreva um sonho e o próximo passo concreto.", "Veja um pôr do sol e escreva como termina a semana."],
  },
  {
    nome: "Piloto ligado",
    frase: "Você dirige, mas muita coisa já está no automático.",
    texto: "Você ainda faz escolhas, mas a rotina começou a decidir por você. Os dias se parecem, o cansaço chega antes e os seus planos foram ficando para depois.",
    ateOnde: "Se nada mudar, o automático vai ocupando espaço até que um dia você perceba que passou meses sem viver nada que fosse seu. A boa notícia: nesse ponto, pequenas mudanças já devolvem o volante.",
    agenda: ["Anote três momentos do dia em que você agiu sem pensar.", "Antes de responder a um pedido, respire três vezes e pergunte: eu quero?", "Durma 30 minutos mais cedo ou caminhe sem celular.", "Escreva uma situação que ainda pesa em você.", "Diga um não gentil a algo que você aceitaria só por obrigação.", "Escreva um sonho que ficou para depois e o primeiro passo.", "Pare para ver um pôr do sol."],
  },
  {
    nome: "Piloto no comando",
    frase: "Hoje é a rotina que dirige a sua vida.",
    texto: "Você cumpre tudo, cuida de todos e quase não sobra você. O corpo já dá sinais, o sim sai antes de pensar e a culpa aparece quando você tenta parar.",
    ateOnde: "Esse é o ponto em que o piloto automático começa a cobrar a conta: no corpo, no humor, nas relações. Eu sei porque vivi isso. Foi o meu corpo que me parou, não a minha agenda.",
    agenda: ["Só observe: anote o que você fez hoje sem querer fazer.", "Escolha uma tarefa da semana para delegar ou cancelar.", "Faça uma refeição sentada, sem celular e sem pressa.", "Escreva a dor que mais decide por você hoje. Só nomear já tira força dela.", "Diga um não. Um só. Repare que o mundo não acaba.", "Conte para alguém de confiança como você está de verdade.", "Veja um pôr do sol e escreva: o que eu quero de volta na minha vida?"],
  },
  {
    nome: "A dor está dirigindo",
    frase: "Hoje, as dores guardadas estão no volante.",
    texto: "Situações de hoje despertam reações de muito tempo atrás. Você se fecha, se isola ou aguenta calada, e os seus sonhos parecem distantes. Isso não é fraqueza. É uma dor pedindo cuidado.",
    ateOnde: "Uma dor que não é cuidada pode parar tudo: o trabalho, as relações, a vontade de sonhar. Eu passei por estresse pós-traumático, ansiedade e pânico. Eu só voltei quando aceitei ajuda: tratamento, fé e as pessoas certas por perto.",
    agenda: ["Respire fundo cinco vezes ao acordar e diga: hoje eu vou cuidar de mim.", "Escreva, só para você, uma dor que ainda pesa.", "Procure uma pessoa de confiança e conte como você está.", "Pesquise um atendimento psicológico perto de você ou no seu plano de saúde.", "Faça uma coisa pequena que te traga paz: um banho demorado, uma música, uma oração.", "Escreva uma coisa boa que você ainda quer viver.", "Veja um pôr do sol. Você ainda está aqui, e isso já é recomeço."],
  },
];

function nivel(total: number) {
  if (total <= 9) return 0;
  if (total <= 18) return 1;
  if (total <= 27) return 2;
  return 3;
}

function TestePage() {
  const [etapa, setEtapa] = useState<"inicio" | "perguntas" | "resultado">("inicio");
  const [i, setI] = useState(0);
  const [resp, setResp] = useState<number[]>([]);
  const [nome, setNome] = useState("");

  const total = resp.reduce((a, b) => a + b, 0);
  const r = RESULTADOS[nivel(total)]!;
  const pct = Math.round((total / 36) * 100);

  const responder = (v: number) => {
    const novo = [...resp.slice(0, i), v];
    setResp(novo);
    if (i + 1 < PERGUNTAS.length) setI(i + 1);
    else {
      setEtapa("resultado");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const clubeUrl = useMemo(() => {
    const msg = `Olá, Sabrine! Fiz o teste "Quem está dirigindo a sua vida?" e o meu resultado foi "${r.nome}". ${nome ? `Meu nome é ${nome}. ` : ""}Quero entrar no Clube do Desafio de 7 dias.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [r, nome]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0d0a08] text-[#f3ebdf]">
      <ConstellationBg />
      <div className="relative mx-auto max-w-2xl px-6 pb-24 pt-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#cfc0ae] hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> Sabrine Beauty
        </Link>

        {etapa === "inicio" && (
          <div className="pt-14 text-center">
            <ConstellationAvatar size={84} className="mx-auto drop-shadow-[0_0_30px_rgba(255,79,123,0.3)]" />
            <p className="mt-8 text-xs uppercase tracking-[0.3em] text-gold">Teste de autoconhecimento</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
              Quem está <em className="bg-gradient-to-r from-[#F6D7C3] to-[#B9786A] bg-clip-text text-transparent">dirigindo</em> a sua vida?
            </h1>
            <p className="mx-auto mt-6 max-w-lg leading-relaxed text-[#cfc0ae]">
              Descubra até onde o piloto automático e as dores guardadas estão decidindo por você. No fim, você recebe
              de graça um plano de 7 dias para retomar o volante.
            </p>
            <p className="mt-6 inline-flex rounded-full border border-white/15 px-5 py-2 text-sm text-[#e8dccd]">
              Gratuito · 12 perguntas · Resultado na hora
            </p>
            <div className="mt-10">
              <Button
                size="lg"
                onClick={() => setEtapa("perguntas")}
                className="h-14 w-full max-w-sm rounded-full bg-gradient-to-r from-[#ff4f7b] to-[#e3a98f] text-base text-white shadow-[0_10px_40px_-10px_rgba(255,79,123,0.6)] hover:opacity-90"
              >
                Começar meu teste
              </Button>
            </div>
            <p className="mx-auto mt-10 max-w-md text-xs leading-relaxed text-[#9b8a7a]">
              Este teste é um convite à reflexão e não substitui acompanhamento psicológico ou médico.
            </p>
          </div>
        )}

        {etapa === "perguntas" && (
          <div className="pt-12">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#9b8a7a]">
              <span>Pergunta {i + 1} de {PERGUNTAS.length}</span>
              {i > 0 && (
                <button type="button" onClick={() => setI(i - 1)} className="hover:text-gold">Voltar</button>
              )}
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-gradient-to-r from-[#ff4f7b] to-[#e3a98f] transition-all" style={{ width: `${(i / PERGUNTAS.length) * 100}%` }} />
            </div>
            <h2 className="mt-10 font-serif text-3xl leading-snug md:text-4xl">{PERGUNTAS[i]!.q}</h2>
            <div className="mt-8 space-y-3">
              {PERGUNTAS[i]!.o.map((op, v) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => responder(v)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition hover:border-[#ff4f7b]/60 hover:bg-white/5 ${
                    resp[i] === v ? "border-[#ff4f7b] bg-white/5" : "border-white/15 bg-white/[0.03]"
                  }`}
                >
                  <span>{op}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-gold" />
                </button>
              ))}
            </div>
          </div>
        )}

        {etapa === "resultado" && (
          <div className="pt-12">
            <div className="text-center">
              <ConstellationAvatar size={64} className="mx-auto" />
              <p className="mt-6 text-xs uppercase tracking-[0.3em] text-gold">O seu resultado</p>
              <h1 className="mt-3 font-serif text-5xl">{r.nome}</h1>
              <p className="mt-3 font-serif text-xl italic text-[#e8d7bd]">{r.frase}</p>
            </div>

            <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <div className="flex justify-between text-xs uppercase tracking-[0.2em] text-[#9b8a7a]">
                <span>Eu no volante</span><span>Piloto automático</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-gradient-to-r from-[#e3a98f] to-[#ff4f7b]" style={{ width: `${Math.max(pct, 6)}%` }} />
              </div>
              <p className="mt-6 leading-relaxed text-[#e8dccd]">{r.texto}</p>
              <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#ff7a98]">Até onde isso pode te parar</h3>
              <p className="mt-2 leading-relaxed text-[#e8dccd]">{r.ateOnde}</p>
            </div>

            <div className="mt-6 rounded-2xl border border-gold/30 bg-white/[0.04] p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">A sua agenda de 7 dias</p>
              <ol className="mt-4 space-y-3">
                {r.agenda.map((d, k) => (
                  <li key={k} className="flex gap-4">
                    <span className="font-serif text-2xl text-gold">{k + 1}</span>
                    <span className="pt-1 leading-relaxed text-[#e8dccd]">{d}</span>
                  </li>
                ))}
              </ol>
            </div>

            {nivel(total) === 3 && (
              <p className="mt-6 rounded-2xl border border-[#ff4f7b]/40 bg-[#ff4f7b]/10 p-5 text-sm leading-relaxed text-[#f3dbe1]">
                Se uma dor está pesando demais, você não precisa carregar sozinha. Procure um psicólogo ou ligue para o
                CVV, que atende de graça, 24 horas, pelo telefone 188.
              </p>
            )}

            <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-gold" />
              <h3 className="mt-3 font-serif text-2xl">Seu presente: o plano completo</h3>
              <p className="mt-2 text-sm text-[#cfc0ae]">
                O plano para sair do piloto automático, com a agenda de reconexão e o convite para o Clube do Desafio.
              </p>
              <Input
                placeholder="Seu primeiro nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mx-auto mt-5 max-w-sm border-white/20 bg-transparent text-center text-[#f3ebdf] placeholder:text-[#9b8a7a]"
              />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-[#ff4f7b] to-[#e3a98f] text-white hover:opacity-90">
                  <a href="/plano-sair-do-piloto-automatico.pdf" download>
                    <Download className="mr-2 h-4 w-4" /> Baixar meu plano grátis
                  </a>
                </Button>
                <Button asChild size="lg" className="rounded-full bg-[#25D366] text-white hover:bg-[#1ebe5b]">
                  <a href={clubeUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-4 w-4" /> Quero entrar no Clube do Desafio
                  </a>
                </Button>
              </div>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-b from-white/[0.06] to-transparent p-6 text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-gold">Em breve</p>
              <img src="/images/livro/capa.jpg" alt="Capa do livro A mulher que se reconstrói" className="mx-auto mt-5 w-40 rounded-sm shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]" />
              <h3 className="mt-6 font-serif text-3xl">A mulher que se reconstrói</h3>
              <p className="mx-auto mt-3 max-w-md leading-relaxed text-[#cfc0ae]">
                Este teste nasceu de um capítulo do meu livro. Existe uma parte da história que eu nunca tinha contado,
                e é nela que está a virada.
              </p>
              <Button asChild size="lg" className="mt-6 rounded-full bg-gold text-[#0d0a08] hover:bg-gold/90">
                <a href="/livro">Quero a prévia e a exclusividade no lançamento</a>
              </Button>
            </div>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => { setResp([]); setI(0); setEtapa("inicio"); }}
                className="text-sm text-[#9b8a7a] underline-offset-4 hover:text-gold hover:underline"
              >
                Refazer o teste
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
