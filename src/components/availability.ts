import type { Contest, Model } from "../data/demo";
export function available(e: Contest, m: Model) {
  return (
    !(e.id === "cad-workshop" && !e.fee) &&
    !m.settings.closed &&
    !e.closed &&
    !e.hidden &&
    !m.categories.find((c) => c.id === e.category)?.hidden &&
    (!e.deadline || Date.parse(e.deadline) > Date.now()) &&
    remaining(e, m) >= (e.size !== 1 ? 2 : 1)
  );
}
export function remaining(e: Contest, m: Model) {
  return !e.limit ? Infinity : e.limit - (m.occupied[e.id] ?? 0);
}
