// components/HowItWorks.tsx
"use client";

import { motion } from "framer-motion";
import { Building2, Settings, Zap, Award, ArrowRight } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

const ICONS = [
  <Building2 size={22} key="0" />,
  <Settings size={22} key="1" />,
  <Zap size={22} key="2" />,
  <Award size={22} key="3" />,
];
const NUMS = ["01", "02", "03", "04"];

export default function HowItWorks() {
  const { t, lang } = useLang();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  return (
    <section id="how" className="py-16 sm:py-20 md:py-28" style={{ background: C.navy }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14 md:mb-16">
            <SectionLabel dark>{t.sections.simpleOnboarding}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 px-2"
              style={{ fontFamily: headlineFont, color: C.cream }}>
              {t.sections.stepsTitle} <GradText dark>{t.sections.stepsTitleAccent}</GradText>
            </h2>
            <p className="text-base sm:text-lg px-2"
              style={{ color: "rgba(255,253,248,0.65)", fontFamily: bnFont }}>
              {t.sections.stepsDesc}
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {t.steps.map((s, i) => (
              <motion.div key={NUMS[i]} variants={fadeUp} custom={i}
                className="relative p-5 sm:p-7 rounded-2xl border transition-all duration-300"
                style={{ borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)" }}
                whileHover={{ borderColor: C.amberLight, y: -6, background: "rgba(255,255,255,0.08)" }}>
                {i < 3 && (
                  <div className="hidden lg:flex absolute top-12 -right-3 w-6 items-center justify-center z-10">
                    <ArrowRight size={14} style={{ color: C.amber, opacity: 0.5 }} />
                  </div>
                )}
                <div className="text-[10px] font-black mb-3 sm:mb-4 tracking-[0.25em]"
                  style={{ color: "rgba(255,253,248,0.3)", fontFamily: bnFont }}>{t.stepLabel} {NUMS[i]}</div>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-4 sm:mb-5"
                  style={{ background: `${C.amber}20`, color: C.amberLight }}>
                  {ICONS[i]}
                </div>
                <h3 className="text-sm sm:text-base font-bold mb-2 sm:mb-3" style={{ color: C.cream, fontFamily: bnFont }}>{s.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "rgba(255,253,248,0.6)", fontFamily: bnFont }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}