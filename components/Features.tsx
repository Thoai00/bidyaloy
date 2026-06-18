// components/Features.tsx
"use client";

import { motion } from "framer-motion";
import {
  Layers, UserCheck, FileText, Calculator, BarChart3, Bell,
  Globe, Smartphone, RefreshCw, Shield, Printer, Lock,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

const ICONS = [
  <Layers size={20} key="0" />, <UserCheck size={20} key="1" />, <FileText size={20} key="2" />,
  <Calculator size={20} key="3" />, <BarChart3 size={20} key="4" />, <Bell size={20} key="5" />,
  <Globe size={20} key="6" />, <Smartphone size={20} key="7" />, <RefreshCw size={20} key="8" />,
  <Shield size={20} key="9" />, <Printer size={20} key="10" />, <Lock size={20} key="11" />,
];

// Tag colour mapping — by feature index since tag names translate
const TAG_COLORS = ["#3B82F6", "#10B981", "#8B5CF6", C.amber, "#EC4899", "#10B981", "#06B6D4", "#F97316", "#10B981", "#EF4444", "#84CC16", "#6366F1"];

export default function Features() {
  const { t, lang } = useLang();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  return (
    <section id="features" className="py-16 sm:py-20 md:py-28" style={{ background: `${C.navy}06` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14 md:mb-16 max-w-3xl mx-auto">
            <SectionLabel>{t.sections.everythingYouNeed}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 sm:mb-5 px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.featuresTitle} <GradText>{t.sections.featuresTitleAccent}</GradText> {t.sections.featuresTitleEnd}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed px-2" style={{ color: C.textSub, fontFamily: bnFont }}>
              {t.sections.featuresDesc}
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {t.features.map((f, i) => {
              const tagColor = TAG_COLORS[i] || C.navy;
              return (
                <motion.div key={f.title} variants={fadeUp} custom={i}
                  className="group relative p-5 sm:p-7 rounded-2xl border cursor-default transition-all duration-300 bg-white"
                  style={{ borderColor: C.border }}
                  whileHover={{ y: -4, borderColor: tagColor, boxShadow: `0 16px 48px ${C.shadow}` }}>
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: tagColor }} />
                  <div className="flex items-start justify-between mb-4 sm:mb-5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${tagColor}14`, color: tagColor }}>
                      {ICONS[i]}
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 sm:px-2.5 py-1 rounded-full"
                      style={{ background: `${tagColor}12`, color: tagColor, fontFamily: bnFont }}>
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold mb-2 sm:mb-2.5" style={{ color: C.navy, fontFamily: bnFont }}>{f.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: C.textSub, fontFamily: bnFont }}>{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}