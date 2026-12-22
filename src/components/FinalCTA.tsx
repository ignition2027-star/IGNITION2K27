import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { ArrowRight, Sparkles, ChevronDown } from 'lucide-react';

export const FinalCTA: React.FC = () => {
  const { ref, inView } = useInView(0.12);

  const handleScroll = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={ref}
      className="py-24 md:py-36 bg-gradient-to-b from-white to-orange-50/60 relative overflow-hidden text-center border-t border-gray-200"
    >
      {/* Background Poster Splatter Elements */}
      <div className="absolute top-0 left-0 w-64 h-32 bg-[#FF6A00]/10 -rotate-12 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-32 bg-[#0B0B0B]/5 rotate-12 pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Micro Tagline */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 mb-6 py-1.5 px-4 rounded-full bg-orange-100 border border-orange-200"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
          <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
            36 HOURS. ZERO LIMITS.
          </span>
        </motion.div>

        {/* Grand Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 25 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-heading font-black text-5xl sm:text-7xl md:text-8xl tracking-tight leading-[0.95] text-[#0B0B0B] mb-6"
        >
          THE NEXT <br />
          BIG THING <br />
          <span className="text-[#FF6A00]">STARTS HERE.</span>
        </motion.h2>

        {/* Supporting Text */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base sm:text-lg text-[#555] max-w-xl mx-auto leading-relaxed mb-10"
        >
          36 hours. Five domains. Countless possibilities. One opportunity to build
          something that matters.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 mb-12"
        >
          <button
            onClick={() => handleScroll('#register')}
            className="group inline-flex items-center justify-center gap-2.5 px-8 py-4 text-xs sm:text-sm font-heading font-black uppercase tracking-widest text-white bg-[#FF6A00] hover:bg-[#FF8A35] rounded-md shadow-lg transition-all duration-200 active:scale-95"
          >
            <span>Register for IGNITE</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => handleScroll('#themes')}
            className="inline-flex items-center justify-center gap-2 px-7 py-4 text-xs sm:text-sm font-heading font-bold uppercase tracking-widest text-[#111] hover:text-black bg-white hover:bg-gray-100 border border-gray-300 rounded-md shadow-sm transition-all duration-200"
          >
            <span>Explore 5 Domains</span>
            <ChevronDown className="w-4 h-4 text-[#FF6A00]" />
          </button>
        </motion.div>

        {/* Meta details */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 font-mono text-xs text-[#666] pt-8 border-t border-gray-200 max-w-2xl mx-auto">
          <div>
            <span className="text-gray-400 block text-[10px]">EVENT DATE</span>
            <span className="font-bold text-[#111]">DECEMBER 15–16, 2026</span>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <div>
            <span className="text-gray-400 block text-[10px]">REGISTRATION DEADLINE</span>
            <span className="font-bold text-[#FF6A00]">10 DECEMBER 2026</span>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <div>
            <span className="text-gray-400 block text-[10px]">VENUE LOCATION</span>
            <span className="font-bold text-[#111]">ANITS MECH BLOCK, VIZAG</span>
          </div>
        </div>

      </div>
    </section>
  );
};
