"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, ShieldUser, X } from "lucide-react";
import styles from "./navigation.module.css";
import dynamic from "next/dynamic";
import { useFest } from "../stores/festival";
import { connect } from "../stores/festival";
import { Public } from "../components/Public";
import { AnitsLogo } from "../components/Associations";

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
  useEffect(connect, []);
  const path = usePathname().slice(1) || "home";
  return <PageContent key={path} path={path} />;
}

function PageContent({ path }: { path: string }) {
  const [role, tab] = path.split("/");
  const { m, ready, error } = useFest();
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
  ].map((n) => (
    <Link
      key={n}
      className={n === role ? "active" : ""}
      aria-current={n === role ? "page" : undefined}
      href={n === "home" ? "/" : "/" + n}
    >
      {n}
    </Link>
  ));
  const needsSession = ["admin", "auth", "checkout", "register"].includes(role);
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
            {m.admin ? "Dashboard" : "Admin"}
          </Link>
        </nav>
        <Link
          className={styles.register}
          href="/register"
          onClick={() => setMenu(false)}
        >
          Register
          {m.cart.length ? (
            <span aria-label={m.cart.length + " selected events"}>
              {m.cart.length}
            </span>
          ) : (
            <ArrowUpRight size={18} aria-hidden="true" />
          )}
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
        ) : role === "admin" ? (
          <Desk role="admin" tab={tab} />
        ) : role === "auth" && ["login", "forgot", "reset"].includes(tab) ? (
          <Auth page={tab} />
        ) : role === "checkout" ? (
          <Checkout />
        ) : ["privacy", "terms"].includes(role) ? (
          <section>
            <h1 className="title">{role}</h1>Registration details are shared
            with festival administrators and stored in Supabase. Checkout does
            not process payments.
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
        {["privacy", "terms", "admin"].map((n) => (
          <Link href={"/" + n} key={n}>
            {n}
          </Link>
        ))}
        <span>ANITS · Mechanical Engineering</span>
      </footer>
    </>
  );
}
