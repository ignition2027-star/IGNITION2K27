import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Ticket } from "lucide-react";
import { useFest } from "../stores/festival";
import { A, Pass } from "./ui";
import {
  fetchPass,
  forgetPass,
  type PassEntry,
  receiptPattern,
  savedPasses,
} from "./passes";

type Loaded = { receipt: string; entry: PassEntry };

export function StudentPass({ receipt }: { receipt?: string }) {
  const { m } = useFest(),
    router = useRouter();
  const [passes, setPasses] = useState<Loaded[] | null>(null),
    [failed, setFailed] = useState(""),
    [reference, setReference] = useState(""),
    [note, N] = useState("");
  const refresh = useCallback(async () => {
    const receipts = receipt ? [receipt] : savedPasses();
    const results = await Promise.all(receipts.map(fetchPass));
    const problem = results.find((r) => r.failed)?.failed || "";
    setFailed(problem);
    // A dropped connection keeps the passes already on screen.
    if (!problem || results.some((r) => r.found.length))
      setPasses(
        results.flatMap((r, i) =>
          r.found.map((entry) => ({ receipt: receipts[i], entry })),
        ),
      );
    else setPasses((old) => old ?? []);
  }, [receipt]);
  useEffect(() => {
    const start = setTimeout(refresh, 0);
    // Shows the confirmed pass when the student comes back to this page.
    const seen = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", seen);
    return () => {
      clearTimeout(start);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [refresh]);

  return (
    <section className="student-pass">
      <h1 className="title">
        {receipt ? "Your digital pass" : "My digital passes"}
      </h1>
      {!receipt && (
        <p className="lead">
          Show the QR on your pass at the event entrance. Keep a downloaded copy
          on your phone.
        </p>
      )}
      {!passes && <p role="status">Loading pass…</p>}
      {failed && (
        <p role="alert">
          {failed === "setup"
            ? "Digital passes are not available yet. Please check back later."
            : "Could not reach the festival server. Check your connection and refresh."}
        </p>
      )}
      {passes?.map(({ receipt: ref, entry }) => (
        <div key={entry.id}>
          <PassStatus entry={entry} email={m.settings.email} />
          <Pass
            r={entry}
            link={ref}
            onRemove={
              receipt
                ? undefined
                : () => {
                    if (
                      !confirm(
                        "Remove this pass from this device? Copy the pass link first if you still need it.",
                      )
                    )
                      return;
                    forgetPass(ref);
                    setPasses(passes.filter((x) => x.receipt !== ref));
                  }
            }
          />
        </div>
      ))}
      {passes && passes.length > 0 && (
        <button onClick={refresh}>Refresh status</button>
      )}
      {passes && !passes.length && !failed && (
        <div className="pass-empty" role="status">
          <Ticket size={38} aria-hidden="true" />
          <h2>{receipt ? "Pass not found" : "No passes on this device yet"}</h2>
          <p>
            {receipt
              ? "No registration matches this link. Check that you copied all of it."
              : "After you register for an event, its digital pass appears here."}
          </p>
          <A to="register">Register for an event</A>
        </div>
      )}
      {(!receipt || (passes && !passes.length)) && (
        <form
          className="panel pass-lookup"
          onSubmit={(ev) => {
            ev.preventDefault();
            const found = reference.match(receiptPattern)?.[0];
            if (!found)
              return N("Paste the full pass link you got after registering.");
            router.push("/pass/" + found.toLowerCase());
          }}
        >
          <label>
            Registered on another device? Paste your pass link
            <input
              value={reference}
              autoComplete="off"
              onChange={(ev) => {
                setReference(ev.target.value);
                N("");
              }}
            />
          </label>
          <button>Open pass</button>
          <p role="alert">{note}</p>
          <p>
            Lost the link? Email{" "}
            <a href={"mailto:" + m.settings.email}>{m.settings.email}</a> from
            your registered address.
          </p>
        </form>
      )}
      {passes && passes.length > 0 && (
        <A to="register">Register for another event</A>
      )}
    </section>
  );
}

function PassStatus({ entry, email }: { entry: PassEntry; email: string }) {
  if (entry.status === "Cancelled")
    return (
      <p className="pass-note" role="status">
        This registration was cancelled. Questions? Email{" "}
        <a href={"mailto:" + email}>{email}</a>.
      </p>
    );
  if (entry.status === "Confirmed" && entry.paid)
    return (
      <p className="pass-note" data-state="Confirmed" role="status">
        {entry.attendance
          ? "You are checked in. Enjoy the event."
          : "You are registered. Show this pass at the event entrance."}
      </p>
    );
  return (
    <p className="pass-note" role="status">
      {entry.amount
        ? `Organizers are checking your ₹${entry.amount} payment. `
        : "Organizers are checking your registration. "}
      Your pass is saved now and becomes valid once they confirm it. The QR
      stays the same.
    </p>
  );
}
