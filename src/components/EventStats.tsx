import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Clock, Trophy, Layers, Users } from 'lucide-react';

export const EventStats: React.FC = () => {
  const { ref, inView } = useInView(0.15);

  const metrics = [
    {
      value: '36',
      label: 'HOURS OF INNOVATION',
      sub: 'Non-stop prototyping & engineering marathon',
      icon: Clock,
      highlight: true,
    },
    {
      value: '₹40,000',
      label: 'TOTAL PRIZE POOL',
      sub: 'Recognizing student engineering squads',
      icon: Trophy,
      highlight: true,
    },
    {
      value: '05',
      label: 'INNOVATION THEMES',
      sub: 'Key national challenge focus domains',
      icon: Layers,
      highlight: false,
    },
    {
      value: '01–04',
      label: 'MEMBERS PER TEAM',
      sub: 'Interdisciplinary teams encouraged',
      icon: Users,
      highlight: false,
    },
  ];

  return (
    <section
      ref={ref}
      className="relative z-20 bg-[#0B0B0B] text-white py-8 border-y border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
          {metrics.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="p-4 sm:p-6 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono tracking-widest text-[#9B9B9B] uppercase">
                    METRIC // 0{index + 1}
                  </span>
                  <Icon className="w-4 h-4 text-[#FF6A00]" />
                </div>

                <div className="my-1">
                  <div
                    className={`font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight leading-none ${
                      item.highlight
                        ? 'text-[#FF6A00]'
                        : 'text-white'
                    }`}
                  >
                    {item.value}
                  </div>
                  <div className="font-heading font-bold text-xs tracking-wider text-white/90 mt-2 uppercase">
                    {item.label}
                  </div>
                </div>

                <p className="text-[11px] text-white/60 mt-1">
                  {item.sub}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
