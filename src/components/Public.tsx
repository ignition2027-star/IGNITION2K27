import { useEffect, useState } from "react";
import {
  CalendarDays,
  ArrowLeft,
  Expand,
  MapPin,
  Clock3,
  IndianRupee,
  BookOpen,
  ListChecks,
  Scale,
  Mail,
  ChevronRight,
  Cog,
  Trophy,
  Bot,
  Lightbulb,
  Music,
  Crown,
  Handshake,
  Layers,
  Users,
  CircleHelp,
  ChevronDown,
  ArrowUpRight,
  Megaphone,
  Phone,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { A, Filter, Form, Empty } from "./ui";
import { useFest } from "../stores/festival";
import type { Contest } from "../data/demo";
import { available, registrationLabel } from "./availability";
import { options } from "./formUtils";
import { Associations, ClubCards } from "./Associations";
import {
  clubName,
  dayOrder,
  eventCover,
  posterDimensions,
  retryCover,
} from "./catalogUtils";

function CoordinatorList({ contacts }: { contacts: string }) {
  return (
    <ul className="event-contacts">
      {contacts
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, i) => {
          const match = line
            .trim()
            .match(/^(.+?)\s*[·:–-]?\s*(?:\+?91[ -]?)?(\d{10})$/);
          return (
            <li key={i}>
              {match ? (
                <a href={"tel:+91" + match[2]}>
                  <span>{match[1].trim()}</span>
                  <strong>
                    <Phone size={16} aria-hidden="true" />
                    {match[2]}
                  </strong>
                </a>
              ) : (
                line
              )}
            </li>
          );
        })}
    </ul>
  );
}

