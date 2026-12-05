import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import {
  Send,
  Clock,
  Scissors,
  MessageCircle,
  Phone,
  Instagram,
  CalendarDays,
  Crown,
  GraduationCap,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { listServices } from "@/lib/booking.functions";
import { chatWithAssistant } from "@/lib/ai.functions";
import { ConstellationAvatar, ConstellationBg } from "@/components/Constellation";
import { formatCurrencyCents } from "@/lib/dates";
import { toast } from "sonner";
import { BookingFlow } from "@/components/BookingFlow";
import { CinematicHero } from "@/components/CinematicHero";
import { LeadForm, LEAD_INTERESTS } from "@/components/LeadForm";
import { TransformationsGallery } from "@/components/TransformationsGallery";
import { WelcomeConcierge } from "@/components/WelcomeConcierge";
import { transformationsQueryOptions } from "@/lib/transformations.queries";

const servicesQueryOptions = queryOptions({
  queryKey: ["services"],
  queryFn: () => listServices({ data: undefined }),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sabrine Beauty | Design de Sobrancelhas em Minas Gerais" },
      {
        name: "description",
        content:
          "Conheça a Sabrine Beauty: design de sobrancelhas, henna, coloração, hydra gloss e brow lamination, prêmios e galeria de resultados.",
      },
      { property: "og:title", content: "Sabrine Beauty | Design de Sobrancelhas em Minas Gerais" },
      {
        property: "og:description",
        content:
          "História, prêmios, galeria e serviços da Sabrine Beauty. Agende online com pagamento via Pix.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://id-preview--bd17da20-933c-4eb6-bf50-910f94bce894.lovable.app/images/hero.jpg",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:image",
        content: "https://id-preview--bd17da20-933c-4eb6-bf50-910f94bce894.lovable.app/images/hero.jpg",
      },
    ],
  }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(servicesQueryOptions),
    context.queryClient.ensureQueryData(transformationsQueryOptions),
  ]),
  component: HomePage,
});

const WHATSAPP_NUMBER = "5537998598753";
const WHATSAPP_DISPLAY = "(37) 99859-8753";
const INSTAGRAM_URL = "https://instagram.com/sabrine_sobrancelhas";

const shortWeekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const shortMonths = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

type Service = Awaited<ReturnType<typeof listServices>>[number];

function priceRange(service: Service) {
  if (service.price_max && service.price_max > (service.price_min ?? 0) && service.price_note?.startsWith("De ")) {
    return `de ${formatCurrencyCents(service.price_max)} por ${formatCurrencyCents(service.price_min ?? 0)}`;
  }
  const min = formatCurrencyCents(service.price_min ?? 0);
  if (service.price_max && service.price_max !== service.price_min) {
    return `${min} - ${formatCurrencyCents(service.price_max)}`;
  }
  return min;
}

/** Foto de destaque de cada procedimento (pelo nome). Sem foto, mostra o ícone. */
const PROCEDURE_PHOTOS: Record<string, string> = {
  // Fotos reais de atendimentos da Sabrine (sem edição).
  "micropigmentação de sobrancelhas": "/images/procedure-micro-sobrancelha.jpg",
  "micropigmentação de sobrancelha": "/images/procedure-micro-sobrancelha.jpg",
  "micropigmentação labial": "/images/procedure-micro-labial.jpg",
  "micro labial": "/images/procedure-micro-labial.jpg",
  "design sem henna": "/images/procedure-design-sem-henna.jpg",
  "design com henna": "/images/procedure-design-com-henna.jpg",
  "coloração": "/images/procedure-coloracao.jpg",
  "hydra gloss": "/images/procedure-hydra-gloss.jpg",
  "brow lamination": "/images/procedure-brow-lamination.jpg",
};

function procedurePhoto(name: string) {
  return PROCEDURE_PHOTOS[name.trim().toLowerCase()];
}

function durationRange(service: Service) {
  if (service.duration_max && service.duration_max !== service.duration_min) {
    return `${service.duration_min} a ${service.duration_max} min`;
  }
  return `${service.duration_min} min`;
}

const awards = [
  {
    image: "/images/premio-palco.jpg",
    title: "Beauty Stars Minas Gerais",
    description: "Premiada no palco do Beauty Stars MG, reconhecimento estadual em design de sobrancelhas.",
  },
  {
    image: "/images/premio-trofeu.jpg",
    title: "Troféu Estrela",
    description: "Destaque entre os profissionais da beleza de Minas Gerais pela excelência dos resultados.",
  },
];

