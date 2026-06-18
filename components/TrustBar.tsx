// components/TrustBar.tsx
"use client";

import { MapPin } from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";

export default function TrustBar() {
  const { t, lang } = useLang();
  const cities = [...t.cities, ...t.cities];
  return (
    <section className="py-3.5 sm:py-4 overflow-hidden"
      style={{ background: C.navy, borderTop: `3px solid ${C.amber}` }}>
      <div className="flex items-center gap-6 sm:gap-10 whitespace-nowrap" style={{ animation: "marquee 28s linear infinite" }}>
        {cities.map((city, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.18em] flex-shrink-0"
            style={{ color: "rgba(255,253,248,0.65)", fontFamily: lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined }}>
            <MapPin size={9} style={{ color: C.amberLight }} /> {city}
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }`}</style>
    </section>
  );
}