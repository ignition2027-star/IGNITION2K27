import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Lightbulb, Wrench, Rocket, Compass, Terminal, CheckCircle } from 'lucide-react';

export const AboutIgnite: React.FC = () => {
  const { ref, inView } = useInView(0.12);

  const pillars = [
    {
      step: '01',
      title: 'THINK',
      subtitle: 'Question the ordinary',
      description:
        'Discover opportunities hidden inside real-world problems. Challenge assumptions, explore deep user friction, and reframe what engineering can achieve.',
      icon: Lightbulb,
      codeTag: 'SYS.IDEATE',
      color: '#FF6A00',
    },
    {
      step: '02',
      title: 'BUILD',
      subtitle: 'Turn concepts into prototypes',
      description:
        '36 continuous hours of rapid engineering, collaboration, CAD/CAM prototyping, circuit design, and full-stack software development. From initial blueprint to working demo.',
      icon: Wrench,
      codeTag: 'SYS.PROTOTYPE',
      color: '#0284C7',
    },
    {
      step: '03',
      title: 'IMPACT',
      subtitle: 'Create solutions that scale',
      description:
        'Engineer prototypes engineered to grow beyond the hackathon floor. Pitch directly to distinguished industry and academic juries with real-world deployment viability.',
      icon: Rocket,
      codeTag: 'SYS.SCALE',
      color: '#10B981',
    },
  ];

  return (
    <section
      id="about"
      ref={ref}
      className="py-20 md:py-28 bg-white relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 mb-3"
          >
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              THE IGNITE EXPERIENCE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-3xl sm:text-5xl text-[#0B0B0B] leading-tight tracking-tight mb-4"
          >
            Ideas don't change the world.{' '}
            <span className="text-[#FF6A00]">Execution does.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-sm sm:text-base text-[#555] leading-relaxed"
          >
            IGNITE is a 36-hour innovation marathon where students collaborate,
            experiment, engineer, and build solutions to real-world challenges.
            Participants work across disciplines, explore unfamiliar technologies,
            and transform concepts into tangible prototypes.
          </motion.p>
        </div>

        {/* 3-Column Editorial Feature Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {pillars.map((block, i) => {
            const Icon = block.icon;
            return (
              <motion.div
                key={block.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.6, delay: 0.15 + i * 0.1 }}
                className="bg-[#F8F9FA] border-2 border-gray-200/90 rounded-xl p-8 flex flex-col justify-between hover:border-[#FF6A00] hover:shadow-xl transition-all duration-300 group"
              >
                <div>
                  {/* Step & Code Header */}
                  <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-200">
                    <span className="font-mono text-3xl font-black text-gray-300 group-hover:text-[#FF6A00] transition-colors">
                      {block.step}
                    </span>
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#555] bg-white px-2.5 py-1 rounded-md border border-gray-200">
                      {block.codeTag}
                    </span>
                  </div>

                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-5 shadow-sm"
                    style={{ backgroundColor: `${block.color}15` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: block.color }} />
                  </div>

                  <h3 className="font-heading font-black text-2xl text-[#0B0B0B] mb-1">
                    {block.title}
                  </h3>

                  <p className="font-heading text-xs font-bold text-[#FF6A00] tracking-wider mb-4 uppercase">
                    {block.subtitle}
                  </p>

                  <p className="text-xs sm:text-sm text-[#555] leading-relaxed">
                    {block.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-between text-xs font-mono text-[#777]">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-600" /> ACTIVE
                  </span>
                  <span className="text-[#FF6A00] font-bold">STAGE 0{i + 1}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
