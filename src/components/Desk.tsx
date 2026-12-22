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
import { useFest } from "../stores/festival";
import {
  Form,
  A,
  Filter,
  options,
  empty,
  person,
  Pass,
  download,
  type Fields,
} from "./ui";
import type { Entry, Model } from "../data/demo";
const names = {
  student: "dashboard events teams payments pass certificates profile",
  admin:
    "overview events categories registrations participants teams payments coordinators announcements certificates reports settings",
  coordinator: "overview scanner attendance results",
};
export function Auth({ page }: { page: string }) {
  const { m, update } = useFest(),
    router = useRouter(),
    [note, N] = useState("");
  const student = !["admin", "coordinator"].includes(page),
    reset = page === "reset",
    forgot = page === "forgot",
    signup = page === "signup";
  const email =
    page === "admin"
      ? "admin@example.test"
      : page === "coordinator"
        ? m.staff[0]?.email
        : localStorage.getItem("demoEmail") || m.profile.email;
  return (
    <section className="split">
      <div>
        <img width="330" src={m.settings.logo} alt="IGNITION" />
        <h1 className="title">
          {student ? "Student" : page}{" "}
          {signup
            ? "Sign up"
            : forgot
              ? "Forgot password"
              : reset
                ? "Reset password"
                : "Login"}
        </h1>
        <p>Demo only · Use fictional details. No password is stored.</p>
        <p>{email} / ignition27</p>
        {student && (
          <>
            <Link href="/auth/login">Login</Link> ·{" "}
            <Link href="/auth/signup">Sign up</Link> ·{" "}
            <Link href="/auth/forgot">Forgot password</Link>
          </>
        )}
      </div>
      <div>
        <Form
          key={page}
          fields={
            signup
              ? person + ",password,confirm,terms"
              : reset
                ? "password,confirm"
                : forgot
                  ? "email"
                  : "email,password,remember"
          }
          defaults={signup || reset ? {} : { email }}
          submit={
            forgot
              ? "Send reset link"
              : reset
                ? "Reset password"
                : signup
                  ? "Sign up"
                  : "Login"
          }
          save={async (v) => {
            await new Promise((resolve) => setTimeout(resolve, 250));
            if (forgot) return N("Demo link ready. No email sent.");
            if (reset) return N("Password reset simulated.");
            if (!signup && v.password !== "ignition27")
              return N("Access denied. Use the demo credentials.");
            if (!student) {
              const crew = m.staff.find(
                (s) => s.email === v.email && !s.inactive,
              );
              if (page === "admin" ? v.email !== email : !crew)
                return N("Access denied");
              update(page === "admin" ? { admin: true } : { crew: crew!.id });
              router.push("/" + page);
              return;
            }
            if (
              !signup &&
              v.email !== m.profile.email &&
              v.email !== "student@example.test"
            )
              return N("Use the demo account or sign up first.");
            if (v.remember) localStorage.setItem("demoEmail", v.email);
            else localStorage.removeItem("demoEmail");
            update({
              user: v.email,
              profile: signup
                ? {
                    name: v.name,
                    email: v.email,
                    college: v.college,
                    branch: v.branch,
                    year: v.year,
                    mobile: v.mobile,
                  }
                : { ...m.profile, email: v.email },
            });
            router.push("/student");
          }}
        />
        <p role="status">{note}</p>
        {note && forgot && <A to="auth/reset">Open demo link</A>}
        {note && reset && <A to="auth/login">Login</A>}
      </div>
    </section>
  );
}
export function Desk({ role, tab }: { role: keyof typeof names; tab: string }) {
  const { m, update } = useFest(),
    router = useRouter();
  const student = role === "student",
    admin = role === "admin",
    crew = m.staff.find((x) => x.id === m.crew && !x.inactive);
  const [q, Q] = useState(""),
    [filter, F] = useState(""),
    [college, C] = useState(""),
    [pay, P] = useState(""),
    [page, D] = useState(0),
    [edit, E] = useState(""),
    [note, N] = useState(""),
    [reverse, R] = useState(false),
    [image, I] = useState(""),
    [preview, V] = useState(""),
    [scan, S] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  if (student ? !m.user : admin ? !m.admin : !crew)
    return <Auth page={student ? "login" : role} />;
  const links = names[role].split(" "),
    view = tab || links[0];
  const events = m.events.filter(
    (e) => admin || student || crew?.event === e.id,
  );
  const event = (r: Entry) => events.find((e) => e.id === r.event);
  const all = m.entries.filter((r) =>
    student ? r.email === m.user : admin || r.event === crew?.event,
  );
  const opt = events.map((e) => [e.id, e.name]);
  function change(r: Entry, patch: Partial<Entry>) {
    update({
      entries: m.entries.map((x) => (x.id === r.id ? { ...x, ...patch } : x)),
    });
    N("Demo record updated");
  }
  const rows = all.filter(
    (r) =>
      (!filter || r.event === filter) &&
      (!college || college === r.college) &&
      (!pay || pay === (r.paid ? "Paid" : "Failed")) &&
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
    [
      "Events",
      student
        ? new Set(all.filter((r) => r.paid).map((r) => r.event)).size
        : events.length,
    ],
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
  function put(list: object[]) {
    update({ [collection]: list });
    E("");
    I("");
    N("Saved");
  }
  const found = all.find((r) => r.id === scan.trim());
  const active = found?.paid && found.status === "Confirmed";
  const exportCSV = () =>
    download(
      "demo.csv",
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
          r.paid ? "Paid" : "Failed",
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
          onClick={() => {
            update(
              student ? { user: "" } : admin ? { admin: false } : { crew: "" },
            );
            router.push("/");
          }}
        >
          Logout
        </button>
      </aside>
      <div className="work">
        <h1 className="title">
          {student && overview ? "Welcome, " + m.profile.name : view}
        </h1>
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
            {student && (
              <>
                <A to="register">Add events</A>{" "}
                <A to="student/pass">Digital pass</A>
                {m.settings.alerts &&
                  m.notices
                    .filter(
                      (n) =>
                        !n.hidden &&
                        (!n.event || all.some((r) => r.event === n.event)),
                    )
                    .map((n) => (
                      <article key={n.id}>
                        <h3>{n.name}</h3>
                        {n.description}
                      </article>
                    ))}
              </>
            )}
            {!admin &&
              events
                .filter((e) => !student || all.some((r) => r.event === e.id))
                .map((e) => (
                  <p key={e.id}>
                    {e.name} · {e.day} Jan · {e.time || "Time TBA"} ·{" "}
                    {e.venue || "Venue TBA"}
                  </p>
                ))}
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
                  defaults={current || { fee: 100, size: 1, limit: 100 }}
                  fields={
                    collection === "events"
                      ? "name,category,image,description,rules,fee,size,limit,deadline,day,time,venue,hidden,closed"
                      : collection === "categories"
                        ? "name,image,description,hidden"
                        : collection === "staff"
                          ? "name,email,event,role,results,inactive"
                          : "name,description,event,hidden"
                  }
                  options={{
                    category: m.categories.map((c) => [c.id, c.name]),
                    day: options(["07", "08"]),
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
                    if (+v.size > +v.limit)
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
        ) : view === "profile" ? (
          <>
            <Form
              fields={person}
              defaults={m.profile}
              submit="Update profile"
              save={(v) => {
                update({
                  profile: { ...m.profile, ...v },
                  user: v.email,
                  entries: m.entries.map((r) =>
                    r.email === m.user ? { ...r, ...v } : r,
                  ),
                });
                N("Profile updated");
              }}
            />
            <Form
              fields="alerts"
              defaults={m.settings}
              submit="Save preferences"
              save={(v) =>
                update({
                  settings: { ...m.settings, alerts: Boolean(v.alerts) },
                })
              }
            />
            <A to="auth/reset">Change password</A>
          </>
        ) : view === "settings" ? (
          <>
            <Form
              fields="name,email,logo,closed"
              defaults={m.settings}
              submit="Save settings"
              save={(v) => {
                update({ settings: { ...m.settings, ...v } });
                N("Settings saved");
              }}
            />
            <p>Payment gateway · Disabled in demo</p>
            <A to="admin/coordinators">Manage roles</A>{" "}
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
                  N("Camera unavailable. Enter a demo ID.");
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
                    {found.attendance
                      ? "Already checked in"
                      : "Valid demo pass"}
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
        ) : view === "results" && !crew?.results ? (
          <p>Access denied</p>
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
                values={options(["Paid", "Failed"])}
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
            {!rows.length && empty}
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
                    {r.email} · {r.college} · {r.branch} · {r.mobile}
                    <p>
                      Leader / participant · {r.name} {r.members.join(", ")}
                    </p>
                    {r.order} · ₹{r.amount} · {r.date} ·{" "}
                    {r.paid ? "Paid" : "Failed"}
                  </details>
                  {view === "payments" && (
                    <>
                      <p>
                        {r.order} · ₹{r.amount} · {r.date} ·{" "}
                        {r.paid ? "Paid" : "Failed"}
                      </p>
                      {r.paid && (
                        <button
                          onClick={() =>
                            download(
                              r.id + ".txt",
                              [
                                "DEMO receipt",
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
                  {view === "events" && (
                    <>
                      <p>
                        {e?.day} January · {e?.time || "Time TBA"}
                      </p>
                      <A to={"events/" + e?.id}>View details</A>{" "}
                      <A to="student/pass">View pass</A>
                    </>
                  )}
                  {view === "registrations" && (
                    <select
                      aria-label="Registration status"
                      value={r.status}
                      onChange={(ev) => change(r, { status: ev.target.value })}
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
