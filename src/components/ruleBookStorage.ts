import type { Contest } from "../data/demo";
import { db } from "../stores/festival";

export const ruleBookClub = "club-cyborg-eyantra";
export const ruleBookStore = db?.storage.from("ignite-rule-books");

export function ruleBookUrl(event: Contest) {
  if (
    event.category !== ruleBookClub ||
    !event.ruleBook ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(event.ruleBook)
  )
    return;
  return ruleBookStore?.getPublicUrl(`${event.id}/${event.ruleBook}.pdf`).data
    .publicUrl;
}
