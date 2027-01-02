import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db, useFest } from "../stores/festival";
import { ParticipantForm } from "./ParticipantForm";
import { RuleBook } from "./RuleBook";
import { validCollegeEmail } from "./college";
import { A, Form } from "./ui";
import { available, minTeam, remaining } from "./availability";
import { eventCover, retryCover } from "./catalogUtils";
import { fetchPass, newReceipt, rememberPass } from "./passes";
import { uploadProof } from "./paymentProof";

type Member = { name: string; email: string };
type Draft = {
  event: string;
  receipt: string;
  step: number;
  p: Record<string, string>;
  team: string;
  members: Member[];
  utr: string;
  proof: string;
  audience: string;
};
const draftKey = "ignite-draft";
// Paying in a UPI app can make the phone reload this tab, so the form is kept.
function readDraft(
  event: string,
  p: Record<string, string>,
  min: number,
): Draft {
  const fresh = {
    event,
    receipt: newReceipt(),
    step: 1,
    p,
    team: "",
    members: Array.from({ length: min - 1 }, () => ({ name: "", email: "" })),
    utr: "",
    proof: "",
    audience: "Internal",
  };
  try {
    const old = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    if (!old) return fresh;
    if (!old.p?.college || !validCollegeEmail(old.p.college, old.p.email))
      return { ...fresh, p: old.p || p };
    return old.event === event
      ? { ...fresh, ...old }
      : { ...fresh, p: old.p || p };
  } catch {
    return fresh;
  }
}
// The database rejects these before saving, so nothing was registered.
function rejection(error: { code?: string; message?: string }) {
  if (error.code === "23505")
    return "This UPI reference number is already used. Check the 12 digits in your payment app.";
  if (error.code !== "P0001") return "";
  return (
    {
      "Already registered":
        "This email or mobile number is already registered for this event. Open My pass on the device you used, or email the organizers for the link.",
      "Event full":
        "This event is now full, so this registration was not saved.",
      "Event unavailable":
        "Registration for this event has closed, so this registration was not saved.",
      "Fee changed":
        "The event fee has changed. Refresh this page and check the amount.",
      "Fee pending": "The fee for this event is not confirmed yet.",
      "Check payment details":
        "Check the 12-digit UPI reference number and try again.",
      "Upload the payment screenshot again":
        "The payment screenshot was not found. Choose it again.",
    }[error.message || ""] ||
    "Registration was not saved. Check your details and try again."
  );
}
export function Checkout() {
  const { m } = useFest();
  const items = m.events.filter((e) => m.cart.includes(e.id));
  if (items.length !== 1)
    return (
      <section>
        <h1 className="title">Your selection</h1>
        <p>Select an event to start your registration.</p>
        <A to="register">Choose events</A>
      </section>
    );
  return <Registration key={items[0].id} id={items[0].id} />;
}
function Registration({ id }: { id: string }) {
  const { m, update } = useFest(),
    router = useRouter(),
    event = m.events.find((e) => e.id === id)!,
    min = minTeam(event),
    [draft, setDraft] = useState(() => readDraft(id, m.profile, min)),
    [preview, setPreview] = useState(false),
    [setup, setSetup] = useState(false),
    [note, N] = useState(""),
    [uploading, setUploading] = useState(false);
  const { step, p, team, members, utr, proof, audience, receipt } = draft;
  const put = (patch: Partial<Draft>) => {
    N("");
    setDraft((d) => ({ ...d, ...patch }));
  };
  const solo = event.size === 1;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, preview]);
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {}
  }, [draft]);
  function done() {
    rememberPass(receipt);
    try {
      // Keep personal details so the next event needs less typing.
      sessionStorage.setItem(draftKey, JSON.stringify({ p }));
    } catch {}
    router.replace("/pass/" + receipt);
    update({ cart: [] });
  }
  // Finds a submission whose reply was lost, and stops before payment if the
  // database cannot issue passes yet.
  useEffect(() => {
    if (!db) return;
    let live = true;
    void fetchPass(receipt).then(({ found, failed }) => {
      if (!live) return;
      if (failed === "setup") setSetup(true);
      if (found.length) done();
    });
    return () => {
      live = false;
    };
    // Runs once for each registration attempt.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [receipt]);

  if (preview)
    return (
      <section className="receipt">
        <h1 className="title">Preview complete</h1>
        <p>No registration was submitted or saved.</p>
        <A to="events">Browse events</A>
      </section>
    );
  const cadPending = event.id === "cad-workshop" && !event.fee;
  const amount =
    event.id === "idea-hackathon" && audience === "External"
      ? 100
      : event.fee *
        (!solo && /per person/i.test(event.feeLabel || "")
          ? members.length + 1
          : 1);
  const qrMissing = amount > 0 && !event.paymentQr;
  const paused = setup
    ? "Registration is being set up."
    : cadPending
      ? "Workshop fee pending."
      : event.fee > 0 && !event.paymentQr
        ? "The organizer has not added the payment QR yet."
        : "";
  if (paused)
    return (
      <section>
        <h1 className="title">{event.name}</h1>
        <RuleBook event={event} />
        <p role="status">
          {paused} Registration is paused. Please check back before paying.
        </p>
        <A to="register">Choose another event</A>
      </section>
    );
  // A student who already reached payment can still submit; the server decides.
  if (!available(event, m) && step < 3)
    return (
      <section>
        <h1 className="title">{event.name}</h1>
        <RuleBook event={event} />
        <p>Registration is closed for this event.</p>
        <A to="register">Choose another event</A>
      </section>
    );
  const contact = " If you already paid, contact " + m.settings.email + ".";
  async function submit() {
    if (qrMissing) return;
    if (amount > 0 && !/^\d{12}$/.test(utr))
      return N("Enter the 12-digit UPI reference number.");
    if (uploading) return N("Wait for the screenshot to finish uploading.");
    if (amount > 0 && !proof)
      return N("Upload the screenshot of your successful payment.");
    if (!db) return setPreview(true);
    N("");
    let error: { code?: string; message?: string } | null = null;
    try {
      ({ error } = await db.rpc("ignite_register_pass", {
        participant: p,
        selections: [
          {
            event: id,
            team: solo || !members.length ? "" : team.trim(),
            members: solo
              ? []
              : members.map((x) => x.name.trim() + " " + x.email.trim()),
            audience,
            amount,
            utr: amount > 0 ? utr : null,
            proof: amount > 0 ? proof : null,
          },
        ],
        receipt,
      }));
    } catch {
      error = {};
    }
    if (!error) return done();
    const reason = rejection(error);
    if (reason) return N(reason + (amount > 0 ? contact : ""));
    // No clear answer. The save may still have gone through.
    const { found } = await fetchPass(receipt);
    if (found.length) return done();
    N(
      "Connection problem. Your details are kept on this page. Press the button again: it cannot register you twice." +
        (amount > 0 ? " Do not pay again." : ""),
    );
  }
  const last = amount > 0 ? "Payment" : "Review";
  const limit = Math.min(event.size || Infinity, remaining(event, m));
  return (
    <section className="checkout-flow">
      <h1 className="title">
        {
          [
            "",
            "Participant details",
            "Team details",
            amount > 0 ? "Pay and submit" : "Review registration",
          ][step]
        }
      </h1>
      <ol className="registration-steps" aria-label="Registration progress">
        {["Participant", "Team", last].map(
          (label, i) =>
            (i !== 1 || !solo) && (
              <li
                key={label}
                aria-current={i + 1 === step ? "step" : undefined}
                data-done={i + 1 < step}
              >
                {label}
              </li>
            ),
        )}
      </ol>
      <div className="split">
        <div>
          {step === 1 && (
            <ParticipantForm
              defaults={p}
              save={(v) => put({ p: { ...p, ...v }, step: solo ? 3 : 2 })}
            />
          )}
          {step === 2 && (
            <form
              className="panel team-form"
              onSubmit={(ev) => {
                ev.preventDefault();
                if (members.length + 1 < min)
                  return N("This event needs at least " + min + " people.");
                if (
                  members.length &&
                  (!team.trim() || members.some((x) => !x.name.trim()))
                )
                  return N("Fill in the team name and every member's name.");
                const emails = [p.email, ...members.map((x) => x.email)].map(
                  (x) => x.trim().toLowerCase(),
                );
                if (new Set(emails).size !== emails.length)
                  return N("Each team member needs a different email address.");
                put({ step: 3 });
              }}
            >
              {members.length > 0 ? (
                <label>
                  Team name
                  <input
                    required
                    maxLength={150}
                    autoComplete="off"
                    value={team}
                    onChange={(ev) => put({ team: ev.target.value })}
                  />
                </label>
              ) : (
                <p>
                  You can take part alone. To enter as a team, add your members.
                </p>
              )}
              <p>
                Member 1 (leader) · {p.name} · {p.email}
              </p>
              {members.map((member, i) => (
                <fieldset key={i}>
                  <legend>Member {i + 2}</legend>
                  {(["name", "email"] as const).map((k) => (
                    <label key={k}>
                      {k === "name" ? "Full name" : "Email"}
                      <input
                        required
                        type={k === "email" ? "email" : "text"}
                        pattern={
                          k === "email"
                            ? "[^\\s@]+@[^\\s@]+[.][^\\s@]+"
                            : undefined
                        }
                        title={
                          k === "email"
                            ? "Enter a full email address, for example ravi@example.com"
                            : undefined
                        }
                        maxLength={k === "email" ? 190 : 100}
                        autoComplete="off"
                        value={member[k]}
                        onChange={(ev) =>
                          put({
                            members: members.map((x, j) =>
                              i === j ? { ...x, [k]: ev.target.value } : x,
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                </fieldset>
              ))}
              {(limit > min || members.length + 1 < min) && (
                <div className="team-size">
                  <button
                    type="button"
                    disabled={members.length + 1 >= limit}
                    onClick={() =>
                      put({ members: [...members, { name: "", email: "" }] })
                    }
                  >
                    Add member
                  </button>
                  <button
                    type="button"
                    disabled={members.length + 1 <= min}
                    onClick={() => put({ members: members.slice(0, -1) })}
                  >
                    Remove member
                  </button>
                  <span>
                    {members.length + 1}
                    {Number.isFinite(limit) ? " of " + limit : ""} people
                  </span>
                </div>
              )}
              <p role="alert">{note}</p>
              <button className="button">Continue</button>
            </form>
          )}

          {step === 3 && (
            <>
              <div className="review-person">
                <h2>Check your details</h2>
                <dl>
                  {[
                    ["Name", p.name],
                    ["Email", p.email],
                    ["Mobile", p.mobile],
                    ["College", p.college],
                    ["Branch", p.branch],
                    ["Year", p.year],
                    ...(solo || !members.length
                      ? []
                      : [
                          ["Team", team],
                          ["Members", members.map((x) => x.name).join(", ")],
                        ]),
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {id === "idea-hackathon" && (
                <label>
                  Idea Hackathon affiliation
                  <select
                    value={audience}
                    onChange={(ev) =>
                      put({ audience: ev.target.value, utr: "", proof: "" })
                    }
                  >
                    <option value="Internal">Internal · Free</option>
                    <option value="External">External · ₹100</option>
                  </select>
                </label>
              )}
              {qrMissing ? (
                <p role="alert">
                  Payment QR unavailable. Please contact the organizer.
                  Registration is paused. Do not pay.
                </p>
              ) : (
                <>
                  {amount > 0 && (
                    <div className="panel payment-review">
                      <h3>Pay ₹{amount} via UPI</h3>
                      <img
                        width="260"
                        src={event.paymentQr}
                        alt={"UPI payment QR for " + event.name}
                      />
                      <a href={event.paymentQr} download={id + "-qr"}>
                        Save QR
                      </a>
                      <ol>
                        <li>
                          Scan the QR with any UPI app. On this phone, save the
                          QR and choose it from your gallery in the app.
                        </li>
                        <li>
                          Check the recipient, then pay exactly ₹{amount}.
                        </li>
                        <li>
                          Come back here, enter the 12-digit UPI reference
                          number (UTR) and upload a screenshot of the payment.
                        </li>
                      </ol>
                      <label>
                        UPI reference number (UTR)
                        <input
                          value={utr}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="12 digits"
                          onChange={(ev) =>
                            put({
                              utr: ev.target.value
                                .replace(/\D/g, "")
                                .slice(0, 12),
                            })
                          }
                        />
                      </label>
                      <label className="proof-upload">
                        Payment screenshot
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploading}
                          onChange={async (ev) => {
                            const file = ev.target.files?.[0];
                            ev.target.value = "";
                            if (!file) return;
                            setUploading(true);
                            N("");
                            try {
                              put({ proof: await uploadProof(receipt, file) });
                            } catch (e) {
                              N((e as Error).message);
                            } finally {
                              setUploading(false);
                            }
                          }}
                        />
                      </label>
                      <p role="status">
                        {uploading
                          ? "Uploading screenshot…"
                          : proof
                            ? "Screenshot attached. Choose another to replace it."
                            : "Required: upload the payment success screen showing the amount and UTR."}
                      </p>
                      <p>Never share your UPI PIN.</p>
                    </div>
                  )}
                  <p>
                    {amount > 0 || id === "idea-hackathon"
                      ? "You get your digital pass right away. It becomes valid once an organizer confirms your registration."
                      : "You get your confirmed digital pass right away."}
                  </p>
                  <p>
                    Read the{" "}
                    <a href="/terms" target="_blank">
                      Terms & Conditions
                    </a>
                    ,{" "}
                    <a href="/privacy" target="_blank">
                      Privacy Policy
                    </a>{" "}
                    and{" "}
                    <a href="/refunds" target="_blank">
                      Cancellation & Refund Policy
                    </a>{" "}
                    before you submit.
                  </p>
                  <Form
                    fields="terms"
                    submit={db ? "Submit and get pass" : "Preview submission"}
                    save={submit}
                  />
                </>
              )}
              <p role="alert">{note}</p>
            </>
          )}
          {step > 1 && (
            <button
              className="step-back"
              onClick={() => put({ step: step === 3 && !solo ? 2 : 1 })}
            >
              <ArrowLeft size={17} aria-hidden="true" /> Back and edit
            </button>
          )}
        </div>
        <article className="checkout-event">
          <img
            ref={(img) => {
              if (img?.complete && !img.naturalWidth)
                retryCover(img, event, 768);
            }}
            onError={(ev) => retryCover(ev.currentTarget, event, 768)}
            src={eventCover(event, 768)}
            alt=""
          />
          <div className="checkout-summary">
            <h2>Selected event</h2>
            <h3>{event.name}</h3>
            <RuleBook event={event} />
            <dl>
              {[
                ["Date", event.day],
                ["Time", event.time],
                ["Venue", event.venue],
                [
                  step === 3 ? "To pay" : "Entry fee",
                  step === 3
                    ? amount
                      ? "₹" + amount
                      : "Free"
                    : event.feeLabel || "₹" + event.fee,
                ],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            <Link href="/register">Choose another event</Link>
          </div>
        </article>
      </div>
    </section>
  );
}
