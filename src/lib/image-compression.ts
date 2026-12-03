const MAX_IMAGE_EDGE = 1600;
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

async function loadImage(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if ("createImageBitmap" in window) {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, cleanup: () => bitmap.close() };
    } catch {
      // Alguns celulares não suportam createImageBitmap para o formato escolhido.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, cleanup: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/** Reduz dimensões, qualidade e metadados antes de gastar os dados móveis da Sabrine. */
export async function compressTransformationImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha apenas arquivos de imagem.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Cada foto precisa ter no máximo 15 MB.");

  let image: Awaited<ReturnType<typeof loadImage>>;
  try {
    image = await loadImage(file);
  } catch {
    throw new Error("Não consegui abrir esta foto. Tente JPG, PNG ou WebP.");
  }

  try {
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
    context.drawImage(image.source, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
    if (!blob) throw new Error("Não foi possível comprimir a foto.");
    return blob;
  } finally {
    image.cleanup();
  }
}
