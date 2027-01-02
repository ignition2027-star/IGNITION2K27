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
  Mail,
  Search,
  ArrowDownAZ,
  ArrowRight,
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
import { address } from "./policyPages";
import Link from "next/link";
import { A, Filter, Form, Empty } from "./ui";
import { useFest, useLive } from "../stores/festival";
import type { Contest } from "../data/demo";
import { available, registrationLabel, minTeam } from "./availability";
import { options } from "./formUtils";
import { Associations, ClubCards, ClubMark } from "./Associations";
import { Panelists } from "./Panelists";
import { RuleBook } from "./RuleBook";
import { ruleBookUrl } from "./ruleBookStorage";
import {
  EventCard,
  EventFeature,
  eventAbout,
  eventKind,
  feeText,
  publicState,
  StateChip,
} from "./EventCard";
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
  const { m, ready, update } = useFest(),
    live = useLive(),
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
  const nameOf = (event: Contest) => {
    const club = categories.find((c) => c.id === event.category);
    return club && clubName(club);
  };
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
      {path === "sponsors" ? (
        <h1 className="title">Sponsors & partners</h1>
      ) : (
        <h2 className="title">Sponsors & partners</h2>
      )}
      <div className="tiles">
        {[
          { name: "Title Sponsor", Icon: Crown },
          { name: "Associate Sponsor", Icon: Handshake },
          { name: "Co-Sponsor", Icon: Layers },
          { name: "Supporting Partners", Icon: Users },
        ].map(({ name, Icon }) => (
          <article key={name}>
            <Icon size={32} />
            <h3>{name}</h3>
            <span>To be announced</span>
          </article>
        ))}
      </div>
      <div className="sponsor-call">
        <div>
          <h3>Support IGNITION 2K27</h3>
          <p>Write to the organizers to discuss a sponsorship.</p>
        </div>
        <A to="contact?subject=sponsorship">Sponsorship enquiry</A>
      </div>
    </section>
  );
  const about = (
    <section className="split about-fest">
      <div>
        {path === "about" ? (
          <h1 className="title">About Ignition</h1>
        ) : (
          <h2 className="title">About Ignition</h2>
        )}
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
            <address>
              {address.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </address>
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
        <p className="lead">
          Open an event for its time, venue and registration.
        </p>
        <div className="tools">
          <Filter label="dates" values={options(dates)} value={day} set={D} />
          <Filter
            label="clubs"
            values={categories.map((c) => [c.id, clubName(c)])}
            value={cat}
            set={C}
          />
        </div>
        {days.length ? (
          days.map(([date, list]) => {
            const [, dates, month] =
              date.match(/^([\d–\s-]+)\s+([a-z].*)$/i) || [];
            return (
              <div className="agenda-day" key={date}>
                <h2>
                  {dates ? (
                    <>
                      <b>{dates}</b> <span>{month}</span>
                    </>
                  ) : (
                    <span>
                      {date === "TBA" ? "Date to be announced" : date}
                    </span>
                  )}
                </h2>
                <ul>
                  {list.map((x) => (
                    <li key={x.id}>
                      <Link className="slot" href={"/events/" + x.id}>
                        <div>
                          <h3>{x.name}</h3>
                          <p>
                            {[nameOf(x), x.time, x.venue]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                        {live && <StateChip state={registrationLabel(x, m)} />}
                        <ArrowRight size={18} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        ) : (
          <Empty />
        )}
      </section>
    );
  }
  if (e) {
    const state = registrationLabel(e, m);
    const open = live && state === "Open";
    const club = categories.find((c) => c.id === e.category);
    const team =
      e.size === 1
        ? "Individual"
        : e.size === 0
          ? "Team"
          : minTeam(e) < e.size
            ? minTeam(e) + "–" + e.size + " participants"
            : e.size === 2
              ? "Duo"
              : "Team of " + e.size;
    const facts = [
      { label: "Date", value: e.day, Icon: CalendarDays },
      { label: "Time", value: e.time, Icon: Clock3 },
      { label: "Venue", value: e.venue, Icon: MapPin },
      { label: "Participation", value: team, Icon: Users },
      {
        label: "Entry fee",
        value: feeText(e),
        Icon: IndianRupee,
      },
      { label: "Prize", value: e.prize, Icon: Trophy },
    ];
    const rules = e.rules?.trim();
    const sections = [
      { label: "Overview", value: eventAbout(e), Icon: BookOpen },
      {
        label: "Rules and format",
        value: rules && rules !== "TBA" ? rules : "",
        hasPdf: !!ruleBookUrl(e),
        Icon: ListChecks,
      },
    ];
    const missing = sections
      .filter((x) => !x.value && !x.hasPdf)
      .map((x) => x.label);
    return (
      <section className="event-detail">
        <Link className="event-back" href={"/events/" + e.category}>
          <ArrowLeft size={18} />
          {club ? clubName(club) : "Events"}
        </Link>
        <div className="event-main">
          <div className="event-heading">
            <div className="event-kicker">
              {live && (
                <span data-open={open}>
                  {open ? "Registration open" : publicState(state)}
                </span>
              )}
              {[eventKind(e), e.mode].filter(Boolean).join(" · ")}
            </div>
            <h1 className="title">{e.name}</h1>
            <RuleBook event={e} />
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
            ) : !ready ? (
              "Checking registration…"
            ) : !live ? (
              "Registration unavailable"
            ) : state === "Closed" ? (
              "Registration closed"
            ) : (
              publicState(state)
            )}
          </button>
        </div>
        {notices(e.id)}
        {e.id === "unscripted" && <Panelists />}
        <div className="event-info">
          <div>
            {sections
              .filter((x) => x.value)
              .map(({ label, value, Icon }) => (
                <div className="info-card" key={label}>
                  <h2>
                    <Icon size={20} aria-hidden="true" />
                    {label}
                  </h2>
                  <p>{value}</p>
                </div>
              ))}
            {missing.length > 0 && (
              <p className="info-soon">
                {missing.join(", ")}: to be announced by the organizers.
              </p>
            )}
          </div>
          <div className="info-card">
            <h2>
              <Mail size={20} aria-hidden="true" />
              Contact
            </h2>
            {e.coordinators?.trim() && e.coordinators.trim() !== "TBA" && (
              <CoordinatorList contacts={e.coordinators} />
            )}
            {contact}
          </div>
        </div>
      </section>
    );
  }
  const home = path === "home",
    list = !!category || path === "register" || path === "events";
  if (!home && !list)
    return (
      <section className="lost">
        <img width="320" src={m.settings.logo} alt="IGNITION" />
        <h1 className="title">
          {path === "maintenance"
            ? "Scheduled maintenance"
            : path === "denied"
              ? "Access denied"
              : "404 · Page not found"}
        </h1>
        <p>Check the address, or pick an event from the list.</p>
        <div className="lost-actions">
          <A to="events">Explore events</A>
          <Link href="/">Return home</Link>
        </div>
      </section>
    );
  // Everything the search allows; the status buttons count these.
  const text = query.trim().toLowerCase();
  const matching = events.filter(
    (x) =>
      (!category || x.category === id) &&
      (!cat || x.category === cat) &&
      [x.name, x.description, nameOf(x)].join(" ").toLowerCase().includes(text),
  );
  const states = ["Open", "QR pending", "Fee pending", "Closed"]
    .map((label): [string, number] => [
      label,
      matching.filter((x) => registrationLabel(x, m) === label).length,
    ])
    .filter(([label, count]) => count || label === status);
  const first = (x: Contest) => +(live && available(x, m));
  const cards = matching
    .filter((x) => !status || registrationLabel(x, m) === status)
    .sort(
      (a, b) =>
        first(b) - first(a) || (sort ? a.name.localeCompare(b.name) : 0),
    );
  const openNow = live
    ? events
        .filter((x) => available(x, m))
        .sort((a, b) => dayOrder(a.day) - dayOrder(b.day))
    : [];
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
          {openNow.length > 0 && (
            <section className="open-now">
              <h2 className="title">Registration open now</h2>
              {openNow.length === 1 ? (
                <EventFeature e={openNow[0]} club={nameOf(openNow[0])} />
              ) : (
                <>
                  <ul className="ev-grid">
                    {openNow.slice(0, 4).map((x) => (
                      <EventCard key={x.id} e={x} club={nameOf(x)} />
                    ))}
                  </ul>
                  {openNow.length > 4 && (
                    <Link className="see-all" href="/register">
                      See all {openNow.length} open events
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  )}
                </>
              )}
            </section>
          )}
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
        {category ? (
          <div className="club-head">
            <ClubMark category={category} />
            <h1 className="title">{clubName(category)}</h1>
          </div>
        ) : home ? (
          <h2 className="title">Explore events</h2>
        ) : (
          <h1 className={path === "events" ? "events-heading" : "title"}>
            {path === "register" ? "Choose one event" : "Explore events"}
          </h1>
        )}
        {home ? (
          <ClubCards categories={categories} events={events} />
        ) : (
          <>
            <div className="finder">
              <div className="finder-row">
                <label className="finder-search">
                  <Search size={18} aria-hidden="true" />
                  <input
                    type="search"
                    aria-label="Search events"
                    placeholder="Search events"
                    value={query}
                    onChange={(ev) => Q(ev.target.value)}
                  />
                </label>
                {!category && (
                  <Filter
                    label="clubs"
                    values={categories.map((c) => [c.id, clubName(c)])}
                    value={cat}
                    set={C}
                  />
                )}
                <button
                  aria-label="Sort by name"
                  onClick={() => B(!sort)}
                  aria-pressed={sort}
                >
                  <ArrowDownAZ size={18} aria-hidden="true" /> A–Z
                </button>
              </div>
              {live && (
                <div className="finder-states">
                  <button aria-pressed={!status} onClick={() => S("")}>
                    All <b>{matching.length}</b>
                  </button>
                  {states.map(([label, count]) => (
                    <button
                      key={label}
                      aria-pressed={status === label}
                      onClick={() => S(label)}
                    >
                      {publicState(label)} <b>{count}</b>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <ul className="ev-grid">
              {cards.map((x, index) => (
                <EventCard
                  key={x.id}
                  e={x}
                  club={category ? eventKind(x) : nameOf(x)}
                  eager={index < 4}
                />
              ))}
            </ul>
            {!cards.length && (
              <p className="empty" role="status">
                No events match. Clear the search or choose another status.
              </p>
            )}
          </>
        )}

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
