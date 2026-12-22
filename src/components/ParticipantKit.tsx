import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Sparkles } from 'lucide-react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

// Custom clean SVG line product illustrations for the Participant Kit
const KitProductVisual: React.FC<{ type: string }> = ({ type }) => {
  const strokeColor = '#0B0B0B';
  const accentColor = '#FF6A00';

  if (type === 'tshirt') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        <path
          d="M16 26 L26 14 L38 22 L42 22 L54 14 L64 26 L54 32 L54 66 L26 66 L26 32 Z"
          fill="none"
          fill="#FFF"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* T-Shirt Collar & Print */}
        <path d="M34 17 Q40 25 46 17" fill="none" stroke={strokeColor} strokeWidth="2" />
        <line x1="33" y1="36" x2="47" y2="36" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="36" y1="42" x2="44" y2="42" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'badge') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        {/* Lanyard Strap */}
        <path d="M40 8 L32 28 M40 8 L48 28" fill="none" stroke={accentColor} strokeWidth="2" strokeDasharray="3 2" />
        <rect x="36" y="26" width="8" height="5" fill={strokeColor} rx="1" />
        {/* ID Card Holder */}
        <rect x="22" y="30" width="36" height="42" rx="3" fill="#FFF" stroke={strokeColor} strokeWidth="2.5" />
        {/* Photo avatar & lines */}
        <circle cx="34" cy="44" r="6" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <line x1="44" y1="42" x2="52" y2="42" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
        <line x1="44" y1="47" x2="50" y2="47" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="28" y1="58" x2="52" y2="58" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
    );
  }

  if (type === 'notebook') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        {/* Engineering Journal */}
        <rect x="22" y="16" width="36" height="48" rx="2" fill="#FFF" stroke={strokeColor} strokeWidth="2.5" />
        {/* Spiral Binder */}
        {[22, 28, 34, 40, 46, 52, 58].map((y) => (
          <path key={y} d={`M19 ${y} L25 ${y}`} stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
        ))}
        {/* Notebook Cover Motif */}
        <line x1="30" y1="30" x2="50" y2="30" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
        <line x1="30" y1="36" x2="46" y2="36" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="30" y1="42" x2="42" y2="42" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
        {/* Pen Beside */}
        <path d="M58 24 L62 20 L65 23 L61 27 L58 48 L55 52 L55 48 Z" fill="#FFF" stroke={accentColor} strokeWidth="1.5" />
      </svg>
    );
  }

  if (type === 'stickers') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        {/* Hexagonal Sticker */}
        <polygon points="38,16 54,25 54,43 38,52 22,43 22,25" fill="#FFF" stroke={strokeColor} strokeWidth="2.5" />
        <path d="M38,28 L42,34 L48,34 L43,38 L45,44 L38,40 L31,44 L33,38 L28,34 L34,34 Z" fill={accentColor} />
        {/* Round Sticker */}
        <circle cx="52" cy="50" r="14" fill="#FFF" stroke={accentColor} strokeWidth="2" />
        <text x="52" y="54" textAnchor="middle" fontSize="10" fontWeight="bold" fontFamily="Space Grotesk" fill={strokeColor}>
          36H
        </text>
      </svg>
    );
  }

  if (type === 'refreshments') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        {/* Hot Coffee Tumbler */}
        <path d="M22 28 L26 62 L42 62 L46 28 Z" fill="#FFF" stroke={strokeColor} strokeWidth="2.5" />
        <line x1="20" y1="28" x2="48" y2="28" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
        {/* Sleeve */}
        <rect x="24" y="38" width="20" height="14" fill={accentColor} fillOpacity="0.3" stroke={accentColor} strokeWidth="1.5" />
        {/* Steam */}
        <path d="M30 18 Q33 14 30 10" fill="none" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M38 20 Q41 16 38 12" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
        {/* Fuel Snack Box */}
        <rect x="46" y="44" width="22" height="18" rx="2" fill="#FFF" stroke={strokeColor} strokeWidth="2" />
        <line x1="46" y1="52" x2="68" y2="52" stroke={strokeColor} strokeWidth="1.5" />
      </svg>
    );
  }

  // Certificate
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16">
      {/* Scroll / Certificate Document */}
      <rect x="18" y="18" width="44" height="34" rx="2" fill="#FFF" stroke={strokeColor} strokeWidth="2.5" />
      <line x1="26" y1="26" x2="46" y2="26" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      <line x1="26" y1="32" x2="54" y2="32" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="38" x2="48" y2="38" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
      {/* Ribbon Seal */}
      <circle cx="48" cy="46" r="6" fill="#FFF" stroke={accentColor} strokeWidth="2" />
      <path d="M46 51 L44 58 L48 56 L52 58 L50 51" fill={accentColor} />
    </svg>
  );
};

