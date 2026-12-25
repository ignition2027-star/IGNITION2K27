import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { db, save, useFest } from "../stores/festival";
import { Form, A, Filter, Empty, Pass } from "./ui";
import { download, options } from "./formUtils";
import type { Entry } from "../data/demo";
const names = {
  admin:
    "overview events categories registrations participants teams payments coordinators announcements certificates pass reports scanner attendance results settings",
};
export function Auth({ page }: { page: string }) {
  const router = useRouter(),
    { m } = useFest(),
    [note, N] = useState("");
  const reset = page === "reset",
    forgot = page === "forgot";
  return (
    <section className="split account">
      <div>
        <img width="330" src={m.settings.logo} alt="IGNITION" />
        <h1 className="title">
          {reset
            ? "Reset password"
            : forgot
              ? "Recover admin account"
              : "Admin login"}
        </h1>
        <Link href="/register">Register without an account</Link>
      </div>
      <div>
        <Form
          key={page}
          fields={
            forgot ? "email" : reset ? "password,confirm" : "email,password"
          }
          submit={
            forgot ? "Send reset link" : reset ? "Update password" : "Sign in"
          }
          save={async (v) => {
            if (!db) return N("Admin login is disabled in local preview.");
            try {
              if (forgot) {
                const { error } = await db.auth.resetPasswordForEmail(v.email, {
                  redirectTo: location.origin + "/auth/reset",
                });
                return N(error?.message || "If eligible, check your inbox.");
              }
              if (reset) {
                if (!m.admin) return N("Use your admin recovery link.");
                const { error } = await db.auth.updateUser({
                  password: v.password,
                });
                if (error) return N(error.message);
              } else {
                const { data, error } = await db.auth.signInWithPassword({
                  email: v.email,
                  password: v.password,
                });
                if (error) return N("Unable to sign in.");
                if (data.user.app_metadata.ignite_role !== "admin") {
                  await db.auth.signOut({ scope: "local" });
                  return N("Admin access required.");
                }
              }
              router.replace("/admin");
            } catch {
              N("Unable to connect. Please retry.");
            }
          }}
        />
        <p role="status">{note}</p>
        {forgot || reset ? (
          <Link href="/admin">Admin login</Link>
        ) : (
          <Link href="/auth/forgot">Forgot password</Link>
        )}
      </div>
    </section>
  );
}
export function Desk({ role, tab }: { role: keyof typeof names; tab: string }) {
  const { m } = useFest(),
    router = useRouter();
  const admin = m.admin;
  const [q, Q] = useState(""),
    [filter, F] = useState(""),
    [college, C] = useState(""),
    [pay, P] = useState(""),
    [page, D] = useState(0),
    [edit, E] = useState(""),
    [note, N] = useState(""),
    [reverse, R] = useState(false),
    [image, I] = useState(""),
    [scan, S] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  if (!admin) return <Auth page="login" />;
  const links = names.admin.split(" "),
    view = links.includes(tab) ? tab : "overview",
    events = m.events,
    all = m.entries;
  const event = (r: Entry) => events.find((e) => e.id === r.event);
  const opt = events.map((e) => [e.id, e.name]);
  async function change(r: Entry, patch: Partial<Entry>) {
    if (
      await save({
        entries: m.entries.map((x) => (x.id === r.id ? { ...x, ...patch } : x)),
      })
    )
      N("Registration updated");
  }
  const rows = all.filter(
    (r) =>
      (!filter || r.event === filter) &&
      (!college || college === r.college) &&
      (!pay || pay === (r.paid ? "Paid" : "Unpaid")) &&
      (view !== "teams" || r.team) &&
      JSON.stringify([r, event(r)?.name])
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (reverse) rows.reverse();
  if (view === "results")
    rows.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const metrics = [
    ["Registrations", all.length],
    ["Events", events.length],
    ["Colleges", new Set(all.map((r) => r.college)).size],
    ["Paid", "₹" + all.reduce((s, r) => s + (r.paid ? r.amount : 0), 0)],
    ["Checked in", all.filter((r) => r.attendance).length],
    ["Pending attendance", all.filter((r) => r.paid && !r.attendance).length],
    [
      "Verified passes",
      all.filter((r) => r.status === "Confirmed" && r.paid).length,
    ],
  ];
  const overview = ["dashboard", "overview", "reports"].includes(view);
  const key =
    view === "coordinators"
      ? "staff"
      : (view as "categories" | "events" | "notices");
  const collection = view === "announcements" ? "notices" : key;
  const manage =
    admin && ["events", "categories", "staff", "notices"].includes(collection);
  const records = manage ? m[collection] : [];
  const current = records.find((x) => x.id === edit);
  async function put(list: object[]) {
    if (!(await save({ [collection]: list }))) return;
    E("");
    I("");
    N("Saved");
  }
  const found = all.find((r) => r.id === scan.trim());
  const active = found?.paid && found.status === "Confirmed";
  const exportCSV = () =>
    download(
      "registrations.csv",
      [
        [
          "ID",
          "Name",
          "College",
          "Branch",
          "Event",
          "Team",
          "Amount",
          "Payment",
          "Order",
          "Date",
          "Status",
          "Attendance",
        ],
        ...rows.map((r) => [
          r.id,
          r.name,
          r.college,
          r.branch,
          event(r)?.name || "",
          r.team,
          String(r.amount),
          r.paid ? "Paid" : "Unpaid",
          r.order,
          r.date,
          r.status,
          r.attendance || "",
        ]),
      ]
        .map((line) =>
          line
            .map(
              (v) =>
                '"' +
                v.replace(/^([=+@\s-])/, "'$1").replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\n"),
    );
  return (
    <section className="desk">
      <aside>
        <h3>{role}</h3>
        {links.map((l) => (
          <Link
            key={l}
            aria-current={view === l ? "page" : undefined}
            href={"/" + role + "/" + l}
          >
            {l === "pass" ? "Digital pass" : l}
          </Link>
        ))}
        <button
          onClick={async () => {
            const result = await db?.auth.signOut({ scope: "local" });
            if (result?.error) return N(result.error.message);
            router.push("/");
          }}
        >
          Logout
        </button>
      </aside>
      <div className="work">
        <h1 className="title">{view}</h1>
        {overview && (
          <>
            <div className="metrics">
              {metrics.map(([label, value]) => (
                <article key={label}>
                  {label}
                  <b>{value}</b>
                </article>
              ))}
            </div>
            {admin &&
              ["Event", "College", "Date"].map((group) => {
                const labels = all.map((r) =>
                  group === "College"
                    ? r.college
                    : group === "Date"
                      ? r.date
                      : event(r)?.name || "Archived",
                );
                const data = Array.from(new Set(labels))
                  .sort()
                  .map((name) => ({
                    name,
                    count: labels.filter((l) => l === name).length,
                  }));
                return (
                  <article key={group}>
                    <h3>Registrations by {group}</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={data}>
                        <XAxis dataKey="name" fontSize={10} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#d71920" />
                      </BarChart>
                    </ResponsiveContainer>
                  </article>
                );
              })}
            <h2>Recent registrations & activity</h2>
          </>
        )}
        {manage ? (
          <>
            <button
              onClick={() => {
                E("new");
                I("");
              }}
            >
              + Create
            </button>
            {edit && (
              <>
                <input
                  type="file"
                  aria-label="Upload poster"
                  accept="image/png,image/jpeg"
                  onChange={(ev) => {
                    const file = ev.target.files?.[0];
                    if (!file) return;
                    if (file.size > 800000)
                      return N("Choose an image under 800 KB");
                    const reader = new FileReader();
                    reader.onload = () => I(String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                />
                {image && <img width="150" src={image} alt="Preview" />}
                <Form
                  key={edit}
                  defaults={
                    current || { fee: 0, feeLabel: "Free", size: 1, limit: 100 }
                  }
                  fields={
                    collection === "events"
                      ? "name,category,image,description,rules,fee,feeLabel,paymentQr,size,limit,deadline,day,time,venue,hidden,closed"
                      : collection === "categories"
                        ? "name,image,description,hidden"
                        : collection === "staff"
                          ? "name,email,event,role,inactive"
                          : "name,description,event,hidden"
                  }
                  options={{
                    category: m.categories.map((c) => [c.id, c.name]),
                    role: options(["Student", "Faculty"]),
                    event:
                      collection === "notices"
                        ? [["", "All students"], ...opt]
                        : opt,
                  }}
                  submit={
                    collection === "notices" ? "Preview announcement" : "Save"
                  }
                  save={(v) => {
                    if (
                      collection === "notices" &&
                      !confirm(
                        v.name +
                          " · " +
                          v.description +
                          " — Save announcement?",
                      )
                    )
                      return;
                    if (
                      collection === "events" &&
                      +v.fee > 0 &&
                      v.feeLabel === "Free"
                    )
                      v.feeLabel = "₹" + v.fee;
                    if (+v.limit && +v.size > +v.limit)
                      return N("Team size exceeds capacity");
                    const item = {
                      ...v,
                      id: current?.id || crypto.randomUUID(),
                      image: image || v.image || "/generated/machining.png",
                      ...(collection === "events"
                        ? { size: +v.size, fee: +v.fee, limit: +v.limit }
                        : {}),
                    };
                    put([item, ...records.filter((x) => x.id !== edit)]);
                  }}
                />
                <button onClick={() => E("")}>Cancel</button>
              </>
            )}
            {records.map((x) => (
              <article key={x.id}>
                <h3>{x.name}</h3>
                {"description" in x ? x.description : x.email}{" "}
                {"hidden" in x && x.hidden ? " · Draft" : ""}
                <div>
                  <button
                    onClick={() => {
                      E(x.id);
                      I("");
                      window.scrollTo(0, 0);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (
                        m.events.some((e) => e.category === x.id) ||
                        all.some((r) => r.event === x.id) ||
                        m.staff.some((s) => s.event === x.id)
                      )
                        return N("In use. Hide the item instead.");
                      if (confirm("Delete " + x.name + "?"))
                        put(records.filter((y) => y.id !== x.id));
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </>
        ) : view === "settings" ? (
          <>
            <Form
              fields="name,email,logo,closed"
              defaults={m.settings}
              submit="Save settings"
              save={async (v) => {
                if (!(await save({ settings: { ...m.settings, ...v } })))
                  return;
                N("Settings saved");
              }}
            />
            <p>Online payments disabled</p>
            <A to="admin/coordinators">Manage coordinator directory</A>{" "}
            <A to="admin/events">Configure events</A>
          </>
        ) : view === "scanner" ? (
          <article>
            <video ref={video} muted playsInline autoPlay />
            <button
              onClick={async () => {
                try {
                  const player = video.current!;
                  player.srcObject = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                  });
                  const stream = player.srcObject;
                  const stop = () =>
                    stream.getTracks().forEach((t) => t.stop());
                  const Detector = Reflect.get(window, "BarcodeDetector");
                  const detector =
                    Detector && new Detector({ formats: ["qr_code"] });
                  if (!detector) N("Camera preview only. Enter ID below.");
                  const timer = setInterval(async () => {
                    if (!player.isConnected || player.paused) {
                      stop();
                      clearInterval(timer);
                      return;
                    }
                    const codes = await detector
                      ?.detect(player)
                      .catch(() => []);
                    if (codes?.length) {
                      S(codes[0].rawValue);
                      stop();
                      clearInterval(timer);
                    }
                  }, 500);
                } catch {
                  N("Camera unavailable. Enter a registration ID.");
                }
              }}
            >
              Camera preview
            </button>
            <button onClick={() => video.current?.pause()}>Stop</button>
            <input
              placeholder="Registration ID"
              value={scan}
              onChange={(ev) => S(ev.target.value)}
            />
            {scan &&
              (active ? (
                <>
                  <p>
                    {found.name} ·{" "}
                    {found.attendance ? "Already checked in" : "Valid pass"}
                  </p>
                  {!found.attendance && (
                    <button
                      onClick={() =>
                        change(found, {
                          attendance: new Date().toLocaleString(),
                        })
                      }
                    >
                      Confirm attendance
                    </button>
                  )}
                </>
              ) : (
                "Invalid pass"
              ))}
          </article>
        ) : (
          <>
            <div className="tools" onChange={() => D(0)}>
              <input
                placeholder="Search records"
                onChange={(ev) => Q(ev.target.value)}
              />
              <Filter values={opt} label="events" value={filter} set={F} />
              <Filter
                values={options(Array.from(new Set(all.map((r) => r.college))))}
                label="colleges"
                value={college}
                set={C}
              />
              <Filter
                values={options(["Paid", "Unpaid"])}
                label="payments"
                value={pay}
                set={P}
              />
              <button onClick={() => R(!reverse)}>Reverse order</button>
              {admin && <button onClick={exportCSV}>Export CSV</button>}
            </div>
            {view === "payments" && (
              <h2>
                Paid · ₹{rows.reduce((s, r) => s + (r.paid ? r.amount : 0), 0)}
              </h2>
            )}
            {view === "results" && (
              <button
                onClick={() =>
                  alert(
                    rows
                      .map(
                        (r, i) =>
                          i +
                          1 +
                          " " +
                          r.name +
                          " " +
                          (r.score ?? "—") +
                          (r.winner ? " ★" : ""),
                      )
                      .join("\n"),
                  )
                }
              >
                Preview publication
              </button>
            )}
            {!rows.length && <Empty />}
            {rows.slice(page * 8, page * 8 + 8).map((r) => {
              const e = event(r);
              if (view === "pass")
                return r.paid && r.status === "Confirmed" ? (
                  <Pass key={r.id} r={r} />
                ) : (
                  <p key={r.id}>{e?.name} · Pass unavailable</p>
                );
              return (
                <article key={r.id}>
                  <h3>
                    {r.name} · {e?.name}
                  </h3>
                  <p>
                    {r.id} · {r.status} · {r.team || "Individual"} ·{" "}
                    {r.attendance || "Not checked in"}
                  </p>
                  <details>
                    <summary>Participant & payment details</summary>
                    {r.utr && (
                      <p>
                        UPI UTR · <strong>{r.utr}</strong> · Check ₹{r.amount}{" "}
                        in the receiving account before confirming.
                      </p>
                    )}
                    {r.feeLabel} {r.audience} · {r.email} · {r.college} ·{" "}
                    {r.branch} · {r.mobile}
                    <p>
                      Leader / participant · {r.name} {r.members.join(", ")}
                    </p>
                    {r.order} ·{" "}
                    {r.event === "cad-workshop" && !r.amount
                      ? "Fee pending"
                      : "₹" + r.amount}{" "}
                    · {r.date} · {r.paid ? "Paid" : "Unpaid"}
                  </details>
                  {view === "payments" && (
                    <>
                      <p>
                        {r.order} ·{" "}
                        {r.event === "cad-workshop" && !r.amount
                          ? "Fee pending"
                          : "₹" + r.amount}{" "}
                        · {r.date} · {r.paid ? "Paid" : "Unpaid"}
                      </p>
                      {r.paid && (
                        <button
                          onClick={() =>
                            download(
                              r.id + ".txt",
                              [
                                "Registration receipt",
                                r.order,
                                r.name,
                                e?.name,
                                r.date,
                                "₹" + r.amount,
                              ].join("\n"),
                            )
                          }
                        >
                          Download receipt
                        </button>
                      )}
                    </>
                  )}
                  {view === "registrations" && (
                    <select
                      aria-label="Registration status (Confirmed marks payment received)"
                      value={r.status}
                      onChange={(ev) => {
                        const status = ev.target.value;
                        if (
                          status === "Confirmed" &&
                          r.utr &&
                          !confirm(
                            "Verified ₹" +
                              r.amount +
                              " received for UTR " +
                              r.utr +
                              "?",
                          )
                        )
                          return;
                        let amount = r.amount;
                        if (
                          status === "Confirmed" &&
                          r.event === "cad-workshop" &&
                          !r.amount
                        ) {
                          const input = prompt(
                            "Enter the confirmed CAD workshop fee in rupees",
                          );
                          if (
                            !input?.trim() ||
                            !Number.isSafeInteger(+input) ||
                            +input <= 0
                          )
                            return;
                          amount = +input;
                        }
                        void change(r, {
                          status,
                          amount,
                          paid: status === "Confirmed",
                        });
                      }}
                    >
                      {["Confirmed", "Pending", "Cancelled"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  )}
                  {view === "attendance" && (
                    <button
                      disabled={
                        !!r.attendance || !r.paid || r.status !== "Confirmed"
                      }
                      onClick={() =>
                        change(r, { attendance: new Date().toLocaleString() })
                      }
                    >
                      Check in
                    </button>
                  )}
                  {view === "results" && (
                    <Form
                      fields="round,score,winner"
                      defaults={{
                        round: r.round || "Final",
                        score: String(r.score ?? 0),
                        winner: r.winner ? "Winner" : "Participant",
                      }}
                      options={{ winner: options(["Participant", "Winner"]) }}
                      submit="Save score"
                      save={(v) => {
                        if (!Number.isFinite(+v.score))
                          return N("Enter a numeric score");
                        change(r, {
                          round: v.round,
                          score: +v.score,
                          winner: v.winner === "Winner",
                        });
                      }}
                    />
                  )}
                  {view === "certificates" && (
                    <>
                      {admin &&
                        ["Participation", "Winner"].map((t) => (
                          <button
                            key={t}
                            disabled={
                              !r.attendance || (t === "Winner" && !r.winner)
                            }
                            onClick={() => change(r, { certificate: t })}
                          >
                            Generate {t}
                          </button>
                        ))}
                      {r.certificate ? (
                        <Pass r={r} cert />
                      ) : (
                        "Certificate pending"
                      )}
                    </>
                  )}
                </article>
              );
            })}
            <button disabled={!page} onClick={() => D(page - 1)}>
              Previous
            </button>{" "}
            {page + 1}{" "}
            <button
              disabled={(page + 1) * 8 >= rows.length}
              onClick={() => D(page + 1)}
            >
              Next
            </button>
          </>
        )}
        {note && (
          <p className="feedback" role="status">
            {note}
          </p>
        )}
      </div>
    </section>
  );
}
