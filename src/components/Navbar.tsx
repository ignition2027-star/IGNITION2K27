import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useScrollPosition } from "../hooks/useScrollPosition";
import { NAV_LINKS } from "../data/eventData";

export const Navbar: React.FC = () => {
  const { scrolled } = useScrollPosition();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");

  const handleNavClick = (label: string, href: string) => {
    setActiveNav(label);
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/10 py-3 shadow-xl"
            : "bg-[#0D0D0D] border-b border-white/10 py-3.5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between">
          {/* Left: ANITS Lotus Emblem + U2C U TOO CAN */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* ANITS Lotus Logo */}
            <div className="flex items-center gap-1.5">
              <svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-white"
              >
                <path
                  d="M16 5C16 12 11 16 5 16C11 16 16 20 16 27C16 20 21 16 27 16C21 16 16 12 16 5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="16" r="2.5" fill="#FF6A00" />
              </svg>
              <span className="font-heading font-black text-xs tracking-widest text-[#F5F3EF] uppercase">
                ANITS
              </span>
            </div>

            <div className="h-5 w-px bg-white/20" />

            {/* U2C U TOO CAN */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("Home", "#home");
              }}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="flex items-center">
                <span className="font-heading font-black text-base tracking-wider text-white">
                  U
                </span>
                <span className="font-heading font-black text-base tracking-wider text-[#FF6A00]">
                  2
                </span>
                <span className="font-heading font-black text-base tracking-wider text-white">
                  C
                </span>
              </div>
              <span className="text-[10px] font-mono tracking-widest text-[#9B9B9B] uppercase hidden sm:inline-block">
                U TOO CAN
              </span>
              <span className="text-white/30 text-xs font-mono">/</span>
              <span className="font-heading font-black text-sm tracking-wider text-[#FF6A00] drop-shadow-[0_0_12px_rgba(255,106,0,0.5)]">
                IGNITE
              </span>
            </a>
          </div>

          {/* Center Links (Matching the poster navbar) */}
          <nav className="hidden md:flex items-center gap-1 sm:gap-2">
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.label;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.label, link.href);
                  }}
                  className={`text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-sm transition-all duration-200 relative ${
                    isActive
                      ? "text-[#FF6A00] font-bold border-b-2 border-[#FF6A00]"
                      : "text-[#D1D5DB] hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => handleNavClick("Login", "#register")}
              className="text-xs font-semibold uppercase tracking-wider text-[#D1D5DB] hover:text-white px-3.5 py-1.5 rounded-sm border border-white/20 hover:border-white/40 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => handleNavClick("Register", "#register")}
              className="relative inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold font-heading uppercase tracking-widest text-white bg-[#FF6A00] hover:bg-[#FF8A35] transition-all duration-200 rounded-sm shadow-[0_0_15px_rgba(255,106,0,0.4)] active:scale-95"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-white/90 hover:text-white p-2 rounded focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#0B0B0B]/98 backdrop-blur-2xl md:hidden flex flex-col justify-between pt-24 pb-8 px-6"
          >
            <div className="flex flex-col gap-5">
              <div className="border-b border-white/10 pb-3 mb-2 flex items-center justify-between">
                <span className="text-xs font-mono tracking-widest text-[#FF6A00] uppercase font-bold">
                  U2C IGNITE NAVIGATION
                </span>
                <span className="text-[10px] font-mono text-white/50">
                  36-HOUR HACKATHON
                </span>
              </div>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.label, link.href);
                  }}
                  className="font-heading text-xl font-bold tracking-wider text-white hover:text-[#FF6A00] transition-colors py-1 flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-[#FF6A00] text-sm">→</span>
                </a>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-6 border-t border-white/10">
              <button
                onClick={() => handleNavClick("Register", "#register")}
                className="w-full py-3.5 text-xs font-bold font-heading uppercase tracking-widest text-white bg-[#FF6A00] flex items-center justify-center gap-2 rounded-sm"
              >
                <span>Register Now</span>
                <ArrowUpRight size={16} />
              </button>
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 text-xs font-semibold uppercase tracking-widest text-[#9B9B9B] hover:text-white border border-white/10 rounded-sm"
              >
                Login
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
