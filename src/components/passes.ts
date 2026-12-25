import { db } from "../stores/festival";
import type { Entry } from "../data/demo";

// What the database returns to a participant. Contact details stay private.
export type PassEntry = Pick<
  Entry,
  "id" | "event" | "name" | "team" | "members" | "status" | "paid" | "amount"
> &
  Partial<Pick<Entry, "attendance" | "certificate">>;

export const isValid = (r: PassEntry) => r.paid && r.status === "Confirmed";
export const passLink = (receipt: string) =>
  window.location.origin + "/pass/" + receipt;
export const receiptPattern =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

// crypto.randomUUID is missing when the site is opened over plain http.
export function newReceipt() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  return Array.from(b, (x) => x.toString(16).padStart(2, "0"))
    .join("")
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

export async function fetchPass(
  receipt: string,
): Promise<{ found: PassEntry[]; failed: "" | "setup" | "network" }> {
  if (!db) return { found: [], failed: "setup" };
  try {
    const { data, error } = await db.rpc("ignite_pass", { receipt });
    if (error)
      return {
        found: [],
        failed: error.code === "PGRST202" ? "setup" : "network",
      };
    return { found: data ?? [], failed: "" };
  } catch {
    return { found: [], failed: "network" };
  }
}

const key = "ignite-passes";
export function savedPasses(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list)
      ? list.filter((x) => typeof x === "string" && receiptPattern.test(x))
      : [];
  } catch {
    return [];
  }
}
function store(list: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}
export const rememberPass = (receipt: string) =>
  store([receipt, ...savedPasses().filter((x) => x !== receipt)]);
export const forgetPass = (receipt: string) =>
  store(savedPasses().filter((x) => x !== receipt));
