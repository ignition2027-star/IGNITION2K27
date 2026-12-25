import type { Contest, Model } from "../data/demo";
export function registrationLabel(e: Contest, m: Model) {
  if (e.id === "cad-workshop" && !e.fee) return "Fee pending";
  if (!isOpen(e, m)) return "Closed";
  if (e.fee > 0 && !e.paymentQr) return "QR pending";
  return "Open";
}
export function available(e: Contest, m: Model) {
  return registrationLabel(e, m) === "Open";
}
function isOpen(e: Contest, m: Model) {
  return (
    !m.settings.closed &&
    !e.closed &&
    !e.hidden &&
    !m.categories.find((c) => c.id === e.category)?.hidden &&
    (!e.deadline ||
      Date.parse(
        /(Z|[+-]\d\d:\d\d)$/.test(e.deadline)
          ? e.deadline
          : e.deadline + "+05:30",
      ) > Date.now()) &&
    remaining(e, m) >= (e.size !== 1 ? 2 : 1)
  );
}
export function remaining(e: Contest, m: Model) {
  return !e.limit ? Infinity : e.limit - (m.occupied[e.id] ?? 0);
}
