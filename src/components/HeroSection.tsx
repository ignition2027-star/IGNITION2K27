import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Users, ArrowRight, Flame, Sparkles, Lightbulb } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';
import { EVENT_CONFIG } from '../data/eventData';

export const HeroSection: React.FC = () => {
  const countdown = useCountdown(EVENT_CONFIG.startDate, EVENT_CONFIG.endDate);

  const handleScrollTo = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen bg-white text-[#111111] overflow-hidden pt-20 pb-16 flex flex-col justify-between"
    >
      {/* Background Engineering Dots & Light Grid */}
      <div className="absolute inset-0 tech-dot-bg opacity-40 pointer-events-none" />

      {/* Dynamic Angular Orange & Black Brush Strokes on Left (from poster) */}
      <div className="absolute top-0 left-0 w-48 sm:w-80 h-96 pointer-events-none select-none z-0 overflow-hidden">
        <div className="absolute -top-12 -left-20 w-80 h-36 bg-[#0B0B0B] -rotate-[35deg] shadow-xl" />
        <div className="absolute top-16 -left-16 w-80 h-28 bg-[#FF6A00] -rotate-[30deg] shadow-lg opacity-95" />
        <div className="absolute top-44 -left-24 w-72 h-14 bg-[#FF8A35] -rotate-[25deg] opacity-80" />
        <div className="absolute top-56 -left-20 w-60 h-8 bg-[#0B0B0B] -rotate-[35deg]" />
      </div>

      {/* Dynamic Angular Orange & Black Brush Strokes on Right (from poster) */}
      <div className="absolute top-0 right-0 w-48 sm:w-80 h-96 pointer-events-none select-none z-0 overflow-hidden">
        <div className="absolute -top-12 -right-20 w-80 h-36 bg-[#FF6A00] rotate-[35deg] shadow-xl" />
        <div className="absolute top-16 -right-16 w-80 h-28 bg-[#0B0B0B] rotate-[30deg] shadow-lg opacity-95" />
        <div className="absolute top-44 -right-24 w-72 h-14 bg-[#FF8A35] rotate-[25deg] opacity-80" />
        <div className="absolute top-56 -right-20 w-60 h-8 bg-[#FF6A00] rotate-[35deg]" />
      </div>

      {/* Bottom corner accents */}
      <div className="absolute -bottom-10 -left-10 w-48 h-20 bg-[#FF6A00] rotate-[25deg] opacity-60 pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-48 h-20 bg-[#0B0B0B] -rotate-[25deg] opacity-70 pointer-events-none" />

      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 relative z-10 my-auto">
        
        {/* Top Institutional Header from poster */}
        <div className="text-center pt-6 pb-4 border-b border-gray-200/80 mb-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-heading font-black text-xs sm:text-sm md:text-base tracking-[0.2em] text-[#0B0B0B] uppercase">
              ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY AND SCIENCES
            </h2>
            <div className="flex items-center justify-center gap-3 mt-1">
              <span className="w-8 h-px bg-[#FF6A00]" />
              <p className="font-heading text-[10px] sm:text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                DEPARTMENT OF MECHANICAL ENGINEERING
              </p>
              <span className="w-8 h-px bg-[#FF6A00]" />
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/5 border border-black/10">
              <span className="font-mono text-[10px] font-bold tracking-widest text-[#111111] uppercase">
                U TOO CAN PRESENTS
              </span>
            </div>
          </motion.div>
        </div>

        {/* Hero Center Grid: Left Sketch Annotation + Center Main IGNITE + Right Action Matrix */}
        <div className="relative py-4 sm:py-6">
          
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Left Hand-Drawn Sketch Annotations (Poster Style) */}
            <div className="hidden lg:flex flex-col items-start w-56 text-left select-none">
              <div className="bg-[#FF6A00]/10 border border-[#FF6A00]/30 p-3 rounded-lg rotate-[-4deg] mb-3 shadow-sm">
                <span className="font-hand text-xs text-[#FF6A00] font-bold block">
                  A 36-HOUR HACKATHON
                </span>
                <span className="font-hand text-[11px] text-[#0B0B0B] leading-tight block">
                  TO SOLVE REAL-WORLD PROBLEMS ➔
                </span>
              </div>
              <div className="font-hand text-xs text-[#555] space-y-0.5 ml-2">
                <div>✦ Ideas</div>
                <div>✦ People</div>
                <div>✦ Technology</div>
                <div>✦ Impact</div>
              </div>
            </div>

            {/* Center Stage: Fiery IGNITE Title & Flame */}
            <div className="text-center flex-1 max-w-2xl mx-auto">
              {/* Crown doodle */}
              <div className="flex justify-center mb-1">
                <svg width="34" height="22" viewBox="0 0 34 22" fill="none">
                  <path
                    d="M2 18 L6 4 L14 12 L17 2 L20 12 L28 4 L32 18 Z"
                    stroke="#111"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="17" cy="20" r="1.5" fill="#FF6A00" />
                </svg>
              </div>

              {/* Central Fiery IGNITE Brand Headline */}
              <div className="relative inline-block select-none">
                {/* Flame Graphic on the I / G */}
                <div className="absolute -top-10 sm:-top-14 left-1/2 -translate-x-4 z-20 pointer-events-none">
                  <svg width="60" height="70" viewBox="0 0 60 70" fill="none" className="drop-shadow-lg">
                    <path
                      d="M30 0C30 0 45 20 45 38C45 52 35 65 24 65C12 65 5 54 5 40C5 28 15 20 20 10C20 10 18 22 25 28C28 20 30 0 30 0Z"
                      fill="#FF6A00"
                    />
                    <path
                      d="M28 20C28 20 38 32 38 44C38 52 32 60 25 60C18 60 14 54 14 46C14 38 20 30 24 24C24 24 22 30 26 34C28 28 28 20 28 20Z"
                      fill="#FFAA00"
                    />
                    <circle cx="25" cy="50" r="4" fill="#FFFFFF" />
                  </svg>
                </div>

                <h1 className="font-heading font-black text-6xl sm:text-8xl md:text-9xl tracking-tight text-[#0B0B0B] leading-none select-none relative z-10 italic">
                  IGN<span className="text-[#FF6A00] fire-text-glow">I</span>TE
                </h1>

                {/* Brush underline effect */}
                <div className="w-full h-3 sm:h-4 bg-[#FF6A00] -rotate-1 rounded-sm mt-1 mx-auto shadow-md" />
              </div>

              {/* Hackathon Duration Banner */}
              <div className="mt-4">
                <span className="font-heading font-black text-2xl sm:text-4xl md:text-5xl tracking-wider text-[#FF6A00] uppercase block">
                  36-HOUR HACKATHON
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.25em] text-[#333333] uppercase block mt-1">
                  36 HOURS. ZERO LIMITS. IDEAS INTO IMPACT.
                </span>
              </div>
            </div>

            {/* Right Hand-Drawn Action Keywords (Poster Style) */}
            <div className="hidden lg:flex flex-col items-end w-56 text-right select-none">
              <div className="flex items-center gap-2 mb-2 bg-yellow-400/10 border border-yellow-500/30 px-3 py-1.5 rounded-lg">
                <Lightbulb className="w-4 h-4 text-amber-500 animate-pulse" />
                <span className="font-hand text-xs font-bold text-[#111]">INNOVATE!</span>
              </div>

              {/* Poster badge tags */}
              <div className="space-y-1 font-heading text-xs font-black tracking-widest text-[#0B0B0B] uppercase">
                <div className="bg-black text-white px-2 py-0.5 rounded-sm rotate-[2deg] inline-block">
                  ENHANCE
                </div>
                <div className="bg-[#FF6A00] text-white px-2 py-0.5 rounded-sm -rotate-[2deg] inline-block">
                  EXPLORE
                </div>
                <div className="bg-black text-white px-2 py-0.5 rounded-sm rotate-[1deg] inline-block">
                  EXECUTE
                </div>
              </div>

              <div className="font-hand text-[11px] text-[#666] mt-3 space-y-0.5">
                <div>BUILD ✦ SOLVE</div>
                <div>LEARN ✦ CONNECT</div>
                <div>GROW ➔</div>
              </div>
            </div>

          </div>
        </div>

        {/* Rounded Event Information Pill Bar (Matching the exact poster layout) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 mb-8 max-w-5xl mx-auto bg-white rounded-full border-2 border-gray-200/90 shadow-xl py-3 px-6 sm:px-8"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-gray-200 text-left">
            
            {/* Pill 1: Dates */}
            <div className="flex items-center gap-3 pt-2 md:pt-0 sm:px-3">
              <div className="w-10 h-10 rounded-full bg-[#FF6A00]/10 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold tracking-wider text-[#777] uppercase block">
                  DECEMBER
                </span>
                <span className="font-heading font-black text-sm sm:text-base text-[#111] leading-tight block">
                  15<sup className="text-xs">TH</sup> – 16<sup className="text-xs">TH</sup>
                </span>
                <span className="text-[10px] font-mono text-[#555] block">2026</span>
              </div>
            </div>

            {/* Pill 2: Time */}
            <div className="flex items-center gap-3 pt-2 md:pt-0 sm:px-3">
              <div className="w-10 h-10 rounded-full bg-[#FF6A00]/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div>
                <span className="font-heading font-black text-xs sm:text-sm text-[#111] leading-tight block">
                  11:00 AM TO 11:00 PM
                </span>
                <span className="font-mono text-[11px] font-bold text-[#FF6A00] block">
                  (36 HOURS)
                </span>
              </div>
            </div>

            {/* Pill 3: Venue */}
            <div className="flex items-center gap-3 pt-2 md:pt-0 sm:px-3">
              <div className="w-10 h-10 rounded-full bg-[#FF6A00]/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div>
                <span className="font-heading font-black text-xs sm:text-sm text-[#111] leading-tight block">
                  ANITS MECH BLOCK
                </span>
                <span className="text-[10px] font-mono text-[#666] tracking-wider block">
                  VISAKHAPATNAM
                </span>
              </div>
            </div>

            {/* Pill 4: Team Size */}
            <div className="flex items-center gap-3 pt-2 md:pt-0 sm:px-3">
              <div className="w-10 h-10 rounded-full bg-[#FF6A00]/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold tracking-wider text-[#777] uppercase block">
                  TEAM SIZE
                </span>
                <span className="font-heading font-black text-sm sm:text-base text-[#FF6A00] leading-tight block">
                  1 – 4 MEMBERS
                </span>
              </div>
            </div>

          </div>
        </motion.div>

        {/* Sub-banner: 5 Themes | 10 Problem Statements | Software + Hardware Tracks */}
        <div className="text-center font-mono text-xs sm:text-sm font-bold tracking-widest uppercase mb-8 text-[#444]">
          <span>5 THEMES</span>
          <span className="mx-2 text-[#FF6A00]">|</span>
          <span>10 PROBLEM STATEMENTS</span>
          <span className="mx-2 text-[#FF6A00]">|</span>
          <span className="text-[#FF6A00]">SOFTWARE + HARDWARE TRACKS</span>
        </div>

        {/* Action Controls & Countdown Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => handleScrollTo('#register')}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#FF6A00] hover:bg-[#FF8A35] text-white font-heading font-black text-xs sm:text-sm tracking-widest uppercase rounded-sm shadow-[0_4px_20px_rgba(255,106,0,0.4)] flex items-center justify-center gap-2 transition-all duration-200 active:scale-95"
          >
            <span>REGISTER YOUR TEAM</span>
            <ArrowRight size={16} />
          </button>

          <button
            onClick={() => handleScrollTo('#themes')}
            className="w-full sm:w-auto px-7 py-3.5 bg-[#0B0B0B] hover:bg-[#222] text-white font-heading font-bold text-xs sm:text-sm tracking-widest uppercase rounded-sm shadow-md flex items-center justify-center gap-2 transition-all duration-200"
          >
            <span>EXPLORE 5 THEMES</span>
          </button>

          {/* Live countdown pill */}
          <div className="w-full sm:w-auto px-4 py-2 bg-gray-100 border border-gray-300 rounded-sm font-mono text-xs font-bold text-[#111] flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-ping" />
            <span>STARTING IN:</span>
            <span className="text-[#FF6A00] font-black">
              {String(countdown.days).padStart(2, '0')}D : {String(countdown.hours).padStart(2, '0')}H :{' '}
              {String(countdown.minutes).padStart(2, '0')}M : {String(countdown.seconds).padStart(2, '0')}S
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};
