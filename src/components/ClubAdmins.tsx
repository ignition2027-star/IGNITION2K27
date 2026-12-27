import { useState } from "react";
import { call, useFest } from "../stores/festival";
import { clubName } from "./catalogUtils";
import { Empty, Form } from "./ui";
import type { ClubAdmin, Entry } from "../data/demo";

const when = (at: string) =>
  new Date(at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

function accessState(a: ClubAdmin) {
  if (!a.active) return "Paused";
  if (!a.login) return "Login not created";
  return a.lastSignIn
    ? "Last sign-in " + when(a.lastSignIn)
    : "Has not signed in";
}

/** Main admin only: who can open each club's dashboard. */
export function ClubAdmins({ say }: { say: (note: string) => void }) {
  const { m } = useFest();
  const [round, next] = useState(0);
  const put = (a: Pick<ClubAdmin, "email" | "name" | "club">, on: boolean) =>
    call("ignite_set_club_admin", {
      admin_email: a.email,
      admin_name: a.name,
      admin_club: a.club,
      enabled: on,
    });
  return (
    <>
      <Form
        key={round}
        fields="name,email,category"
        options={{ category: m.categories.map((c) => [c.id, clubName(c)]) }}
        submit="Give access"
        save={async (v) => {
          const email = v.email.toLowerCase();
          const now = m.access.find((a) => a.email === email);
          if (
            now &&
            now.club !== v.category &&
            !confirm(email + " manages another club. Move them to this one?")
          )
            return;
          if (!(await put({ ...v, email, club: v.category } as never, true)))
            return;
          next(round + 1);
          say(
            "Access given to " +
              email +
              ". If their login is not created yet, follow the steps below.",
          );
        }}
      />
      <details className="access-help">
        <summary>How to create a login for a club admin</summary>
        <ol>
          <li>
            In Supabase, open Authentication, then Users, then Add user and
            Create new user.
          </li>
          <li>
            Enter the same email as above and a temporary password. Turn on Auto
            Confirm User.
          </li>
          <li>
            Ask the club admin to sign in here and set their own password under
            Password.
          </li>
        </ol>
      </details>
      {m.categories.map((c) => {
        const admins = m.access.filter((a) => a.club === c.id);
        return (
          <article key={c.id}>
            <h3>{clubName(c)}</h3>
            {!admins.length && <p>No admin yet.</p>}
            {admins.map((a) => (
              <div className="access-row" key={a.email}>
                <p>
                  <strong>{a.name}</strong>
                  <br />
                  {a.email}
                </p>
                <p className="record-meta">
                  <span
                    data-state={
                      !a.active ? "" : a.login ? "Open" : "Fee pending"
                    }
                  >
                    {accessState(a)}
                  </span>
                </p>
                <div className="record-actions">
                  <button
                    onClick={async () => {
                      if (await put(a, !a.active))
                        say(a.active ? "Access paused" : "Access turned on");
                    }}
                  >
                    {a.active ? "Pause access" : "Turn on access"}
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm("Remove " + a.email + " from this club?"))
                        return;
                      if (
                        await call("ignite_remove_club_admin", {
                          admin_email: a.email,
                        })
                      )
                        say("Access removed");
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
}

/** Totals for each club on the main admin overview. */
export function ClubTotals() {
  const { m } = useFest();
  const club = new Map(m.events.map((e) => [e.id, e.category]));
  const sum = (list: Entry[], f: (r: Entry) => number) =>
    list.reduce((s, r) => s + f(r), 0);
  return (
    <div className="club-totals" tabIndex={0} role="region" aria-label="Clubs">
      <table>
        <thead>
          <tr>
            {[
              "Club",
              "Admin",
              "Registrations",
              "To confirm",
              "Paid",
              "Checked in",
            ].map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.categories.map((c) => {
            const list = m.entries.filter(
              (r) => club.get(r.event) === c.id && r.status !== "Cancelled",
            );
            return (
              <tr key={c.id}>
                <th scope="row">{clubName(c)}</th>
                <td data-label="Admin">
                  {m.access
                    .filter((a) => a.club === c.id && a.active)
                    .map((a) => a.name)
                    .join(", ") || "Not set"}
                </td>
                <td data-label="Registrations">{list.length}</td>
                <td data-label="To confirm">
                  {sum(list, (r) => +(r.status === "Pending"))}
                </td>
                <td data-label="Paid">
                  ₹{sum(list, (r) => (r.paid ? r.amount : 0))}
                </td>
                <td data-label="Checked in">
                  {sum(list, (r) => +!!r.attendance)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Who changed what, newest first. Club admins receive only their own club's rows. */
export function Activity() {
  const { m } = useFest();
  if (!m.activity.length) return <Empty />;
  return (
    <ul className="activity">
      {m.activity.map((a) => {
        const club = m.categories.find((c) => c.id === a.club);
        return (
          <li key={a.id}>
            <strong>{a.action}</strong>
            {a.detail && <span>{a.detail}</span>}
            <small>
              {when(a.at)} · {a.actor}
              {m.admin && club && " · " + clubName(club)}
            </small>
          </li>
        );
      })}
    </ul>
  );
}
