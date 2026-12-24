import { useState } from "react";
import { db, useFest } from "../stores/festival";
import { A, Form, person } from "./ui";
import { available, remaining } from "./availability";
export function Checkout() {
  const { m, update } = useFest(),
    [step, set] = useState(1),
    [teams, change] = useState<Record<string, string[]>>({}),
    [p, profile] = useState(m.profile),
    [receipt, finish] = useState(""),
    [note, N] = useState(""),
    [audience, setAudience] = useState("Internal");
  const items = m.events.filter((e) => m.cart.includes(e.id)),
    group = items.filter((e) => e.size !== 1);
  if (receipt)
    return (
      <section>
        <h1 className="title">
          {db ? "Registration received" : "Preview complete"}
        </h1>
        <p>
          {db
            ? "Pending organizer confirmation. Save this reference: " + receipt
            : "No registration was submitted or saved."}
        </p>
        <A to="events">Browse events</A>
      </section>
    );
  if (!items.length)
    return (
      <section>
        <h1 className="title">Your selection</h1>
        <p>Select an event to start your registration.</p>
        <A to="register">Choose events</A>
      </section>
    );
  async function submit() {
    if (items.some((e) => !available(e, m)))
      return N("An event has closed. Please edit your selection.");
    if (!db) {
      finish("preview");
      return;
    }
    const selections = items.map((e) => ({
      event: e.id,
      team: teams[e.id]?.[0] || "",
      members: teams[e.id]?.slice(1) || [],
      audience,
    }));
    try {
      const { data, error } = await db.rpc("ignite_register", {
        participant: p,
        selections,
      });
      if (error || !data)
        return N(
          "Registration could not be completed. Check availability and your details.",
        );
      finish(data);
      update({ cart: [] });
    } catch {
      N(
        "Connection interrupted. Please contact the organizers before retrying.",
      );
    }
  }
  return (
    <section>
      <h1 className="title">
        {
          ["", "Participant details", "Team details", "Review registration"][
            step
          ]
        }
      </h1>
      <ol className="registration-steps" aria-label="Registration progress">
        {["Participant", "Team", "Review"].map(
          (label, i) =>
            (i !== 1 || group.length > 0) && (
              <li
                key={label}
                aria-current={i + 1 === step ? "step" : undefined}
              >
                {label}
              </li>
            ),
        )}
      </ol>
      <div className="split">
        <div>
          {step === 1 && (
            <Form
              fields={person}
              defaults={p}
              submit="Continue"
              save={(v) => {
                profile({ ...p, ...v });
                set(group.length ? 2 : 3);
              }}
            />
          )}
          {step === 2 && (
            <form
              className="panel"
              onSubmit={(ev) => {
                ev.preventDefault();
                set(3);
              }}
            >
              <p>
                Team leader · {p.name} · {p.email}
              </p>
              {group.map((e) => {
                const values = teams[e.id] || ["", ""],
                  limit = Math.min(e.size || Infinity, remaining(e, m));
                const put = (v: string[]) => change({ ...teams, [e.id]: v });
                return (
                  <article key={e.id}>
                    <h3>
                      {e.name} ·{" "}
                      {limit === 2
                        ? "Duo"
                        : Number.isFinite(limit)
                          ? "2–" + limit + " people"
                          : "Team"}
                    </h3>
                    {values.map((s, i) => (
                      <label key={i}>
                        {i ? "Member name and email" : "Team name"}
                        <input
                          required
                          pattern={i ? ".+ .+@.+[.].+" : ".*\\S.*"}
                          value={s}
                          onChange={(ev) =>
                            put(
                              values.map((x, j) =>
                                i === j ? ev.target.value : x,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                    <button
                      type="button"
                      disabled={values.length >= limit}
                      onClick={() => put([...values, ""])}
                    >
                      Add member
                    </button>
                    <button
                      type="button"
                      disabled={values.length <= 2}
                      onClick={() => put(values.slice(0, -1))}
                    >
                      Remove member
                    </button>
                  </article>
                );
              })}
              <button className="button">Review</button>
            </form>
          )}

          {step === 3 && (
            <>
              <h2>{p.name}</h2>
              <p>{Object.values(p).slice(1).join(" · ")}</p>
              {items.some((e) => e.id === "idea-hackathon") && (
                <label>
                  Idea Hackathon affiliation
                  <select
                    value={audience}
                    onChange={(ev) => setAudience(ev.target.value)}
                  >
                    <option value="Internal">Internal · Free</option>
                    <option value="External">External · ₹100</option>
                  </select>
                </label>
              )}
              <Form
                fields="terms"
                submit={db ? "Submit registration" : "Preview submission"}
                save={submit}
              />
              <p role="alert">{note}</p>
            </>
          )}
          {step > 1 && (
            <button onClick={() => set(step === 3 && group.length ? 2 : 1)}>
              Back / Edit
            </button>
          )}
        </div>
        <article>
          <h2>Selected events</h2>
          {items.map((e) => (
            <div key={e.id}>
              <h3>{e.name}</h3>
              <p>
                {e.day} · {e.feeLabel || "₹" + e.fee}
              </p>
              <p>{teams[e.id]?.join(" · ")}</p>
              <button
                onClick={() => {
                  update({ cart: m.cart.filter((i) => i !== e.id) });
                  set(1);
                }}
              >
                Remove
              </button>
            </div>
          ))}
          <A to="register">Edit selection</A>
        </article>
      </div>
    </section>
  );
}
