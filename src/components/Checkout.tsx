import { useState } from "react";
import { useFest } from "../stores/festival";
import { A, Form, person } from "./ui";
import { available, remaining } from "./availability";
import { CheckCircle } from "lucide-react";
export function Checkout() {
  const { m, update } = useFest(),
    [step, set] = useState(1),
    [teams, change] = useState<Record<string, string[]>>({}),
    [order, O] = useState(() => crypto.randomUUID().slice(0, 8)),
    [busy, B] = useState(false),
    [method, M] = useState("UPI");
  const items = m.events.filter((e) => m.cart.includes(e.id)),
    group = items.filter((e) => e.size > 1);
  const done = m.entries.filter((r) => r.order === order);
  if (step === 5)
    return (
      <section>
        <CheckCircle color="gold" size={60} />
        <h1 className="title">Demo registration complete</h1>
        {done.map((r) => (
          <p key={r.id}>
            {r.name} · {m.events.find((e) => e.id === r.event)?.name} · ₹
            {r.amount} · {r.id}
          </p>
        ))}
        <A to="student/pass">View digital pass</A> <A to="student">Dashboard</A>
      </section>
    );
  if (!items.length)
    return (
      <section>
        <p>Your cart is empty.</p>
        <A to="register">Choose events</A>
      </section>
    );
  if (step === 6)
    return (
      <section>
        <h1>Demo payment failed</h1>
        <p>No money was charged.</p>
        <button
          onClick={() => {
            O(crypto.randomUUID().slice(0, 8));
            set(4);
          }}
        >
          Retry demo payment
        </button>
        <button onClick={() => set(3)}>Return to checkout</button>
        <A to="contact">Support</A>
      </section>
    );
  if (items.some((e) => !available(e, m)))
    return (
      <section>
        Registration unavailable.{" "}
        <button onClick={() => update({ cart: [] })}>Clear selection</button>
      </section>
    );
  const p = m.profile;
  function pay(paid: boolean) {
    B(true);
    const entries = items.map((e) => ({
      ...p,
      order,
      id: "DEMO-" + crypto.randomUUID().slice(0, 8),
      event: e.id,
      team: teams[e.id]?.[0] || "",
      members: teams[e.id]?.slice(1) || [],
      status: paid ? "Confirmed" : "Pending",
      paid,
      amount: e.fee,
      date: new Date().toISOString().slice(0, 10),
    }));
    setTimeout(() => {
      update({
        entries: [...entries, ...m.entries],
        cart: paid ? [] : m.cart,
        user: p.email,
      });
      B(false);
      set(paid ? 5 : 6);
    }, 600);
  }
  return (
    <section>
      <h1 className="title">
        {
          [
            "",
            "Participant details",
            "Team details",
            "Review registration",
            "Demo payment",
          ][step]
        }
      </h1>
      <progress value={step} max="5" /> Step {step} of 5
      <div className="split">
        <div>
          {step === 1 && (
            <Form
              fields={person}
              defaults={p}
              submit="Continue"
              save={(v) => {
                update({ profile: { ...p, ...v }, user: v.email });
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
                  limit = Math.min(e.size, remaining(e, m));
                const put = (v: string[]) => change({ ...teams, [e.id]: v });
                return (
                  <article key={e.id}>
                    <h3>
                      {e.name} · 2–{limit} people
                    </h3>
                    {values.map((s, i) => (
                      <label key={i}>
                        {i ? "Member name and demo email" : "Team name"}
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
              <p>{Object.values(p).join(" · ")}</p>
              <Form
                fields="terms"
                submit="Proceed to payment"
                save={() => set(4)}
              />
            </>
          )}
          {step === 4 && (
            <div className="panel">
              <h2>Order {order}</h2>
              <p>Simulation only. No credentials or charges.</p>
              <select
                aria-label="Payment method"
                value={method}
                onChange={(ev) => M(ev.target.value)}
              >
                {["UPI", "Debit / Credit Card", "Net Banking"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <button
                className="button"
                disabled={busy}
                onClick={() => pay(true)}
              >
                {busy ? "Processing…" : "Pay with " + method + " · Demo"}
              </button>
              <button disabled={busy} onClick={() => pay(false)}>
                Simulate failure
              </button>
            </div>
          )}
          {step > 1 && (
            <button
              disabled={busy}
              onClick={() =>
                set(step === 4 ? 3 : step === 3 && group.length ? 2 : 1)
              }
            >
              Back / Edit
            </button>
          )}
        </div>
        <article>
          <h2>Order summary</h2>
          {items.map((e) => (
            <div key={e.id}>
              <h3>
                {e.name} · ₹{e.fee}
              </h3>
              <p>{teams[e.id]?.join(" · ")}</p>
              {step < 4 && (
                <button
                  onClick={() => {
                    update({ cart: m.cart.filter((i) => i !== e.id) });
                    set(1);
                  }}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <h2>Demo total · ₹{items.reduce((n, e) => n + e.fee, 0)}</h2>
          <A to="register">Edit selection</A>
        </article>
      </div>
    </section>
  );
}
