// components/Pricing.tsx
"use client";

import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

export default function Pricing() {
  const { t, lang } = useLang();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  const plans = [
    { name: t.pricing.monthlyName, price: t.pricing.monthlyPrice, per: t.pricing.monthlyPer, badge: null,                   desc: t.pricing.monthlyDesc },
    { name: t.pricing.annualName,  price: t.pricing.annualPrice,  per: t.pricing.annualPer,  badge: t.pricing.bestValue,    desc: t.pricing.annualDesc },
  ];

  return (
    <section id="pricing" className="py-16 sm:py-20 md:py-28" style={{ background: `${C.navy}06` }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14 md:mb-16">
            <SectionLabel>{t.sections.transparentPricing}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.pricingTitle} <GradText>{t.sections.pricingTitleAccent}</GradText>
            </h2>
            <p className="text-base sm:text-lg px-2" style={{ color: C.textSub, fontFamily: bnFont }}>
              {t.sections.pricingDesc}
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-5 sm:gap-6 mb-6 sm:mb-8">
            {plans.map((plan) => (
              <motion.div key={plan.name} variants={fadeUp}
                className="relative p-6 sm:p-8 rounded-2xl border-2 overflow-hidden bg-white"
                style={{ borderColor: plan.badge ? C.navy : C.border }}
                whileHover={{ y: -6, boxShadow: plan.badge ? `0 24px 80px ${C.shadow}` : `0 16px 50px ${C.shadow}` }}>
                {plan.badge && (
                  <div className="absolute top-5 right-5 sm:top-6 sm:right-6 text-[9px] sm:text-[10px] font-black px-2.5 sm:px-3 py-1 rounded-full"
                    style={{ background: C.navy, color: C.cream, fontFamily: bnFont }}>
                    {plan.badge}
                  </div>
                )}
                <h3 className="text-base sm:text-lg font-bold mb-2" style={{ color: C.navy, fontFamily: bnFont }}>
                  {plan.name} {t.pricing.planLabel}
                </h3>
                <p className="text-xs sm:text-sm mb-6 sm:mb-7 leading-relaxed" style={{ color: C.textSub, fontFamily: bnFont }}>{plan.desc}</p>
                <div className="flex items-end gap-2 mb-6 sm:mb-7">
                  <span className="text-5xl sm:text-[56px] font-black leading-none"
                    style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
                    {plan.price}
                  </span>
                  <span className="text-xs sm:text-sm mb-1 sm:mb-2" style={{ color: C.textMuted, fontFamily: bnFont }}>{plan.per}</span>
                </div>
                <a href="#"
                  className="block text-center py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold transition-all hover:scale-[1.02]"
                  style={plan.badge
                    ? { background: C.navy, color: C.white, fontFamily: bnFont }
                    : { border: `2px solid ${C.navy}`, color: C.navy, fontFamily: bnFont }}>
                  {t.pricing.cta}
                </a>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} className="p-5 sm:p-7 rounded-2xl border-2 bg-white" style={{ borderColor: C.border }}>
            <div className="text-sm font-bold mb-4 sm:mb-5" style={{ color: C.navy, fontFamily: bnFont }}>{t.pricing.included}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              {t.pricing.includedList.map(item => (
                <div key={item} className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm"
                  style={{ color: C.textSub, fontFamily: bnFont }}>
                  <CheckCircle size={14} style={{ color: C.amber, flexShrink: 0 }} /> {item}
                </div>
              ))}
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}