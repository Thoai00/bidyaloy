// components/dashboard/PanelSwitcher.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, GraduationCap, BookOpen, Users,
  Calculator, Briefcase, ChevronDown, X, RefreshCw,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";
import { Session, Role, updateActivePanel } from "@/lib/auth/demoCredentials";

// ── Role metadata ─────────────────────────────────────────────────────────────
const ROLE_META: Record<Role, {
  icon:         React.ReactNode;
  iconSm:       React.ReactNode;
  color:        string;
  shortEn:      string;
  shortBn:      string;
}> = {
  principal:      {
    icon: <GraduationCap size={15} />, iconSm: <GraduationCap size={11} />,
    color: "#C8771E", shortEn: "Principal",     shortBn: "প্রধান শিক্ষক",
  },
  vice_principal: {
    icon: <Briefcase size={15} />,    iconSm: <Briefcase size={11} />,
    color: "#6366F1", shortEn: "Vice Principal", shortBn: "সহকারী প্রধান",
  },
  class_teacher:  {
    icon: <BookOpen size={15} />,     iconSm: <BookOpen size={11} />,
    color: "#3B82F6", shortEn: "Class Teacher",  shortBn: "শ্রেণি শিক্ষক",
  },
  teacher:        {
    icon: <Users size={15} />,        iconSm: <Users size={11} />,
    color: "#06B6D4", shortEn: "Teacher",        shortBn: "শিক্ষক",
  },
  accountant:     {
    icon: <Calculator size={15} />,   iconSm: <Calculator size={11} />,
    color: "#10B981", shortEn: "Accountant",     shortBn: "হিসাবরক্ষক",
  },
  student:        {
    icon: <BookOpen size={15} />,     iconSm: <BookOpen size={11} />,
    color: "#8B5CF6", shortEn: "Student",        shortBn: "শিক্ষার্থী",
  },
  guardian:       {
    icon: <Users size={15} />,        iconSm: <Users size={11} />,
    color: "#EC4899", shortEn: "Guardian",       shortBn: "অভিভাবক",
  },
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  session:     Session;
  currentRole: Role;
  /** "light" = cream/white header (default) · "dark" = navy sidebar */
  variant?:    "light" | "dark";
  /** Open dropdown upward instead of downward */
  dropUp?:     boolean;
  /** Align dropdown to left or right edge of trigger (default "right") */
  dropAlign?:  "left" | "right";
}

