import { useEffect, useMemo, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronLeft, ChevronRight, Images, Instagram, Play, X } from "lucide-react";
import { transformationsQueryOptions } from "@/lib/transformations.queries";
import { FIXED_TRANSFORMATIONS } from "@/lib/transformations-fixed";
import {
  filterTransformations,
  transformationCategoryLabels,
  type Transformation,
  type TransformationFilter,
} from "@/lib/transformations";
import { Button } from "@/components/ui/button";

const filters: { value: TransformationFilter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "sobrancelha", label: "Sobrancelha" },
  { value: "labial", label: "Labial" },
];

export function TransformationsGallery({ onBook }: { onBook: () => void }) {
  const { data: uploaded } = useSuspenseQuery(transformationsQueryOptions);
  const transformations = useMemo(() => [...FIXED_TRANSFORMATIONS, ...uploaded], [uploaded]);
  const [filter, setFilter] = useState<TransformationFilter>("todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filtered = useMemo(
    () => filterTransformations(transformations, filter),
    [transformations, filter],
  );

  if (transformations.length === 0) return null;

  return (
    <section
      id="transformacoes"
      aria-labelledby="transformacoes-title"
      className="dark border-y border-gold/30 bg-background py-16 text-foreground md:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Antes &amp; depois reais
          </span>
          <h2
            id="transformacoes-title"
            className="mx-auto mt-4 max-w-4xl font-serif text-4xl font-semibold text-foreground md:text-5xl"
          >
            Transformações que devolvem a autoestima
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            Micropigmentação de sobrancelhas e lábios com naturalidade, técnica e cuidado em cada
            detalhe. Resultados reais de clientes da Sabrine.
          </p>
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
            aria-label="Diferenciais da Sabrine"
          >
            {["+6 mil atendimentos", "10 anos de experiência", "Resultado natural"].map((label) => (
              <span
                key={label}
                className="rounded-full border border-gold/40 bg-card px-3 py-1.5 text-[11px] font-medium text-gold sm:text-xs"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div
          className="mb-8 flex justify-center gap-5 sm:gap-8"
          aria-label="Filtrar transformações"
        >
          {filters.map((item) => {
            const cover =
              item.value === "todas"
                ? transformations[0]
                : transformations.find((transformation) => transformation.category === item.value);
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
                className="group flex w-24 flex-col items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground sm:w-28"
              >
                <span
                  className={`rounded-full border-2 p-0.5 transition-colors ${filter === item.value ? "border-gold" : "border-border group-hover:border-brown-light"}`}
                >
                  <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-background sm:h-20 sm:w-20">
                    {cover ? (
                      <img
                        src={cover.imageUrl}
                        alt=""
                        width={96}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Images className="h-6 w-6 text-brown-light" aria-hidden="true" />
                    )}
                  </span>
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nenhuma transformação nesta categoria ainda.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-1 sm:gap-2 md:gap-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="group relative aspect-square overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-label={`Abrir ${transformationCategoryLabels[item.category]}${item.caption ? `: ${item.caption}` : ""}`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption ?? transformationCategoryLabels[item.category]}
                  width={600}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                {item.id === transformations[0]?.id && (
                  <span className="absolute left-1.5 top-1.5 rounded-sm border border-gold/40 bg-background/90 px-1.5 py-0.5 text-[9px] font-semibold text-gold sm:left-2 sm:top-2 sm:px-2 sm:text-[10px]">
                    Destaque
                  </span>
                )}
                {item.videoUrl && (
                  <span
                    className="absolute inset-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-gold backdrop-blur sm:h-12 sm:w-12">
                      <Play className="h-5 w-5 translate-x-0.5" />
                    </span>
                  </span>
                )}
                {item.afterImageUrl && (
                  <span className="absolute bottom-1.5 right-1.5 rounded-sm bg-background/90 px-1.5 py-0.5 text-[9px] font-semibold text-foreground sm:bottom-2 sm:right-2 sm:px-2 sm:text-[10px]">
                    Antes / depois
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <div className="w-full text-center sm:w-auto">
            <Button
              size="lg"
              onClick={onBook}
              className="w-full border border-gold/40 bg-gold text-brown hover:bg-gold/90 sm:w-auto"
            >
              Quero minha transformação <ArrowRight />
            </Button>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Agenda com horários limitados — garanta o seu.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="w-full border-gold/40 sm:w-auto">
            <a href="https://instagram.com/sabrine_sobrancelhas" target="_blank" rel="noreferrer">
              <Instagram /> Ver mais no Instagram
            </a>
          </Button>
        </div>
      </div>

      <TransformationViewer
        items={filtered}
        selectedId={selectedId}
        onClose={() => setSelectedId(null)}
        onSelect={setSelectedId}
      />
    </section>
  );
}

function TransformationViewer({
  items,
  selectedId,
  onClose,
  onSelect,
}: {
  items: Transformation[];
  selectedId: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const index = items.findIndex((item) => item.id === selectedId);
  const item = index >= 0 ? items[index] : undefined;
  const touchStart = useRef<number | null>(null);

  const move = (direction: -1 | 1) => {
    if (items.length < 2 || index < 0) return;
    const next = (index + direction + items.length) % items.length;
    onSelect(items[next]!.id);
  };

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <DialogPrimitive.Root
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-brown/90" />
        <DialogPrimitive.Content
          className="dark fixed inset-0 z-50 flex flex-col bg-background text-foreground outline-none"
          onTouchStart={(event) => {
            touchStart.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const distance =
              (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
            if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
            touchStart.current = null;
          }}
        >
          <DialogPrimitive.Title className="sr-only">
            Visualização da transformação
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Deslize para os lados ou use as setas para ver outras fotos.
          </DialogPrimitive.Description>
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">
              {index + 1} de {items.length}
            </p>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Fechar foto">
                <X />
              </Button>
            </DialogPrimitive.Close>
          </div>

          {item && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                {item.videoUrl ? (
                  <video
                    key={item.id}
                    src={item.videoUrl}
                    poster={item.imageUrl}
                    className="max-h-full max-w-full object-contain"
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                  />
                ) : item.afterImageUrl ? (
                  <BeforeAfterComparator key={item.id} item={item} />
                ) : (
                  <img
                    src={item.imageUrl}
                    alt={item.caption ?? transformationCategoryLabels[item.category]}
                    className="max-h-full max-w-full object-contain"
                  />
                )}
                {items.length > 1 && (
                  <>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full"
                      onClick={() => move(-1)}
                      aria-label="Foto anterior"
                    >
                      <ChevronLeft />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
                      onClick={() => move(1)}
                      aria-label="Próxima foto"
                    >
                      <ChevronRight />
                    </Button>
                  </>
                )}
              </div>
              <div className="border-t border-border px-5 py-4 text-center">
                <p className="text-xs font-semibold text-gold">
                  {transformationCategoryLabels[item.category]}
                </p>
                {item.caption && (
                  <p className="mt-1 text-sm text-muted-foreground">{item.caption}</p>
                )}
                {items.length > 1 && (
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Deslize para os lados para ver mais
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function BeforeAfterComparator({ item }: { item: Transformation }) {
  const [position, setPosition] = useState(50);
  return (
    <div className="relative h-full max-h-[72svh] w-full overflow-hidden bg-muted">
      <img
        src={item.imageUrl}
        alt="Antes"
        className="absolute inset-0 h-full w-full object-contain"
      />
      <img
        src={item.afterImageUrl!}
        alt="Depois"
        className="absolute inset-0 h-full w-full object-contain"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-background shadow-card"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground">
          ↔
        </span>
      </div>
      <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-background/90 px-2 py-1 text-xs font-semibold text-foreground">
        Depois
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-sm bg-background/90 px-2 py-1 text-xs font-semibold text-foreground">
        Antes
      </span>
      <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/40 bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground">
        Arraste para comparar
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Comparar antes e depois"
      />
    </div>
  );
}
