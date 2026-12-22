import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { useCountdown } from '../hooks/useCountdown';
import { ArrowRight, Check, Sparkles, X, Users, AlertCircle } from 'lucide-react';
import { QrCode, AlertCircle, Check, X, ArrowRight, Sparkles } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventData';

export const RegistrationPricing: React.FC = () => {
  const { ref, inView } = useInView(0.1);
  const deadlineCountdown = useCountdown(EVENT_CONFIG.registrationDeadline);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    teamName: '',
    leaderName: '',
    leaderEmail: '',
    leaderPhone: '',
    college: '',
    department: '',
  });

  const handleRegisterModal = (planSize: string) => {
    setSelectedPlan(planSize);
  const handleRegisterModal = (size: string) => {
    setSelectedPlan(size);
    setSubmitted(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="register"
      ref={ref}
      className="py-24 md:py-36 bg-[#0B0B0B] relative overflow-hidden"
      className="py-20 md:py-28 bg-[#F4F5F7] relative overflow-hidden border-t border-gray-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-4"
          >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              REGISTRATION TIERS
              TEAM REGISTRATION
            </span>
            <span className="w-6 h-px bg-[#FF6A00]" />
          </motion.div>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#0B0B0B]">
            Lock In Your Team Slot.
          </h2>
          <p className="text-xs sm:text-sm text-[#666] mt-2">
            Per-team transparent pricing with complete participant kit, meals, and lab access included.
          </p>
        </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight mb-4"
          >
            Your next big idea <br />
            <span className="text-[#FF6A00]">starts here.</span>
          </motion.h2>
        {/* Poster Style Fee & QR Code Composite Layout */}
        <div className="max-w-6xl mx-auto bg-white border-2 border-gray-200 rounded-2xl p-6 sm:p-10 shadow-xl">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left 8 Cols: 4 Orange Fee Cards */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-heading font-black text-sm tracking-[0.2em] text-[#0B0B0B] uppercase">
                  REGISTRATION FEES
                </span>
                <span className="font-mono text-[11px] text-[#FF6A00] font-bold">
                  PER TEAM BASIS
                </span>
              </div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base text-[#9B9B9B] leading-relaxed mb-8"
          >
            Gather your team. Choose your challenge. Get ready to build.
          </motion.p>
              {/* 4 Orange Fee Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {EVENT_CONFIG.registration.map((tier) => (
                  <div
                    key={tier.size}
                    onClick={() => handleRegisterModal(tier.size)}
                    className="group cursor-pointer rounded-xl p-4 text-center text-white bg-gradient-to-b from-[#FF7A1A] via-[#FF6A00] to-[#E65100] shadow-md hover:shadow-xl hover:scale-105 transition-all duration-200 relative overflow-hidden"
                  >
                    <div className="font-heading font-black text-2xl sm:text-3xl tracking-tight leading-none">
                      {tier.price}
                    </div>
                    <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-2 text-white/90">
                      {tier.size}
                    </div>

          {/* Registration Deadline Alert Banner */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 p-4 bg-[#141414] border border-[#FF6A00]/30 rounded-sm">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#FF6A00] tracking-wider uppercase">
              <AlertCircle className="w-4 h-4 text-[#FF6A00]" />
              <span>REGISTRATION CLOSES IN:</span>
            </div>
                    <div className="mt-3 pt-2 border-t border-white/20 text-[9px] font-mono tracking-widest uppercase text-white/80 group-hover:text-white">
                      REGISTER ➔
                    </div>
                  </div>
                ))}
              </div>

            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#F5F3EF]">
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.days).padStart(2, '0')}D
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.hours).padStart(2, '0')}H
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.minutes).padStart(2, '0')}M
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10 text-[#FF6A00]">
                {String(deadlineCountdown.seconds).padStart(2, '0')}S
              </span>
              {/* Limited Seats Banner from poster */}
              <div className="mt-5 flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg text-xs font-mono text-[#444]">
                <AlertCircle className="w-4 h-4 text-[#FF6A00] flex-shrink-0" />
                <span className="font-bold text-[#FF6A00]">
                  LIMITED SEATS ONLY:
                </span>
                <span>(80 TEAMS | 320 PARTICIPANTS)</span>
              </div>
            </div>

            <span className="font-mono text-[11px] text-[#9B9B9B] hidden md:inline">
              (DEADLINE: DEC 10, 2026)
            </span>
          </div>
        </div>
            {/* Right 4 Cols: Scan to Register QR Code Card (Poster Style) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-50 to-white rounded-xl border border-gray-200 text-center">
              
              <div className="flex items-center gap-2 mb-3">
                <QrCode className="w-5 h-5 text-[#FF6A00]" />
                <span className="font-heading font-black text-xs tracking-widest text-[#0B0B0B] uppercase">
                  SCAN TO REGISTER
                </span>
              </div>

        {/* 4 Pricing Cards (Solo, Duo, Trio, Squad) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {EVENT_CONFIG.registration.map((tier, index) => {
            const isRecommended = tier.recommended;
            return (
              <motion.div
                key={tier.size}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative bg-[#141414] border p-8 flex flex-col justify-between rounded-sm transition-all duration-300 ${
                  isRecommended
                    ? 'border-[#FF6A00] shadow-[0_0_35px_rgba(255,106,0,0.2)] md:-translate-y-2'
                    : 'border-white/10 hover:border-white/20'
                }`}
              {/* QR Code SVG Representation */}
              <div
                onClick={() => handleRegisterModal('4 MEMBERS')}
                className="w-32 h-32 p-2 bg-white border-2 border-[#111] rounded-lg shadow-md cursor-pointer hover:border-[#FF6A00] transition-colors flex items-center justify-center"
              >
                {/* Popular Pill */}
                {isRecommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF6A00] text-black font-heading font-black text-[9px] tracking-[0.25em] py-0.5 px-3 uppercase rounded-sm shadow-md flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 fill-black" />
                    RECOMMENDED SQUAD
                  </div>
                )}
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <path
                    d="M10 10h30v30h-30z M15 15h20v20h-20z M20 20h10v10h-10z M60 10h30v30h-30z M65 15h20v20h-20z M70 20h10v10h-10z M10 60h30v30h-30z M15 65h20v20h-20z M20 70h10v10h-10z M50 15h5v5h-5z M50 25h10v5h-10z M45 35h10v10h-10z M65 45h15v5h-15z M55 55h5v15h-5z M70 60h20v5h-20z M80 70h10v20h-10z M60 80h15v10h-15z M45 75h5v15h-5z"
                    fill="#111"
                  />
                  <rect x="42" y="42" width="16" height="16" rx="2" fill="#FF6A00" />
                  <path d="M46 50h8" stroke="#FFF" strokeWidth="2" />
                </svg>
              </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-[#FF6A00] tracking-widest">
                      {tier.size}
                    </span>
                    <span className="text-xs font-mono text-[#9B9B9B] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {tier.members} {tier.members === 1 ? 'MEMBER' : 'MEMBERS'}
                    </span>
                  </div>

                  <div className="mb-6">
                    <div className="font-heading font-black text-4xl sm:text-5xl text-[#F5F3EF]">
                      {tier.price}
                    </div>
                    <span className="text-xs font-mono text-[#9B9B9B] mt-1 block">
                      Total fee per team
                    </span>
                  </div>

                  {/* Feature checklist */}
                  <div className="space-y-3 pt-6 border-t border-white/5 mb-8">
                    {[
                      'Complete Participant Kit per person',
                      'Full 36-hour lab & bench access',
                      'Continuous meals & refreshments',
                      'Direct mentor review sessions',
                      'Accredited event certificate',
                    ].map((feature, fIndex) => (
                      <div key={fIndex} className="flex items-start gap-2.5 text-xs text-white/80">
                        <Check className="w-3.5 h-3.5 text-[#FF6A00] mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
              {/* Hand-drawn style arrow and date badge */}
              <div className="mt-4 w-full">
                <div className="p-2.5 bg-gradient-to-r from-orange-400 to-[#FF6A00] text-white rounded-lg shadow font-heading font-black text-xs tracking-wider uppercase">
                  LAST DATE TO REGISTER: 10<sup className="text-[10px]">TH</sup> DECEMBER 2026
                </div>
              </div>
            </div>

                <button
                  onClick={() => handleRegisterModal(tier.size)}
                  className={`w-full py-3.5 text-xs font-heading font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
                    isRecommended
                      ? 'bg-[#FF6A00] text-black hover:bg-[#FF8A35] shadow-[0_0_20px_rgba(255,106,0,0.35)]'
                      : 'bg-[#1B1B1B] text-[#F5F3EF] hover:bg-white hover:text-black border border-white/10'
                  }`}
                >
                  <span>Register {tier.size}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>
          </div>

        {/* Important Footnote */}
        <div className="p-4 bg-[#141414]/50 border border-white/5 text-center max-w-xl mx-auto rounded-sm">
          <p className="text-xs text-[#9B9B9B] leading-relaxed">
            * All registration prices are inclusive of taxes and cover the complete
            physical participant kit for all members. Limited slots available (Max 80 teams / 320 participants).
          </p>
        </div>

      </div>

      {/* Interactive Registration Modal Flow */}
      {/* Registration Modal Flow */}
      <AnimatePresence>
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#141414] border border-white/15 p-8 rounded-sm shadow-2xl text-[#F5F3EF]"
              className="relative w-full max-w-lg bg-white border-2 border-gray-200 p-8 rounded-xl shadow-2xl text-[#111]"
            >
              <button
                onClick={() => setSelectedPlan(null)}
                className="absolute top-6 right-6 text-white/50 hover:text-white"
                className="absolute top-5 right-5 text-gray-400 hover:text-black"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

              {!submitted ? (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-[#FF6A00] tracking-widest uppercase">
                      TIER: {selectedPlan}
                    </span>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF6A00] font-mono text-xs font-bold uppercase mb-2">
                    {selectedPlan} PLAN
                  </div>
                  <h3 className="font-heading font-black text-2xl mb-1">
                    Register Your Team for IGNITE
                  <h3 className="font-heading font-black text-2xl text-[#0B0B0B]">
                    Register for U2C IGNITE
                  </h3>
                  <p className="text-xs text-[#9B9B9B] mb-6">
                    Enter your team details to reserve your slot. Registration confirmation
                    and payment token will be issued.
                  <p className="text-xs text-[#666] mb-6">
                    Enter your team information to secure your spot at ANITS Mechanical Block.
                  </p>

                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                      <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                        Team Name
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Apex Innovators"
                        placeholder="e.g. Mechanical Vanguard"
                        value={formData.teamName}
                        onChange={(e) =>
                          setFormData({ ...formData, teamName: e.target.value })
                        }
                        className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                        <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                          Team Leader Name
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Full Name"
                          value={formData.leaderName}
                          onChange={(e) =>
                            setFormData({ ...formData, leaderName: e.target.value })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                          className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Contact Phone
                        <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                          WhatsApp Contact Phone
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={formData.leaderPhone}
                          onChange={(e) =>
                            setFormData({ ...formData, leaderPhone: e.target.value })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                          className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                      <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                        Leader Email Address
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="leader@college.edu"
                        placeholder="leader@anits.edu.in"
                        value={formData.leaderEmail}
                        onChange={(e) =>
                          setFormData({ ...formData, leaderEmail: e.target.value })
                        }
                        className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Institution / College
                        <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                          College / University
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. ANITS"
                          value={formData.college}
                          onChange={(e) =>
                            setFormData({ ...formData, college: e.target.value })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                          className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                        <label className="block text-xs font-mono font-bold text-[#444] uppercase mb-1">
                          Branch / Department
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Mech / CSE"
                          placeholder="e.g. Mechanical Engineering"
                          value={formData.department}
                          onChange={(e) =>
                            setFormData({ ...formData, department: e.target.value })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                          className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-xs text-[#111] focus:border-[#FF6A00] focus:bg-white outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-4 py-3.5 text-xs font-heading font-bold uppercase tracking-widest text-black bg-[#FF6A00] hover:bg-[#FF8A35] transition-all duration-200"
                      className="w-full mt-4 py-3.5 text-xs font-heading font-black uppercase tracking-widest text-white bg-[#FF6A00] hover:bg-[#FF8A35] rounded-md shadow-md transition-all duration-200"
                    >
                      Confirm Registration & Proceed
                    </button>
                  </form>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-[#FF6A00]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6 text-[#FF6A00]" />
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6 text-green-600" />
                  </div>
                  <h4 className="font-heading font-black text-2xl mb-2 text-[#F5F3EF]">
                    Registration Reserved!
                  <h4 className="font-heading font-black text-2xl mb-2 text-[#0B0B0B]">
                    Registration Slot Reserved!
                  </h4>
                  <p className="text-xs text-[#9B9B9B] leading-relaxed mb-6">
                    Thank you, <span className="text-white font-bold">{formData.leaderName}</span>. Your team{' '}
                    <span className="text-[#FF6A00] font-bold">{formData.teamName}</span> is tentatively registered for the{' '}
                    {selectedPlan} tier. A confirmation has been routed to{' '}
                    <span className="text-white">{formData.leaderEmail}</span>.
                  <p className="text-xs text-[#666] leading-relaxed mb-6">
                    Team <span className="font-bold text-[#FF6A00]">{formData.teamName}</span> is registered.
                    A confirmation packet has been routed to{' '}
                    <span className="font-bold text-[#111]">{formData.leaderEmail}</span>.
                  </p>
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-xs font-mono font-bold uppercase tracking-widest text-white rounded-sm"
                    className="px-6 py-2.5 bg-[#0B0B0B] text-white text-xs font-mono font-bold uppercase rounded-md"
                  >
                    Done
                    Close
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