const gallery = [
  {
    image: "/images/procedure-micro-sobrancelha.jpg",
    title: "Micropigmentação Fio a Fio",
    subtitle: "Fios hiper-realistas",
    description: "Técnica de fios ultrafinos desenhados um a um para preencher falhas e criar sobrancelhas naturais e harmoniosas.",
  },
  {
    image: "/images/procedure-micro-labial.jpg",
    title: "Micropigmentação Labial",
    subtitle: "Lábios definidos",
    description: "Contorno desenhado e cor natural revitalizada, com acabamento hidratado e aspecto saudável.",
  },
];

const specialServices = [
  {
    name: "Micropigmentação de Sobrancelha",
    duration: "1h30 a 2h (varia por cliente)",
    description:
      "Técnica fio a fio ou shadow para definir e corrigir falhas com naturalidade duradoura.",
    icon: Crown,
  },
  {
    name: "Micropigmentação Labial",
    duration: "1h30 a 2h (varia por cliente)",
    description:
      "Revitaliza a cor natural dos lábios, define o contorno e deixa aspecto saudável e coradinho.",
    icon: Crown,
  },
  {
    name: "Mentoria",
    duration: "Horário e valor a combinar",
    description: "Aperfeiçoamento profissional em design e técnicas avançadas com a Sabrine.",
    icon: GraduationCap,
  },
];

