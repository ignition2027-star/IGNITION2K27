import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { UserCheck, Target, Hammer, Presentation, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const { ref, inView } = useInView(0.12);

  const steps = [
    {
      step: '01',
      title: 'REGISTER',
      subtitle: 'Solo or Build Your Squad',
      desc: 'Sign up individually or form a team of 1 to 4 members. Inter-college teams and cross-disciplinary engineers are fully eligible.',
      subtitle: 'Form Your Team',
      desc: 'Sign up solo or assemble a squad of 1 to 4 members. Inter-college teams and all departments are welcome.',
      icon: UserCheck,
    },
    {
      step: '02',
      title: 'CHOOSE',
      subtitle: 'Pick Domain & Problem',
      desc: 'Select from 10 curated problem statements across 5 core themes. Opt for either the Software or Hardware development track.',
      subtitle: 'Select Problem Domain',
      desc: 'Select from 10 statements across 5 innovation themes. Pick Software or Hardware development tracks.',
      icon: Target,
    },
    {
      step: '03',
      title: 'BUILD',
      subtitle: '36 Hours of Creation',
      desc: 'Collaborate, prototype, test, and iterate with direct guidance from experienced mentors and access to ANITS lab equipment.',
      subtitle: '36-Hour Rapid Prototyping',
      desc: 'Collaborate, prototype, test, and iterate with 24/7 access to ANITS Mechanical Block labs and mentors.',
      icon: Hammer,
    },
    {
      step: '04',
      title: 'PRESENT',
      subtitle: 'Pitch to Grand Jury',
      desc: 'Demonstrate your live prototype to distinguished industry judges and academic panels to compete for the ₹40,000 prize pool.',
      desc: 'Demonstrate your working prototype to esteemed judges to compete for ₹40,000 in prizes and citations.',
      icon: Presentation,
    },
  ];

  return (
    <section
      ref={ref}
      className="py-24 md:py-36 bg-[#141414] relative overflow-hidden border-t border-white/5"
      className="py-20 md:py-28 bg-white relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20 md:mb-24">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-4"
          >
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              THE ROADMAP
            </span>
            <span className="w-6 h-px bg-[#FF6A00]" />
          </motion.div>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight"
          >
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B]">
            How it works. <br />
            <span className="text-[#FF6A00]">From concept to podium.</span>
          </motion.h2>
            <span className="text-[#FF6A00]">From idea to podium.</span>
          </h2>
        </div>

        {/* 4 Connected Sequence Steps */}
        <div className="relative">
          {/* Connecting Technical Rail Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-px bg-white/10 -translate-y-8 pointer-events-none" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  transition={{ duration: 0.6, delay: index * 0.12 }}
                  className="bg-[#1B1B1B] border border-white/10 p-8 flex flex-col justify-between rounded-sm relative group hover:border-[#FF6A00]/50 transition-all duration-300"
                >
                  {/* Step Sequence Badge */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-10 h-10 rounded-sm bg-[#141414] border border-white/10 flex items-center justify-center font-mono font-black text-sm text-[#FF6A00] group-hover:border-[#FF6A00]/50 transition-colors">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 25 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="bg-[#F8F9FA] border-2 border-gray-200 p-6 sm:p-8 flex flex-col justify-between rounded-xl relative hover:border-[#FF6A00] hover:shadow-lg transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center font-mono font-black text-sm text-[#FF6A00]">
                      {item.step}
                    </div>
                    <Icon className="w-5 h-5 text-white/30 group-hover:text-[#FF6A00] transition-colors" />
                    <Icon className="w-5 h-5 text-gray-400 group-hover:text-[#FF6A00] transition-colors" />
                  </div>

                  <div>
                    <h3 className="font-heading font-black text-2xl text-[#F5F3EF] tracking-tight mb-1">
                      {item.title}
                    </h3>
                  <h3 className="font-heading font-black text-xl text-[#0B0B0B] mb-0.5">
                    {item.title}
                  </h3>

                    <p className="font-mono text-xs font-semibold text-[#FF8A35] tracking-wider mb-4 uppercase">
                      {item.subtitle}
                    </p>
                  <p className="font-mono text-xs font-bold text-[#FF6A00] tracking-wide mb-3 uppercase">
                    {item.subtitle}
                  </p>

                    <p className="text-xs text-[#9B9B9B] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                  <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-[#9B9B9B]">
                    <span>STATUS: OPEN</span>
                    <ArrowRight className="w-3.5 h-3.5 text-white/20 group-hover:text-[#FF6A00] transition-colors" />
                  </div>
                </motion.div>
              );
            })}
          </div>
                <div className="mt-6 pt-3 border-t border-gray-200 flex items-center justify-between text-[11px] font-mono text-gray-400 group-hover:text-[#FF6A00] transition-colors">
                  <span>STEP 0{index + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

