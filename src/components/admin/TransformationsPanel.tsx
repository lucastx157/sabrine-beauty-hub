import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, LoaderCircle, Save, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { compressTransformationImage } from "@/lib/image-compression";
import {
  createTransformation,
  deleteTransformation,
  listAdminTransformations,
  reorderTransformations,
  setTransformationAfterImage,
  setTransformationVisibility,
  updateTransformation,
} from "@/lib/transformations.functions";
import {
  transformationCategoryLabels,
  type Transformation,
  type TransformationCategory,
} from "@/lib/transformations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function TransformationsPanel() {
  const [items, setItems] = useState<Transformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [category, setCategory] = useState<TransformationCategory>("sobrancelha");
  const [caption, setCaption] = useState("");
  const filesRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      setItems(await listAdminTransformations());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao carregar transformações.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    let created = 0;
    let failed = 0;
    for (const [index, file] of files.entries()) {
      setProgress(`Comprimindo e enviando ${index + 1} de ${files.length}…`);
      const id = crypto.randomUUID();
      const imagePath = `${id}/principal.webp`;
      try {
        const compressed = await compressTransformationImage(file);
        const { error: uploadError } = await supabase.storage.from("transformacoes").upload(imagePath, compressed, {
          contentType: compressed.type,
          upsert: false,
        });
        if (uploadError) throw uploadError;
        try {
          await createTransformation({ data: { id, imagePath, category, caption: caption.trim() || null } });
        } catch (error) {
          await supabase.storage.from("transformacoes").remove([imagePath]);
          throw error;
        }
        created += 1;
      } catch (error) {
        failed += 1;
        toast.error(`${file.name}: ${error instanceof Error ? error.message : "não foi possível enviar"}`);
      }
    }
    setProgress("");
    setBusy(false);
    if (filesRef.current) filesRef.current.value = "";
    if (created > 0) toast.success(`${created} ${created === 1 ? "foto publicada" : "fotos publicadas"} na galeria.`);
    if (failed > 0 && created > 0) toast.warning(`${failed} ${failed === 1 ? "foto não foi enviada" : "fotos não foram enviadas"}.`);
    await load();
  };

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const ordered = [...items];
    [ordered[index], ordered[target]] = [ordered[target]!, ordered[index]!];
    void run(() => reorderTransformations({ data: { orderedIds: ordered.map((item) => item.id) } }), "Ordem atualizada.");
  };

  if (loading) return <p className="p-6 text-center text-muted-foreground">Carregando…</p>;

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-4 shadow-card sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Adicionar transformações</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Escolha várias fotos de uma vez. Elas são comprimidas no celular antes do envio e aparecem no site assim que terminarem.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="transformation-category">Categoria</Label>
            <select
              id="transformation-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as TransformationCategory)}
              className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              disabled={busy}
            >
              <option value="sobrancelha">Micropigmentação de sobrancelha</option>
              <option value="labial">Micropigmentação labial</option>
            </select>
          </div>
          <div>
            <Label htmlFor="transformation-caption">Legenda curta (opcional)</Label>
            <Input id="transformation-caption" value={caption} maxLength={160} onChange={(event) => setCaption(event.target.value)} placeholder="Ex.: Naturalidade em cada detalhe" disabled={busy} />
          </div>
        </div>
        <input ref={filesRef} type="file" accept="image/*" multiple className="hidden" onChange={(event) => void uploadFiles(Array.from(event.target.files ?? []))} disabled={busy} />
        <Button type="button" className="w-full" disabled={busy} onClick={() => filesRef.current?.click()}>
          {busy ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
          {busy ? progress || "Aguarde…" : "Escolher fotos da câmera ou galeria"}
        </Button>
        <p className="text-[11px] text-muted-foreground">JPG, PNG ou WebP, até 15 MB por foto. A mesma categoria e legenda serão aplicadas às fotos deste envio.</p>
      </Card>

      <div className="flex items-center justify-between px-1">
        <h2 className="font-semibold text-foreground">Fotos cadastradas ({items.length})</h2>
        <p className="text-xs text-muted-foreground">Use as setas para ordenar</p>
      </div>

      {items.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground shadow-card">
          Nenhuma transformação cadastrada. A seção permanece oculta no site.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <TransformationCard
              key={item.id}
              item={item}
              index={index}
              total={items.length}
              busy={busy}
              onMove={(direction) => move(index, direction)}
              onSave={(categoryValue, captionValue) => run(
                () => updateTransformation({ data: { id: item.id, category: categoryValue, caption: captionValue || null } }),
                "Transformação atualizada.",
              )}
              onToggle={() => run(
                () => setTransformationVisibility({ data: { id: item.id, visible: !item.visible } }),
                item.visible ? "Foto ocultada no site." : "Foto visível no site.",
              )}
              onDelete={() => run(() => deleteTransformation({ data: { id: item.id } }), "Transformação excluída.")}
              onChanged={load}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TransformationCard({
  item,
  index,
  total,
  busy,
  onMove,
  onSave,
  onToggle,
  onDelete,
  onChanged,
}: {
  item: Transformation;
  index: number;
  total: number;
  busy: boolean;
  onMove: (direction: -1 | 1) => void;
  onSave: (category: TransformationCategory, caption: string) => Promise<void>;
  onToggle: () => Promise<void>;
  onDelete: () => Promise<void>;
  onChanged: () => Promise<void>;
}) {
  const [category, setCategory] = useState<TransformationCategory>(item.category);
  const [caption, setCaption] = useState(item.caption ?? "");
  const [uploadingAfter, setUploadingAfter] = useState(false);
  const afterRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCategory(item.category);
    setCaption(item.caption ?? "");
  }, [item.category, item.caption]);

  const uploadAfter = async (file?: File) => {
    if (!file) return;
    setUploadingAfter(true);
    const path = `${item.id}/depois.webp`;
    try {
      const compressed = await compressTransformationImage(file);
      const { error } = await supabase.storage.from("transformacoes").upload(path, compressed, { contentType: compressed.type, upsert: true });
      if (error) throw error;
      await setTransformationAfterImage({ data: { id: item.id, imagePath: path } });
      toast.success("Foto de depois adicionada. O comparador já está ativo.");
      await onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a foto de depois.");
    } finally {
      setUploadingAfter(false);
      if (afterRef.current) afterRef.current.value = "";
    }
  };

  return (
    <Card className={`overflow-hidden shadow-card ${item.visible ? "" : "opacity-70"}`}>
      <div className="grid grid-cols-2 gap-2 p-3">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img src={item.imageUrl} alt="Foto principal" className="h-full w-full object-cover" loading="lazy" />
          <span className="absolute left-2 top-2 rounded-sm bg-background/90 px-2 py-1 text-[10px] font-semibold text-foreground">{item.afterImageUrl ? "Antes / principal" : "Foto principal"}</span>
        </div>
        <div className="relative aspect-square overflow-hidden bg-muted">
          {item.afterImageUrl ? (
            <img src={item.afterImageUrl} alt="Foto de depois" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex h-full items-center justify-center p-3 text-center text-xs text-muted-foreground">Sem foto de depois</div>
          )}
          {item.afterImageUrl && <span className="absolute left-2 top-2 rounded-sm bg-background/90 px-2 py-1 text-[10px] font-semibold text-foreground">Depois</span>}
        </div>
      </div>

      <div className="space-y-3 border-t border-border p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1">
            <Button variant="outline" size="icon" disabled={busy || index === 0} onClick={() => onMove(-1)} aria-label="Mover para cima"><ArrowUp /></Button>
            <Button variant="outline" size="icon" disabled={busy || index === total - 1} onClick={() => onMove(1)} aria-label="Mover para baixo"><ArrowDown /></Button>
          </div>
          <span className={`text-xs font-semibold ${item.visible ? "text-success" : "text-muted-foreground"}`}>{item.visible ? "Visível no site" : "Oculta no site"}</span>
        </div>

        <div>
          <Label htmlFor={`category-${item.id}`}>Categoria</Label>
          <select id={`category-${item.id}`} value={category} onChange={(event) => setCategory(event.target.value as TransformationCategory)} className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground" disabled={busy}>
            <option value="sobrancelha">Sobrancelha</option>
            <option value="labial">Labial</option>
          </select>
        </div>
        <div>
          <Label htmlFor={`caption-${item.id}`}>Legenda curta</Label>
          <Input id={`caption-${item.id}`} value={caption} maxLength={160} onChange={(event) => setCaption(event.target.value)} placeholder="Opcional" disabled={busy} />
        </div>

        <input ref={afterRef} type="file" accept="image/*" className="hidden" onChange={(event) => void uploadAfter(event.target.files?.[0])} />
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" disabled={busy || uploadingAfter} onClick={() => afterRef.current?.click()}>
            {uploadingAfter ? <LoaderCircle className="animate-spin" /> : <Upload />} {item.afterImageUrl ? "Trocar depois" : "Adicionar depois"}
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void onSave(category, caption.trim())}><Save /> Salvar</Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void onToggle()}>
            {item.visible ? <EyeOff /> : <Eye />} {item.visible ? "Ocultar" : "Mostrar"}
          </Button>
          <Button variant="destructive" size="sm" disabled={busy} onClick={() => { if (confirm("Excluir esta transformação e suas fotos?")) void onDelete(); }}><Trash2 /> Excluir</Button>
        </div>
        <p className="text-[11px] text-muted-foreground">{transformationCategoryLabels[item.category]} · cadastrada em {new Date(item.createdAt).toLocaleDateString("pt-BR")}</p>
      </div>
    </Card>
  );
}
