import React from "react";
import { motion } from "framer-motion";
import { useInView } from "../hooks/useInView";
import { ArrowRight, Trophy, Award, ShieldCheck, Flame } from "lucide-react";
import { EVENT_CONFIG } from "../data/eventData";

export const PrizeSection: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  return (
    <section
      id="prizes"
      ref={ref}
      className="py-24 md:py-36 bg-[#0B0B0B] relative overflow-hidden"
    >
      {/* Background Volumetric Glow behind First Place Podium */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#FF6A00]/8 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20 md:mb-28">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-4"
          >
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              RECOGNIZE THE BUILDERS
            </span>
            <span className="w-6 h-px bg-[#FF6A00]" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight mb-6"
          >
            Make it real. <br />
            <span className="text-[#FF6A00]">Make it count.</span>
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={
              inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }
            }
            transition={{ duration: 0.7, delay: 0.2 }}
            className="inline-block p-6 bg-[#141414] border border-white/10 rounded-sm mb-4"
          >
            <span className="text-xs font-mono font-semibold text-[#9B9B9B] tracking-[0.2em] uppercase block mb-1">
              TOTAL CUMULATIVE POOL
            </span>
            <span className="font-heading font-black text-5xl sm:text-6xl text-[#FF6A00] drop-shadow-[0_0_35px_rgba(255,106,0,0.5)]">
              {EVENT_CONFIG.totalPrize}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-sm sm:text-base text-[#9B9B9B] leading-relaxed max-w-xl mx-auto"
          >
            Your idea deserves more than applause. Build something extraordinary
            and compete for the IGNITE prize pool.
          </motion.p>
        </div>

        {/* Podium Layout for Top 3 Awards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-end max-w-5xl mx-auto mb-16">
          {/* Second Place (Left on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="order-2 md:order-1 bg-[#141414] border border-white/10 hover:border-white/20 p-8 flex flex-col justify-between rounded-sm relative group"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/20" />
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-sm font-bold text-white/50 tracking-widest">
                RANK // 02
              </span>
              <Award className="w-5 h-5 text-white/40" />
            </div>
            <div className="text-center my-6">
              <div className="text-xs font-mono tracking-widest text-[#9B9B9B] uppercase mb-2">
                SECOND PLACE
              </div>
              <div className="font-heading font-black text-4xl sm:text-5xl text-[#F5F3EF]">
                ₹12,000
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 text-center text-xs font-mono text-[#9B9B9B]">
              RUNNER-UP TROPHY & CERTIFICATE
            </div>
          </motion.div>

          {/* First Place (Center on desktop - Elevated & Highlighted) */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="order-1 md:order-2 bg-[#1B1B1B] border-2 border-[#FF6A00] p-10 sm:p-12 flex flex-col justify-between rounded-sm relative shadow-[0_0_50px_rgba(255,106,0,0.25)] group md:-translate-y-6"
          >
            {/* Top Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FF6A00] text-black font-heading font-black text-[10px] tracking-[0.25em] py-1 px-4 uppercase shadow-lg flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 fill-black" />
              CHAMPIONS
            </div>

            <div className="flex items-center justify-between mb-6 pt-2">
              <span className="font-mono text-sm font-bold text-[#FF6A00] tracking-widest">
                RANK // 01
              </span>
              <Trophy className="w-7 h-7 text-[#FF6A00] drop-shadow-[0_0_12px_rgba(255,106,0,0.6)]" />
            </div>

            <div className="text-center my-8">
              <div className="text-xs font-mono font-bold tracking-[0.25em] text-[#FF8A35] uppercase mb-2">
                FIRST PLACE
              </div>
              <div className="font-heading font-black text-5xl sm:text-6xl text-[#FF6A00] drop-shadow-[0_0_25px_rgba(255,106,0,0.5)]">
                ₹20,000
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 text-center">
              <span className="text-xs font-mono font-semibold text-[#F5F3EF]">
                GRAND CHAMPION TROPHY + MERIT CITATION
              </span>
            </div>
          </motion.div>

          {/* Third Place (Right on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="order-3 md:order-3 bg-[#141414] border border-white/10 hover:border-white/20 p-8 flex flex-col justify-between rounded-sm relative group"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/10" />
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-sm font-bold text-white/40 tracking-widest">
                RANK // 03
              </span>
              <ShieldCheck className="w-5 h-5 text-white/30" />
            </div>

            <div className="text-center my-6">
              <div className="text-xs font-mono tracking-widest text-[#9B9B9B] uppercase mb-2">
                THIRD PLACE
              </div>
              <div className="font-heading font-black text-4xl sm:text-5xl text-[#F5F3EF]">
                ₹8,000
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 text-center text-xs font-mono text-[#9B9B9B]">
              SECOND RUNNER-UP CITATION & TROPHY
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <a
            href="#register"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-[#9B9B9B] hover:text-[#FF6A00] transition-colors uppercase group"
          >
            <span>VIEW PRIZE DETAILS & CRITERIA</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
};
