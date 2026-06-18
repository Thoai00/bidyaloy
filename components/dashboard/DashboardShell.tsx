// components/dashboard/DashboardShell.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { LogOut, Clock, User } from "lucide-react";
import { C } from "@/lib/tokens";
import { getSession, clearSession, Session, Role } from "@/lib/auth/demoCredentials";
import { useLang } from "@/lib/i18n/LanguageContext";
import { LanguageSwitcherPill } from "@/components/LanguageSwitcher";
import PanelSwitcher from "./PanelSwitcher";

interface Props {
  currentRole: Role;
  roleLabelEn: string;
  roleLabelBn: string;
  roleColor: string;
  welcomeTitleEn: string;
  welcomeTitleBn: string;
  welcomeSubEn: string;
  welcomeSubBn: string;
}

export default function DashboardShell({
  currentRole, roleLabelEn, roleLabelBn, roleColor,
  welcomeTitleEn, welcomeTitleBn, welcomeSubEn, welcomeSubBn,
}: Props) {
  const router = useRouter();
  const { lang } = useLang();
  const [session, setSession] = useState<Session | null>(null);
  const [currentTime, setCurrentTime] = useState("");
  const isBn = lang === "bn";
  const bnFont = isBn ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  // Session guard — redirect home if no session
  useEffect(() => {
    const s = getSession();
    if (!s) { router.push("/"); return; }
    setSession(s);
  }, [router]);

  // Live clock
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString(isBn ? "bn-BD" : "en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      }));
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [isBn]);

  const handleLogout = () => {
    clearSession();
    router.push("/");
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: C.cream }}>
        <div className="flex flex-col items-center gap-3">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 rounded-full border-2 border-t-transparent"
            style={{ borderColor: `${C.navy} transparent ${C.navy} ${C.navy}` }} />
          <p className="text-sm font-medium" style={{ color: C.textMuted, ...bnFont }}>
            {isBn ? "লোড হচ্ছে..." : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#F5F0E8" }}>
      {/* ── TOP BAR ─────────────────────────────────────── */}
      <header className="sticky top-0 z-30 px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-3 sm:gap-4 border-b backdrop-blur-md"
        style={{
          background: "rgba(255,253,248,0.96)",
          borderColor: C.border,
          boxShadow: `0 2px 12px ${C.shadow}`,
        }}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="relative" style={{ width: 36, height: 36 }}>
            <Image src="/logo.png" alt="Bidyaloy" fill sizes="36px" className="object-contain" />
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[14px] font-black" style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
              Bidyaloy
            </div>
            <div className="text-[8px] font-bold uppercase tracking-[0.25em]" style={{ color: C.amber }}>.academy</div>
          </div>
        </div>

        <div className="w-px h-8 hidden sm:block" style={{ background: C.border }} />

        {/* Current panel badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full flex-shrink-0"
          style={{ background: `${roleColor}10`, border: `1px solid ${roleColor}30` }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: roleColor }} />
          <span className="text-[11px] font-bold whitespace-nowrap" style={{ color: roleColor, ...bnFont }}>
            {isBn ? roleLabelBn : roleLabelEn}
          </span>
          {session.isExaminer && (currentRole === "teacher" || currentRole === "class_teacher" || currentRole === "vice_principal") && (
            <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ml-0.5"
              style={{ background: `${C.amber}20`, color: C.amber, ...bnFont }}>
              {isBn ? "+পরীক্ষক" : "+EXAMINER"}
            </span>
          )}
        </div>

        <div className="flex-1" />

        {/* Panel Switcher */}
        <PanelSwitcher session={session} currentRole={currentRole} />

        {/* Language */}
        <LanguageSwitcherPill />

        {/* User + Logout */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 sm:pl-3 border-l flex-shrink-0" style={{ borderColor: C.border }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`, color: C.cream }}>
            {session.name.charAt(0)}
          </div>
          <div className="hidden md:block min-w-0">
            <div className="text-[11px] font-bold truncate max-w-[140px]" style={{ color: C.navy, ...bnFont }}>{session.name}</div>
            <div className="text-[9px] font-medium truncate max-w-[140px]" style={{ color: C.textMuted, ...bnFont }}>{session.schoolName}</div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-[11px] font-bold transition-all duration-150 ml-1"
            style={{ background: "rgba(220,38,38,0.1)", color: "#DC2626", ...bnFont }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(220,38,38,0.18)")}
            onMouseLeave={e => (e.currentTarget.style.background = "rgba(220,38,38,0.1)")}>
            <LogOut size={12} />
            <span className="hidden sm:inline">{isBn ? "লগ আউট" : "Log Out"}</span>
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT — WELCOME ONLY ────────────────── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${roleColor} 0%, ${C.navy} 100%)`, color: C.cream }}>

          {/* Dot pattern */}
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(${C.cream} 1.5px, transparent 1.5px)`,
              backgroundSize: "28px 28px",
            }} />

          {/* Decorative corner brackets */}
          {["top-6 left-6 border-t-2 border-l-2", "top-6 right-6 border-t-2 border-r-2",
            "bottom-6 left-6 border-b-2 border-l-2", "bottom-6 right-6 border-b-2 border-r-2"].map((cls, i) => (
            <div key={i} className={`absolute w-8 h-8 sm:w-10 sm:h-10 opacity-25 ${cls}`}
              style={{ borderColor: C.amberLight }} />
          ))}

          <div className="relative px-6 sm:px-10 md:px-14 py-12 sm:py-16 md:py-20 text-center">
            {/* Role icon ring */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center justify-center mb-6 sm:mb-8">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(255,253,248,0.12)", border: "2px solid rgba(255,253,248,0.25)" }}>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(255,253,248,0.18)" }}>
                    <User size={28} style={{ color: C.amberLight }} />
                  </div>
                </div>
                {/* Pulse ring */}
                <motion.div className="absolute inset-0 rounded-full pointer-events-none"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                  style={{ border: `2px solid ${C.amberLight}` }} />
              </div>
            </motion.div>

            {/* Role badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5"
              style={{ background: "rgba(255,253,248,0.15)", border: "1px solid rgba(255,253,248,0.25)" }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.amberLight }} />
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em]"
                style={{ color: C.amberLight, ...bnFont }}>
                {isBn ? roleLabelBn : roleLabelEn} {isBn ? "প্যানেল" : "Panel"}
              </span>
            </motion.div>

            {/* Welcome heading */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 sm:mb-4 leading-tight"
              style={{ fontFamily: isBn ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif" }}>
              {isBn ? welcomeTitleBn : welcomeTitleEn}
            </motion.h1>

            {/* Name */}
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              className="text-xl sm:text-2xl font-bold mb-4"
              style={{ color: C.amberLight, fontFamily: isBn ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Georgia, serif" }}>
              {session.name}
            </motion.p>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
              className="text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed"
              style={{ color: "rgba(255,253,248,0.75)", ...bnFont }}>
              {isBn ? welcomeSubBn : welcomeSubEn}
            </motion.p>

            {/* Info chips */}
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="flex flex-wrap gap-2 sm:gap-3 justify-center">
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] sm:text-[12px]"
                style={{ background: "rgba(255,253,248,0.1)", border: "1px solid rgba(255,253,248,0.18)", color: C.cream, ...bnFont }}>
                <Clock size={11} style={{ color: C.amberLight }} />
                {currentTime}
              </div>
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] sm:text-[12px]"
                style={{ background: "rgba(255,253,248,0.1)", border: "1px solid rgba(255,253,248,0.18)", color: C.cream, ...bnFont }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#52C87A" }} />
                {isBn ? "সক্রিয় সেশন" : "Active Session"}
              </div>
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] sm:text-[12px]"
                style={{ background: "rgba(255,253,248,0.1)", border: "1px solid rgba(255,253,248,0.18)", color: C.cream, ...bnFont }}>
                {session.schoolName}
              </div>
            </motion.div>

            {/* Multi-panel hint */}
            {session.panels.length > 1 && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
                className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-xl"
                style={{ background: `${C.amberLight}15`, border: `1px solid ${C.amberLight}30` }}>
                <span className="text-base">↗</span>
                <span className="text-[11px] sm:text-[12px] font-bold" style={{ color: C.amberLight, ...bnFont }}>
                  {isBn
                    ? `আপনার ${session.panels.length}টি প্যানেলে অ্যাক্সেস আছে — উপরে "প্যানেল পরিবর্তন" দেখুন`
                    : `You have access to ${session.panels.length} panels — see "Switch Panel" above`}
                </span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}