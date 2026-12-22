import React from 'react';
import { Phone, Mail, ArrowUp } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventData';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#0B0B0B] text-white pt-12 pb-6 border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        
        {/* Exact Institutional Coordinator & Contact Strip from poster */}
        <div className="bg-[#141414] border border-white/10 rounded-xl p-6 sm:p-8 mb-12 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            
            {/* Col 1: Queries & Email */}
            <div className="pt-4 lg:pt-0 lg:pr-4 flex flex-col justify-center space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FF6A00]/20 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-[#FF6A00]" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-white/50 uppercase block">FOR QUERIES</span>
                  <a href={`tel:${EVENT_CONFIG.coordinators.helpline}`} className="text-xs sm:text-sm font-mono font-bold text-white hover:text-[#FF6A00] transition-colors">
                    {EVENT_CONFIG.coordinators.helpline}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FF6A00]/20 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-[#FF6A00]" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-white/50 uppercase block">OFFICIAL EMAIL</span>
                  <a href={`mailto:${EVENT_CONFIG.coordinators.email}`} className="text-xs sm:text-sm font-mono font-bold text-white hover:text-[#FF6A00] transition-colors">
                    {EVENT_CONFIG.coordinators.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Col 2: Student Coordinators */}
            <div className="pt-4 lg:pt-0 lg:px-4">
              <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#FF6A00] uppercase block mb-2">
                STUDENT COORDINATORS
              </span>
              <div className="space-y-2 text-xs font-mono">
                {EVENT_CONFIG.coordinators.studentCoordinators.map((s) => (
                  <div key={s.name}>
                    <div className="font-bold text-[#F5F3EF]">{s.name}</div>
                    <div className="text-white/60">{s.phone}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 3: Faculty Coordinators */}
            <div className="pt-4 lg:pt-0 lg:px-4">
              <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#FF6A00] uppercase block mb-2">
                FACULTY COORDINATORS
              </span>
              <div className="space-y-1.5 text-xs font-mono">
                {EVENT_CONFIG.coordinators.facultyCoordinators.map((fac) => (
                  <div key={fac} className="text-[#F5F3EF] font-medium">
                    {fac}
                  </div>
                ))}
              </div>
            </div>

            {/* Col 4: Faculty Convenor */}
            <div className="pt-4 lg:pt-0 lg:px-4">
              <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#FF6A00] uppercase block mb-2">
                FACULTY CONVENOR
              </span>
              <div className="text-xs font-mono">
                <div className="font-bold text-[#F5F3EF]">
                  {EVENT_CONFIG.coordinators.convenor.name}
                </div>
                <div className="text-white/60 mt-0.5">
                  {EVENT_CONFIG.coordinators.convenor.role}
                </div>
              </div>
            </div>

            {/* Col 5: Principal */}
            <div className="pt-4 lg:pt-0 lg:pl-4">
              <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#FF6A00] uppercase block mb-2">
                PRINCIPAL
              </span>
              <div className="text-xs font-mono">
                <div className="font-bold text-[#F5F3EF]">
                  {EVENT_CONFIG.coordinators.principal.name}
                </div>
                <div className="text-white/60 mt-0.5">
                  {EVENT_CONFIG.coordinators.principal.college}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Brand & Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10 text-xs">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="font-heading font-black text-xl text-white">U2C</span>
              <span className="text-[#FF6A00] text-xl font-black">/</span>
              <span className="font-heading font-black text-xl text-[#FF6A00]">IGNITE</span>
            </div>
            <p className="text-white/60 leading-relaxed max-w-xs">
              36-Hour National Innovation Hackathon hosted by U TOO CAN at Anil Neerukonda Institute of Technology and Sciences.
            </p>
          </div>

          <div>
            <span className="font-mono text-xs font-bold text-white uppercase tracking-widest block mb-3">
              NAVIGATION
            </span>
            <div className="space-y-2">
              {['Home', 'Themes', 'Itinerary', 'Prizes', 'FAQ'].map((l) => (
                <button
                  key={l}
                  onClick={() => handleNavClick(`#${l.toLowerCase()}`)}
                  className="block text-white/60 hover:text-[#FF6A00] transition-colors"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="font-mono text-xs font-bold text-white uppercase tracking-widest block mb-3">
              VENUE LOCATION
            </span>
            <p className="text-white/60 leading-relaxed">
              Mechanical Engineering Block, ANITS Campus, Sangivalasa, Visakhapatnam, Andhra Pradesh 531162.
            </p>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs font-bold text-white uppercase tracking-widest block mb-3">
                ORGANIZERS
              </span>
              <p className="text-white/60 leading-relaxed">
                U TOO CAN (Student Club Initiative) & Dept. of Mechanical Engineering, ANITS.
              </p>
            </div>
            <button
              onClick={scrollToTop}
              className="mt-4 flex items-center gap-2 text-xs font-mono font-bold text-[#FF6A00] hover:text-[#FF8A35] transition-colors uppercase"
            >
              <span>BACK TO TOP</span>
              <ArrowUp size={14} />
            </button>
          </div>
        </div>

        {/* Bottom Rights */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-white/40">
          <div>
            © 2026 U2C IGNITE. ALL RIGHTS RESERVED.
          </div>
          <div>
            ANITS · U TOO CAN · DEPARTMENT OF MECHANICAL ENGINEERING
          </div>
        </div>

      </div>
    </footer>
  );
};