function Clock() {
  const [now, tick] = useState<number | null>(null);
  useEffect(() => {
    const initial = requestAnimationFrame(() => tick(Date.now()));
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => {
      cancelAnimationFrame(initial);
      clearInterval(id);
    };
  }, []);
  const t = Math.max(
    0,
    Math.floor((Date.parse("2027-01-07T00:00:00+05:30") - (now ?? 0)) / 1000),
  );
  return (
    <div className="clock">
      {["Days", "Hours", "Minutes", "Seconds"].map((s, i) => (
        <div key={s}>
          <b>
            {now !== null
              ? String(
                  Math.floor(t / [86400, 3600, 60, 1][i]) %
                    [Infinity, 24, 60, 60][i],
                ).padStart(2, "0")
              : "––"}
          </b>
          {s}
        </div>
      ))}
    </div>
  );
}
export function Public({ path }: { path: string }) {
  const { m, update } = useFest(),
    router = useRouter();
  const searchParams = useSearchParams();
  const [query, Q] = useState(""),
    [cat, C] = useState(""),
    [day, D] = useState(""),
    [status, S] = useState(""),
    [sort, B] = useState(false),
    [draft, setDraft] = useState("");
  const categories = m.categories.filter((c) => !c.hidden),
    events = m.events.filter(
      (e) => !e.hidden && categories.some((c) => c.id === e.category),
    );
  const id = path.split("/")[1],
    category = categories.find((c) => c.id === id),
    e = events.find((x) => x.id === id);
  const match = (s: string) =>
    s.toLowerCase().includes(query.trim().toLowerCase());
  const contact = (
    <p>
      <a href={"mailto:" + m.settings.email}>{m.settings.email}</a> ·{" "}
      <a href="https://www.instagram.com/ignition_2k27/">@ignition_2k27</a>
    </p>
  );
  const notices = (event: string) => {
    const list = m.settings.alerts
      ? m.notices.filter((n) => !n.hidden && (n.event || "") === event)
      : [];
    return list.length ? (
      <section className="announcements" aria-label="Announcements">
        <Megaphone size={26} aria-hidden="true" />
        <ul>
          {list.map((n) => (
            <li key={n.id}>
              <strong>{n.name}</strong> <span>{n.description}</span>
            </li>
          ))}
        </ul>
      </section>
    ) : null;
  };
  const faq = (
    <section className="questions">
      <h2 className="title">Frequently asked questions</h2>
      {[
        [
          "How do I register?",
          "Choose one event, enter your details and submit your registration. No account is required.",
        ],
        ["Who is eligible?", "Eligibility will be published with each event."],
        [
          "Can I join a team?",
          "Team events include a roster step. The leader counts toward the limit.",
        ],
        [
          "Is payment required?",
          "Free events need no payment. For paid events, scan the event QR and submit your 12-digit UPI reference for organizer verification.",
        ],
        ["Will I get a certificate?", "Official eligibility is TBA."],
        ["How can I get help?", m.settings.email],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>
            <CircleHelp size={17} />
            {q}
            <ChevronDown size={18} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
  const sponsors = (
    <section className="sponsor-tiers">
      <h2 className="title">Sponsors & partners</h2>
      <div className="tiles">
        {[
          { name: "Title Sponsor", Icon: Crown },
          { name: "Associate Sponsor", Icon: Handshake },
          { name: "Co-Sponsor", Icon: Layers },
          { name: "Supporting Partners", Icon: Users },
        ].map(({ name, Icon }) => (
          <article key={name}>
            <Icon size={32} />
            <h3>{name}</h3>To be announced
          </article>
        ))}
      </div>
      <A to="contact?subject=sponsorship">Sponsorship enquiry</A>
    </section>
  );
  const about = (
    <section className="split about-fest">
      <div>
        <h2 className="title">About Ignition</h2>
        <p>
          On 7 and 8 January 2027, the Department of Mechanical Engineering at
          Anil Neerukonda Institute of Technology and Sciences (ANITS) brings
          students together for IGNITION, a national technical festival under
          PRAGNOTSAV.
        </p>
        {path === "about" ? (
          <>
            <h3>PRAGNOTSAV · Celebrating Knowledge</h3>
            <p>
              IGNITION is the mechanical engineering programme of the parent
              festival. Its goals are to encourage practical experimentation,
              teamwork and creative problem solving.
            </p>
            <h3>Organizing committee</h3>
            <p>Faculty and student coordinators · TBA</p>
            <p>Approved festival photographs · TBA</p>
          </>
        ) : (
          <A to="about">Read more</A>
        )}
      </div>
      <img
        loading="lazy"
        decoding="async"
        src="/generated/machining.webp"
        alt="CNC milling illustration"
      />
    </section>
  );
  if (path === "contact") {
    const groups = new Map<string, Contest[]>();
    for (const event of events) {
      const contacts = event.coordinators?.trim();
      if (contacts && contacts !== "TBA")
        groups.set(contacts, [...(groups.get(contacts) ?? []), event]);
    }
    return (
      <>
        <section className="split">
          <div>
            <h1 className="title">Contact</h1>
            {contact}
            <p>Department of Mechanical Engineering · ANITS, Visakhapatnam</p>
            <h2>Event coordinators</h2>
            {Array.from(groups, ([contacts, list]) => (
              <div key={contacts} className="contact-group">
                <div className="contact-events">
                  {list.map((item) => (
                    <Link key={item.id} href={"/events/" + item.id}>
                      {item.name} ↗
                    </Link>
                  ))}
                </div>
                <CoordinatorList contacts={contacts} />
              </div>
            ))}
            {events.some(
              (item) => !groups.has(item.coordinators?.trim() || ""),
            ) && <p>For other events, email the organizers.</p>}
          </div>
          <div className="contact-enquiry">
            <h2>Email the organizers</h2>
            <p>Review and send the draft in your email app.</p>
            <Form
              fields="name,email,message"
              defaults={{
                message:
                  searchParams.get("subject") === "sponsorship"
                    ? "Sponsorship enquiry: "
                    : "",
              }}
              submit="Open email draft"
              save={({ name, email, message }) => {
                const subject =
                  searchParams.get("subject") === "sponsorship"
                    ? "Sponsorship enquiry"
                    : "IGNITION 2K27 enquiry";
                const url =
                  "mailto:" +
                  m.settings.email +
                  "?subject=" +
                  encodeURIComponent(subject) +
                  "&body=" +
                  encodeURIComponent(message + "\n\n" + name + "\n" + email);
                setDraft(url);
                window.location.href = url;
              }}
            />
            {draft && (
              <p role="status">
                If your email app did not open, send your message to{" "}
                <a href={draft}>{m.settings.email}</a>.
              </p>
            )}
          </div>
        </section>
        {faq}
      </>
    );
  }
  if (path === "about")
    return (
      <>
        {about}
        <Associations labeled />
      </>
    );
  if (path === "sponsors") return sponsors;
  if (path === "schedule") {
    const byDate = [...events].sort(
      (a, b) =>
        dayOrder(a.day) - dayOrder(b.day) ||
        (a.time || "99").localeCompare(b.time || "99"),
    );
    const dates = Array.from(new Set(byDate.map((x) => x.day)));
    const days = dates
      .filter((date) => !day || date === day)
      .map((date): [string, Contest[]] => [
        date,
        byDate.filter((x) => x.day === date && (!cat || x.category === cat)),
      ])
      .filter(([, list]) => list.length);
    return (
      <section className="agenda">
        <h1 className="title">Event schedule</h1>
        <div className="tools">
          <Filter label="dates" values={options(dates)} value={day} set={D} />
          <Filter
            label="categories"
            values={categories.map((c) => [c.id, clubName(c)])}
            value={cat}
            set={C}
          />
        </div>
        {days.length ? (
          days.map(([date, list]) => (
            <div className="agenda-day" key={date}>
              <h2>{date === "TBA" ? "Date to be announced" : date}</h2>
              {list.map((x) => (
                <Link className="line" href={"/events/" + x.id} key={x.id}>
                  <b>{x.time || "Time TBA"}</b>
                  <h3>{x.name}</h3>
                  {x.venue || "Venue TBA"} <span>View event →</span>
                </Link>
              ))}
            </div>
          ))
        ) : (
          <Empty />
        )}
      </section>
    );
  }
  if (e) {
    const state = registrationLabel(e, m);
    const open = state === "Open";
    const club = categories.find((c) => c.id === e.category);
    const team =
      e.size === 0
        ? "Team"
        : e.size === 2
          ? "Duo"
          : e.size > 2
            ? "Up to " + e.size + " participants"
            : "Individual";
    const facts = [
      { label: "Date", value: e.day, Icon: CalendarDays },
      { label: "Time", value: e.time, Icon: Clock3 },
      { label: "Venue", value: e.venue, Icon: MapPin },
      { label: "Participation", value: team, Icon: Users },
      {
        label: "Entry fee",
        value:
          e.id === "cad-workshop" && !e.fee
            ? "Fee pending"
            : e.feeLabel || "₹" + e.fee,
        Icon: IndianRupee,
      },
      { label: "Prize", value: e.prize, Icon: Trophy },
    ];
    const sections = [
      { label: "Overview", value: e.description, Icon: BookOpen },
      { label: "Rules", value: e.rules, Icon: ListChecks },
      { label: "Event format", value: e.mode, Icon: Layers },
      { label: "Judging criteria", value: null, Icon: Scale },
      { label: "Prizes", value: e.prize, Icon: Trophy },
      {
        label: "Contact",
        value: (
          <>
            {e.coordinators?.trim() && e.coordinators.trim() !== "TBA" && (
              <CoordinatorList contacts={e.coordinators} />
            )}
            {contact}
          </>
        ),
        Icon: Mail,
      },
    ];
    return (
      <section className="event-detail">
        <Link className="event-back" href={"/events/" + e.category}>
          <ArrowLeft size={18} />
          {club ? clubName(club) : "Events"}
        </Link>
        <div className="event-main">
          <div className="event-heading">
            <div className="event-kicker">
              <span data-open={open}>{open ? "Registration open" : state}</span>
              {e.mode}
            </div>
            <h1 className="title">{e.name}</h1>
          </div>
          <a
            className="event-art"
            href={eventCover(e, 1920)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Open full-size artwork for " + e.name}
          >
            <img
              ref={(img) => {
                if (img?.complete && !img.naturalWidth)
                  retryCover(img, e, 1920);
              }}
              onError={(ev) => retryCover(ev.currentTarget, e, 1920)}
              {...posterDimensions(e)}
              src={eventCover(e, 1920)}
              alt={e.name}
              fetchPriority="high"
            />
            <Expand size={34} />
          </a>
          <dl className="event-facts">
            {facts.map(({ label, value, Icon }) => (
              <div key={label}>
                <dt>
                  <Icon size={16} />
                  {label}
                </dt>
                <dd>{value || "TBA"}</dd>
              </div>
            ))}
          </dl>
          <button
            className="button event-register"
            disabled={!open}
            onClick={() => {
              update({ cart: [e.id] });
              router.push("/checkout");
            }}
          >
            {open ? (
              <>
                Register now <ArrowUpRight size={20} />
              </>
            ) : state === "QR pending" ? (
              "Payment QR pending"
            ) : state === "Fee pending" ? (
              "Fee pending"
            ) : (
              "Registration closed"
            )}
          </button>
        </div>
        {notices(e.id)}
        <div className="event-info">
          {sections.map(({ label, value, Icon }) => (
            <details key={label} open={label === "Overview"}>
              <summary>
                <Icon size={19} />
                {label}
                <ChevronDown size={18} />
              </summary>
              {label === "Contact" ? (
                value
              ) : (
                <p>{!value || value === "TBA" ? "To be announced" : value}</p>
              )}
            </details>
          ))}
        </div>
      </section>
    );
  }
  const home = path === "home",
    list = !!category || path === "register" || path === "events";
  if (!home && !list && path !== "events")
    return (
      <section>
        <h1 className="title">
          {path === "maintenance"
            ? "Scheduled maintenance"
            : path === "denied"
              ? "Access denied"
              : "404 · Page not found"}
        </h1>
        <img width="320" src={m.settings.logo} alt="IGNITION" />
        <A to="">Return home</A>
      </section>
    );
  const cards = (
    list
      ? events.filter(
          (x) =>
            (!category || x.category === id) &&
            (!status || registrationLabel(x as Contest, m) === status),
        )
      : categories
  )
    .filter(
      (x) =>
        (!cat || ("category" in x ? x.category : x.id) === cat) &&
        match(x.name + " " + x.description),
    )
    .sort((a, b) => (sort ? a.name.localeCompare(b.name) : 0));
  return (
    <>
      {home && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">
                ANITS <i /> MECHANICAL ENGINEERING
              </p>
              <h1 className="hero-brand-title">
                <img src={m.settings.logo} alt="IGNITION 2K27" />
              </h1>
              <div className="date">
                <CalendarDays />
                07–08 JANUARY 2027
              </div>
              <p className="tagline">
                National Tech Fest <span>2 Days</span>{" "}
                <span>{events.length} Events</span>
              </p>
              <div className="actions">
                <button
                  className="button"
                  onClick={() => router.push("/register")}
                >
                  <span>REGISTER NOW</span>
                  <ChevronRight size={19} aria-hidden="true" />
                </button>
                <Link className="explore-link" href="/events">
                  <span>EXPLORE EVENTS</span>
                  <span aria-hidden="true">⟶</span>
                </Link>
              </div>
            </div>
            <div className="mascot-stage">
              <div className="technical-grid" />
              <img
                src="/generated/lion.webp"
                className="art lion"
                fetchPriority="high"
                alt="Red and gold mechanical lion mascot"
              />
            </div>
            <div className="hero-meta">
              <div className="starts">
                <span>FESTIVAL STARTS IN</span>
                <Clock />
              </div>
              <Link
                href="/about"
                className="hero-organizer"
                aria-label="About ANITS and Pragnotsav"
              >
                <span>Under</span>
                <img
                  className="pragnotsav-logo"
                  src="/branding/pragnotsav-960.webp"
                  alt="Pragnotsav — Celebrating Knowledge"
                />
              </Link>
            </div>
          </section>

          {notices("")}
          <Associations labeled />
          {about}
        </>
      )}
      <section className={home ? "discover" : "catalog"}>
        {(category || path === "events") && (
          <div className="events-banner">
            <img
              src="/branding/events-banner.webp"
              alt="Events"
              fetchPriority="high"
            />
          </div>
        )}
        <h1 className={path === "events" ? "events-heading" : "title"}>
          {(category && clubName(category)) ||
            (path === "register" ? "Choose one event" : "Explore events")}
        </h1>
        {category?.description && <p>{category.description}</p>}
        {!home && (
          <div className="tools">
            <input
              aria-label="Search"
              placeholder="Search events"
              value={query}
              onChange={(ev) => Q(ev.target.value)}
            />
            {!category && (
              <Filter
                label="categories"
                values={categories.map((c) => [c.id, clubName(c)])}
                value={cat}
                set={C}
              />
            )}
            {list && (
              <Filter
                label="statuses"
                values={options([
                  "Open",
                  "Closed",
                  "QR pending",
                  "Fee pending",
                ])}
                value={status}
                set={S}
              />
            )}
            <button onClick={() => B(!sort)} aria-pressed={sort}>
              A–Z
            </button>
          </div>
        )}
        {home ? (
          <ClubCards categories={categories} events={events} />
        ) : (
          <div
            className={
              path === "register" ? "tiles selection" : "tiles event-grid"
            }
          >
            {cards.map((x, index) => (
              <article key={x.id}>
                <Link href={"/events/" + x.id}>
                  <img
                    loading={index < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className={"day" in x ? "event-cover" : undefined}
                    ref={(img) => {
                      if (img?.complete && !img.naturalWidth && "day" in x)
                        retryCover(img, x as Contest, 768);
                    }}
                    onError={(ev) => {
                      if ("day" in x)
                        retryCover(ev.currentTarget, x as Contest, 768);
                    }}
                    src={"day" in x ? eventCover(x as Contest, 768) : x.image}
                    alt=""
                  />
                  <h3>{x.name}</h3>
                  <p>{x.description}</p>
                  {"day" in x && (
                    <p>
                      {(x as Contest).day} ·{" "}
                      {x.id === "cad-workshop" && !(x as Contest).fee
                        ? "Fee pending"
                        : (x as Contest).feeLabel || "₹" + (x as Contest).fee}
                    </p>
                  )}
                  <b>
                    {path === "register"
                      ? "View details →"
                      : "size" in x
                        ? registrationLabel(x as Contest, m) +
                          " · View details →"
                        : "Explore →"}
                  </b>
                </Link>
                {path === "register" && "size" in x && (
                  <button
                    disabled={!available(x as Contest, m)}
                    onClick={() => {
                      update({ cart: [x.id] });
                      router.push("/checkout");
                    }}
                  >
                    {available(x as Contest, m)
                      ? "Register now →"
                      : registrationLabel(x as Contest, m)}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
        {!cards.length && <Empty />}

        {home && <A to="events">View all events</A>}
      </section>
      {home && (
        <>
          <section className="highlights">
            <h2 className="title">Festival highlights</h2>
            <ul>
              {[
                { label: "Technical Events", Icon: Cog },
                { label: "Creative Competitions", Icon: Trophy },
                { label: "Robotics", Icon: Bot },
                { label: "Innovation", Icon: Lightbulb },
                { label: "Entertainment", Icon: Music },
              ].map(({ label, Icon }) => (
                <li key={label}>
                  <Icon size={36} />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </section>
          {sponsors}
          {faq}
          <section className="final-register">
            <A to="register">
              Register for IGNITION 2K27 <ArrowUpRight />
            </A>
          </section>
        </>
      )}
    </>
  );
}
