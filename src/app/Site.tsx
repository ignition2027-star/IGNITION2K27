"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, Settings } from "lucide-react";
import gsap from "gsap";
import { useFest } from "../stores/festival";
import { mock } from "../services";
import { Desk, Auth } from "../components/Desk";
import { Checkout } from "../components/Checkout";
import { Public } from "../components/Public";
export default function Site() {
  const path = usePathname().slice(1) || "home",
    [role, tab] = path.split("/");
  const { m, update } = useFest(),
    [ready, set] = useState(false),
    [menu, M] = useState(false),
    [splash, S] = useState(false);
  useEffect(() => {
    try {
      update(mock.load());
      S(
        location.pathname === "/" &&
          !sessionStorage.seen &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      sessionStorage.seen = "1";
    } catch {}
    set(true);
    const t = setTimeout(() => S(false), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    M(false);
    if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const ctx = gsap.context(() => {
      gsap.from("main section:first-child", {
        opacity: 0,
        y: 10,
        duration: 0.35,
      });
      if (document.querySelector(".hero-brand-title,.loading-emblem,progress"))
        gsap.from(".hero-brand-title,.loading-emblem,progress", {
          scale: 0.94,
          opacity: 0,
          duration: 0.55,
        });
    });
    return () => ctx.revert();
  }, [path, ready, splash]);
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
  if (!ready) return <section className="skeleton">Loading festival…</section>;
  if (splash)
    return (
      <main>
        <section className="loader">
          <Settings size={180} />
          <div className="loader-partners">
            <strong>ANITS</strong>
            <span />
            <img
              className="pragnotsav-logo"
              src="/branding/pragnotsav-transparent.png"
              alt="Pragnotsav"
            />
          </div>
          <img
            className="art loading-emblem"
            src={m.settings.logo}
            alt="Ignition"
          />
          <p>SYSTEM INITIALIZING</p>
          <div className="progress">
            <span />
          </div>
          <button onClick={() => S(false)}>Skip intro</button>
        </section>
      </main>
    );
  return (
    <>
      <header>
        <Link href="/" className="brand">
          <img
            className="nav-emblem"
            src="/branding/ignition-mechanical-transparent.png"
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
      <main key={path}>
        {role === "admin" || role === "student" || role === "coordinator" ? (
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
          src="/branding/pragnotsav-transparent.png"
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
