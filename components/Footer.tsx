// components/Footer.tsx
"use client";

import Image from "next/image";
import { Mail, Phone, MapPin, Download } from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";

export default function Footer() {
  const { t, lang } = useLang();
  const year = new Date().getFullYear();
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  const contact = [
    { icon: <Mail size={12} />,   text: "hello@bidyaloy.academy" },
    { icon: <Phone size={12} />,  text: "+880 1700-000000" },
    { icon: <MapPin size={12} />, text: lang === "bn" ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh" },
  ];

  return (
    <footer style={{ background: "#070E1A" }}>
      <div className="h-[3px]" style={{ background: `linear-gradient(90deg, transparent 0%, ${C.amber} 50%, transparent 100%)` }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8 sm:pb-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 sm:gap-10 mb-10 sm:mb-14">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <div className="relative" style={{ width: 44, height: 44 }}>
                <Image src="/logo.png" alt="Bidyaloy" fill sizes="44px" className="object-contain" />
              </div>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed mb-5 sm:mb-6 max-w-[220px]"
              style={{ color: "rgba(255,253,248,0.55)", fontFamily: bnFont }}>
              {t.footer.tagline}
            </p>
            <div className="space-y-2 sm:space-y-2.5">
              {contact.map((item) => (
                <div key={item.text} className="flex items-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs"
                  style={{ color: "rgba(255,253,248,0.55)", fontFamily: bnFont }}>
                  <span style={{ color: C.amberLight }}>{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
          {t.footer.cols.map((col) => (
            <div key={col.head}>
              <div className="text-[10px] font-black uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-4 sm:mb-5"
                style={{ color: C.amberLight, fontFamily: bnFont }}>
                {col.head}
              </div>
              <ul className="space-y-2 sm:space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#"
                      className="text-[12px] sm:text-[13px] font-medium transition-colors duration-200"
                      style={{ color: "rgba(255,253,248,0.55)", fontFamily: bnFont }}
                      onMouseEnter={e => (e.currentTarget.style.color = C.cream)}
                      onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,253,248,0.55)")}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 py-6 sm:py-8 border-y" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em] w-full sm:w-auto"
            style={{ color: "rgba(255,253,248,0.35)", fontFamily: bnFont }}>
            {t.footer.downloadApp}
          </span>
          {["App Store (iOS)", "Google Play (Android)"].map((s) => (
            <a key={s} href="#"
              className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-[12px] font-semibold px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border transition-all duration-200"
              style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,253,248,0.7)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = C.amberLight; (e.currentTarget as HTMLElement).style.color = C.cream; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,253,248,0.7)"; }}>
              <Download size={11} /> {s}
            </a>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center md:justify-between gap-3 sm:gap-4 text-center md:text-left text-[11px] sm:text-[12px] pt-6 sm:pt-8"
          style={{ color: "rgba(255,253,248,0.35)" }}>
          <p style={{ fontFamily: bnFont }}>© {year} Bidyaloy Academy. {t.footer.rights}</p>
          <p className="flex items-center gap-1.5" style={{ fontFamily: bnFont }}>
            {t.footer.builtWith} <span style={{ color: C.amberLight }}>♥</span> {t.footer.builtFor}
          </p>
          <div className="flex gap-4 sm:gap-6">
            {t.footer.bottomLinks.map((l) => (
              <a key={l} href="#"
                className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] transition-colors"
                style={{ color: "rgba(255,253,248,0.35)", fontFamily: bnFont }}
                onMouseEnter={e => (e.currentTarget.style.color = C.cream)}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,253,248,0.35)")}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}