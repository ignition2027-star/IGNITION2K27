import { db } from "../stores/festival";

export type Poster = { 768: Blob; 1920: Blob };
const bucket = "ignite-posters";

/** Makes the two sizes the site uses, so a large phone photo still loads fast. */
export async function preparePoster(file: File): Promise<Poster> {
  if (file.size > 15_000_000) throw new Error("Choose an image under 15 MB.");
  let source: ImageBitmap;
  try {
    source = await createImageBitmap(file);
  } catch {
    throw new Error("This image cannot be read. Choose a PNG, JPEG or WebP.");
  }
  const resize = (width: number) =>
    new Promise<Blob>((done, fail) => {
      const scale = Math.min(1, width / source.width),
        canvas = document.createElement("canvas"),
        pen = canvas.getContext("2d");
      canvas.width = Math.round(source.width * scale);
      canvas.height = Math.round(source.height * scale);
      if (!pen) return fail(new Error("This image cannot be prepared."));
      pen.drawImage(source, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) =>
          blob ? done(blob) : fail(new Error("This image cannot be prepared.")),
        "image/jpeg",
        0.86,
      );
    });
  try {
    return { 768: await resize(768), 1920: await resize(1920) };
  } finally {
    source.close();
  }
}

/** Saves both sizes under the event's own folder and returns their addresses. */
export async function uploadPoster(id: string, poster: Poster) {
  if (!db) throw new Error("Poster upload is disabled in local preview.");
  const store = db.storage.from(bucket),
    // A new name each time, so no browser keeps showing the old poster.
    name = id + "/" + crypto.randomUUID();
  const send = async (width: 768 | 1920) => {
    const path = `${name}-${width}.jpg`;
    const { error } = await store.upload(path, poster[width], {
      contentType: "image/jpeg",
      cacheControl: "31536000",
    });
    if (error)
      throw new Error("The poster was not uploaded. Refresh and try again.");
    return store.getPublicUrl(path).data.publicUrl;
  };
  const [thumbnail, image] = await Promise.all([send(768), send(1920)]);
  return { thumbnail, image };
}
