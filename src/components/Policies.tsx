import type { ReactNode } from "react";
import Link from "next/link";
import { useFest } from "../stores/festival";
import { address, policies } from "./policyPages";

const refunds = <Link href="/refunds">Cancellation & Refund Policy</Link>;
const sections: Record<
  Exclude<keyof typeof policies, "pricing">,
  [string, ReactNode][]
> = {
  terms: [
    [
      "Who we are",
      "IGNITION 2K27 is a technical festival organized by the Department of Mechanical Engineering, ANITS, Visakhapatnam. By using this website or registering for an event, you accept these terms.",
    ],
    [
      "Registration",
      "Free events are confirmed when you submit. Paid events stay pending until an organizer confirms the payment. Give accurate details and get your team members' agreement before you share theirs.",
    ],
    [
      "Fees and payment",
      <>
        All fees are in Indian rupees and are shown on the{" "}
        <Link href="/pricing">Pricing</Link> page, on each event and again
        before you pay. Pay the exact amount through the payment option shown at
        checkout. Never share your UPI PIN, OTP or password with anyone,
        including organizers.
      </>,
    ],
    ["Cancellations and refunds", <>See the {refunds}.</>],
    [
      "Taking part",
      "Follow the rules on the event page and the instructions of the organizers. Organizers may cancel the registration of anyone who gives false details, breaks the rules or puts others at risk.",
    ],
    [
      "Changes to events",
      "Dates, times, venues and rules may change. The event page always has the current details.",
    ],
    [
      "Governing law",
      "These terms follow the laws of India. Disputes are handled by the courts in Visakhapatnam, Andhra Pradesh.",
    ],
  ],
  privacy: [
    [
      "What we collect",
      "Your name, email, mobile number, college, branch, academic year and event choice. Team events also need each member's name and email. Paid events need your payment reference number. We never ask for your UPI PIN, card number or bank password.",
    ],
    [
      "How it is used",
      "Festival administrators and the club running your event use these details to confirm registrations, verify payments, answer your questions and run the events. We do not sell your details.",
    ],
    [
      "Where it is kept",
      "The details are stored in the festival database on Supabase. The website is hosted on Vercel. These companies process the details only to run the service.",
    ],
    [
      "Digital pass",
      "Your browser remembers your pass link so you can reopen it. Anyone with the link can see the name, team, event and status on the pass. On a shared computer, use Remove from device on the My pass page.",
    ],
    [
      "Your choices",
      "Email us to see, correct or delete your details. We may keep payment records that we need for accounts or refunds.",
    ],
  ],
  refunds: [
    [
      "If you cancel",
      "Entry fees are not refunded if you cancel, do not attend, arrive late or are disqualified. To cancel a registration, email us with your name, event and mobile number.",
    ],
    [
      "When you get a full refund",
      "We refund the full fee if we cancel the event, if you paid more than once for the same registration, or if you paid but we could not give you a place. If you paid more than the entry fee, we refund the extra amount.",
    ],
    [
      "How to ask for a refund",
      "Email us within 7 days of the payment or the event cancellation. Include your name, event, mobile number, amount and payment reference number.",
    ],
    [
      "When the money arrives",
      "We reply within 3 working days. Approved refunds go to the original payment method within 5 to 7 working days.",
    ],
    [
      "Payment failed but money was debited",
      "Banks usually return this money on their own. If it does not come back within 7 working days, email us with the payment reference number.",
    ],
  ],
  delivery: [
    [
      "No physical shipping",
      "We sell entry to festival events. Nothing is shipped to you and there are no shipping charges.",
    ],
    [
      "How you get your pass",
      "Your digital pass opens on this website as soon as you submit your registration. For free events it is valid at once. For paid events it becomes valid after an organizer confirms the payment.",
    ],
    [
      "Finding your pass again",
      <>
        Open <Link href="/pass">My pass</Link> in the same browser, or use the
        pass link you saved.
      </>,
    ],
    [
      "Where events happen",
      <>
        Events take place at the venue and time shown on the{" "}
        <Link href="/schedule">schedule</Link>. Show your digital pass at entry.
      </>,
    ],
    [
      "If your pass does not arrive",
      "Email us with your name, event, mobile number and payment reference number.",
    ],
  ],
};

function Pricing() {
  const { m } = useFest();
  const clubs = new Set(m.categories.filter((c) => !c.hidden).map((c) => c.id));
  const events = m.events
    .filter((e) => !e.hidden && clubs.has(e.category))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <p>
        Entry fees for each event, in Indian rupees. There are no extra charges.
      </p>
      <table className="price-list">
        <thead>
          <tr>
            <th scope="col">Event</th>
            <th scope="col">Entry fee</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td>
                <Link href={"/events/" + e.id}>{e.name}</Link>
              </td>
              <td>{e.feeLabel || (e.fee ? "₹" + e.fee : "Free")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Refunds follow the {refunds}.</p>
    </>
  );
}

export function Policy({ page }: { page: keyof typeof policies }) {
  const email = useFest().m.settings.email;
  return (
    <section className="policy">
      <h1 className="title">{policies[page]}</h1>
      {page === "pricing" ? (
        <Pricing />
      ) : (
        <>
          <p>Last updated: 26 December 2026</p>
          {sections[page].map(([heading, text]) => (
            <article key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </article>
          ))}
        </>
      )}
      <article>
        <h2>Contact us</h2>
        <p>
          <a href={"mailto:" + email}>{email}</a>
        </p>
        <address>{address.join(", ")}</address>
      </article>
    </section>
  );
}
