import "server-only";
import sharp from "sharp";

const MAX_EDGE = 1600;

/** Shrinks an uploaded image on the server: scaled down to MAX_EDGE and saved as WebP. Falls back to the original. */
export async function compressUpload(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const out = await sharp(input)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    if (out.length >= input.length) return file;
    return new File([new Uint8Array(out)], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}
