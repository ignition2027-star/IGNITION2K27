import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { ArrowUpRight, Cpu, Code } from 'lucide-react';
import { ArrowRight, Code, Cpu } from 'lucide-react';
import { THEMES } from '../data/eventData';

// Custom rich visual illustrations for each theme
const ThemeArtwork: React.FC<{ themeId: string; color: string }> = ({ themeId, color }) => {
// Custom rich visual illustrations matching the poster theme cards
const PosterThemeGraphic: React.FC<{ themeId: string }> = ({ themeId }) => {
  if (themeId === '01') {
    // Smart Agriculture - Sensor telemetry, crop rows, IoT mesh
    // Smart Agriculture: Leaf & lush contour tea plantation
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-500">
      <svg viewBox="0 0 200 120" className="w-full h-full object-cover">
        <defs>
          <linearGradient id="agriGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          <linearGradient id="teaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path d="M0,240 Q100,180 200,210 T400,160 L400,240 Z" fill="url(#agriGrad)" />
        <path d="M0,240 Q140,210 260,230 T400,190 L400,240 Z" fill={color} fillOpacity="0.15" />
        
        {/* Farm Contour Lines */}
        {[140, 160, 180, 200, 220].map((y, i) => (
        {/* Terrace curves */}
        <path d="M0,120 Q50,60 120,80 T200,40 L200,120 Z" fill="#064E3B" opacity="0.6" />
        <path d="M0,120 Q70,80 140,100 T200,70 L200,120 Z" fill="#047857" opacity="0.7" />
        <path d="M0,120 Q40,95 100,105 T200,90 L200,120 Z" fill="#10B981" opacity="0.8" />
        {/* Tea Leaf Emblem */}
        <g transform="translate(140, 20)">
          <path
            key={i}
            d={`M0,${y + 20} Q100,${y - 10} 220,${y + 15} T400,${y - 5}`}
            fill="none"
            stroke={color}
            strokeWidth="0.8"
            strokeOpacity={0.25 + i * 0.1}
            d="M20 35 C10 20, 25 5, 40 10 C45 25, 30 40, 20 35 Z"
            fill="#34D399"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        ))}

        {/* Smart IoT Sensor Towers */}
        {[80, 210, 320].map((x, i) => (
          <g key={i}>
            <line x1={x} y1="140" x2={x} y2="195" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx={x} cy="140" r="4" fill={color} />
            <circle cx={x} cy="140" r="12" fill="none" stroke={color} strokeWidth="0.75" strokeOpacity="0.6" />
            <circle cx={x} cy="140" r="22" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="4 4" strokeOpacity="0.3" />
          </g>
        ))}

        {/* Connecting Data Network Mesh */}
        <line x1="80" y1="140" x2="210" y2="140" stroke={color} strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="210" y1="140" x2="320" y2="140" stroke={color} strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="80" y1="140" x2="160" y2="70" stroke={color} strokeWidth="0.6" strokeDasharray="2 3" strokeOpacity="0.3" />
        <circle cx="160" cy="70" r="2.5" fill="#FFF" />
          <path d="M20 35 Q28 22 40 10" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        </g>
      </svg>
    );
  }

  if (themeId === '02') {
    // Women & Public Safety - Geolocation beacon, defensive shielding grid, urban topology
    // Women & Public Safety: City skyline with magenta protection shield
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-500">
        <defs>
          <radialGradient id="safetyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="60%" stopColor={color} stopOpacity="0.1" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pulse Shield */}
        <circle cx="200" cy="120" r="90" fill="url(#safetyGlow)" />
        <circle cx="200" cy="120" r="65" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.6" />
        <circle cx="200" cy="120" r="85" fill="none" stroke={color} strokeWidth="0.75" strokeDasharray="6 6" strokeOpacity="0.4" />

        {/* Central Shield Crest */}
        <path
          d="M200,80 L235,95 L235,135 Q200,165 200,165 Q165,135 165,95 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.75"
        />
        <circle cx="200" cy="115" r="5" fill={color} />

        {/* Urban Grid Points */}
        {[-80, -40, 40, 80].map((offset, i) => (
          <g key={i}>
            <circle cx={200 + offset} cy={120 + offset * 0.4} r="2.5" fill={color} />
            <line x1="200" y1="120" x2={200 + offset} y2={120 + offset * 0.4} stroke={color} strokeWidth="0.5" strokeOpacity="0.35" />
          </g>
        ))}
      <svg viewBox="0 0 200 120" className="w-full h-full object-cover">
        {/* City silhouette */}
        <rect x="20" y="55" width="22" height="65" fill="#831843" opacity="0.7" />
        <rect x="45" y="40" width="18" height="80" fill="#9D174D" opacity="0.8" />
        <rect x="66" y="65" width="24" height="55" fill="#831843" opacity="0.7" />
        <rect x="94" y="30" width="22" height="90" fill="#BE185D" opacity="0.9" />
        <rect x="120" y="50" width="20" height="70" fill="#831843" opacity="0.7" />
        <rect x="144" y="35" width="25" height="85" fill="#9D174D" opacity="0.8" />
        {/* Shield Icon */}
        <g transform="translate(145, 15)">
          <path
            d="M20 5 L35 12 L35 25 Q20 36 20 36 Q5 25 5 12 Z"
            fill="#F472B6"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <line x1="20" y1="14" x2="20" y2="24" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="15" y1="19" x2="25" y2="19" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (themeId === '03') {
    // Industrial & Manufacturing - Heavy machinery, precision robotic arm, telemetry gears
    // Industrial & Manufacturing: Mechanical gears and robotic arm
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-500">
        {/* Precision Gear Train */}
        <g transform="translate(140, 110)">
          <circle r="42" fill="none" stroke={color} strokeWidth="2" strokeOpacity="0.7" />
          <circle r="18" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((ang, i) => (
            <line
      <svg viewBox="0 0 200 120" className="w-full h-full object-cover">
        {/* Robotic Joint Arm */}
        <path
          d="M170 120 L150 70 L110 50 L85 65"
          stroke="#38BDF8"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="150" cy="70" r="8" fill="#FFFFFF" />
        <circle cx="110" cy="50" r="7" fill="#0284C7" stroke="#FFF" strokeWidth="2" />
        <circle cx="85" cy="65" r="5" fill="#FFFFFF" />
        {/* Precision Gear */}
        <g transform="translate(50, 45)">
          <circle r="22" fill="none" stroke="#38BDF8" strokeWidth="3" />
          <circle r="8" fill="#FFFFFF" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
            <rect
              key={i}
              x1={Math.cos((ang * Math.PI) / 180) * 38}
              y1={Math.sin((ang * Math.PI) / 180) * 38}
              x2={Math.cos((ang * Math.PI) / 180) * 46}
              y2={Math.sin((ang * Math.PI) / 180) * 46}
              stroke={color}
              strokeWidth="2.5"
              x="-3"
              y="-28"
              width="6"
              height="8"
              fill="#38BDF8"
              transform={`rotate(${a})`}
            />
          ))}
        </g>

        {/* Robotic Arm Linkage */}
        <path d="M140,110 L240,70 L300,130 L340,120" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="140" cy="110" r="6" fill="#FFF" />
        <circle cx="240" cy="70" r="5" fill={color} />
        <circle cx="300" cy="130" r="5" fill={color} />
        <circle cx="340" cy="120" r="3" fill="#FFF" />

        {/* Tool End Effector Laser */}
        <line x1="340" y1="120" x2="370" y2="180" stroke="#FF6A00" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="370" cy="180" r="2.5" fill="#FF8A35" />
      </svg>
    );
  }

  if (themeId === '04') {
    // Financial Inclusion - Decentralized economic ledger, currency nodes, ledger blocks
    // Financial Inclusion: Golden stacked coins and upwards trending bar chart
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-500">
        {/* Ledger Blocks */}
      <svg viewBox="0 0 200 120" className="w-full h-full object-cover">
        {/* Stacked Gold Coins */}
        {[
          { x: 90, y: 130, w: 45, h: 45 },
          { x: 175, y: 80, w: 50, h: 50 },
          { x: 265, y: 125, w: 45, h: 45 },
          { x: 180, y: 170, w: 40, h: 40 },
        ].map((b, i) => (
          { x: 130, y: 70, h: 45 },
          { x: 155, y: 55, h: 60 },
          { x: 180, y: 40, h: 75 },
        ].map((c, i) => (
          <g key={i}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill="#141414"
              stroke={color}
              strokeWidth="1.25"
              strokeOpacity="0.7"
              rx="3"
            />
            <line x1={b.x + 8} y1={b.y + 12} x2={b.x + b.w - 8} y2={b.y + 12} stroke={color} strokeWidth="1" strokeOpacity="0.4" />
            <line x1={b.x + 8} y1={b.y + 20} x2={b.x + b.w - 15} y2={b.y + 20} stroke={color} strokeWidth="1" strokeOpacity="0.25" />
            <ellipse cx={c.x} cy={c.y} rx="12" ry="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="1" />
            <rect x={c.x - 12} y={c.y} width="24" height={c.h} fill="#EAB308" />
            <ellipse cx={c.x} cy={c.y + c.h} rx="12" ry="5" fill="#CA8A04" />
          </g>
        ))}

        {/* Connecting Ledger Lines */}
        <line x1="135" y1="145" x2="175" y2="115" stroke={color} strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="225" y1="115" x2="265" y2="140" stroke={color} strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="135" y1="155" x2="180" y2="185" stroke={color} strokeWidth="1" />
        <line x1="220" y1="185" x2="265" y2="155" stroke={color} strokeWidth="1" />

        {/* Rupee Symbol Node */}
        <circle cx="200" cy="105" r="14" fill={color} fillOpacity="0.2" />
        <text x="200" y="110" textAnchor="middle" fill={color} fontSize="14" fontFamily="Space Grotesk" fontWeight="bold">
          ₹
        </text>
        {/* Upward Growth Arrow */}
        <path d="M40 95 L80 65 L115 80 L150 35" fill="none" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
        <polygon points="155,30 145,35 150,45" fill="#FEF08A" />
      </svg>
    );
  }

  // Theme 05 - Gaming & Accessibility - Ergonomic inputs, adaptive matrix, haptic nodes
  // Gaming & Accessibility: Ergonomic controller & neon game particles
  return (
    <svg viewBox="0 0 400 240" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-500">
      {/* Abstract Controller Body */}
      <path
        d="M120,90 Q200,60 280,90 Q320,130 290,180 Q250,195 230,150 Q200,160 170,150 Q150,195 110,180 Q80,130 120,90 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />

      {/* D-Pad & Action Buttons */}
      <circle cx="150" cy="120" r="16" fill="none" stroke={color} strokeWidth="1" strokeDasharray="4 4" />
      <rect x="146" y="110" width="8" height="20" fill={color} fillOpacity="0.6" rx="1" />
      <rect x="140" y="116" width="20" height="8" fill={color} fillOpacity="0.6" rx="1" />

      {/* Accessible Interface Waves */}
      <circle cx="250" cy="115" r="6" fill={color} />
      <circle cx="265" cy="130" r="6" fill={color} fillOpacity="0.5" />
      <circle cx="235" cy="130" r="6" fill={color} fillOpacity="0.5" />
      <circle cx="250" cy="145" r="6" fill={color} fillOpacity="0.5" />

      {/* Adaptive Audio / Haptic Signal Rings */}
      <circle cx="200" cy="110" r="26" fill="none" stroke={color} strokeWidth="0.75" strokeDasharray="2 4" strokeOpacity="0.5" />
      <circle cx="200" cy="110" r="42" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="3 6" strokeOpacity="0.3" />
    <svg viewBox="0 0 200 120" className="w-full h-full object-cover">
      {/* Game Controller Silhouette */}
      <g transform="translate(70, 30)">
        <path
          d="M20 20 Q50 10 80 20 Q100 40 85 70 Q70 80 60 55 Q50 60 40 55 Q30 80 15 70 Q0 40 20 20 Z"
          fill="#4C1D95"
          stroke="#C084FC"
          strokeWidth="2.5"
        />
        {/* D-Pad */}
        <rect x="25" y="32" width="6" height="16" fill="#A855F7" rx="1" />
        <rect x="20" y="37" width="16" height="6" fill="#A855F7" rx="1" />
        {/* Action Buttons */}
        <circle cx="70" cy="35" r="3" fill="#E879F9" />
        <circle cx="76" cy="41" r="3" fill="#E879F9" />
        <circle cx="64" cy="41" r="3" fill="#E879F9" />
        <circle cx="70" cy="47" r="3" fill="#E879F9" />
      </g>
    </svg>
  );
};

