import catalog from "../data/catalog.json";
import type { Category, Contest } from "../data/demo";

// Only replace the original club illustration. Keep admin-uploaded covers.
const originalCovers = new Map(catalog.events.map((e) => [e.id, e.image]));
const storage =
  process.env.NEXT_PUBLIC_SUPABASE_URL +
  "/storage/v1/object/public/ignite-event-thumbnails/";
const iic = new Set(["unscripted", "bizquest", "the-barter-race"]);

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
      "/event-thumbnails/" +
      event.id +
      "-" +
      width +
      ".webp" +
      (iic.has(event.id) ? "?v=iic-2027-v1" : "")
    );
  }
  return width === 768 &&
    event.thumbnail &&
    event.image.replace(/-1920\.webp$/, "-768.webp") === event.thumbnail
    ? event.thumbnail
    : event.image;
}

export function retryCover(
  img: HTMLImageElement,
  event: Contest,
  width: 768 | 1920,
) {
  if (!img.getAttribute("src")?.startsWith("/event-thumbnails/")) return;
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
