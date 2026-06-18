// components/Stats.tsx
"use client";

import { motion } from "framer-motion";
import { Building2, Users, GraduationCap, CreditCard, Activity, Star, TrendingUp } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";
import Counter from "./shared/Counter";

const ICONS = [
  <Building2 size={20} key="b" />,
  <Users size={20} key="u" />,
  <GraduationCap size={20} key="g" />,
  <CreditCard size={20} key="c" />,
  <Activity size={20} key="a" />,
  <Star size={20} key="s" />,
];
const VALUES = [
  { value: 500,    suffix: "+" },
  { value: 120000, suffix: "+" },
  { value: 8000,   suffix: "+" },
  { value: 98,     suffix: "%" },
  { value: 99,     suffix: ".9%" },
  { value: 4,      suffix: ".9★" },
];

export default function Stats() {
  const { t, lang } = useLang();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Palatino, Georgia, serif";

  return (
    <section className="py-16 sm:py-20 md:py-24" style={{ background: C.cream }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
            <SectionLabel>{t.sections.platformImpact}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.numbersTitle} <GradText>{t.sections.numbersTitleAccent}</GradText>
            </h2>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {t.stats.map((s, i) => (
              <motion.div key={s.label} variants={fadeUp} custom={i}
                className="p-5 sm:p-7 rounded-2xl border transition-all duration-300 cursor-default"
                style={{ borderColor: C.border, background: C.white }}
                whileHover={{ y: -5, borderColor: C.amber, boxShadow: `0 20px 60px ${C.shadow}` }}>
                <div className="flex items-start justify-between mb-3 sm:mb-5">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center"
                    style={{ background: `${C.navy}0E`, color: C.navy }}>
                    {ICONS[i]}
                  </div>
                  <TrendingUp size={12} style={{ color: C.amber, opacity: 0.6 }} />
                </div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-black mb-1.5 sm:mb-2 leading-none"
                  style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
                  <Counter to={VALUES[i].value} suffix={VALUES[i].suffix} />
                </div>
                <div className="text-xs sm:text-sm font-bold mb-1" style={{ color: C.textPrimary, fontFamily: bnFont }}>{s.label}</div>
                <div className="text-[10px] sm:text-xs" style={{ color: C.textMuted, fontFamily: bnFont }}>{s.sub}</div>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}