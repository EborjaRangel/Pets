const MAX_EDGE = 1600;
const TARGET_BYTES = 700_000;

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("No se pudo preparar la foto."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

async function loadDrawable(file: File) {
  try {
    return await createImageBitmap(file);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export async function compressImageFile(file: File) {
  let drawable: ImageBitmap | HTMLImageElement;
  try {
    drawable = await loadDrawable(file);
  } catch {
    throw new Error("No se pudo leer una de las fotos. Usa JPG, PNG o una foto del celular.");
  }

  const width = "naturalWidth" in drawable ? drawable.naturalWidth : drawable.width;
  const height = "naturalHeight" in drawable ? drawable.naturalHeight : drawable.height;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("No se pudo preparar la foto.");
  }
  context.drawImage(drawable, 0, 0, canvas.width, canvas.height);
  if ("close" in drawable) drawable.close();

  let quality = 0.82;
  let blob = await canvasToJpeg(canvas, quality);
  while (blob.size > TARGET_BYTES && quality > 0.5) {
    quality -= 0.1;
    blob = await canvasToJpeg(canvas, quality);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}