export const ThemeExplorer: React.FC = () => {
  const { ref, inView } = useInView(0.08);

  const handleExploreTheme = () => {
  const handleExplore = () => {
    const el = document.querySelector('#challenges');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="themes"
      ref={ref}
      className="py-24 md:py-36 bg-[#0B0B0B] relative overflow-hidden"
      className="py-20 md:py-28 bg-[#F8F9FA] relative overflow-hidden border-y border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 md:mb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#FF6A00]" />
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                FIVE DOMAINS. ONE MISSION.
              </span>
            </div>
            <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight">
            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B] leading-tight">
              Choose the problem. <br />
              <span className="text-[#FF6A00]">Build the future.</span>
            </h2>
          </div>

          <p className="text-base text-[#9B9B9B] max-w-md leading-relaxed">
            Explore five domains where technology, creativity, and engineering can
            create real-world impact.
          <p className="text-sm text-[#555] max-w-md leading-relaxed">
            Explore the five innovation themes from the official IGNITE brief.
            Select your statement and engineer solutions with real-world impact.
          </p>
        </div>

        {/* Sophisticated Asymmetrical Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {THEMES.map((theme, index) => {
            // Asymmetric layout span
            const colSpan =
              index === 0
                ? 'lg:col-span-7'
                : index === 1
                ? 'lg:col-span-5'
                : index === 2
                ? 'lg:col-span-4'
                : index === 3
                ? 'lg:col-span-4'
                : 'lg:col-span-4';

            return (
              <motion.div
                key={theme.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                onClick={handleExploreTheme}
                className={`group relative bg-[#141414] border border-white/10 hover:border-white/20 p-8 flex flex-col justify-between overflow-hidden cursor-pointer transition-all duration-300 ${colSpan}`}
                style={{
                  boxShadow: `0 0 0 1px transparent`,
                }}
              >
                {/* Theme Color Ambient Glow on Hover */}
                <div
                  className="absolute -right-20 -bottom-20 w-64 h-64 rounded-full blur-[90px] opacity-0 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none"
                  style={{ backgroundColor: theme.color }}
                />

                {/* Subtle Top Accent Line */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2px] transition-all duration-300 opacity-60 group-hover:opacity-100"
                  style={{ backgroundColor: theme.color }}
                />

                {/* Card Top: Number & Track Badges */}
                <div className="relative z-10 flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-sm font-bold tracking-widest px-2.5 py-1 rounded-sm border"
                      style={{
                        color: theme.color,
                        borderColor: `${theme.color}40`,
                        backgroundColor: `${theme.color}10`,
                      }}
                    >
                      THEME {theme.id}
                    </span>
                    <span className="font-mono text-[11px] text-[#9B9B9B]">
                      {theme.statements} STATEMENTS
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {theme.tracks.map((track) => (
        {/* 5 Distinct Cards matching the poster row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {THEMES.map((theme, index) => (
            <motion.div
              key={theme.id}
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              onClick={handleExplore}
              className={`group relative rounded-xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between text-white p-5 bg-gradient-to-br ${theme.bgGradient} min-h-[340px] hover:-translate-y-1`}
            >
              {/* Card Header: Number & Visual */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xl font-black text-white/90">
                    {theme.id}
                  </span>
                  <div className="flex gap-1.5">
                    {theme.tracks.map((t) => (
                      <span
                        key={track}
                        className="flex items-center gap-1 text-[10px] font-mono tracking-wider px-2 py-0.5 bg-white/5 border border-white/10 text-white/70 rounded-sm"
                        key={t}
                        className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-sm"
                      >
                        {track === 'Software' ? (
                          <Code className="w-3 h-3 text-[#FF6A00]" />
                        ) : (
                          <Cpu className="w-3 h-3 text-[#FF8A35]" />
                        )}
                        {track.toUpperCase()}
                        {t === 'Software' ? 'SW' : 'HW'}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Center Visual Art Area */}
                <div className="relative my-4 h-40 sm:h-44 w-full flex items-center justify-center overflow-hidden">
                  <ThemeArtwork themeId={theme.id} color={theme.color} />
                {/* Theme Visual Graphic Area */}
                <div className="h-28 w-full rounded-lg overflow-hidden my-2 relative bg-black/20 flex items-center justify-center">
                  <PosterThemeGraphic themeId={theme.id} />
                </div>

                {/* Card Bottom: Content & CTA */}
                <div className="relative z-10 pt-4 border-t border-white/5">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-heading font-black text-2xl text-[#F5F3EF] tracking-tight group-hover:text-white transition-colors">
                      {theme.shortTitle}
                    </h3>
                    <div
                      className="w-9 h-9 rounded-sm flex items-center justify-center border border-white/10 group-hover:border-white/30 transition-all group-hover:translate-x-1 group-hover:-translate-y-1"
                      style={{ backgroundColor: `${theme.color}15` }}
                    >
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform"
                        style={{ color: theme.color }}
                      />
                    </div>
                  </div>
                {/* Title */}
                <h3 className="font-heading font-black text-base sm:text-lg text-white tracking-tight mt-3 leading-snug">
                  {theme.shortTitle}
                </h3>

                  <p className="text-xs font-mono font-semibold text-[#FF8A35] mb-2 tracking-wide">
                    {theme.tagline}
                  </p>
                {/* Tagline */}
                <p className="text-xs text-white/80 font-medium leading-relaxed mt-1 line-clamp-2">
                  {theme.tagline}
                </p>
              </div>

                  <p className="text-xs text-[#9B9B9B] leading-relaxed line-clamp-2">
                    {theme.description}
                  </p>
              {/* Card Bottom CTA with Circle Arrow from poster */}
              <div className="pt-4 mt-4 border-t border-white/20 flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-wider uppercase text-white/70">
                  {theme.statements} CHALLENGES
                </span>

                <div className="w-8 h-8 rounded-full bg-white/20 group-hover:bg-[#FF6A00] flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-0.5" />
                </div>
              </motion.div>
            );
          })}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

