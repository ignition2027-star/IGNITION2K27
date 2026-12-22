import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { A, Filter, Form, empty, options } from "./ui";
import { useFest } from "../stores/festival";
import type { Contest, Model } from "../data/demo";
export function available(e: Contest, m: Model) {
  return (
    !m.settings.closed &&
    !e.closed &&
    !e.hidden &&
    !m.categories.find((c) => c.id === e.category)?.hidden &&
    (!e.deadline || Date.parse(e.deadline) > Date.now()) &&
    remaining(e, m) >= (e.size > 1 ? 2 : 1)
  );
}
export function remaining(e: Contest, m: Model) {
  return (
    e.limit -
    m.entries
      .filter((r) => r.event === e.id && r.paid && r.status !== "Cancelled")
      .reduce((n, r) => n + 1 + r.members.length, 0)
  );
}
function Clock() {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const t = Math.max(
    0,
    Math.floor((Date.parse("2027-01-07T00:00:00+05:30") - now) / 1000),
  );
  return (
    <div className="clock">
      {["Days", "Hours", "Minutes", "Seconds"].map((s, i) => (
        <div key={s}>
          <b>
            {String(
              Math.floor(t / [86400, 3600, 60, 1][i]) %
                [Infinity, 24, 60, 60][i],
            ).padStart(2, "0")}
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
  const [query, Q] = useState(""),
    [cat, C] = useState(""),
    [day, D] = useState("07"),
    [tab, T] = useState("Overview"),
    [status, S] = useState(""),
    [sort, B] = useState(false),
    [sent, F] = useState(false);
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
  const faq = (
    <section>
      <h2 className="title">Frequently asked questions</h2>
      {[
        [
          "How do I register?",
          "Choose events, enter fictional details and complete the demo checkout.",
        ],
        ["Who is eligible?", "Eligibility will be published with each event."],
        [
          "Can I join a team?",
          "Team events include a roster step. The leader counts toward the limit.",
        ],
        [
          "Is payment required?",
          "All prices are examples. No money is collected.",
        ],
        [
          "Will I get a certificate?",
          "Official eligibility is TBA. Preview sample certificates in your dashboard.",
        ],
        ["How can I get help?", m.settings.email],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
  const sponsors = (
    <section>
      <h2 className="title">Sponsors & partners</h2>
      <div className="tiles">
        {[
          "Title Sponsor",
          "Associate Sponsor",
          "Co-Sponsor",
          "Supporting Partners",
        ].map((s) => (
          <article key={s}>
            <h3>{s}</h3>To be announced
          </article>
        ))}
      </div>
      <A to="contact?subject=sponsorship">Sponsorship enquiry</A>
    </section>
  );
  const about = (
    <section className="split">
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
      <img src="/generated/machining.png" alt="CNC milling illustration" />
    </section>
  );
  if (path === "contact")
    return (
      <>
        <section className="split">
          <div>
            <h1 className="title">Contact</h1>
            {contact}
            <p>
              ANITS, Visakhapatnam · Campus address and faculty / student
              coordinators TBA
            </p>
          </div>
          {sent ? (
            <p>Demo complete. No message was sent.</p>
          ) : (
            <Form
              fields="name,email,message"
              defaults={{
                message: location.search.includes("sponsorship")
                  ? "Sponsorship enquiry: "
                  : "",
              }}
              submit="Send demo enquiry"
              save={() => F(true)}
            />
          )}
        </section>
        {faq}
      </>
    );
  if (path === "about") return about;
  if (path === "sponsors") return sponsors;
  if (path === "schedule")
    return (
      <section>
        <h1 className="title">Event schedule</h1>
        <div className="tools">
          {["07", "08"].map((d) => (
            <button key={d} aria-pressed={day === d} onClick={() => D(d)}>
              {d} JAN 2027
            </button>
          ))}
          <Filter
            label="categories"
            values={categories.map((c) => [c.id, c.name])}
            value={cat}
            set={C}
          />
        </div>
        {events
          .filter((x) => x.day === day && (!cat || x.category === cat))
          .sort((a, b) => (a.time || "99").localeCompare(b.time || "99")).length
          ? events
              .filter((x) => x.day === day && (!cat || x.category === cat))
              .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"))
              .map((x) => (
                <Link className="line" href={"/events/" + x.id} key={x.id}>
                  <b>{x.time || "Time TBA"}</b>
                  <h3>{x.name}</h3>
                  {x.venue || "Venue TBA"} <span>View event →</span>
                </Link>
              ))
          : empty}
      </section>
    );
  if (e)
    return (
      <section>
        <Link href={"/events/" + e.category}>
          ← {categories.find((c) => c.id === e.category)?.name}
        </Link>
        <div className="split">
          <img src={e.image} alt={e.name} />
          <div>
            <h1 className="title">{e.name}</h1>
            <p>{e.description}</p>
            <p>
              {e.day} January · {e.time || "Time TBA"} ·{" "}
              {e.venue || "Venue TBA"}
            </p>
            <p>
              {e.size > 1 ? "Team of 2–" + e.size : "Individual"} · ₹{e.fee}{" "}
              demo fee
            </p>
            <p>Club & eligibility · TBA</p>
            <button
              className="button"
              disabled={!available(e, m)}
              onClick={() => {
                update({ cart: Array.from(new Set([...m.cart, e.id])) });
                router.push("/register");
              }}
            >
              {available(e, m) ? "Register now" : "Registration closed"}
            </button>
          </div>
        </div>
        <div className="tools">
          {[
            "Overview",
            "Rules",
            "Event format",
            "Judging criteria",
            "Prizes",
            "Contact",
          ].map((s) => (
            <button key={s} aria-pressed={tab === s} onClick={() => T(s)}>
              {s}
            </button>
          ))}
        </div>
        {tab === "Contact" ? (
          contact
        ) : (
          <p>
            {tab === "Rules"
              ? e.rules
              : tab === "Overview"
                ? e.description
                : "TBA"}
          </p>
        )}
      </section>
    );
  const home = path === "home",
    list = !!category || path === "register";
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
            (!status || available(x as Contest, m) === (status === "Open")),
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
              <p className="tagline">A TWO-DAY NATIONAL LEVEL TECH FEST</p>
              <div className="actions">
                <button
                  className="button"
                  onClick={() => router.push("/register")}
                >
                  <span>REGISTER NOW</span>
                  <ChevronRight size={19} aria-hidden="true" />
                </button>
                <a className="explore-link" href="/events">
                  <span>EXPLORE EVENTS</span>
                  <span aria-hidden="true">⟶</span>
                </a>
              </div>
            </div>
            <div className="mascot-stage">
              <div className="technical-grid" />
              <img
                src="/generated/lion.png"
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
              <a
                href="/about"
                className="hero-organizer"
                aria-label="About ANITS and Pragnotsav"
              >
                <span>UNDER</span>
                <img
                  className="pragnotsav-logo"
                  src="/branding/pragnotsav-transparent.png"
                  alt="Pragnotsav — Celebrating Knowledge"
                />
              </a>
            </div>
          </section>

          {about}
        </>
      )}
      <section>
        {category && <img className="banner" alt="" src={category.image} />}
        <h1 className="title">
          {category?.name || (list ? "Select events" : "Explore events")}
        </h1>
        <p>{category?.description}</p>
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
                values={categories.map((c) => [c.id, c.name])}
                value={cat}
                set={C}
              />
            )}
            {list && (
              <Filter
                label="statuses"
                values={options(["Open", "Closed"])}
                value={status}
                set={S}
              />
            )}
            <button onClick={() => B(!sort)} aria-pressed={sort}>
              A–Z
            </button>
          </div>
        )}
        <div className="tiles">
          {cards.slice(0, home ? 4 : undefined).map((x) => (
            <article key={x.id}>
              <Link href={"/events/" + x.id}>
                <img src={x.image} alt="" />
                <h3>{x.name}</h3>
                <p>{x.description}</p>
                <b>
                  {"size" in x
                    ? (available(x as Contest, m) ? "Open" : "Closed") +
                      " · View details →"
                    : "Explore →"}
                </b>
              </Link>
              {path === "register" && "size" in x && (
                <button
                  disabled={!available(x as Contest, m)}
                  onClick={() =>
                    update({
                      cart: m.cart.includes(x.id)
                        ? m.cart.filter((i) => i !== x.id)
                        : [...m.cart, x.id],
                    })
                  }
                >
                  {m.cart.includes(x.id)
                    ? "Remove"
                    : "Add · ₹" + (x as Contest).fee}
                </button>
              )}
            </article>
          ))}
        </div>
        {!cards.length && empty}
        {path === "register" && (
          <div className="basket">
            Selected ·{" "}
            {m.cart
              .map((i) => events.find((x) => x.id === i)?.name)
              .join(", ") || "None"}{" "}
            {!!m.cart.length && <A to="checkout">Continue →</A>}
          </div>
        )}
        {home && <A to="events">View all events</A>}
      </section>
      {home && (
        <>
          <section>
            <h2 className="title">Festival highlights</h2>
            <p>
              Technical events　 /　 Creative competitions　 /　 Robotics　 /　
              Innovation　 /　 Entertainment
            </p>
          </section>
          {sponsors}
          {faq}
          <section>
            <A to="register">Register for IGNITION 2K27</A>
          </section>
        </>
      )}
    </>
  );
}
