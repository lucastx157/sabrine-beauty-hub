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

export function filterTransformations(
  transformations: Transformation[],
  filter: TransformationFilter,
): Transformation[] {
  return filter === "todas"
    ? transformations
    : transformations.filter((item) => item.category === filter);
}