function HomePage() {
  const { data: services } = useSuspenseQuery(servicesQueryOptions);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [leadInterest, setLeadInterest] = useState(LEAD_INTERESTS[0]!);

  const goToContact = (interest?: string) => {
    if (interest) setLeadInterest(interest);
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Sempre abrir no topo (exceto links com #).
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  const goToBooking = (serviceId?: string) => {
    if (serviceId) setSelectedServiceId(serviceId);
    document.getElementById("agendamento")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="editorial-site relative isolate min-h-screen bg-background">
      <header className="dark sticky top-0 z-40 border-b border-border bg-background/85 text-foreground backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-6 py-4 md:px-8 md:py-5 lg:flex lg:justify-between">
          <a href="#" className="min-w-0 font-serif text-lg font-semibold text-foreground md:text-2xl" aria-label="Sabrine Beauty — início">Sabrine Beauty<span className="text-gold">.</span></a>
          <nav aria-label="Navegação principal" className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
            <a href="#servicos" className="hover:text-foreground">Procedimentos</a>
            <a href="#transformacoes" className="hover:text-foreground">Transformações</a>
            <a href="#sobre" className="hover:text-foreground">A Sabrine</a>
            <a href="#resultados" className="hover:text-foreground">Resultados</a>
            <a href="#mentoria" className="hover:text-foreground">Mentoria</a>
            <Link to="/cartao" className="text-gold-dark hover:text-foreground">Cartão Brow Beauty</Link>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Button onClick={() => { setMenuOpen(false); goToBooking(); }} className="h-10 px-4 text-xs md:text-sm">Agendar horário <ArrowRight /></Button>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
          </div>
        </div>
        {menuOpen && <nav id="mobile-menu" aria-label="Navegação no celular" className="mx-auto grid max-w-7xl gap-1 border-t border-border px-6 py-3 md:px-8 lg:hidden">
          {[["#servicos", "Procedimentos"], ["#transformacoes", "Transformações"], ["#contato", "Fale com a Sabrine"], ["#sobre", "A Sabrine"], ["#resultados", "Resultados"], ["#mentoria", "Mentoria"], ["#assistente", "Assistente"]].map(([href, label]) => <Button key={href} asChild variant="ghost" className="justify-start" onClick={() => setMenuOpen(false)}><a href={href}>{label}</a></Button>)}
          <Button asChild variant="ghost" className="justify-start text-gold-dark" onClick={() => setMenuOpen(false)}><Link to="/cartao">Cartão Brow Beauty</Link></Button>
          <Button asChild variant="ghost" className="justify-start"><a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">Contato <Phone /></a></Button>
        </nav>}
      </header>

      <CinematicHero onBook={() => goToBooking()} instagramUrl={INSTAGRAM_URL} image="/images/sabrine-ensaio.jpg" />

      {/* Services */}
      <section id="servicos" className="relative py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-12 text-left">
            <span className="text-xs font-semibold text-brown-light">Nossos serviços</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Procedimentos &amp; Valores
            </h2>
            <p className="mt-4 text-muted-foreground">
              Escolha o procedimento para ver os dias e horários livres.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gold/25 bg-card shadow-[0_10px_40px_-24px_rgba(139,105,85,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-brown-light"
              >
                {procedurePhoto(service.name) && (
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    <img
                      src={procedurePhoto(service.name)}
                      alt={service.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      width={800}
                      height={600}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex min-w-0 items-start gap-4">
                    {!procedurePhoto(service.name) && (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Scissors className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-semibold text-card-foreground sm:min-h-[2lh]">{service.name}</h3>
                      <p className="mt-1 text-lg font-semibold text-primary">{priceRange(service)}</p>
                    </div>
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> Duração: {durationRange(service)}
                  </p>
                  <p className="mt-4 flex-1 text-sm text-muted-foreground">{service.description}</p>
                  {service.price_note && (
                    <p className="mt-3 text-xs text-muted-foreground">{service.price_note}</p>
                  )}
                  {service.name.trim().toLowerCase().startsWith("micropigmentação") && (
                    <Button asChild variant="link" className="mt-3 h-auto justify-start px-0 text-xs">
                      <a href="#transformacoes">Ver transformações reais <ArrowRight /></a>
                    </Button>
                  )}
                  <Button variant="outline" className="mt-6 rounded-md group/btn" onClick={() => goToBooking(service.id)}>
                    Escolher horário
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </div>
              </Card>
            ))}

            {/* Extensão de cílios — ainda não disponível */}
            <Card className="group flex flex-col overflow-hidden border border-border/60 bg-card">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                <img
                  src="/images/procedure-cilios.jpg"
                  alt="Extensão de cílios feita pela Sabrine"
                  className="h-full w-full object-cover opacity-90"
                  width={800}
                  height={600}
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">
                  Em breve
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-semibold text-card-foreground sm:min-h-[2lh]">Extensão de Cílios</h3>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">Agenda fechada no momento</p>
                <p className="mt-4 flex-1 text-sm text-muted-foreground">
                  A Sabrine não está atendendo cílios agora, mas vai liberar a agenda em breve. Deixe seu contato e
                  seja avisada primeiro.
                </p>
                <Button variant="outline" className="mt-6 rounded-md" onClick={() => goToContact("Extensão de cílios (em breve)")}>
                  Quero ser avisada
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* AI helper card */}
            <Card className="flex flex-col justify-between border border-primary/30 bg-secondary p-6">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-primary/15 text-primary">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-card-foreground">
                  Não sabe qual procedimento escolher?
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Conte como são suas sobrancelhas ou lábios e o que você deseja. Nossa assistente de
                  IA indica o procedimento ideal para você.
                </p>
              </div>
              <Button asChild className="mt-6 rounded-md">
                <a href="#assistente">Descobrir meu procedimento</a>
              </Button>
            </Card>
          </div>
        </div>
      </section>

      <TransformationsGallery onBook={() => goToBooking()} />

      {/* Contato para retorno */}
      <section id="contato" className="relative scroll-mt-24 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <span className="text-xs font-semibold text-brown-light">Sem compromisso</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Quer conversar antes de agendar?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Ficou com dúvida sobre a micropigmentação, tem receio do procedimento ou quer saber se é o ideal para
              você? Deixe seu nome e WhatsApp. A própria Sabrine chama você para conversar com calma.
            </p>
            <p className="mt-4 text-muted-foreground">
              Ao enviar, você baixa na hora o <strong className="text-foreground">guia gratuito</strong> com tudo o
              que precisa saber antes de fazer a micropigmentação de sobrancelha.
            </p>
          </div>
          <LeadForm interest={leadInterest} onInterestChange={setLeadInterest} />
        </div>
      </section>

      {/* About Sabrine */}
      <section id="sobre" className="relative py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div className="relative order-2 mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl lg:order-1 lg:max-w-none">
              <img
                src="/images/sabrine.jpg"
                alt="Sabrine, especialista em design de sobrancelhas"
                className="h-full w-full object-cover object-[50%_20%]"
                width={768}
                height={1376}
                loading="lazy"
              />
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-xs font-semibold text-brown-light">A especialista</span>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
                Sobre a <span className="italic">Sabrine</span>
              </h2>
              <p className="mt-6 text-lg leading-loose text-muted-foreground">
                Especialista em visagismo facial e design de sobrancelhas, com certificações nacionais e internacionais. Mais de 6 mil atendimentos e premiada em Minas Gerais. Cada procedimento é desenhado a partir do formato do rosto de cada cliente.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-8 border-t border-border/60 pt-10">
                <div>
                  <span className="block font-serif text-4xl text-foreground">15+</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Especializações</span>
                </div>
                <div>
                  <span className="block font-serif text-4xl text-foreground">+6 mil</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Atendimentos</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Awards */}
      <section className="relative overflow-hidden bg-secondary py-16 md:py-24">
        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-12 text-left">
            <span className="text-xs font-semibold text-brown-light">Reconhecimento</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Prêmios
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            {awards.map((award) => (
              <Card
                key={award.title}
                className="group overflow-hidden border-border bg-card p-0"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={award.image}
                    alt={award.title}
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                    width={800}
                    height={1000}
                    loading="lazy"
                  />
                </div>
                <div className="p-8">
                  <h4 className="font-serif text-xl text-foreground">{award.title}</h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {award.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Results Gallery */}
      <section id="resultados" className="relative py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-12 text-left">
            <span className="text-xs font-semibold text-brown-light">Resultados reais</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Galeria de <span className="italic">Resultados</span>
            </h2>
          </div>
          <div className="grid gap-10 md:grid-cols-2">
            {gallery.map((item) => (
              <div key={item.title} className="group">
                <div className="relative mb-6 aspect-[4/5] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                    width={800}
                    height={1000}
                    loading="lazy"
                  />
                </div>
                <h4 className="font-serif text-xl text-foreground">{item.title}</h4>
                <p className="mt-2 text-sm text-brown-light">{item.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking */}
      <section id="agendamento" className="relative scroll-mt-20 border-y border-gold/25 bg-secondary py-16 md:py-24">
        <div className="relative mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-12 text-left">
            <span className="text-xs font-semibold text-brown-light">Agendamento online</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Agende seu <span className="italic">horário</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Escolha o procedimento, o dia e o horário livre, pague no Pix e envie o comprovante.
            </p>
          </div>
          <div className="mx-auto max-w-3xl">
          <BookingFlow
            services={services}
            selectedServiceId={selectedServiceId}
            onSelectService={setSelectedServiceId}
          />
          </div>
        </div>
      </section>

      {/* Em breve: livro + teste */}
      <section id="em-breve" className="relative overflow-hidden bg-[#0d0a08] py-16 md:py-24">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 md:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <img src="/images/livro/capa.jpg" alt="Capa do livro A mulher que se reconstrói" className="mx-auto w-52 rounded-sm shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] ring-1 ring-gold/30 md:w-64" loading="lazy" />
          <div className="min-w-0 text-left">
            <span className="text-xs font-semibold text-gold">Em breve</span>
            <h2 className="mt-4 font-serif text-4xl text-[#f3ebdf] md:text-5xl">A mulher que se reconstrói</h2>
            <p className="mt-5 leading-relaxed text-[#cfc0ae]">
              O meu primeiro livro está chegando. Antes dele, descubra no teste gratuito até onde o piloto automático
              e as dores guardadas estão dirigindo a sua vida.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row md:justify-start">
              <Button asChild size="lg" className="bg-[#E8C48C] text-[#171412] hover:bg-[#F4EDE4]">
                <a href="/teste">Fazer o teste gratuito</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-gold/50 bg-transparent text-[#f3ebdf] hover:bg-gold/10">
                <a href="/livro">Garantir a prévia do livro</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant */}
      <section id="assistente" className="relative overflow-hidden bg-[#0d0a08] py-16 md:py-24">
        <ConstellationBg />
        <div className="relative mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-12 text-left">
            <ConstellationAvatar size={72} className="mb-4 drop-shadow-[0_0_24px_rgba(255,79,123,0.25)]" />
            <span className="text-xs font-semibold text-gold">Assistente virtual</span>
            <h2 className="mt-4 font-serif text-4xl font-semibold text-[#f3ebdf] md:text-5xl">
              Tire suas dúvidas com a IA
            </h2>
            <p className="mt-4 text-[#cfc0ae]">
              Converse com nossa assistente para tirar dúvidas e descobrir o procedimento ideal.
            </p>
          </div>
          <div className="mx-auto max-w-4xl">
            <BookingAssistant />
          </div>
        </div>
      </section>

      {/* Special services & mentorias */}
      <section id="mentoria" className="relative py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mb-16 grid items-center gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="relative mx-auto w-full max-w-sm">
              <img
                src="/images/sabrine-mentoria.jpg"
                alt="Sabrine, mentora da Sabrine Beauty"
                width={928}
                height={1152}
                loading="lazy"
                className="relative aspect-[4/5] w-full rounded-[1.75rem] border border-gold/40 object-cover object-top shadow-[0_30px_70px_-30px_rgba(23,20,18,0.55)]"
              />
            </div>
            <div className="min-w-0 text-left">
              <span className="text-xs font-semibold text-brown-light">Atendimento exclusivo</span>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-foreground md:text-5xl">
                Serviços Especiais &amp; Mentorias
              </h2>
              <p className="mt-4 text-muted-foreground">
                Procedimentos de alta durabilidade e mentorias profissionais sob consulta direta.
              </p>
            </div>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {specialServices.map((item) => (
              <Card key={item.name} className="flex flex-col border border-border bg-card p-6 transition-colors hover:border-brown-light">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground md:min-h-[2lh]">{item.name}</h3>
                <p className="mt-1 flex items-start gap-2 text-xs text-muted-foreground md:min-h-[2lh]">
                  <Clock className="h-3.5 w-3.5" /> {item.duration}
                </p>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{item.description}</p>
                <Button asChild variant="outline" className="mt-6 rounded-md">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Olá Sabrine! Gostaria de consultar sobre ${item.name}.`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Falar no WhatsApp
                  </a>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-background py-16 md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 md:px-8 text-center">
          <p className="font-serif text-3xl font-semibold text-foreground">Sabrine Beauty</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Design de sobrancelhas, micropigmentação e lábios em Minas Gerais.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 transition-colors hover:text-primary"
            >
              <Instagram className="h-4 w-4" /> @sabrine_sobrancelhas
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 transition-colors hover:text-primary"
            >
              <Phone className="h-4 w-4" /> {WHATSAPP_DISPLAY}
            </a>
          </div>
          <p className="mt-8 text-xs text-muted-foreground">
            © {new Date().getFullYear()} Sabrine Beauty. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      <WelcomeConcierge />

      {/* Floating actions */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2 md:bottom-6 md:right-6">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-soft"
          aria-label="WhatsApp"
        >
          <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </a>
        <a
          href="#assistente"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-primary text-primary-foreground shadow-soft"
          aria-label="Assistente de beleza"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      </div>
    </div>
  );
}

function BookingAssistant() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content:
        "Olá! ✨ Sou a assistente da Sabrine Beauty. Me conte como são suas sobrancelhas ou lábios e o que você deseja — eu indico o procedimento ideal e tiro suas dúvidas.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasSent = useRef(false);

  // Rola só dentro da caixa do chat, e só depois que a cliente enviou mensagem.
  useEffect(() => {
    if (!hasSent.current) return;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput("");
    hasSent.current = true;
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await chatWithAssistant({
        data: {
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: response.content }]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não consegui responder agora. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "Quais procedimentos vocês oferecem?",
    "Quais horários estão livres?",
    "Minhas sobrancelhas têm falhas, o que indica?",
  ];

  return (
    <Card className="flex h-[520px] flex-col overflow-hidden border border-gold/30 bg-card/95 shadow-card">
      <div className="flex items-center gap-3 border-b border-border/60 px-5 py-3">
        <ConstellationAvatar size={36} />
        <div>
          <p className="font-serif text-base text-foreground">Assistente Sabrine Beauty</p>
          <p className="text-xs text-muted-foreground">Online agora</p>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex items-start justify-start gap-2"}>
            {m.role !== "user" && <ConstellationAvatar size={30} className="mt-0.5 shrink-0" />}
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] whitespace-pre-line rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                  : "max-w-[85%] whitespace-pre-line text-sm text-foreground"
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <p className="animate-pulse text-sm text-muted-foreground">Pensando...</p>
        )}
      </div>

      <div className="border-t border-border/60 p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <Button
              variant="outline"
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="h-auto whitespace-normal px-3 py-2 text-left text-xs text-muted-foreground"
            >
              {s}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder="Escreva sua mensagem..."
            disabled={isLoading}
          />
          <Button onClick={() => void handleSend()} disabled={isLoading || !input.trim()} aria-label="Enviar mensagem" className="rounded-md" size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
