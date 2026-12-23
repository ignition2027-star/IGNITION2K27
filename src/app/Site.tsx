"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useFest } from "../stores/festival";
import { mock } from "../services";
import { Public } from "../components/Public";

const loading = () => (
  <section className="skeleton" role="status">
    Loading…
  </section>
);
const Desk = dynamic(
  () => import("../components/Desk").then((mod) => mod.Desk),
  { loading },
);
const Auth = dynamic(
  () => import("../components/Desk").then((mod) => mod.Auth),
  { loading },
);
const Checkout = dynamic(
  () => import("../components/Checkout").then((mod) => mod.Checkout),
  { loading },
);

export default function Site() {
  const path = usePathname().slice(1) || "home";
  return <PageContent key={path} path={path} />;
}

function PageContent({ path }: { path: string }) {
  const [role, tab] = path.split("/");
  const { m, ready } = useFest(),
    [menu, M] = useState(false);
  useEffect(() => {
    if (useFest.getState().ready) return;
    try {
      useFest.setState({ m: mock.load(), ready: true });
    } catch {
      useFest.setState({ ready: true });
    }
  }, []);

  const links = [
    "home",
    "events",
    "schedule",
    "about",
    "sponsors",
    "contact",
  ].map((n) => (
    <Link
      key={n}
      className={n === role ? "active" : ""}
      href={n === "home" ? "/" : "/" + n}
    >
      {n}
    </Link>
  ));
  const needsSession = [
    "admin",
    "student",
    "coordinator",
    "auth",
    "checkout",
  ].includes(role);
  return (
    <>
      <header
        onKeyDown={(event) => {
          if (event.key === "Escape") M(false);
        }}
      >
        <Link href="/" className="brand" onClick={() => M(false)}>
          <img
            className="nav-emblem"
            src="/branding/ignition-mechanical-transparent.webp"
            alt="Ignition home"
          />
        </Link>
        <button
          className="menu"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => M(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? "expanded" : ""} onClick={() => M(false)}>
          {links}
          <Link href={m.user ? "/student" : "/auth/login"}>
            {m.user ? "Dashboard" : "Login"}
          </Link>
          <Link className="button small" href="/register">
            Register Now {m.cart.length || ""}
          </Link>
        </nav>
      </header>
      <div className="demo">
        DEMO · Fictional events, fees and accounts. Use sample details only.
      </div>
      <main>
        {!ready && needsSession ? (
          loading()
        ) : role === "admin" || role === "student" || role === "coordinator" ? (
          <Desk role={role} tab={tab} />
        ) : role === "auth" ? (
          <Auth page={tab} />
        ) : role === "checkout" ? (
          <Checkout />
        ) : ["privacy", "terms"].includes(role) ? (
          <section>
            <h1>{role}</h1>Demo only. Use fictional information. Session data
            stays in this tab. Remembered demo emails remain in this browser. No
            official payment, registration or pass is issued.
          </section>
        ) : (
          <Public path={path} />
        )}
      </main>
      <footer>
        <img width="145" src={m.settings.logo} alt={m.settings.name} />
        <img
          width="130"
          src="/branding/pragnotsav-transparent.webp"
          alt="Pragnotsav"
        />
        {links}
        <a href={"mailto:" + m.settings.email}>{m.settings.email}</a>
        <a href="https://www.instagram.com/ignition_2k27/">@ignition_2k27</a>
        {["privacy", "terms", "admin", "coordinator"].map((n) => (
          <Link href={"/" + n} key={n}>
            {n}
          </Link>
        ))}
        <span>ANITS · Mechanical Engineering</span>
      </footer>
    </>
  );
}
