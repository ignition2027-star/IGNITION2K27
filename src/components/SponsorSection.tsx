import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Mail, ArrowUpRight } from 'lucide-react';

export const SponsorSection: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  return (
    <section
      ref={ref}
      className="py-24 md:py-36 bg-[#141414] relative overflow-hidden border-t border-white/5"
      className="py-20 md:py-28 bg-[#F8F9FA] relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-4"
          >
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              ALLIANCES & SUPPORT
              SUPPORT & ALLIANCES
            </span>
            <span className="w-6 h-px bg-[#FF6A00]" />
          </motion.div>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#F5F3EF] leading-[1.1] tracking-tight mb-4"
          >
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-[#0B0B0B] leading-tight">
            Built with the support of those who <br />
            <span className="text-[#FF6A00]">believe in what's next.</span>
          </motion.h2>

          <p className="text-xs sm:text-sm text-[#9B9B9B] max-w-lg mx-auto leading-relaxed">
            Partnering with industry pioneers, technology leaders, and innovation hubs
            to empower next-generation engineers.
          </p>
          </h2>
        </div>

        {/* Structured Sponsor Tiers Grid */}
        <div className="space-y-12 max-w-5xl mx-auto">
          
          {/* Title Sponsor */}
        {/* Tiers */}
        <div className="space-y-8 max-w-4xl mx-auto">
          <div>
            <div className="text-center font-mono text-[10px] tracking-[0.25em] text-[#9B9B9B] uppercase mb-4">
            <span className="text-center block font-mono text-[10px] tracking-[0.25em] text-gray-500 uppercase mb-3 font-bold">
              TITLE SPONSOR
            </span>
            <div className="max-w-md mx-auto h-24 bg-white border-2 border-gray-200 rounded-xl flex items-center justify-center p-4 hover:border-[#FF6A00] transition-colors shadow-sm">
              <span className="font-heading font-black text-base text-gray-400 tracking-widest uppercase">
                [ OFFICIAL TITLE SPONSOR ]
              </span>
            </div>
            <div className="max-w-md mx-auto h-28 bg-[#1B1B1B] border border-white/10 rounded-sm flex items-center justify-center p-6 hover:border-[#FF6A00]/40 transition-colors group">
              <div className="text-center">
                <span className="font-heading font-black text-lg sm:text-xl text-white/40 group-hover:text-white transition-colors tracking-widest uppercase">
                  [ TITLE SPONSOR PARTNER ]
                </span>
                <span className="block font-mono text-[9px] text-[#FF6A00] mt-1">
                  OFFICIAL EVENT CO-PRESENTER
                </span>
              </div>
            </div>
          </div>

          {/* Gold Sponsors */}
          <div>
            <div className="text-center font-mono text-[10px] tracking-[0.25em] text-[#9B9B9B] uppercase mb-4">
              GOLD SPONSORS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {['GOLD SPONSOR 01', 'GOLD SPONSOR 02'].map((gold, i) => (
                <div
                  key={i}
                  className="h-24 bg-[#1B1B1B] border border-white/10 rounded-sm flex items-center justify-center p-4 hover:border-white/20 transition-colors group"
                >
                  <span className="font-heading font-bold text-sm text-white/30 group-hover:text-white/80 transition-colors tracking-widest uppercase">
                    [ {gold} ]
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Silver Sponsors & Community Partners */}
          <div>
            <div className="text-center font-mono text-[10px] tracking-[0.25em] text-[#9B9B9B] uppercase mb-4">
              SILVER & COMMUNITY PARTNERS
            </div>
            <span className="text-center block font-mono text-[10px] tracking-[0.25em] text-gray-500 uppercase mb-3 font-bold">
              GOLD & SILVER SPONSORS
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                'TECHNOLOGY PARTNER',
                'CLOUD PLATFORM',
                'STUDENT COMMUNITY',
                'OUTREACH ALLIANCE',
              ].map((partner, i) => (
              {['GOLD PARTNER', 'CLOUD SPONSOR', 'SILVER PARTNER', 'TOOLING ALLIANCE'].map((p, i) => (
                <div
                  key={i}
                  className="h-20 bg-[#1B1B1B] border border-white/10 rounded-sm flex items-center justify-center p-3 hover:border-white/20 transition-colors group text-center"
                  className="h-20 bg-white border border-gray-200 rounded-lg flex items-center justify-center p-3 text-center shadow-sm"
                >
                  <span className="font-mono text-[11px] text-white/30 group-hover:text-white/70 transition-colors tracking-wider uppercase">
                    {partner}
                  <span className="font-mono text-xs font-bold text-gray-400">
                    [ {p} ]
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Sponsor Call to Action */}
        <div className="mt-16 text-center">
        <div className="mt-12 text-center">
          <a
            href="mailto:ignite.u2c@anits.ac.in"
            className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-wider text-[#9B9B9B] hover:text-[#FF6A00] transition-colors uppercase"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#FF6A00] hover:underline uppercase"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Interested in partnering with U2C IGNITE? Request Prospectus</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
            <Mail className="w-4 h-4" />
            <span>Interested in sponsoring IGNITE 2026? Contact Us</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

      </div>
    </section>
  );
};

