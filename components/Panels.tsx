// components/Panels.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap, BookOpen, BookMarked, Calculator, Users,
  ChevronRight, LayoutDashboard, Eye, CheckSquare, BarChart3,
  RefreshCw, UserCheck, Bell, Search, Calendar, MessageSquare,
  ClipboardList, FileText, Lock, TrendingUp, Award,
  CreditCard, Printer, AlertCircle, PieChart, Briefcase, Target,
  BookMarked as BM,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

const PANEL_META = [
  { icon: <GraduationCap size={18} />, color: C.navy },
  { icon: <BookOpen size={18} />,      color: "#1E4172" },
  { icon: <BookMarked size={18} />,    color: "#2C5F8A" },
  { icon: <Calculator size={18} />,    color: C.amber },
  { icon: <BookOpen size={18} />,      color: "#10B981" },
  { icon: <Users size={18} />,         color: "#8B5CF6" },
];

const FEATURE_ICONS = [
  [<LayoutDashboard size={13} key="a"/>, <Users size={13} key="b"/>, <Eye size={13} key="c"/>, <CheckSquare size={13} key="d"/>, <BarChart3 size={13} key="e"/>, <RefreshCw size={13} key="f"/>],
  [<UserCheck size={13} key="a"/>, <Bell size={13} key="b"/>, <Search size={13} key="c"/>, <Calendar size={13} key="d"/>, <RefreshCw size={13} key="e"/>, <MessageSquare size={13} key="f"/>],
  [<ClipboardList size={13} key="a"/>, <Users size={13} key="b"/>, <FileText size={13} key="c"/>, <Lock size={13} key="d"/>, <TrendingUp size={13} key="e"/>, <Award size={13} key="f"/>],
  [<CreditCard size={13} key="a"/>, <Printer size={13} key="b"/>, <AlertCircle size={13} key="c"/>, <PieChart size={13} key="d"/>, <Briefcase size={13} key="e"/>, <Target size={13} key="f"/>],
  [<UserCheck size={13} key="a"/>, <FileText size={13} key="b"/>, <Award size={13} key="c"/>, <CreditCard size={13} key="d"/>, <Bell size={13} key="e"/>, <BM size={13} key="f"/>],
  [<Bell size={13} key="a"/>, <Calendar size={13} key="b"/>, <TrendingUp size={13} key="c"/>, <CreditCard size={13} key="d"/>, <Users size={13} key="e"/>, <MessageSquare size={13} key="f"/>],
];

export default function Panels() {
  const { t, lang } = useLang();
  const [active, setActive] = useState(0);
  const p = t.panels[active];
  const meta = PANEL_META[active];

  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  return (
    <section id="panels" className="py-16 sm:py-20 md:py-28" style={{ background: C.cream }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
            <SectionLabel>{t.sections.roleBasedAccess}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 sm:mb-5 px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.panelsTitle} <GradText>{t.sections.panelsTitleAccent}</GradText>
            </h2>
            <p className="text-base sm:text-lg max-w-2xl mx-auto px-2"
              style={{ color: C.textSub, fontFamily: bnFont }}>
              {t.sections.panelsDesc}
            </p>
          </motion.div>

          <motion.div variants={fadeUp} className="mb-8 sm:mb-10 -mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto">
            <div className="flex gap-2 sm:gap-2.5 sm:flex-wrap sm:justify-center min-w-max sm:min-w-0">
              {t.panels.map((panel, i) => {
                const m = PANEL_META[i];
                return (
                  <button key={panel.role} onClick={() => setActive(i)}
                    className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-[11px] sm:text-[12px] font-bold border-2 transition-all duration-300 whitespace-nowrap flex-shrink-0"
                    style={active === i
                      ? { background: m.color === C.amber ? C.amber : C.navy, color: C.white, borderColor: "transparent", boxShadow: `0 4px 16px ${C.shadow}`, fontFamily: bnFont }
                      : { borderColor: C.border, color: C.textMuted, background: C.white, fontFamily: bnFont }}>
                    {m.icon}
                    {panel.short}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div key={active}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl sm:rounded-3xl border-2 overflow-hidden"
            style={{ borderColor: `${meta.color}30`, background: C.white, boxShadow: `0 24px 80px ${C.shadow}` }}>
            <div className="h-1.5" style={{ background: meta.color }} />
            <div className="grid md:grid-cols-2">
              <div className="p-6 sm:p-8 md:p-12 border-b md:border-b-0 md:border-r" style={{ borderColor: `${meta.color}18` }}>
                <div className="flex items-center gap-3 mb-5 sm:mb-7">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: `${meta.color}14`, color: meta.color }}>
                    {meta.icon}
                  </div>
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: meta.color, fontFamily: bnFont }}>{p.panelView}</div>
                    <h3 className="text-sm sm:text-base font-black"
                      style={{ fontFamily: headlineFont, color: C.navy }}>{p.role}</h3>
                  </div>
                </div>
                <h4 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4 leading-snug"
                  style={{ fontFamily: headlineFont, color: C.navy }}>
                  {p.headline}
                </h4>
                <p className="text-sm leading-relaxed mb-5 sm:mb-6" style={{ color: C.textSub, fontFamily: bnFont }}>{p.desc}</p>
                <a href="#" className="inline-flex items-center gap-2 text-sm font-bold transition-opacity hover:opacity-70"
                  style={{ color: meta.color, fontFamily: bnFont }}>
                  {t.seePanelDocs} <ChevronRight size={14} />
                </a>
              </div>
              <div className="p-6 sm:p-8 md:p-12" style={{ background: `${meta.color}04` }}>
                <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-5"
                  style={{ color: C.textMuted, fontFamily: bnFont }}>{t.keyCapabilities}</div>
                <ul className="space-y-3 sm:space-y-4">
                  {p.features.map((feat, j) => (
                    <motion.li key={j}
                      initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: j * 0.06 }}
                      className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm"
                      style={{ color: C.textPrimary, fontFamily: bnFont }}>
                      <span className="mt-0.5 flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center"
                        style={{ background: `${meta.color}14`, color: meta.color }}>
                        {FEATURE_ICONS[active][j]}
                      </span>
                      {feat}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}