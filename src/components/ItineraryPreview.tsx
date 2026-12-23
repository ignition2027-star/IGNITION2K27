import React from "react";
import { motion } from "framer-motion";
import { useInView } from "../hooks/useInView";
import { ArrowRight, Clock, Flame, CheckCircle2 } from "lucide-react";
import { ITINERARY } from "../data/eventData";

export const ItineraryPreview: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  return (
    <section
      id="schedule"
      ref={ref}
      className="py-24 md:py-36 bg-[#0B0B0B] relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 md:mb-20">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                THE CLOCK STARTS
              </span>
            </div>
            <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight">
              36 hours. <br />
              <span className="text-[#FF6A00]">One relentless sprint.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[#9B9B9B] bg-[#141414] border border-white/10 px-5 py-3 rounded-sm">
            <Clock className="w-4 h-4 text-[#FF6A00]" />
            <span>START: DEC 15, 11:00 AM IST</span>
            <span>—</span>
            <span>FINISH: DEC 16, 11:00 PM IST</span>
          </div>
        </div>

        {/* 3 Phases Column Grid (Desktop: Horizontal Timeline Flow) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {ITINERARY.map((phase, pIndex) => (
            <motion.div
              key={phase.day}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.7, delay: pIndex * 0.15 }}
              className="bg-[#141414] border border-white/10 p-8 flex flex-col justify-between rounded-sm relative group hover:border-white/20 transition-all duration-300"
            >
              {/* Top Accent Stripe */}
              <div
                className="absolute top-0 left-0 right-0 h-1 transition-colors"
                style={{ backgroundColor: phase.color }}
              />

              <div>
                {/* Phase Header */}
                <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/5">
                  <div>
                    <span
                      className="font-mono text-xs font-bold tracking-widest uppercase block"
                      style={{ color: phase.color }}
                    >
                      STAGE // 0{pIndex + 1}
                    </span>
                    <h3 className="font-heading font-black text-2xl text-[#F5F3EF] mt-1">
                      {phase.day === "NIGHT" ? "NIGHT SHIFT" : phase.day}
                    </h3>
                  </div>

                  <span className="font-mono text-xs text-[#9B9B9B] bg-white/5 px-2.5 py-1 rounded-sm border border-white/5">
                    {phase.date}
                  </span>
                </div>

                {/* Timeline Event Items */}
                <div className="space-y-4">
                  {phase.events.map((event, eIndex) => (
                    <div
                      key={eIndex}
                      className={`flex items-start gap-4 p-3 rounded-sm transition-colors ${
                        event.key
                          ? "bg-white/[0.03] border border-white/10"
                          : "hover:bg-white/[0.02]"
                      }`}
                    >
                      {/* Checkpoint Indicator */}
                      <div className="mt-1">
                        {event.key ? (
                          <Flame className="w-4 h-4 text-[#FF6A00]" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-white/20 ml-1 mt-1" />
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-heading text-sm font-bold tracking-wide ${
                              event.key ? "text-[#F5F3EF]" : "text-white/70"
                            }`}
                          >
                            {event.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#FF8A35]">
                            {event.time}
                          </span>
                        </div>

                        {event.key && (
                          <span className="font-mono text-[9px] tracking-widest text-[#FF6A00] uppercase block mt-1">
                            MILESTONE CHECKPOINT
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phase Footer Status */}
              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-[#9B9B9B]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white/40" /> 100%
                  IN-PERSON LABS
                </span>
                <span style={{ color: phase.color }}>ACTIVE TRACK</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View Full Schedule CTA */}
        <div className="mt-12 text-center">
          <a
            href="#register"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-[#FF6A00] hover:text-[#FF8A35] uppercase transition-colors group"
          >
            <span>VIEW DETAILED HOUR-BY-HOUR ITINERARY</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
};
