// components/Navbar.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, ArrowRight, Menu, X, ChevronRight } from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";
import { LanguageSwitcherPill, LanguageSwitcherDropdown } from "./LanguageSwitcher";

export default function Navbar({ onLoginClick }: { onLoginClick: () => void }) {
  const { t, lang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NAV_LINKS = [
    { label: t.nav.features,   href: "#features" },
    { label: t.nav.panels,     href: "#panels" },
    { label: t.nav.howItWorks, href: "#how" },
    { label: t.nav.pricing,    href: "#pricing" },
    { label: t.nav.faq,        href: "#faq" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bnFont = lang === "bn" ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(255,253,248,0.97)" : "rgba(255,253,248,0.92)",
        backdropFilter: "blur(24px)",
        borderBottom: scrolled ? `1px solid ${C.border}` : "1px solid transparent",
        boxShadow: scrolled ? `0 4px 32px ${C.shadow}` : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[60px] sm:h-[72px] flex items-center justify-between gap-4 sm:gap-6">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className="relative" style={{ width: 98, height: 98 }}>
            <Image src="/logo.png" alt="Bidyaloy Academy" fill sizes="98px" className="object-contain" />
          </div>
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-7 flex-1 justify-center">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="relative text-[12px] font-bold uppercase tracking-[0.18em] py-1 transition-colors duration-200 group"
              style={{ color: C.textMuted, ...bnFont }}
              onMouseEnter={e => (e.currentTarget.style.color = C.navy)}
              onMouseLeave={e => (e.currentTarget.style.color = C.textMuted)}
            >
              {l.label}
              <span className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-300"
                style={{ background: C.amber }} />
            </a>
          ))}
        </nav>

        {/* Desktop right side */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          {/* Language switcher */}
          <LanguageSwitcherPill size="sm" />

          {/* Divider */}
          <div className="w-px h-6" style={{ background: C.border }} />

          <button
            onClick={onLoginClick}
            className="flex items-center gap-1.5 text-[12px] font-semibold px-4 py-2 rounded-full transition-all duration-200"
            style={{ color: C.textSub, ...bnFont }}
            onMouseEnter={e => { e.currentTarget.style.color = C.navy; e.currentTarget.style.background = `${C.navy}08`; }}
            onMouseLeave={e => { e.currentTarget.style.color = C.textSub; e.currentTarget.style.background = "transparent"; }}
          >
            <LogIn size={13} /> {t.nav.login}
          </button>
          <a
            href="#"
            className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.1em] px-5 py-2.5 rounded-full transition-all duration-200 hover:scale-105"
            style={{ background: C.navy, color: C.cream, boxShadow: `0 4px 16px ${C.shadow}`, ...bnFont }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = C.amber; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = C.navy; }}
          >
            {t.nav.register} <ArrowRight size={12} />
          </a>
        </div>

        {/* Tablet */}
        <div className="hidden md:flex lg:hidden items-center gap-2 flex-shrink-0">
          <LanguageSwitcherPill size="sm" />
          <button onClick={onLoginClick}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
            style={{ background: `${C.navy}08`, color: C.navy }}>
            <LogIn size={15} />
          </button>
          <a href="#" className="text-[11px] font-black uppercase tracking-[0.1em] px-4 py-2.5 rounded-full"
            style={{ background: C.navy, color: C.cream, ...bnFont }}>
            {t.nav.registerShort}
          </a>
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-2">
          <LanguageSwitcherPill size="sm" />
          <button className="p-2 rounded-lg" onClick={() => setMobileOpen(!mobileOpen)}
            style={{ color: C.navy, background: `${C.navy}08` }}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            style={{ background: C.cream, borderBottom: `1px solid ${C.border}` }}
          >
            <div className="px-4 sm:px-6 py-4 flex flex-col">
              {NAV_LINKS.map((l) => (
                <a key={l.label} href={l.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3.5 border-b text-sm font-semibold"
                  style={{ color: C.textPrimary, borderColor: C.border, ...bnFont }}>
                  {l.label}
                  <ChevronRight size={14} style={{ color: C.textMuted }} />
                </a>
              ))}

              {/* Language switcher in mobile menu */}
              <div className="mt-4 mb-3 flex items-center justify-between py-2">
                <span className="text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: C.textMuted, ...bnFont }}>
                  {t.langSwitcher.label}
                </span>
                <LanguageSwitcherDropdown />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-2">
                <button onClick={() => { setMobileOpen(false); onLoginClick(); }}
                  className="flex items-center justify-center gap-2 text-sm font-bold py-3.5 rounded-full border-2"
                  style={{ borderColor: C.navy, color: C.navy, ...bnFont }}>
                  <LogIn size={13} /> {t.nav.login}
                </button>
                <a href="#" className="text-center text-sm font-black py-3.5 rounded-full"
                  style={{ background: C.navy, color: C.cream, ...bnFont }}>
                  {t.nav.registerShort}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}