import { useEffect, useMemo, useState } from "react";
import { Bell, Save, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listDayNotices, saveDayNotice } from "@/lib/day-notices.functions";
import { motivationFor } from "@/lib/motivation";

const WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const DAYS_AHEAD = 30;

function isoLocal(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Aviso escrito pela Sabrine para cada dia; aparece para as clientes na agenda daquele dia. */
export function DayNoticesPanel() {
  const dates = useMemo(() => {
    const today = new Date();
    return Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      return {
        iso: isoLocal(d),
        label: `${WEEK[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      };
    });
  }, []);
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    listDayNotices({ data: { from: dates[0]!.iso, to: dates[dates.length - 1]!.iso } })
      .then((n) => {
        setSaved(n);
        setDrafts(n);
      })
      .catch(() => toast.error("Não foi possível carregar os avisos."))
      .finally(() => setLoading(false));
  }, [dates]);

  const save = async (date: string, text: string) => {
    setBusy(date);
    try {
      await saveDayNotice({ data: { date, text } });
      setSaved((s) => {
        const next = { ...s };
        if (text.trim()) next[date] = text.trim();
        else delete next[date];
        return next;
      });
      setDrafts((d) => ({ ...d, [date]: text.trim() }));
      toast.success(text.trim() ? "Aviso publicado na agenda." : "Aviso removido.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <p className="p-6 text-center text-muted-foreground">Carregando…</p>;

  return (
    <div className="space-y-3">
      <Card className="p-4 shadow-card sm:p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Bell className="h-4 w-4 text-gold" /> Avisos da agenda
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Escreva um aviso para qualquer dia (algo urgente, promoção, mudança de horário). Ele
          aparece em destaque para as clientes quando escolherem aquele dia, e o dia ganha um
          sininho na agenda. Deixe em branco para não mostrar nada. A mensagem de motivação de cada
          dia é automática.
        </p>
      </Card>

      {dates.map(({ iso, label }) => {
        const draft = drafts[iso] ?? "";
        const changed = draft.trim() !== (saved[iso] ?? "");
        return (
          <Card key={iso} className={`p-4 shadow-card ${saved[iso] ? "border-gold/60" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{label}</p>
              {saved[iso] && (
                <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold">
                  Aviso ativo
                </span>
              )}
            </div>
            <textarea
              value={draft}
              maxLength={280}
              onChange={(e) => setDrafts((d) => ({ ...d, [iso]: e.target.value }))}
              placeholder="Ex.: Hoje o atendimento começa às 10h."
              rows={2}
              className="mt-2 w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
            <p className="mt-1 flex items-start gap-1.5 text-[11px] italic text-muted-foreground">
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-gold" /> {motivationFor(iso)}
            </p>
            <div className="mt-2 flex justify-end gap-2">
              {saved[iso] && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy === iso}
                  onClick={() => void save(iso, "")}
                >
                  <Trash2 /> Remover
                </Button>
              )}
              <Button
                size="sm"
                disabled={busy === iso || !changed}
                onClick={() => void save(iso, draft)}
              >
                <Save /> Publicar
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
