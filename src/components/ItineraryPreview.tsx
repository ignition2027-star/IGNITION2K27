import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { ArrowRight, Clock, Flame, CheckCircle2 } from 'lucide-react';
import { Clock, Flame, CheckCircle2, ArrowRight } from 'lucide-react';
import { ITINERARY } from '../data/eventData';

export const ItineraryPreview: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  return (
    <section
      id="schedule"
      ref={ref}
      className="py-24 md:py-36 bg-[#0B0B0B] relative overflow-hidden"
      className="py-20 md:py-28 bg-[#F8F9FA] relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 md:mb-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#FF6A00]" />
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                THE CLOCK STARTS
              </span>
            </div>
            <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight">
            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B] leading-tight">
              36 hours. <br />
              <span className="text-[#FF6A00]">One relentless sprint.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[#9B9B9B] bg-[#141414] border border-white/10 px-5 py-3 rounded-sm">
          <div className="flex items-center gap-3 text-xs font-mono font-bold text-[#444] bg-white border border-gray-200 px-4 py-2.5 rounded-lg shadow-sm">
            <Clock className="w-4 h-4 text-[#FF6A00]" />
            <span>START: DEC 15, 11:00 AM IST</span>
            <span>—</span>
            <span>FINISH: DEC 16, 11:00 PM IST</span>
            <span>SUBMISSION: DEC 16, 11:00 PM IST</span>
          </div>
        </div>

        {/* 3 Phases Column Grid (Desktop: Horizontal Timeline Flow) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 3 Stages */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {ITINERARY.map((phase, pIndex) => (
            <motion.div
              key={phase.day}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.7, delay: pIndex * 0.15 }}
              className="bg-[#141414] border border-white/10 p-8 flex flex-col justify-between rounded-sm relative group hover:border-white/20 transition-all duration-300"
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
              transition={{ duration: 0.5, delay: pIndex * 0.1 }}
              className="bg-white border-2 border-gray-200 p-6 sm:p-8 flex flex-col justify-between rounded-xl relative hover:border-[#FF6A00] transition-all duration-300 shadow-sm"
            >
              {/* Top Accent Stripe */}
              <div
                className="absolute top-0 left-0 right-0 h-1 transition-colors"
                className="absolute top-0 left-0 right-0 h-1.5 rounded-t-xl"
                style={{ backgroundColor: phase.color }}
              />

              <div>
                {/* Phase Header */}
                <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/5">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
                  <div>
                    <span
                      className="font-mono text-xs font-bold tracking-widest uppercase block"
                      className="font-mono text-[11px] font-bold tracking-widest uppercase block"
                      style={{ color: phase.color }}
                    >
                      STAGE // 0{pIndex + 1}
                      STAGE 0{pIndex + 1}
                    </span>
                    <h3 className="font-heading font-black text-2xl text-[#F5F3EF] mt-1">
                      {phase.day === 'NIGHT' ? 'NIGHT SHIFT' : phase.day}
                    <h3 className="font-heading font-black text-xl text-[#0B0B0B] mt-0.5">
                      {phase.day}
                    </h3>
                  </div>

                  <span className="font-mono text-xs text-[#9B9B9B] bg-white/5 px-2.5 py-1 rounded-sm border border-white/5">
                  <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
                    {phase.date}
                  </span>
                </div>

                {/* Timeline Event Items */}
                <div className="space-y-4">
                <div className="space-y-3">
                  {phase.events.map((event, eIndex) => (
                    <div
                      key={eIndex}
                      className={`flex items-start gap-4 p-3 rounded-sm transition-colors ${
                      className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors ${
                        event.key
                          ? 'bg-white/[0.03] border border-white/10'
                          : 'hover:bg-white/[0.02]'
                          ? 'bg-orange-50/80 border border-orange-200'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      {/* Checkpoint Indicator */}
                      <div className="mt-1">
                      <div className="mt-0.5">
                        {event.key ? (
                          <Flame className="w-4 h-4 text-[#FF6A00]" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-white/20 ml-1 mt-1" />
                          <div className="w-2 h-2 rounded-full bg-gray-300 ml-1 mt-1" />
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-heading text-sm font-bold tracking-wide ${
                              event.key ? 'text-[#F5F3EF]' : 'text-white/70'
                            className={`font-heading text-xs sm:text-sm font-bold ${
                              event.key ? 'text-[#0B0B0B]' : 'text-gray-700'
                            }`}
                          >
                            {event.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#FF8A35]">
                          <span className="font-mono text-[10px] font-bold text-[#FF6A00]">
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
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] font-mono text-gray-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white/40" /> 100% IN-PERSON LABS
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> ON-CAMPUS SPRINT
                </span>
                <span style={{ color: phase.color }}>ACTIVE TRACK</span>
                <span style={{ color: phase.color }} className="font-bold">
                  VERIFIED
                </span>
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

