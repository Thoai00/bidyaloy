// components/LanguageSwitcher.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Globe, Check } from "lucide-react";
import { useLang } from "@/lib/i18n/LanguageContext";
import { C } from "@/lib/tokens";
import type { Lang } from "@/lib/i18n/translations";

/* ─────────────────────────────────────────────────────────────────────────
   COMPACT PILL SWITCHER — sliding indicator (for navbar)
─────────────────────────────────────────────────────────────────────────── */
export function LanguageSwitcherPill({ size = "sm" }: { size?: "sm" | "md" }) {
  const { lang, setLang } = useLang();
  const isSm = size === "sm";

  return (
    <div
      className="relative inline-flex items-center rounded-full p-0.5"
      style={{
        background: C.cream,
        border: `1.5px solid ${C.border}`,
        boxShadow: `0 2px 8px ${C.shadow}`,
      }}
    >
      {/* Sliding indicator */}
      <motion.div
        className="absolute top-0.5 bottom-0.5 rounded-full"
        animate={{
          left: lang === "en" ? "2px" : "calc(50% - 2px)",
          right: lang === "en" ? "calc(50% - 2px)" : "2px",
        }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
        style={{
          background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyMid} 100%)`,
          boxShadow: `0 2px 8px ${C.shadow}`,
        }}
      />

      {[
        { key: "en" as Lang, label: "EN", full: "English" },
        { key: "bn" as Lang, label: "বাং", full: "বাংলা" },
      ].map((opt) => (
        <button
          key={opt.key}
          onClick={() => setLang(opt.key)}
          className={`relative z-10 flex items-center justify-center transition-colors duration-300 ${
            isSm ? "px-3 py-1.5 min-w-[44px]" : "px-4 py-2 min-w-[52px]"
          }`}
          style={{
            color: lang === opt.key ? C.cream : C.textMuted,
            fontWeight: 800,
            fontSize: isSm ? "10px" : "11px",
            letterSpacing: opt.key === "bn" ? "0.04em" : "0.16em",
            fontFamily: opt.key === "bn" ? "'Hind Siliguri', sans-serif" : "inherit",
          }}
          aria-label={`Switch to ${opt.full}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   DROPDOWN SWITCHER — expanded option list (for mobile / detailed use)
─────────────────────────────────────────────────────────────────────────── */
export function LanguageSwitcherDropdown() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const options: { key: Lang; flag: string; label: string; sub: string }[] = [
    { key: "en", flag: "🇬🇧", label: "English",  sub: "English (UK)" },
    { key: "bn", flag: "🇧🇩", label: "বাংলা",   sub: "Bangladesh" },
  ];
  const current = options.find((o) => o.key === lang)!;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full transition-all duration-200"
        style={{
          background: open ? `${C.navy}10` : "transparent",
          border: `1.5px solid ${open ? C.amber : C.border}`,
          color: C.navy,
        }}
      >
        <Globe size={13} style={{ color: C.amber }} />
        <span className="text-[11px] font-bold uppercase tracking-[0.14em]"
          style={{ fontFamily: lang === "bn" ? "'Hind Siliguri', sans-serif" : "inherit" }}>
          {current.label}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}
          className="inline-flex" style={{ color: C.textMuted }}>
          <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2 rounded-2xl overflow-hidden z-50"
            style={{
              background: C.white,
              border: `1.5px solid ${C.border}`,
              boxShadow: `0 12px 40px ${C.shadow}, 0 0 0 1px ${C.border}`,
              minWidth: 220,
            }}
          >
            {/* Top accent stripe */}
            <div className="h-1" style={{ background: `linear-gradient(90deg, ${C.navy}, ${C.amber}, ${C.navy})` }} />

            <div className="px-3.5 pt-3 pb-1.5">
              <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.22em]" style={{ color: C.textMuted }}>
                <Globe size={11} style={{ color: C.amber }} />
                {t.langSwitcher.label}
              </div>
            </div>

            <div className="px-2 pb-2">
              {options.map((opt) => {
                const isActive = lang === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => { setLang(opt.key); setOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150"
                    style={{
                      background: isActive ? `${C.amber}10` : "transparent",
                    }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = `${C.navy}06`; }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <span className="text-xl leading-none flex-shrink-0">{opt.flag}</span>
                    <div className="flex-1 text-left min-w-0">
                      <div className="text-sm font-bold leading-tight"
                        style={{ color: isActive ? C.amber : C.navy, fontFamily: opt.key === "bn" ? "'Hind Siliguri', sans-serif" : "inherit" }}>
                        {opt.label}
                      </div>
                      <div className="text-[10px] font-medium mt-0.5" style={{ color: C.textMuted }}>
                        {opt.sub}
                      </div>
                    </div>
                    {isActive && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: C.amber }}>
                        <Check size={12} color="#fff" strokeWidth={3} />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   FLOATING SWITCHER — fixed bottom-right corner (alternative)
─────────────────────────────────────────────────────────────────────────── */
export function LanguageSwitcherFloating() {
  const { lang, setLang } = useLang();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.4 }}
      className="fixed bottom-6 right-6 z-40"
    >
      <div className="relative inline-flex items-center rounded-full p-0.5"
        style={{
          background: C.white,
          border: `1.5px solid ${C.border}`,
          boxShadow: `0 8px 24px ${C.shadow}`,
        }}>
        <motion.div
          className="absolute top-0.5 bottom-0.5 rounded-full"
          animate={{
            left: lang === "en" ? "2px" : "calc(50% - 2px)",
            right: lang === "en" ? "calc(50% - 2px)" : "2px",
          }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
          style={{ background: `linear-gradient(135deg, ${C.amber}, ${C.amberLight})` }}
        />
        {[
          { key: "en" as Lang, label: "EN" },
          { key: "bn" as Lang, label: "বাং" },
        ].map(opt => (
          <button key={opt.key} onClick={() => setLang(opt.key)}
            className="relative z-10 px-3.5 py-2 transition-colors duration-300"
            style={{
              color: lang === opt.key ? "#fff" : C.textMuted,
              fontSize: "11px", fontWeight: 800,
              letterSpacing: opt.key === "bn" ? "0.04em" : "0.14em",
              fontFamily: opt.key === "bn" ? "'Hind Siliguri', sans-serif" : "inherit",
            }}>
            {opt.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}