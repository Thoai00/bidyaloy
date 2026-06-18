// components/Testimonials.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

export default function Testimonials() {
  const { t, lang } = useLang();
  const [highlighted, setHighlighted] = useState(0);
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  useEffect(() => {
    const id = setInterval(() => setHighlighted(i => (i + 1) % t.testimonials.length), 4200);
    return () => clearInterval(id);
  }, [t.testimonials.length]);

  return (
    <section className="py-16 sm:py-20 md:py-28" style={{ background: C.cream }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
            <SectionLabel>{t.sections.schoolStories}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.testimonialsTitle} <GradText>{t.sections.testimonialsTitleAccent}</GradText>
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            {t.testimonials.map((tm, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}
                className="p-5 sm:p-7 rounded-2xl border-2 transition-all duration-500 cursor-default bg-white"
                style={{
                  borderColor: highlighted === i ? C.amber : C.border,
                  boxShadow: highlighted === i ? `0 16px 60px ${C.shadow}` : "none",
                }}>
                <div className="flex gap-1 mb-3 sm:mb-4">
                  {Array(5).fill(0).map((_, j) => <Star key={j} size={13} fill={C.amber} color={C.amber} />)}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed mb-4 sm:mb-5 italic"
                  style={{ color: C.textSub, fontFamily: bnFont }}>"{tm.quote}"</p>
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-black flex-shrink-0"
                    style={{ background: `${C.navy}12`, color: C.navy }}>
                    {tm.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold truncate" style={{ color: C.navy, fontFamily: bnFont }}>{tm.name}</div>
                    <div className="text-[10px] sm:text-xs mt-0.5 truncate" style={{ color: C.textMuted, fontFamily: bnFont }}>{tm.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}