import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "../hooks/useInView";
import { useCountdown } from "../hooks/useCountdown";
import {
  ArrowRight,
  Check,
  Sparkles,
  X,
  Users,
  AlertCircle,
} from "lucide-react";
import { EVENT_CONFIG } from "../data/eventData";

export const RegistrationPricing: React.FC = () => {
  const { ref, inView } = useInView(0.1);
  const deadlineCountdown = useCountdown(EVENT_CONFIG.registrationDeadline);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    teamName: "",
    leaderName: "",
    leaderEmail: "",
    leaderPhone: "",
    college: "",
    department: "",
  });

  const handleRegisterModal = (planSize: string) => {
    setSelectedPlan(planSize);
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
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-4"
          >
            <span className="w-6 h-px bg-[#FF6A00]" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#FF6A00] uppercase">
              REGISTRATION TIERS
            </span>
            <span className="w-6 h-px bg-[#FF6A00]" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-[#F5F3EF] leading-[1.05] tracking-tight mb-4"
          >
            Your next big idea <br />
            <span className="text-[#FF6A00]">starts here.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base text-[#9B9B9B] leading-relaxed mb-8"
          >
            Gather your team. Choose your challenge. Get ready to build.
          </motion.p>
          {/* Registration Deadline Alert Banner */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 p-4 bg-[#141414] border border-[#FF6A00]/30 rounded-sm">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#FF6A00] tracking-wider uppercase">
              <AlertCircle className="w-4 h-4 text-[#FF6A00]" />
              <span>REGISTRATION CLOSES IN:</span>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#F5F3EF]">
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.days).padStart(2, "0")}D
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.hours).padStart(2, "0")}H
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10">
                {String(deadlineCountdown.minutes).padStart(2, "0")}M
              </span>
              <span>:</span>
              <span className="bg-[#1B1B1B] px-2 py-1 rounded-sm border border-white/10 text-[#FF6A00]">
                {String(deadlineCountdown.seconds).padStart(2, "0")}S
              </span>
            </div>

            <span className="font-mono text-[11px] text-[#9B9B9B] hidden md:inline">
              (DEADLINE: DEC 10, 2026)
            </span>
          </div>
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
                    ? "border-[#FF6A00] shadow-[0_0_35px_rgba(255,106,0,0.2)] md:-translate-y-2"
                    : "border-white/10 hover:border-white/20"
                }`}
              >
                {/* Popular Pill */}
                {isRecommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF6A00] text-black font-heading font-black text-[9px] tracking-[0.25em] py-0.5 px-3 uppercase rounded-sm shadow-md flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 fill-black" />
                    RECOMMENDED SQUAD
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-[#FF6A00] tracking-widest">
                      {tier.size}
                    </span>
                    <span className="text-xs font-mono text-[#9B9B9B] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {tier.members} {tier.members === 1 ? "MEMBER" : "MEMBERS"}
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
                      "Complete Participant Kit per person",
                      "Full 36-hour lab & bench access",
                      "Continuous meals & refreshments",
                      "Direct mentor review sessions",
                      "Accredited event certificate",
                    ].map((feature, fIndex) => (
                      <div
                        key={fIndex}
                        className="flex items-start gap-2.5 text-xs text-white/80"
                      >
                        <Check className="w-3.5 h-3.5 text-[#FF6A00] mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleRegisterModal(tier.size)}
                  className={`w-full py-3.5 text-xs font-heading font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
                    isRecommended
                      ? "bg-[#FF6A00] text-black hover:bg-[#FF8A35] shadow-[0_0_20px_rgba(255,106,0,0.35)]"
                      : "bg-[#1B1B1B] text-[#F5F3EF] hover:bg-white hover:text-black border border-white/10"
                  }`}
                >
                  <span>Register {tier.size}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Important Footnote */}
        <div className="p-4 bg-[#141414]/50 border border-white/5 text-center max-w-xl mx-auto rounded-sm">
          <p className="text-xs text-[#9B9B9B] leading-relaxed">
            * All registration prices are inclusive of taxes and cover the
            complete physical participant kit for all members. Limited slots
            available (Max 80 teams / 320 participants).
          </p>
        </div>
      </div>

      {/* Interactive Registration Modal Flow */}
      <AnimatePresence>
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#141414] border border-white/15 p-8 rounded-sm shadow-2xl text-[#F5F3EF]"
            >
              <button
                onClick={() => setSelectedPlan(null)}
                className="absolute top-6 right-6 text-white/50 hover:text-white"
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
                  </div>
                  <h3 className="font-heading font-black text-2xl mb-1">
                    Register Your Team for IGNITE
                  </h3>
                  <p className="text-xs text-[#9B9B9B] mb-6">
                    Enter your team details to reserve your slot. Registration
                    confirmation and payment token will be issued.
                  </p>

                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                        Team Name
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Apex Innovators"
                        value={formData.teamName}
                        onChange={(e) =>
                          setFormData({ ...formData, teamName: e.target.value })
                        }
                        className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Team Leader Name
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Full Name"
                          value={formData.leaderName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              leaderName: e.target.value,
                            })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Contact Phone
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={formData.leaderPhone}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              leaderPhone: e.target.value,
                            })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                        Leader Email Address
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="leader@college.edu"
                        value={formData.leaderEmail}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            leaderEmail: e.target.value,
                          })
                        }
                        className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Institution / College
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. ANITS"
                          value={formData.college}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              college: e.target.value,
                            })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-[#9B9B9B] uppercase mb-1">
                          Branch / Department
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Mech / CSE"
                          value={formData.department}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              department: e.target.value,
                            })
                          }
                          className="w-full bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#F5F3EF] focus:border-[#FF6A00] outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-4 py-3.5 text-xs font-heading font-bold uppercase tracking-widest text-black bg-[#FF6A00] hover:bg-[#FF8A35] transition-all duration-200"
                    >
                      Confirm Registration & Proceed
                    </button>
                  </form>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-[#FF6A00]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6 text-[#FF6A00]" />
                  </div>
                  <h4 className="font-heading font-black text-2xl mb-2 text-[#F5F3EF]">
                    Registration Reserved!
                  </h4>
                  <p className="text-xs text-[#9B9B9B] leading-relaxed mb-6">
                    Thank you,{" "}
                    <span className="text-white font-bold">
                      {formData.leaderName}
                    </span>
                    . Your team{" "}
                    <span className="text-[#FF6A00] font-bold">
                      {formData.teamName}
                    </span>{" "}
                    is tentatively registered for the {selectedPlan} tier. A
                    confirmation has been routed to{" "}
                    <span className="text-white">{formData.leaderEmail}</span>.
                  </p>
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-xs font-mono font-bold uppercase tracking-widest text-white rounded-sm"
                  >
                    Done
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
