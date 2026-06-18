// components/CTA.tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Building2, Phone } from "lucide-react";
import { C } from "../lib/token";
import { fadeUp } from "../lib/animation";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import GradText from "./shared/GradText";

export default function CTA() {
  const { t, lang } = useLang();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  return (
    <section className="py-16 sm:py-20 md:py-28 relative overflow-hidden" style={{ background: C.navy }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 60%, ${C.amber}22 0%, transparent 65%)` }} />
      {[
        "top-6 left-6 sm:top-8 sm:left-8 border-t-2 border-l-2",
        "top-6 right-6 sm:top-8 sm:right-8 border-t-2 border-r-2",
        "bottom-6 left-6 sm:bottom-8 sm:left-8 border-b-2 border-l-2",
        "bottom-6 right-6 sm:bottom-8 sm:right-8 border-b-2 border-r-2",
      ].map((cls, i) => (
        <div key={i} className={`absolute w-8 h-8 sm:w-10 sm:h-10 pointer-events-none opacity-20 ${cls}`}
          style={{ borderColor: C.amber }} />
      ))}
      <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
        <motion.div variants={fadeUp}>
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className="relative" style={{ width: 80, height: 80, filter: "drop-shadow(0 0 24px rgba(200,119,30,0.6))" }}>
              <Image src="/logo.png" alt="Bidyaloy" fill sizes="80px" className="object-contain" />
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 sm:mb-5 leading-tight px-2"
            style={{ fontFamily: headlineFont, color: C.cream }}>
            {t.cta.title1}<br /><GradText dark>{t.cta.title2}</GradText>
          </h2>
          <p className="text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto px-2"
            style={{ color: "rgba(255,253,248,0.65)", fontFamily: bnFont }}>
            {t.cta.desc}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <a href="#"
              className="inline-flex items-center justify-center gap-2 sm:gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm sm:text-base transition-all hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${C.amber}, ${C.amberLight})`,
                color: C.navy,
                boxShadow: `0 12px 40px rgba(200,119,30,0.4)`,
                fontFamily: bnFont,
              }}>
              <Building2 size={16} /> {t.cta.btn1}
            </a>
            <a href="#"
              className="inline-flex items-center justify-center gap-2 sm:gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base border-2 transition-all"
              style={{ borderColor: "rgba(255,255,255,0.3)", color: C.cream, fontFamily: bnFont }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)")}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
              <Phone size={15} /> {t.cta.btn2}
            </a>
          </div>
        </motion.div>
      </Reveal>
    </section>
  );
}