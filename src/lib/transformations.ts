export const TRANSFORMATION_CATEGORIES = ["sobrancelha", "labial"] as const;

export type TransformationCategory = (typeof TRANSFORMATION_CATEGORIES)[number];
export type TransformationFilter = "todas" | TransformationCategory;

export type Transformation = {
  id: string;
  category: TransformationCategory;
  caption: string | null;
  sortOrder: number;
  visible: boolean;
  createdAt: string;
  imageUrl: string;
  afterImageUrl: string | null;
  /** Vídeo curto do resultado (opcional); a foto vira a capa. */
  videoUrl?: string | null;
};

export const transformationCategoryLabels: Record<TransformationCategory, string> = {
  sobrancelha: "Micropigmentação de sobrancelha",
  labial: "Micropigmentação labial",
};

export function parseTransformationCategory(value: string): TransformationCategory {
  if (value === "sobrancelha" || value === "labial") return value;
  throw new Error("Categoria de transformação inválida.");
}

/** Defesa adicional: uma foto oculta nunca entra na vitrine, mesmo se uma consulta mudar. */
export function publicTransformationRows<
  T extends { visible: boolean; sort_order: number; created_at: string },
>(rows: T[]): T[] {
  return rows
    .filter((row) => row.visible)
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
}

/** Only registered public images may receive a privileged storage signature. */
export function publicTransformationImageRows<
  T extends {
    id: string;
    visible: boolean;
    sort_order: number;
    created_at: string;
    image_path: string;
    after_image_path: string | null;
  },
>(rows: T[]): T[] {
  return publicTransformationRows(rows).filter((row) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id)
    && row.image_path === `${row.id}/principal.webp`
    && (row.after_image_path === null || row.after_image_path === `${row.id}/depois.webp`),
  );
}

export function filterTransformations(
  transformations: Transformation[],
  filter: TransformationFilter,
): Transformation[] {
  return filter === "todas"
    ? transformations
    : transformations.filter((item) => item.category === filter);
}
