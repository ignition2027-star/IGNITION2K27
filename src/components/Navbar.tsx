import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { NAV_LINKS } from '../data/eventData';

export const Navbar: React.FC = () => {
  const { scrolled } = useScrollPosition();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Home');

  const handleNavClick = (href: string) => {
  const handleNavClick = (label: string, href: string) => {
    setActiveNav(label);
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0B0B0B]/90 backdrop-blur-md border-b border-white/10 py-3 shadow-2xl'
            : 'bg-transparent border-b border-transparent py-5'
            ? 'bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/10 py-3 shadow-xl'
            : 'bg-[#0D0D0D] border-b border-white/10 py-3.5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Brand logos & Title */}
          <div className="flex items-center gap-3">
            {/* ANITS Lotus Logo Placeholder SVG */}
            <div className="flex items-center gap-2">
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
                className="text-white opacity-90"
                className="text-white"
              >
                <path
                  d="M16 4C16 11 11 16 4 16C11 16 16 21 16 28C16 21 21 16 28 16C21 16 16 11 16 4Z"
                  d="M16 5C16 12 11 16 5 16C11 16 16 20 16 27C16 20 21 16 27 16C21 16 16 12 16 5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="16" r="2" fill="#FF6A00" />
                <circle cx="16" cy="16" r="2.5" fill="#FF6A00" />
              </svg>
              <span className="font-heading font-bold text-xs tracking-widest text-[#F5F3EF] uppercase hidden sm:inline-block">
              <span className="font-heading font-black text-xs tracking-widest text-[#F5F3EF] uppercase">
                ANITS
              </span>
            </div>

            <div className="h-4 w-px bg-white/20" />
            <div className="h-5 w-px bg-white/20" />

            {/* U2C / IGNITE */}
            {/* U2C U TOO CAN */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
                handleNavClick('Home', '#home');
              }}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <span className="font-heading font-black text-sm tracking-wider text-[#F5F3EF] group-hover:text-white transition-colors">
                U2C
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

          {/* Center Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="text-xs font-semibold uppercase tracking-[0.15em] text-[#9B9B9B] hover:text-[#F5F3EF] hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] transition-all duration-200 relative group py-1"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FF6A00] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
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
                      ? 'text-[#FF6A00] font-bold border-b-2 border-[#FF6A00]'
                      : 'text-[#D1D5DB] hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => handleNavClick('#register')}
              className="text-xs font-semibold uppercase tracking-wider text-[#9B9B9B] hover:text-[#F5F3EF] px-3 py-2 transition-colors"
              onClick={() => handleNavClick('Login', '#register')}
              className="text-xs font-semibold uppercase tracking-wider text-[#D1D5DB] hover:text-white px-3.5 py-1.5 rounded-sm border border-white/20 hover:border-white/40 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => handleNavClick('#register')}
              className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold font-heading uppercase tracking-widest text-black bg-[#FF6A00] hover:bg-[#FF8A35] transition-all duration-200 shadow-[0_0_20px_rgba(255,106,0,0.35)] hover:shadow-[0_0_30px_rgba(255,106,0,0.6)] active:scale-95"
              onClick={() => handleNavClick('Register', '#register')}
              className="relative inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold font-heading uppercase tracking-widest text-white bg-[#FF6A00] hover:bg-[#FF8A35] transition-all duration-200 rounded-sm shadow-[0_0_15px_rgba(255,106,0,0.4)] active:scale-95"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-white/80 hover:text-white p-2 rounded focus:outline-none"
            className="md:hidden text-white/90 hover:text-white p-2 rounded focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 bg-[#0B0B0B]/98 backdrop-blur-2xl md:hidden flex flex-col justify-between pt-24 pb-10 px-8"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#0B0B0B]/98 backdrop-blur-2xl md:hidden flex flex-col justify-between pt-24 pb-8 px-6"
          >
            <div className="flex flex-col gap-6">
              <div className="border-b border-white/10 pb-4 mb-2">
                <span className="text-[10px] font-mono tracking-widest text-[#FF6A00] uppercase">
                  NAVIGATION / MENU
            <div className="flex flex-col gap-5">
              <div className="border-b border-white/10 pb-3 mb-2 flex items-center justify-between">
                <span className="text-xs font-mono tracking-widest text-[#FF6A00] uppercase font-bold">
                  U2C IGNITE NAVIGATION
                </span>
                <span className="text-[10px] font-mono text-white/50">36-HOUR HACKATHON</span>
              </div>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                    handleNavClick(link.label, link.href);
                  }}
                  className="font-heading text-2xl font-bold tracking-wider text-[#F5F3EF] hover:text-[#FF6A00] transition-colors py-1 flex items-center justify-between group"
                  className="font-heading text-xl font-bold tracking-wider text-white hover:text-[#FF6A00] transition-colors py-1 flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-[#FF6A00] opacity-0 group-hover:opacity-100 transition-opacity text-sm font-mono">
                    →
                  </span>
                  <span className="text-[#FF6A00] text-sm">→</span>
                </a>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-6 border-t border-white/10">
              <button
                onClick={() => handleNavClick('#register')}
                className="w-full py-3.5 text-xs font-bold font-heading uppercase tracking-widest text-black bg-[#FF6A00] flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,106,0,0.4)]"
                onClick={() => handleNavClick('Register', '#register')}
                className="w-full py-3.5 text-xs font-bold font-heading uppercase tracking-widest text-white bg-[#FF6A00] flex items-center justify-center gap-2 rounded-sm"
              >
                <span>Register Now</span>
                <ArrowUpRight size={16} />
              </button>
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 text-xs font-semibold uppercase tracking-widest text-[#9B9B9B] hover:text-white border border-white/10"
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

