"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, ShieldUser, X } from "lucide-react";
import styles from "./navigation.module.css";
import dynamic from "next/dynamic";
import { connect, retryDashboard, useFest } from "../stores/festival";
import { Public } from "../components/Public";
import { Policy } from "../components/Policies";
import { address, isPolicy, policies } from "../components/policyPages";
import { AnitsLogo } from "../components/Associations";

const loading = () => (
  <section className="skeleton" role="status">
    <i aria-hidden="true" />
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
const StudentPass = dynamic(
  () => import("../components/StudentPass").then((mod) => mod.StudentPass),
  { loading },
);
const Checkout = dynamic(
  () => import("../components/Checkout").then((mod) => mod.Checkout),
  { loading },
);

export default function Site() {
  useEffect(connect, []);
  const path = usePathname().slice(1) || "home";
  return <PageContent key={path} path={path} />;
}

function PageContent({ path }: { path: string }) {
  const [role, tab] = path.split("/");
  const { m, ready, error, adminLoadFailed } = useFest();
  const [menu, setMenu] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setMenu(false);
    };
    const desktop = window.matchMedia("(min-width: 1051px)");
    const close = () => setMenu(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [menu]);

  const links = [
    "home",
    "events",
    "schedule",
    "about",
    "sponsors",
    "contact",
    "pass",
  ].map((n) => (
    <Link
      key={n}
      className={n === role ? "active" : ""}
      aria-current={n === role ? "page" : undefined}
      href={n === "home" ? "/" : "/" + n}
    >
      {n === "pass" ? "My pass" : n}
    </Link>
  ));
  const needsSession = [
    "admin",
    "auth",
    "checkout",
    "register",
    "pass",
  ].includes(role);
  return (
    <>
      <header
        className={styles.bar}
        ref={header}
        onKeyDown={(event) => {
          if (menu && event.key === "Escape") {
            setMenu(false);
            toggle.current?.focus();
          }
        }}
      >
        <Link href="/" className="brand" onClick={() => setMenu(false)}>
          <AnitsLogo />
          <img
            className="nav-emblem"
            src="/branding/ignition-mechanical-transparent.webp"
            alt="Ignition home"
          />
        </Link>
        <button
          ref={toggle}
          className={styles.toggle}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-controls="main-navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav
          id="main-navigation"
          aria-label="Main"
          className={styles.links}
          data-open={menu}
          onClick={() => setMenu(false)}
        >
          {links}
          <Link
            className={styles.admin}
            href="/admin"
            aria-current={
              role === "admin" || role === "auth" ? "page" : undefined
            }
          >
            <ShieldUser size={17} aria-hidden="true" />
            {m.admin || m.club ? "Dashboard" : "Admin"}
          </Link>
        </nav>
        <Link
          className={styles.register}
          href="/register"
          onClick={() => setMenu(false)}
        >
          Register
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </header>
      {error && (
        <div className="demo" role="alert">
          {error}
        </div>
      )}
      <main className={path === "home" ? "festival" : "festival interior"}>
        {!ready && needsSession ? (
          loading()
        ) : adminLoadFailed && (role === "admin" || path === "auth/login") ? (
          <section>
            <h1 className="title">Dashboard unavailable</h1>
            <p>
              We couldn't verify your session or load the dashboard. Retry
              without entering your password again.
            </p>
            <button className="button" onClick={retryDashboard}>
              Retry
            </button>
          </section>
        ) : role === "admin" ? (
          <Desk role="admin" tab={tab} />
        ) : role === "auth" && ["login", "forgot", "reset"].includes(tab) ? (
          <Auth page={tab} />
        ) : role === "checkout" ? (
          <Checkout />
        ) : role === "pass" ? (
          <StudentPass receipt={tab} />
        ) : isPolicy(role) && !tab ? (
          <Policy page={role} />
        ) : (
          <Public path={path} />
        )}
      </main>
      <footer className="foot">
        <div className="foot-brand">
          <img width="170" src={m.settings.logo} alt={m.settings.name} />
          <p>
            National tech fest of ANITS Mechanical Engineering.
            <br />
            07–08 January 2027
          </p>
          <img
            width="130"
            src="/branding/pragnotsav-transparent.webp"
            alt="Pragnotsav"
          />
        </div>
        <div>
          <h2>Explore</h2>
          <div className="foot-links">{links}</div>
        </div>
        <div>
          <h2>Contact</h2>
          <a href={"mailto:" + m.settings.email}>{m.settings.email}</a>
          <a href="https://www.instagram.com/ignition_2k27/">@ignition_2k27</a>
          <address>{address.join(", ")}</address>
        </div>
        <div>
          <h2>More</h2>
          {Object.entries({ ...policies, admin: "Admin login" }).map(
            ([page, label]) => (
              <Link href={"/" + page} key={page}>
                {label}
              </Link>
            ),
          )}
        </div>
      </footer>
    </>
  );
}
