import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Code, Cpu, ExternalLink, Filter } from 'lucide-react';
import { CHALLENGE_PREVIEWS, THEMES } from '../data/eventData';

export const ChallengePreview: React.FC = () => {
  const { ref, inView } = useInView(0.08);
  const [filter, setFilter] = useState<'ALL' | 'Software' | 'Hardware'>('ALL');

  const filteredChallenges = CHALLENGE_PREVIEWS.filter((item) => {
    if (filter === 'ALL') return true;
    return item.track === filter;
  });

  const getThemeColor = (themeId: string) => {
    const t = THEMES.find((th) => th.id === themeId);
    return t ? t.color : '#FF6A00';
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-emerald-700 bg-emerald-50 border-emerald-300';
      case 'medium':
        return 'text-amber-700 bg-amber-50 border-amber-300';
      case 'hard':
        return 'text-rose-700 bg-rose-50 border-rose-300';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <section
      id="challenges"
      ref={ref}
      className="py-20 md:py-28 bg-[#F8F9FA] relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Header & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                THE CHALLENGES
              </span>
            </div>
            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B] leading-tight">
              Real problems. <br />
              <span className="text-[#FF6A00]">Unconventional solutions.</span>
            </h2>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-gray-200 rounded-lg shadow-sm">
              <Filter className="w-3.5 h-3.5 text-gray-400 ml-2 mr-1" />
              {(['ALL', 'Software', 'Hardware'] as const).map((trackOption) => (
                <button
                  key={trackOption}
                  onClick={() => setFilter(trackOption)}
                  className={`px-3.5 py-1.5 text-xs font-mono font-bold tracking-wider uppercase rounded-md transition-all duration-200 ${
                    filter === trackOption
                      ? 'bg-[#FF6A00] text-white shadow-sm'
                      : 'text-gray-600 hover:text-black'
                  }`}
                >
                  {trackOption}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Challenge Cards Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredChallenges.map((item, index) => {
              const themeColor = getThemeColor(item.themeId);
              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  className="group bg-white border border-gray-200 hover:border-[#FF6A00] p-6 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-black text-[#FF6A00] tracking-widest bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md">
                        {item.id}
                      </span>

                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[10px] font-bold tracking-wider px-2 py-0.5 border rounded-md ${getDifficultyBadge(
                            item.difficulty
                          )}`}
                        >
                          {item.difficulty.toUpperCase()}
                        </span>

                        <span className="font-mono text-[10px] font-bold tracking-wider text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                          {item.track === 'Software' ? (
                            <Code className="w-3 h-3 text-[#FF6A00]" />
                          ) : (
                            <Cpu className="w-3 h-3 text-blue-600" />
                          )}
                          {item.track.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Theme tag */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: themeColor }}
                      />
                      <span
                        className="font-mono text-[11px] font-bold tracking-wider uppercase"
                        style={{ color: themeColor }}
                      >
                        {item.theme}
                      </span>
                    </div>

                    <h3 className="font-heading font-black text-lg text-[#0B0B0B] mb-2 leading-snug group-hover:text-[#FF6A00] transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#555] leading-relaxed mb-6">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-mono font-bold text-[#888] group-hover:text-[#FF6A00] transition-colors">
                    <span>EXPLORE PROBLEM</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
};