export default function PanelSwitcher({
  session,
  currentRole,
  variant    = "light",
  dropUp     = false,
  dropAlign  = "right",
}: Props) {
  const router        = useRouter();
  const { lang }      = useLang();
  const [open, setOpen] = useState(false);
  const ref           = useRef<HTMLDivElement>(null);
  const isBn          = lang === "bn";
  const bnFont        = isBn ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  const meta   = ROLE_META[currentRole];
  const isDark = variant === "dark";

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // No switcher if only one panel
  if (session.panels.length <= 1) return null;

  const handleSwitch = (role: Role, path: string) => {
    updateActivePanel(role);
    setOpen(false);
    router.push(path);
  };

  // ── Trigger colors ─────────────────────────────────────────────────────────
  const triggerBg     = isDark
    ? open ? `${meta.color}22` : "rgba(255,255,255,0.08)"
    : open ? `${meta.color}14` : `${meta.color}09`;
  const triggerBorder = isDark
    ? open ? `${meta.color}55` : "rgba(255,255,255,0.13)"
    : open ? `${meta.color}55` : `${meta.color}30`;

  return (
    <div ref={ref} className="relative">

      {/* ── Trigger button ──────────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-xl transition-all duration-200 select-none"
        style={{ padding: "6px 10px 6px 7px", background: triggerBg, border: `1.5px solid ${triggerBorder}` }}>

        {/* Role icon badge */}
        <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: `${meta.color}${isDark ? "30" : "18"}`, color: meta.color }}>
          {meta.iconSm}
        </div>

        {/* Label */}
        <div className="flex flex-col items-start leading-none gap-0.75">
          <span className="text-[8px] font-bold uppercase tracking-[0.15em]"
            style={{ color: isDark ? "rgba(255,255,255,0.38)" : C.textDim, ...bnFont }}>
            {isBn ? "প্যানেল" : "Panel"}
          </span>
          <span className="text-[11px] font-black"
            style={{ color: isDark ? "#fff" : C.navy, ...bnFont }}>
            {isBn ? meta.shortBn : meta.shortEn}
          </span>
        </div>

        {/* Chevron */}
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22 }} className="shrink-0">
          <ChevronDown size={12} style={{ color: isDark ? "rgba(255,255,255,0.4)" : C.textMuted }} />
        </motion.div>
      </button>

      {/* ── Dropdown ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: dropUp ? 12 : -12 }}
            animate={{ opacity: 1, scale: 1,    y: 0            }}
            exit={   { opacity: 0, scale: 0.94, y: dropUp ? 12 : -12 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-60"
            style={{
              ...(dropUp
                ? { bottom: "calc(100% + 10px)", transformOrigin: dropAlign === "left" ? "bottom left" : "bottom right" }
                : { top:    "calc(100% + 10px)", transformOrigin: dropAlign === "left" ? "top left"    : "top right"    }),
              ...(dropAlign === "left" ? { left: 0 } : { right: 0 }),
              width: 280,
              background: "#fff",
              borderRadius: 20,
              border: `1.5px solid ${C.border}`,
              overflow: "hidden",
              boxShadow: "0 24px 64px rgba(11,31,58,0.16), 0 8px 24px rgba(11,31,58,0.08)",
            }}>

            {/* Top gradient strip */}
            <div className="h-0.75" style={{
              background: `linear-gradient(90deg, ${C.navy} 0%, ${meta.color} 45%, ${C.amber} 75%, ${C.navy} 100%)`,
            }} />

            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: C.border }}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${meta.color}14`, color: meta.color }}>
                <RefreshCw size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-black" style={{ color: C.navy, ...bnFont }}>
                  {isBn ? "প্যানেল পরিবর্তন" : "Switch Panel"}
                </div>
                <div className="text-[9px] mt-0.5" style={{ color: C.textDim, ...bnFont }}>
                  {isBn
                    ? `${session.panels.length}টি প্যানেল উপলব্ধ — লগআউট ছাড়া`
                    : `${session.panels.length} panels · no logout needed`}
                </div>
              </div>
              <button onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors hover:bg-red-50"
                style={{ background: `${C.navy}06`, color: C.textMuted }}>
                <X size={12} />
              </button>
            </div>

            {/* Panel list */}
            <div className="p-2 space-y-0.75">
              {session.panels.map((p) => {
                const isActive = p.role === currentRole;
                const m        = ROLE_META[p.role];
                const label    = isBn ? p.labelBn : p.label;
                return (
                  <button
                    key={p.role}
                    onClick={() => !isActive && handleSwitch(p.role, p.path)}
                    disabled={isActive}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-150 group text-left"
                    style={{
                      background:  isActive ? `${m.color}09` : "transparent",
                      borderLeft:  `3px solid ${isActive ? m.color : "transparent"}`,
                      cursor:      isActive ? "default" : "pointer",
                    }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = `${C.navy}05`; }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>

                    {/* Icon */}
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${m.color}15`, color: m.color }}>
                      {m.icon}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-bold leading-snug"
                        style={{ color: isActive ? m.color : C.navy, ...bnFont }}>
                        {label}
                      </div>
                      <div className="text-[9px] mt-0.5 leading-snug"
                        style={{ color: isActive ? `${m.color}90` : C.textDim, ...bnFont }}>
                        {isActive
                          ? isBn ? "● সক্রিয়" : "● Active now"
                          : isBn ? "ট্যাপ করে স্যুইচ করুন" : "Tap to switch"}
                      </div>
                    </div>

                    {/* Right indicator */}
                    {isActive ? (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: m.color }}>
                        <Check size={10} color="#fff" strokeWidth={3} />
                      </div>
                    ) : (
                      <ChevronDown size={13} className="shrink-0 -rotate-90 opacity-0 group-hover:opacity-50 transition-opacity"
                        style={{ color: C.textMuted }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Examiner badge */}
            {session.isExaminer && (
              <div className="mx-3 mb-3 px-3 py-2 rounded-xl flex items-center gap-2"
                style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}28` }}>
                <span className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse" style={{ background: C.amber }} />
                <span className="text-[10px] font-bold" style={{ color: C.amber, ...bnFont }}>
                  {isBn ? "পরীক্ষক কর্তৃপক্ষ অনুমোদিত" : "Examiner authority granted"}
                </span>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
