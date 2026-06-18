// components/FAQ.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "../lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

export default function FAQ() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  return (
    <section id="faq" className="py-16 sm:py-20 md:py-28" style={{ background: `${C.navy}06` }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
            <SectionLabel>{t.sections.commonQuestions}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.faqTitle} <GradText>{t.sections.faqTitleAccent}</GradText>
            </h2>
          </motion.div>
          <div className="space-y-2.5 sm:space-y-3">
            {t.faqs.map((f, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}
                className="rounded-2xl border-2 overflow-hidden bg-white"
                style={{ borderColor: open === i ? C.amber : C.border }}>
                <button onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-start justify-between px-4 sm:px-6 py-4 sm:py-5 text-left gap-3 sm:gap-4">
                  <span className="text-xs sm:text-sm font-semibold leading-snug"
                    style={{ color: open === i ? C.navy : C.textPrimary, fontFamily: bnFont }}>
                    {f.q}
                  </span>
                  <motion.span animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.24 }} className="flex-shrink-0 mt-0.5">
                    <ChevronDown size={15} style={{ color: open === i ? C.amber : C.textMuted }} />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {open === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                      transition={{ duration: 0.28 }} className="overflow-hidden">
                      <div className="px-4 sm:px-6 pb-4 sm:pb-5 text-xs sm:text-sm leading-relaxed border-t pt-3 sm:pt-4"
                        style={{ color: C.textSub, borderColor: C.border, fontFamily: bnFont }}>
                        {f.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}