export const ParticipantKit: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  const kitItems = [
    {
      type: 'tshirt',
      title: 'EVENT T-SHIRT',
      description: 'Custom heavyweight cotton IGNITE 36-Hour Edition crewneck shirt.',
    },
    {
      type: 'badge',
      title: 'PARTICIPANT ID & LANYARD',
      description: 'RFID-enabled official event pass for 24/7 campus lab access.',
      description: 'Official credentials for non-stop lab and campus access.',
    },
    {
      type: 'notebook',
      title: 'NOTEBOOK & TECH PEN',
      description: 'Grid-lined engineering ideation journal with precision drafting pen.',
      description: 'Grid-lined ideation journal with precision drafting pen.',
    },
    {
      type: 'stickers',
      title: 'STICKERS & GOODIES',
      description: 'Die-cut vinyl laptop stickers, decals, and developer collectibles.',
    },
    {
      type: 'refreshments',
      title: 'MEALS & REFRESHMENTS',
      description: 'Continuous gourmet meals, midnight snacks, tea, coffee, and energy boosts.',
      description: 'Full hot meals, midnight energy snacks, tea, and continuous coffee.',
    },
    {
      type: 'certificate',
      title: 'PARTICIPATION CERTIFICATE',
      description: 'Official accredited 36-hour hackathon certificate endorsed by ANITS.',
      description: 'Accredited 36-hour hackathon certificate endorsed by ANITS.',
    },
  ];

  return (
    <section
      ref={ref}
      className="py-24 md:py-36 bg-[#F1EFEA] text-[#0B0B0B] relative overflow-hidden"
      className="py-20 md:py-28 bg-white relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 md:mb-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#FF6A00]" />
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                EVERY BUILDER GETS SOMETHING
              </span>
            </div>
            <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#0B0B0B] leading-[1.05] tracking-tight">
            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B] leading-tight">
              You bring the ideas. <br />
              <span className="text-[#FF6A00]">We bring the experience.</span>
            </h2>
          </div>

          <p className="text-base text-[#6B6B6B] max-w-md leading-relaxed font-normal">
            No empty hands. Every registered participant receives the complete
            IGNITE Builder Kit directly at the check-in registration counter.
          <p className="text-xs sm:text-sm text-[#555] max-w-md leading-relaxed">
            Every registered participant receives the complete IGNITE builder kit
            at the check-in desk upon arrival.
          </p>
        </div>

        {/* 6-Item Technical Grid of Kit Assets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {kitItems.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              className="bg-white border border-[#E0DED7] p-8 flex flex-col justify-between rounded-sm shadow-sm hover:shadow-md hover:border-[#FF6A00]/40 transition-all duration-300 group"
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
              className="bg-[#F8F9FA] border border-gray-200 p-6 sm:p-8 flex flex-col justify-between rounded-xl shadow-sm hover:border-[#FF6A00] hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-xs font-bold text-[#9B9B9B] tracking-widest">
                  ITEM // 0{index + 1}
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-gray-400 tracking-widest">
                  ITEM 0{index + 1}
                </span>
                <span className="text-[10px] font-mono tracking-wider text-[#FF6A00] bg-[#FF6A00]/10 px-2 py-0.5 rounded-sm">
                <span className="text-[10px] font-mono font-bold tracking-wider text-[#FF6A00] bg-orange-100 px-2 py-0.5 rounded-full">
                  INCLUDED
                </span>
              </div>

              {/* Product Visual */}
              <div className="h-28 flex items-center justify-center my-2 group-hover:scale-105 transition-transform duration-300">
              <div className="h-24 flex items-center justify-center my-2 group-hover:scale-105 transition-transform duration-300">
                <KitProductVisual type={item.type} />
              </div>

              <div className="pt-4 border-t border-[#F1EFEA]">
                <h3 className="font-heading font-black text-lg text-[#0B0B0B] tracking-tight mb-1">
              <div className="pt-3 border-t border-gray-200">
                <h3 className="font-heading font-black text-base text-[#0B0B0B] mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6B6B6B] leading-relaxed">
                <p className="text-xs text-[#666] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Value Callout Footer Banner */}
        <div className="mt-12 p-6 bg-[#E8E5DD] border border-[#DDD9CE] rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
        {/* Value Banner */}
        <div className="mt-10 p-5 bg-orange-50 border border-orange-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#FF6A00]" />
            <span className="font-heading font-bold text-sm text-[#0B0B0B]">
            <span className="font-heading font-black text-sm text-[#0B0B0B]">
              Valued at over ₹1,500 per participant kit.
            </span>
          </div>
          <span className="font-mono text-xs text-[#6B6B6B]">
            All materials covered under standard team registration fees.
          </span>
          <div className="flex items-center gap-2 text-xs font-mono text-gray-600">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span>Provided directly at on-campus registration counter.</span>
          </div>
        </div>

      </div>
    </section>
  );
};

