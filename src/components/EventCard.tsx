import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
} from "lucide-react";
import { useFest, useLive } from "../stores/festival";
import type { Contest } from "../data/demo";
import { registrationLabel } from "./availability";
import { eventCover, retryCover } from "./catalogUtils";
import { RuleBook } from "./RuleBook";

const publicStates: Record<string, string> = {
  "QR pending": "Opening soon",
  "Fee pending": "Fee to be announced",
};
export const publicState = (state: string) => publicStates[state] || state;

export const feeText = (e: Contest) =>
  e.id === "cad-workshop" && !e.fee ? "Fee pending" : e.feeLabel || "₹" + e.fee;

// Imported events carry "TECHNICAL · OFFLINE · CLUB" instead of a description.
const imported = /^(non[ -]?)?technical\s*·[^.]*$/i;
export const eventAbout = (e: Contest) =>
  imported.test(e.description.trim()) ? "" : e.description;
export function eventKind(e: Contest) {
  const kind = e.description.trim().match(imported);
  return !kind ? "" : kind[1] ? "Non-technical" : "Technical";
}

export function StateChip({ state }: { state: string }) {
  return (
    <span className="state-chip" data-state={state}>
      {publicState(state)}
    </span>
  );
}

function Cover({ e, eager }: { e: Contest; eager?: boolean }) {
  return (
    <img
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      ref={(img) => {
        if (img?.complete && !img.naturalWidth) retryCover(img, e, 768);
      }}
      onError={(ev) => retryCover(ev.currentTarget, e, 768)}
      src={eventCover(e, 768)}
      alt=""
    />
  );
}

function useRegister(e: Contest) {
  const { update } = useFest(),
    router = useRouter();
  return () => {
    update({ cart: [e.id] });
    router.push("/checkout");
  };
}

/** One event in a list. The status shows only after the live data arrives. */
export function EventCard({
  e,
  club,
  eager,
}: {
  e: Contest;
  club?: string;
  eager?: boolean;
}) {
  const { m } = useFest(),
    live = useLive(),
    register = useRegister(e);
  const state = registrationLabel(e, m),
    open = live && state === "Open";
  return (
    <li className="ev-card" data-open={open}>
      <Link href={"/events/" + e.id}>
        <div className="ev-cover">
          <Cover e={e} eager={eager} />
        </div>
        <div className="ev-body">
          {club && <small>{club}</small>}
          <h3>{e.name}</h3>
          <div className="ev-meta">
            <span>
              <CalendarDays size={15} aria-hidden="true" />
              {e.day === "TBA" ? "Date TBA" : e.day}
            </span>
            <span>
              <Ticket size={15} aria-hidden="true" />
              {feeText(e)}
            </span>
          </div>
          <div className="ev-foot">
            {live && <StateChip state={state} />}
            <span className="ev-more">
              Details <ArrowRight size={16} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
      <RuleBook event={e} />
      {open && (
        <button className="button ev-go" onClick={register}>
          Register now <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

/** The large panel on the home page when one event is taking registrations. */
export function EventFeature({ e, club }: { e: Contest; club?: string }) {
  const register = useRegister(e);
  return (
    <div className="ev-feature">
      <Link className="ev-cover" href={"/events/" + e.id} aria-label={e.name}>
        <Cover e={e} />
      </Link>
      <div className="ev-feature-copy">
        {club && <small>{club}</small>}
        <h3>{e.name}</h3>
        {eventAbout(e) && <p>{eventAbout(e)}</p>}
        <div className="ev-meta">
          <span>
            <CalendarDays size={18} aria-hidden="true" />
            {e.day}
          </span>
          {e.time && (
            <span>
              <Clock3 size={18} aria-hidden="true" />
              {e.time}
            </span>
          )}
          {e.venue && (
            <span>
              <MapPin size={18} aria-hidden="true" />
              {e.venue}
            </span>
          )}
          <span>
            <Ticket size={18} aria-hidden="true" />
            {feeText(e)}
          </span>
        </div>
        <div className="ev-feature-actions">
          <RuleBook event={e} />
          <button className="button ev-go" onClick={register}>
            Register now <ArrowUpRight size={20} aria-hidden="true" />
          </button>
          <Link href={"/events/" + e.id}>View details</Link>
        </div>
      </div>
    </div>
  );
}
