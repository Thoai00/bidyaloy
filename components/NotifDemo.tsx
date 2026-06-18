// components/NotifDemo.tsx
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserCheck, Bell, FileText, CheckCircle, CreditCard, TrendingUp } from "lucide-react";
import { C } from "@/lib/tokens";
import { fadeUp } from "@/lib/animations";
import { useLang } from "@/lib/i18n/LanguageContext";
import Reveal from "./shared/Reveal";
import SectionLabel from "./shared/SectionLabel";
import GradText from "./shared/GradText";

const NOTIF_META = [
  { icon: <UserCheck size={13} />,  type: "attendance", time: "10:02 AM" },
  { icon: <Bell size={13} />,       type: "alert",      time: "10:02 AM" },
  { icon: <FileText size={13} />,   type: "exam",       time: "10:15 AM" },
  { icon: <CheckCircle size={13} />,type: "result",     time: "11:30 AM" },
  { icon: <CreditCard size={13} />, type: "fee",        time: "12:00 PM" },
  { icon: <TrendingUp size={13} />, type: "analytics",  time: "5:00 PM" },
];

const NOTIF_COLORS: Record<string, string> = {
  attendance: "#10B981", alert: "#F59E0B", exam: "#3B82F6",
  result: "#8B5CF6", fee: C.amber, analytics: "#EC4899",
};

export default function NotifDemo() {
  const { t, lang } = useLang();
  const [visible, setVisible] = useState(2);
  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif";

  useEffect(() => {
    const id = setInterval(() => setVisible(v => v < t.notifs.length ? v + 1 : v), 2000);
    return () => clearInterval(id);
  }, [t.notifs.length]);

  return (
    <section className="py-16 sm:py-20 md:py-28" style={{ background: C.cream }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Reveal>
          <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
            <SectionLabel>{t.sections.realTimeAutomation}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 px-2"
              style={{ fontFamily: headlineFont, color: C.navy }}>
              {t.sections.notifTitle} <GradText>{t.sections.notifTitleAccent}</GradText>
            </h2>
            <p className="text-base sm:text-lg px-2" style={{ color: C.textSub, fontFamily: bnFont }}>
              {t.sections.notifDesc}
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="rounded-2xl border-2 overflow-hidden"
            style={{ borderColor: C.border, background: C.white, boxShadow: `0 20px 80px ${C.shadow}` }}>
            <div className="flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 border-b"
              style={{ borderColor: C.border, background: C.cream }}>
              <span className="w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-red-400" />
              <span className="w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-yellow-400" />
              <span className="w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-green-400" />
              <span className="flex-1 text-center text-[10px] sm:text-[11px] font-bold uppercase tracking-wider"
                style={{ color: C.textMuted, fontFamily: bnFont }}>
                {t.feedTitle}
              </span>
            </div>
            <div className="p-3 sm:p-5 space-y-2.5 sm:space-y-3 min-h-[280px] sm:min-h-[340px]">
              <AnimatePresence>
                {t.notifs.slice(0, visible).map((n, i) => {
                  const meta = NOTIF_META[i];
                  const color = NOTIF_COLORS[meta.type];
                  return (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.38 }}
                      className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-xl border"
                      style={{ borderColor: `${color}28`, background: `${color}08` }}>
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}18`, color }}>
                        {meta.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block sm:inline text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:mr-2 mb-0.5 sm:mb-0"
                          style={{ color, fontFamily: bnFont }}>
                          {n.role}
                        </span>
                        <span className="text-xs sm:text-sm font-medium" style={{ color: C.textPrimary, fontFamily: bnFont }}>{n.msg}</span>
                      </div>
                      <span className="text-[10px] sm:text-[11px] flex-shrink-0 font-medium hidden sm:inline" style={{ color: C.textMuted }}>{meta.time}</span>
                    </motion.div>
                  );
                })}
                {visible < t.notifs.length && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold" style={{ color: C.textMuted, fontFamily: bnFont }}>
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.amber }} />
                    {t.moreEvents}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}