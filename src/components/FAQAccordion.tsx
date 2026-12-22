import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { Plus, Minus, HelpCircle, Mail } from 'lucide-react';
import { FAQS, EVENT_CONFIG } from '../data/eventData';

export const FAQAccordion: React.FC = () => {
  const { ref, inView } = useInView(0.08);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      ref={ref}
      className="py-20 md:py-28 bg-white relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#FF6A00]" />
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
                FREQUENTLY ASKED QUESTIONS
              </span>
            </div>
            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B] leading-tight">
              Got questions? <br />
              <span className="text-[#FF6A00]">We have answers.</span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#666] max-w-sm leading-relaxed">
            Everything you need to know about team eligibility, accommodation, registration,
            and 36-hour schedule logistics.
          </p>
        </div>

        {/* Accordion 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-6xl mx-auto">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                transition={{ duration: 0.4, delay: index * 0.02 }}
                className={`border rounded-xl transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-orange-50/50 border-[#FF6A00]/50 shadow-sm'
                    : 'bg-[#F8F9FA] border-gray-200 hover:border-gray-300'
                }`}
              >
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full p-5 text-left flex items-start justify-between gap-4 focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="font-heading font-bold text-sm sm:text-base text-[#0B0B0B] leading-snug">
                    {faq.q}
                  </span>

                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                      isOpen
                        ? 'bg-[#FF6A00] text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-0 text-xs sm:text-sm text-[#555] leading-relaxed border-t border-orange-100">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Prompt */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-[#555]">
            <HelpCircle className="w-4 h-4 text-[#FF6A00]" />
            <span>Have a specific query? Email student coordinators:</span>
            <a
              href={`mailto:${EVENT_CONFIG.coordinators.email}`}
              className="text-[#FF6A00] font-mono font-bold hover:underline"
            >
              {EVENT_CONFIG.coordinators.email}
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
