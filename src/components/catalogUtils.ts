import unscripted768 from "../../public/event-thumbnails/unscripted-768.webp";
import unscripted1920 from "../../public/event-thumbnails/unscripted-1920.webp";
import bizquest768 from "../../public/event-thumbnails/bizquest-768.webp";
import bizquest1920 from "../../public/event-thumbnails/bizquest-1920.webp";
import thebarterrace768 from "../../public/event-thumbnails/the-barter-race-768.webp";
import thebarterrace1920 from "../../public/event-thumbnails/the-barter-race-1920.webp";
import catalog from "../data/catalog.json";
import type { Category, Contest } from "../data/demo";

// Only replace the original club illustration. Keep admin-uploaded covers.
const originalCovers = new Map(catalog.events.map((e) => [e.id, e.image]));
const storage =
  process.env.NEXT_PUBLIC_SUPABASE_URL +
  "/storage/v1/object/public/ignite-event-thumbnails/";
const iic = new Map([
  ["unscripted", { 768: unscripted768, 1920: unscripted1920 }],
  ["bizquest", { 768: bizquest768, 1920: bizquest1920 }],
  ["the-barter-race", { 768: thebarterrace768, 1920: thebarterrace1920 }],
]);
export function posterDimensions(event: Contest) {
  const art = iic.get(event.id)?.[1920];
  return art && originalCovers.get(event.id) === event.image
    ? { width: art.width, height: art.height }
    : {};
}

// Keep the initial render and the hydrated catalog on the same verified asset.
// Other storage paths and admin replacements must still take precedence.
export function eventCover(event: Contest, width: 768 | 1920) {
  const path = (iic.has(event.id) ? "iic-2027-v1/" : "") + event.id;
  if (
    originalCovers.get(event.id) === event.image ||
    (originalCovers.has(event.id) &&
      event.image === storage + path + "-1920.webp")
  ) {
    return (
      iic.get(event.id)?.[width].src ??
      "/event-thumbnails/" + event.id + "-" + width + ".webp"
    );
  }
  return width === 768 &&
    event.thumbnail &&
    event.image.replace(/-1920\.(webp|jpg)$/, "-768.$1") === event.thumbnail
    ? event.thumbnail
    : event.image;
}

export function retryCover(
  img: HTMLImageElement,
  event: Contest,
  width: 768 | 1920,
) {
  const source = img.getAttribute("src");
  if (
    !source?.startsWith("/event-thumbnails/") &&
    source !== iic.get(event.id)?.[width].src
  )
    return;
  const path = (iic.has(event.id) ? "iic-2027-v1/" : "") + event.id;
  img.src = storage + path + "-" + width + ".webp";
  if (width === 1920 && img.parentElement instanceof HTMLAnchorElement)
    img.parentElement.href = img.src;
}

// Readable names for the imported spellings. A renamed club shows its new name.
const clubNames: Record<string, string> = {
  "INSTUTION OF ENGINEERS": "Institution of Engineers",
  "ENTERPRENEURSHIP DEVELOPMENT CLUB": "Entrepreneurship Development Club",
  "CYBORG&EYANTRA": "Cyborg & e-Yantra",
  "INDIAN SOCIETY OF HEATING, REFRIGERATING AND AIRCONDITIONING ENGINEERS":
    "ISHRAE",
};
export const clubName = (category: Category) =>
  clubNames[category.name] || category.name;

const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
/** Sortable value for "07 Jan 2027" or "05–06 Jan 2027". Undated events go last. */
export function dayOrder(day: string) {
  const [, date, month, year] =
    day.match(
      /^(\d{1,2})(?:\s*[–-]\s*\d{1,2})?\s+([a-z]{3})[a-z]*\s+(\d{4})/i,
    ) || [];
  const index = months.indexOf((month || "").toLowerCase());
  return index < 0 ? Infinity : Date.UTC(+year, index, +date);
}
