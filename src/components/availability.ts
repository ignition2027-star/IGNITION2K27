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
  return !e.closed && !closedReason(e, m);
}
/** Why students cannot register even though the event itself is set to open. */
export function closedReason(e: Contest, m: Model) {
  if (e.closed) return "";
  if (m.settings.closed)
    return "Registration is closed for the whole festival.";
  if (e.hidden) return "Closed while the event is hidden.";
  if (m.categories.find((c) => c.id === e.category)?.hidden)
    return "Closed while the club is hidden.";
  if (
    e.deadline &&
    // Written this way so an unreadable date also counts as closed.
    !(
      Date.parse(
        /(Z|[+-]\d\d:\d\d)$/.test(e.deadline)
          ? e.deadline
          : e.deadline + "+05:30",
      ) > Date.now()
    )
  )
    return "The deadline has passed. Change it in Edit.";
  if (remaining(e, m) < minTeam(e))
    return "All seats are taken. Raise the capacity in Edit.";
  return "";
}
/** Fewest people one registration may have, counting the leader. */
export const minTeam = (e: Contest) => e.min || (e.size === 1 ? 1 : 2);
export function remaining(e: Contest, m: Model) {
  return !e.limit ? Infinity : e.limit - (m.occupied[e.id] ?? 0);
}
