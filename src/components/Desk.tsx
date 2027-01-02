import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  Award,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  Contact,
  FileText,
  Gauge,
  IndianRupee,
  KeyRound,
  Layers,
  Lock,
  LockOpen,
  LogOut,
  Megaphone,
  Menu,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  ScanLine,
  Settings,
  ShieldUser,
  SlidersHorizontal,
  Ticket,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  db,
  refreshDesk,
  saveEntry,
  saveItem,
  saveStaff,
  useFest,
} from "../stores/festival";
import { Activity, ClubAdmins, ClubTotals } from "./ClubAdmins";
import { clubName, eventCover, retryCover } from "./catalogUtils";
import { Form, A, Filter, Empty, Pass } from "./ui";
import { preparePoster, uploadPoster, type Poster } from "./posterUpload";
import { RuleBook } from "./RuleBook";
import { ruleBookClub } from "./ruleBookStorage";
import { RuleBookEditor } from "./RuleBookEditor";
import { isValid, passLink } from "./passes";
import { openProof } from "./paymentProof";
import { download, options } from "./formUtils";
import { closedReason, minTeam, registrationLabel } from "./availability";
import type { Contest, Entry, Staff } from "../data/demo";
// Each group is a heading in the menu, then the sections under it.
const sections = {
  main: [
    ["Home", "overview reports activity"],
    ["Festival", "events categories announcements coordinators"],
    ["Registrations", "registrations participants teams payments pass"],
    ["Event day", "scanner attendance results certificates"],
    ["Admin", "access settings password"],
  ],
  club: [
    ["Home", "overview reports activity"],
    ["Club", "events announcements"],
    ["Registrations", "registrations teams payments"],
    ["Event day", "scanner attendance results certificates"],
    ["Account", "password"],
  ],
};
// Always in reach at the bottom of a phone. The rest is in the menu sheet.
const quick = ["overview", "registrations", "payments", "scanner"];
const icons: Record<string, LucideIcon> = {
  overview: Gauge,
  reports: FileText,
  activity: ActivityIcon,
  events: CalendarDays,
  categories: Layers,
  announcements: Megaphone,
  coordinators: Contact,
  registrations: ClipboardList,
  participants: Users,
  teams: UsersRound,
  payments: IndianRupee,
  pass: Ticket,
  scanner: ScanLine,
  attendance: UserCheck,
  results: Trophy,
  certificates: Award,
  access: ShieldUser,
  settings: Settings,
  password: KeyRound,
};
const titles: Record<string, string> = {
  pass: "Digital pass",
  access: "Club admins",
};
const title = (section: string) =>
  titles[section] || section[0].toUpperCase() + section.slice(1);
