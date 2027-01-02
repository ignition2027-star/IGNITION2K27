import { db } from "../stores/festival";

const bucket = "ignite-payment-proofs";

/** Shrinks a phone screenshot to a JPEG under the bucket's 1 MB limit. */
async function shrink(file: File) {
  if (file.size > 15_000_000) throw new Error("Choose an image under 15 MB.");
  let source: ImageBitmap;
  try {
    source = await createImageBitmap(file);
  } catch {
    throw new Error("This image cannot be read. Choose a PNG, JPEG or WebP.");
  }
  try {
    for (const [height, quality] of [
      [2000, 0.82],
      [1600, 0.72],
      [1200, 0.62],
    ]) {
      const scale = Math.min(1, height / source.height),
        canvas = document.createElement("canvas"),
        pen = canvas.getContext("2d");
      canvas.width = Math.round(source.width * scale);
      canvas.height = Math.round(source.height * scale);
      if (!pen) break;
      pen.drawImage(source, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, "image/jpeg", quality),
      );
      if (blob && blob.size < 1_000_000) return blob;
    }
  } finally {
    source.close();
  }
  throw new Error("This screenshot cannot be prepared. Try another one.");
}

/** Saves the screenshot under the registration's receipt and returns its path. */
export async function uploadProof(receipt: string, file: File) {
  const blob = await shrink(file);
  if (!db) return receipt + "/preview.jpg";
  const path = receipt + "/" + crypto.randomUUID() + ".jpg";
  const { error } = await db.storage
    .from(bucket)
    .upload(path, blob, { contentType: "image/jpeg" });
  if (error)
    throw new Error(
      "The screenshot was not uploaded. Check your connection and try again.",
    );
  return path;
}

/** A short-lived link for organizers; the bucket itself is private. */
export async function openProof(path: string) {
  if (!db) throw new Error("Screenshots open only on the live site.");
  const { data, error } = await db.storage
    .from(bucket)
    .createSignedUrl(path, 600);
  if (error || !data) throw new Error("This screenshot could not be opened.");
  return data.signedUrl;
}