// Keep the public fee text in step when only the amount was edited.
function feeLabel(fee: number, label: string, before?: Contest) {
  if (/^(free|₹\s*\d+)$/i.test(label)) return fee ? "₹" + fee : "Free";
  if (before?.fee && fee && before.fee !== fee && label === before.feeLabel)
    return label.replace("₹" + before.fee, "₹" + fee);
  return label;
}
export function Auth({ page }: { page: string }) {
  const router = useRouter(),
    { m, authNote } = useFest(),
    [note, N] = useState("");
  const reset = page === "reset",
    forgot = page === "forgot",
    signedIn = m.admin || !!m.club;
  useEffect(() => {
    if (page === "login" && signedIn) router.replace("/admin");
  }, [page, signedIn, router]);
  if (page === "login" && signedIn)
    return <section role="status">Opening dashboard…</section>;
  return (
    <section className="account">
      <div className="account-head">
        <img width="240" src={m.settings.logo} alt="IGNITION" />
        <h1 className="title">
          {reset
            ? "Reset password"
            : forgot
              ? "Recover admin account"
              : "Admin login"}
        </h1>
        <p>
          {reset
            ? "Choose a new password for your dashboard."
            : forgot
              ? "Enter your admin email and we will send a reset link."
              : "For the main admin and club admins."}
        </p>
      </div>
      <div className="account-card">
        <Form
          key={page}
          fields={
            forgot ? "email" : reset ? "password,confirm" : "email,password"
          }
          submit={
            forgot ? "Send reset link" : reset ? "Update password" : "Sign in"
          }
          save={async (v) => {
            N("");
            useFest.setState({ authNote: "" });
            if (!db) return N("Admin login is disabled in local preview.");
            try {
              if (forgot) {
                const { error } = await db.auth.resetPasswordForEmail(v.email, {
                  redirectTo: location.origin + "/auth/reset",
                });
                return N(error?.message || "If eligible, check your inbox.");
              }
              if (reset) {
                if (!signedIn) return N("Use your admin recovery link.");
                const { error } = await db.auth.updateUser({
                  password: v.password,
                });
                if (error) return N(error.message);
              } else {
                const { error } = await db.auth.signInWithPassword({
                  email: v.email,
                  password: v.password,
                });
                if (error)
                  return N(
                    error.status === 429
                      ? "Too many attempts. Please wait before signing in again."
                      : error.code === "invalid_credentials"
                        ? "Check your email and password or use Forgot password."
                        : "Sign-in failed. Check your connection and try again.",
                  );
              }
              if (reset) router.replace("/admin");
            } catch {
              N("Unable to connect. Please retry.");
            }
          }}
        />
        <p role="status">{note || (page === "login" && authNote)}</p>
        {forgot || reset ? (
          <Link href="/admin">Back to admin login</Link>
        ) : (
          <Link href="/auth/forgot">Forgot password?</Link>
        )}
      </div>
      <p className="account-foot">
        Student? No account is needed.{" "}
        <Link href="/register">Register for an event</Link>
      </p>
    </section>
  );
}
// Opens the student's payment screenshot in a new tab through a short-lived link.
function ProofButton({ path }: { path: string }) {
  const [note, setNote] = useState("");
  return (
    <p className="entry-proof">
      <button
        type="button"
        onClick={async () => {
          // Opened first so phones do not block it as a pop-up.
          const tab = window.open("", "_blank");
          setNote("");
          try {
            const url = await openProof(path);
            if (tab) tab.location.href = url;
            else window.location.href = url;
          } catch (e) {
            tab?.close();
            setNote((e as Error).message);
          }
        }}
      >
        View payment screenshot
      </button>
      {note && <span role="alert"> {note}</span>}
    </p>
  );
}
/** Label and value pairs. Empty values are left out. */
function Facts({ list }: { list: string[][] }) {
  return (
    <dl className="entry-facts">
      {list
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}
/** Registrations counted by one detail, largest first. */
function Bars({
  name,
  labels,
  byLabel = false,
}: {
  name: string;
  labels: string[];
  byLabel?: boolean;
}) {
  const count = new Map<string, number>();
  for (const label of labels) count.set(label, (count.get(label) ?? 0) + 1);
  const rows = Array.from(count).sort((a, b) =>
    byLabel ? a[0].localeCompare(b[0]) : b[1] - a[1],
  );
  const shown = byLabel ? rows.slice(-8) : rows.slice(0, 8);
  const top = Math.max(...count.values(), 1);
  return (
    <article>
      <h3>By {name}</h3>
      {!rows.length && <p>No registrations yet.</p>}
      <ul className="bars">
        {shown.map(([label, n]) => (
          <li key={label}>
            <span>{label}</span>
            <b>{n}</b>
            <i style={{ width: (n / top) * 100 + "%" }} />
          </li>
        ))}
      </ul>
      {rows.length > shown.length && (
        <p>
          Showing {shown.length} of {rows.length}. Export the CSV for all.
        </p>
      )}
    </article>
  );
}
export function Desk({ role, tab }: { role: string; tab: string }) {
  const { m } = useFest(),
    router = useRouter();
  const admin = m.admin,
    allowed = admin || !!m.club;
  const [q, Q] = useState(""),
    [filter, F] = useState(""),
    [college, C] = useState(""),
    [pay, P] = useState(""),
    [page, D] = useState(0),
    [edit, E] = useState(""),
    [note, N] = useState(""),
    [reverse, R] = useState(false),
    [image, I] = useState(""),
    [scan, S] = useState(""),
    [club, U] = useState(""),
    [checked, H] = useState(""),
    [tools, T] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLParagraphElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  // The chosen poster, still being prepared until this settles.
  const poster = useRef<Promise<Poster>>(null);
  const clearPoster = () => {
    I("");
    poster.current = null;
  };
  const code = scan.trim().toLowerCase();
  const found = m.entries.find((r) =>
    [r.id.toLowerCase(), r.id.slice(4).toLowerCase()].includes(code),
  );
  useEffect(() => {
    if (!allowed) return;
    // Other admins and new students change the list while this tab is away.
    const seen = () =>
      document.visibilityState === "visible" && void refreshDesk();
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, [allowed]);
  const unknown = /^(ign-)?[0-9a-f]{8}(-[0-9a-f-]{27})?$/.test(code) && !found;
  useEffect(() => {
    if (!unknown || checked === code) return;
    // The student may have registered after this list was loaded.
    let live = true;
    void refreshDesk().then(() => live && H(code));
    return () => {
      live = false;
    };
  }, [unknown, checked, code]);
  const menu = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // The menu scrolls on its own, so keep the open section in view.
    const link = menu.current?.querySelector("[aria-current]");
    if (!menu.current || !link) return;
    const box = menu.current.getBoundingClientRect(),
      at = link.getBoundingClientRect();
    if (at.bottom > box.bottom)
      menu.current.scrollTop += at.top - box.top - box.height / 2;
  }, [allowed, tab]);
  if (!allowed) return <Auth page="login" />;
  const groups = sections[admin ? "main" : "club"],
    links = groups.flatMap(([, list]) => list.split(" ")),
    view = links.includes(tab) ? tab : "overview",
    clubs = m.categories.map((c) => [c.id, clubName(c)]),
    events = admin ? m.events : m.events.filter((e) => e.category === m.club),
    all = m.entries;
  const event = (r: Entry) => events.find((e) => e.id === r.event);
  const opt = events.map((e) => [e.id, e.name]);
  async function change(r: Entry, patch: object) {
    N("");
    if (await saveEntry(r.id, patch)) N("Registration updated");
    // Another admin may have changed it first, so show the current state.
    else void refreshDesk();
  }
  const rows = all.filter(
    (r) =>
      (!filter || r.event === filter) &&
      (!club || event(r)?.category === club) &&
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
  const metrics: [string, string | number, LucideIcon][] = [
    ["Registrations", all.length, ClipboardList],
    ["To confirm", all.filter((r) => r.status === "Pending").length, FileText],
    [
      "Paid",
      "₹" + all.reduce((s, r) => s + (r.paid ? r.amount : 0), 0),
      IndianRupee,
    ],
    [
      "Verified passes",
      all.filter((r) => r.status === "Confirmed" && r.paid).length,
      BadgeCheck,
    ],
    ["Checked in", all.filter((r) => r.attendance).length, UserCheck],
    [
      "Pending attendance",
      all.filter((r) => r.paid && !r.attendance).length,
      QrCode,
    ],
    ["Events", events.length, CalendarDays],
    ["Colleges", new Set(all.map((r) => r.college)).size, Users],
  ];
  const overview = ["dashboard", "overview", "reports"].includes(view);
  const key =
    view === "coordinators"
      ? "staff"
      : (view as "categories" | "events" | "notices");
  const collection = view === "announcements" ? "notices" : key;
  const manage = ["events", "categories", "staff", "notices"].includes(
    collection,
  );
  const records = !manage
    ? []
    : admin
      ? m[collection]
      : collection === "events"
        ? events
        : m.notices.filter((n) => events.some((e) => e.id === n.event));
  const mayCreate = admin || collection === "notices";
  const current = records.find((x) => x.id === edit);
  const currentEvent =
    collection === "events" && events.find((e) => e.id === edit);
  const shown = records.filter((x) =>
    x.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const qrMissing = events.filter(
    (e) => registrationLabel(e, m) === "QR pending",
  );
  async function put(item: { id: string }, removing = false) {
    const done =
      collection === "staff"
        ? await saveStaff(item as Staff, removing)
        : await saveItem(collection, item, removing);
    if (!done) return;
    E("");
    clearPoster();
    N(removing ? "Deleted" : "Saved");
  }
  async function toggle(e: Contest) {
    N("");
    if (await saveItem("events", { id: e.id, closed: !e.closed })) {
      const state = registrationLabel({ ...e, closed: !e.closed }, m);
      N(
        !e.closed
          ? e.name + ": registration closed"
          : state === "Open"
            ? e.name + ": registration open"
            : e.name + " is set to open, but students cannot register yet",
      );
    }
    // Another admin may have changed it first, so show the current state.
    else void refreshDesk();
  }
  // The page buttons sit below the records, so start the next page at its top.
  const turn = (to: number) => {
    D(to);
    list.current?.scrollIntoView();
  };
  const filters = [club, filter, college, pay].filter(Boolean).length;
  const exportCSV = () =>
    download(
      "registrations.csv",
      // The byte order mark makes Excel read names and ₹ as UTF-8.
      "\ufeff" +
        [
          [
            "ID",
            "Name",
            "Email",
            "Mobile",
            "College",
            "Branch",
            "Year",
            "Event",
            "Team",
            "Members",
            "Amount",
            "Payment",
            "UTR",
            "Order",
            "Date",
            "Status",
            "Attendance",
          ],
          ...rows.map((r) => [
            r.id,
            r.name,
            r.email,
            r.mobile,
            r.college,
            r.branch,
            r.year,
            event(r)?.name || "",
            r.team,
            r.members.join("; "),
            String(r.amount),
            r.paid ? "Paid" : "Unpaid",
            r.utr || "",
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
          .join("\r\n"),
      "text/csv;charset=utf-8",
    );
  const sectionLink = (l: string) => {
    const Icon = icons[l];
    return (
      <Link
        key={l}
        aria-current={view === l ? "page" : undefined}
        href={"/" + role + "/" + l}
      >
        <Icon size={17} aria-hidden="true" />
        {title(l)}
      </Link>
    );
  };
  const who = (
    <div className="desk-who">
      <small>{admin ? "Signed in as" : "Club admin"}</small>
      <h3>
        {admin
          ? "Main admin"
          : clubs.find(([id]) => id === m.club)?.[1] || "Club"}
      </h3>
    </div>
  );
  const menuBody = (
    <>
      {groups.map(([group, list]) => (
        <div className="desk-group" key={group}>
          <small>{group}</small>
          {list.split(" ").map(sectionLink)}
        </div>
      ))}
      <button
        className="desk-logout"
        onClick={async () => {
          const result = await db?.auth.signOut({ scope: "local" });
          if (result?.error) {
            sheet.current?.close();
            return N(result.error.message);
          }
          router.push("/");
        }}
      >
        <LogOut size={16} aria-hidden="true" /> Logout
      </button>
    </>
  );
  return (
    <section className="desk">
      <aside ref={menu}>
        {who}
        {menuBody}
      </aside>
      {/* A div, because the site header styles every nav element. */}
      <div className="desk-bar" role="navigation" aria-label="Dashboard">
        {quick.map(sectionLink)}
        <button
          aria-haspopup="dialog"
          data-current={!quick.includes(view)}
          onClick={() => sheet.current?.showModal()}
        >
          <Menu size={17} aria-hidden="true" />
          Menu
        </button>
      </div>
      <dialog
        ref={sheet}
        className="desk-sheet"
        aria-label="Dashboard menu"
        onClick={(ev) => {
          // The backdrop, or a link to a section, which may be the open one.
          if (
            ev.target === ev.currentTarget ||
            (ev.target as Element).closest("a")
          )
            sheet.current?.close();
        }}
      >
        <div className="desk-sheet-body">
          <div className="desk-sheet-head">
            {who}
            <button
              aria-label="Close menu"
              onClick={() => sheet.current?.close()}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {menuBody}
        </div>
      </dialog>
      <div className="work">
        <div className="desk-head">
          <h1 className="title">{title(view)}</h1>
          {!["settings", "password"].includes(view) && !edit && (
            <button
              className="desk-refresh"
              onClick={async () => {
                N("");
                await refreshDesk();
                N("List is up to date");
              }}
            >
              <RefreshCw size={16} aria-hidden="true" /> <span>Refresh</span>
            </button>
          )}
        </div>
        {overview && (
          <>
            {qrMissing.length > 0 && (
              <div className="desk-alert">
                <p>
                  <strong>
                    {qrMissing.length} paid{" "}
                    {qrMissing.length === 1 ? "event needs" : "events need"} a
                    payment QR.
                  </strong>{" "}
                  Students cannot register until you add one.
                </p>
                <A to="admin/events">Add payment QR</A>
              </div>
            )}
            <div className="metrics">
              {metrics.map(([label, value, Icon]) => (
                <article key={label}>
                  <span>
                    <Icon size={17} aria-hidden="true" />
                    {label}
                  </span>
                  <b>{value}</b>
                </article>
              ))}
            </div>
            {admin && (
              <>
                <h2>Clubs</h2>
                <ClubTotals />
              </>
            )}
            <div className="admin-charts">
              <Bars
                name="event"
                labels={all.map((r) => event(r)?.name || "Archived")}
              />
              <Bars name="college" labels={all.map((r) => r.college)} />
              <Bars name="date" labels={all.map((r) => r.date)} byLabel />
            </div>
            <h2>Registrations</h2>
          </>
        )}
        {view === "access" ? (
          <ClubAdmins say={N} />
        ) : view === "activity" ? (
          <Activity />
        ) : view === "password" ? (
          <Form
            fields="password,confirm"
            submit="Update password"
            save={async (v) => {
              const result = await db?.auth.updateUser({
                password: v.password,
              });
              N(result?.error?.message || "Password updated");
            }}
          />
        ) : manage ? (
          <>
            {edit ? (
              <h2>{current ? "Edit " + current.name : "New entry"}</h2>
            ) : mayCreate ? (
              <button
                className="desk-create"
                onClick={() => {
                  E("new");
                  clearPoster();
                  N("");
                }}
              >
                <Plus size={18} aria-hidden="true" /> Create
              </button>
            ) : (
              <p>
                Open or close registration, and edit the details, fee, team
                size, poster and payment QR of your events here. The main admin
                adds, hides and deletes events.
              </p>
            )}
            {edit && (
              <>
                {currentEvent && currentEvent.category === ruleBookClub && (
                  <RuleBookEditor key={currentEvent.id} event={currentEvent} />
                )}
                {(collection === "events" || collection === "categories") && (
                  <label>
                    {collection === "events" ? "Change poster" : "Change cover"}{" "}
                    (PNG, JPEG or WebP, up to 15 MB. Landscape 16:9 fits best)
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        N("");
                        clearPoster();
                        if (!file) return;
                        const chosen = preparePoster(file);
                        poster.current = chosen;
                        try {
                          const ready = await chosen;
                          // Another file or event may have been opened since.
                          if (poster.current === chosen)
                            I(URL.createObjectURL(ready[768]));
                        } catch (e) {
                          if (poster.current !== chosen) return;
                          clearPoster();
                          ev.target.value = "";
                          N((e as Error).message);
                        }
                      }}
                    />
                  </label>
                )}
                {image ? (
                  <figure className="poster-preview">
                    <img src={image} alt="New poster" />
                    <figcaption>
                      New poster. Press Save to publish it.
                    </figcaption>
                  </figure>
                ) : (
                  current &&
                  collection === "events" && (
                    <figure className="poster-preview">
                      <img
                        src={eventCover(current as Contest, 768)}
                        onError={(ev) =>
                          retryCover(ev.currentTarget, current as Contest, 768)
                        }
                        alt="Current poster"
                      />
                      <figcaption>Current poster</figcaption>
                    </figure>
                  )
                )}
                <Form
                  key={edit}
                  defaults={
                    (current && collection === "events"
                      ? { ...current, min: minTeam(current as Contest) }
                      : current) ||
                    (collection === "events"
                      ? {
                          min: 1,
                          fee: 0,
                          feeLabel: "Free",
                          size: 1,
                          limit: 100,
                          mode: "OFFLINE",
                        }
                      : {})
                  }
                  fields={
                    collection === "events" && !admin
                      ? "name,description,rules,fee,feeLabel,paymentQr,min,size,limit,deadline,day,time,venue,mode,prize,coordinators"
                      : collection === "events"
                        ? "name,category,image,description,rules,fee,feeLabel,paymentQr,min,size,limit,deadline,day,time,venue,mode,prize,coordinators,hidden,closed"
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
                      collection === "notices" && admin
                        ? [["", "All students"], ...opt]
                        : opt,
                  }}
                  submit={
                    collection === "notices" ? "Preview announcement" : "Save"
                  }
                  save={async (v) => {
                    // The independent PDF editor may have changed this since the form opened.
                    delete v.ruleBook;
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
                    if (collection === "events")
                      v.feeLabel = feeLabel(
                        +v.fee,
                        v.feeLabel,
                        current as Contest | undefined,
                      );
                    const size = +v.size;
                    if (+v.limit && size > +v.limit)
                      return N("Team size exceeds capacity");
                    if (
                      collection === "events" &&
                      (+v.min < 1 || (size && +v.min > size))
                    )
                      return N(
                        "Minimum team size must be from 1 to the maximum team size",
                      );
                    const id = current?.id || crypto.randomUUID();
                    let uploaded: { image?: string; thumbnail?: string } = {};
                    if (poster.current)
                      try {
                        N("Uploading poster…");
                        uploaded = await uploadPoster(id, await poster.current);
                        N("");
                      } catch (e) {
                        return N((e as Error).message);
                      }
                    const item = {
                      ...v,
                      id,
                      ...(admin &&
                      (collection === "events" || collection === "categories")
                        ? {
                            image: v.image || "/generated/machining.webp",
                          }
                        : {}),
                      ...uploaded,
                      ...(collection === "events"
                        ? {
                            limit: +v.limit,
                            min: +v.min,
                            size: +v.size,
                            fee: +v.fee,
                          }
                        : {}),
                    };
                    if (!current || collection === "staff") return put(item);
                    const before = new Map(Object.entries(current));
                    return put({
                      ...Object.fromEntries(
                        Object.entries(item).filter(
                          ([k, x]) => x !== before.get(k),
                        ),
                      ),
                      id: item.id,
                    });
                  }}
                />
                <button onClick={() => E("")}>Cancel</button>
              </>
            )}
            {!edit && records.length > 8 && (
              <input
                type="search"
                className="record-search"
                aria-label={"Search " + view}
                placeholder={"Search " + view}
                value={q}
                onChange={(ev) => Q(ev.target.value)}
              />
            )}
            {!edit && !shown.length && <Empty />}
            {(edit ? [] : shown).map((x) => (
              <article className="record-row" key={x.id}>
                {collection === "events" && (
                  <img
                    loading="lazy"
                    src={eventCover(x as Contest, 768)}
                    onError={(ev) =>
                      retryCover(ev.currentTarget, x as Contest, 768)
                    }
                    alt=""
                  />
                )}
                <div className="record-text">
                  <h3>{x.name}</h3>
                  {collection === "events" ? (
                    <p>
                      {[
                        clubs.find(
                          ([id]) => id === (x as Contest).category,
                        )?.[1],
                        (x as Contest).day,
                        (x as Contest).feeLabel || "₹" + (x as Contest).fee,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : (
                    <p>{"description" in x ? x.description : x.email}</p>
                  )}
                  <div className="record-tags">
                    {collection === "events" && (
                      <RuleBook event={x as Contest} />
                    )}
                    {collection === "events" && (
                      <span
                        className="state-chip"
                        data-state={registrationLabel(x as Contest, m)}
                      >
                        {registrationLabel(x as Contest, m)}
                      </span>
                    )}
                    {"hidden" in x && x.hidden && (
                      <span className="state-chip">Hidden draft</span>
                    )}
                  </div>
                  {collection === "events" && closedReason(x as Contest, m) && (
                    <p>{closedReason(x as Contest, m)}</p>
                  )}
                </div>
                <div className="record-actions">
                  {collection === "events" && (
                    <button
                      className="record-toggle"
                      onClick={() => void toggle(x as Contest)}
                    >
                      {(x as Contest).closed ? (
                        <LockOpen size={15} aria-hidden="true" />
                      ) : (
                        <Lock size={15} aria-hidden="true" />
                      )}
                      {(x as Contest).closed
                        ? "Open registration"
                        : "Close registration"}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      E(x.id);
                      clearPoster();
                      N("");
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" /> Edit
                  </button>
                  {mayCreate && (
                    <button
                      onClick={() => {
                        if (
                          m.events.some((e) => e.category === x.id) ||
                          all.some((r) => r.event === x.id) ||
                          m.staff.some((s) => s.event === x.id)
                        )
                          return N("In use. Hide the item instead.");
                        if (confirm("Delete " + x.name + "?"))
                          void put(x, true);
                      }}
                    >
                      <Trash2 size={15} aria-hidden="true" />{" "}
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </>
        ) : view === "settings" ? (
          <>
            <Form
              fields="name,email,logo,closed,alerts"
              defaults={m.settings}
              submit="Save settings"
              save={async (v) => {
                if (!(await saveItem("settings", v))) return;
                N("Settings saved");
              }}
            />
            <p>
              Payments are collected by UPI. Upload a payment QR on each paid
              event, then verify the UTR before confirming a registration.
            </p>
            <A to="admin/coordinators">Manage coordinator directory</A>{" "}
            <A to="admin/events">Configure events</A>
          </>
        ) : view === "scanner" ? (
          <article className="scan">
            <video ref={video} muted playsInline autoPlay />
            <button
              onClick={async () => {
                try {
                  const player = video.current!;
                  player.srcObject = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                  });
                  const stream = player.srcObject;
                  await player.play();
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
              aria-label="Pass ID"
              placeholder="Pass ID, for example IGN-7F3A2C91"
              value={scan}
              onChange={(ev) => S(ev.target.value)}
            />
            {scan &&
              (found && isValid(found) ? (
                <div
                  className="scan-result"
                  data-state={found.attendance ? "used" : "ok"}
                >
                  <strong>
                    {found.attendance ? "Already checked in" : "Valid pass"}
                  </strong>
                  <p>
                    {found.name}
                    {found.attendance && " · " + found.attendance}
                  </p>
                  <p>
                    {[event(found)?.name, found.team, ...found.members]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {!found.attendance && (
                    <button onClick={() => change(found, { attendance: true })}>
                      Confirm attendance
                    </button>
                  )}
                </div>
              ) : found ? (
                <p className="scan-result" data-state="no" role="alert">
                  Do not admit yet. {found.name} · {event(found)?.name} ·{" "}
                  {found.status === "Cancelled"
                    ? "Registration cancelled"
                    : "Not confirmed" +
                      (found.utr
                        ? ` · Check ₹${found.amount}, UTR ${found.utr}`
                        : "")}
                </p>
              ) : unknown && checked !== code ? (
                <p role="status">Checking…</p>
              ) : (
                <p className="scan-result" data-state="no" role="alert">
                  {admin
                    ? "Invalid pass"
                    : "Do not admit. This is not a pass for your club's events."}
                </p>
              ))}
          </article>
        ) : (
          <>
            <div className="tools" data-open={tools} onChange={() => D(0)}>
              <input
                type="search"
                aria-label="Search records"
                placeholder="Search records"
                onChange={(ev) => Q(ev.target.value)}
              />
              <button
                className="tools-toggle"
                aria-expanded={tools}
                onClick={() => T(!tools)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Filters{filters > 0 && " (" + filters + ")"}
              </button>
              {admin && (
                <Filter values={clubs} label="clubs" value={club} set={U} />
              )}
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
              <button onClick={exportCSV}>Export CSV</button>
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
            {rows.length ? (
              <p className="desk-count" ref={list}>
                {rows.length} {rows.length === 1 ? "record" : "records"}
              </p>
            ) : (
              <Empty />
            )}
            {rows.slice(page * 8, page * 8 + 8).map((r) => {
              const e = event(r);
              if (view === "pass")
                return isValid(r) ? (
                  <Pass key={r.id} r={r} link={r.order} />
                ) : (
                  <p key={r.id}>{e?.name} · Pass unavailable</p>
                );
              return (
                <article className="entry" key={r.id}>
                  <div className="entry-head">
                    <div>
                      <h3>{r.name}</h3>
                      <p>
                        {e?.name || "Archived event"}
                        {r.team && " · Team " + r.team}
                      </p>
                    </div>
                    <div className="record-tags">
                      <span className="state-chip" data-state={r.status}>
                        {r.status}
                      </span>
                      {r.attendance && (
                        <span className="state-chip" data-state="Checked in">
                          Checked in · {r.attendance}
                        </span>
                      )}
                    </div>
                  </div>
                  <Facts
                    list={[
                      ["Pass ID", r.id],
                      ["Mobile", r.mobile],
                      [
                        "Amount",
                        r.event === "cad-workshop" && !r.amount
                          ? "Fee pending"
                          : r.amount
                            ? "₹" +
                              r.amount +
                              (r.paid ? " · Paid" : " · Unpaid")
                            : "Free",
                      ],
                      ["Date", r.date],
                      ["UPI UTR", r.utr || ""],
                    ]}
                  />
                  {r.utr && r.status === "Pending" && (
                    <p className="entry-check">
                      Check ₹{r.amount} for UTR {r.utr} in the receiving account
                      before confirming.
                      {all.some(
                        (x) => x.utr === r.utr && x.status === "Cancelled",
                      ) &&
                        " This UTR is also on a cancelled registration. Check that it was not refunded."}
                    </p>
                  )}
                  {r.proof && <ProofButton path={r.proof} />}
                  <details>
                    <summary>More details</summary>
                    <Facts
                      list={[
                        ["Email", r.email],
                        ["College", r.college],
                        ["Branch", r.branch],
                        ["Year", r.year],
                        ["Members", r.members.join(", ")],
                        ["Affiliation", r.audience || ""],
                        ["Fee", r.feeLabel || ""],
                        ["Order", r.order],
                      ]}
                    />
                  </details>
                  {view === "payments" && (
                    <>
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
                    <div className="record-actions">
                      <button
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              passLink(r.order),
                            );
                            N("Pass link copied");
                          } catch {
                            N(passLink(r.order));
                          }
                        }}
                      >
                        Copy pass link
                      </button>
                      <a
                        href={
                          "mailto:" +
                          encodeURIComponent(r.email) +
                          "?subject=" +
                          encodeURIComponent(
                            `${m.settings.name} pass: ${e?.name || "Event"}`,
                          ) +
                          "&body=" +
                          encodeURIComponent(
                            `Hi ${r.name},\n\nOpen your digital pass here:\n${passLink(r.order)}\n\nShow the QR at the event entrance.`,
                          )
                        }
                      >
                        Email pass link
                      </a>
                    </div>
                  )}
                  {["registrations", "payments"].includes(view) && (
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
                          ...(amount === r.amount ? {} : { amount }),
                        });
                      }}
                    >
                      {["Confirmed", "Pending", "Cancelled"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  )}
                  {view === "attendance" &&
                    (r.attendance ? (
                      <button
                        onClick={() =>
                          confirm("Undo check-in for " + r.name + "?") &&
                          change(r, { attendance: null })
                        }
                      >
                        Undo check-in
                      </button>
                    ) : (
                      <button
                        disabled={!r.paid || r.status !== "Confirmed"}
                        onClick={() => change(r, { attendance: true })}
                      >
                        Check in
                      </button>
                    ))}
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
                      {["Participation", "Winner"].map((t) => (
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
            {rows.length > 8 && (
              <div className="admin-pages">
                <button disabled={!page} onClick={() => turn(page - 1)}>
                  Previous
                </button>
                <span>
                  Page {page + 1} of {Math.ceil(rows.length / 8)}
                </span>
                <button
                  disabled={(page + 1) * 8 >= rows.length}
                  onClick={() => turn(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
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
