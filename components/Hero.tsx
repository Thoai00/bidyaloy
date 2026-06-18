// components/Hero.tsx
"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Bell, CheckCircle, CreditCard, Users, UserCheck,
  Building2, ArrowRight, LogIn, Shield,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";

export default function Hero({ onLoginClick }: { onLoginClick: () => void }) {
  const { t, lang } = useLang();
  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 600], [0, 70]);
  const opacityParallax = useTransform(scrollY, [0, 400], [1, 0]);

  const bnFont = lang === "bn" ? "'Hind Siliguri', sans-serif" : undefined;
  const headlineFont = lang === "bn"
    ? "'Hind Siliguri', sans-serif"
    : "'Palatino Linotype', Palatino, Georgia, serif";

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden" style={{ background: C.cream }}>
      <div className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(${C.navy} 1.2px, transparent 1.2px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute top-0 inset-x-0 h-1"
        style={{ background: `linear-gradient(90deg, ${C.navy} 0%, ${C.amber} 50%, ${C.navy} 100%)` }} />

      <div
        className="absolute right-0 top-16 font-black leading-none pointer-events-none select-none hidden xl:block"
        style={{
          fontFamily: "'Hind Siliguri', 'Palatino Linotype', Georgia, serif",
          color: `${C.navy}06`,
          lineHeight: 1,
          fontSize: "30vw",
        }}>
        বি
      </div>

      <motion.div
        style={{ y: yParallax, opacity: opacityParallax }}
        className="relative z-10 flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full flex items-center pt-24 sm:pt-28 pb-12 sm:pb-16"
      >
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 xl:gap-20 items-center w-full">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full mb-6 sm:mb-8 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em]"
              style={{
                background: `${C.amber}18`,
                color: C.amber,
                border: `1px solid ${C.amber}40`,
                fontFamily: bnFont,
              }}
            >
              <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full animate-pulse" style={{ background: C.amber }} />
              <span className="hidden sm:inline">{t.hero.badge}</span>
              <span className="sm:hidden">{t.hero.badgeShort}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35 }}
              className="font-black leading-[1.0] tracking-tight mb-5 sm:mb-6"
              style={{ fontFamily: headlineFont, fontSize: "clamp(36px, 7vw, 88px)", color: C.navy }}
            >
              {t.hero.title1}
              <br />
              <span style={{
                background: `linear-gradient(135deg, ${C.amber} 0%, ${C.amberLight} 55%, ${C.amber} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                {t.hero.title2}
              </span>
              <br />
              {t.hero.title3}
            </motion.h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="h-[3px] w-20 sm:w-24 mb-5 sm:mb-6 origin-left"
              style={{ background: `linear-gradient(90deg, ${C.amber}, ${C.navy}00)` }}
            />

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="text-base sm:text-lg leading-relaxed mb-7 sm:mb-9 max-w-lg"
              style={{ color: C.textSub, fontFamily: bnFont }}
            >
              {t.hero.desc}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-10 sm:mb-12"
            >
              <a href="#"
                className="group inline-flex items-center justify-center gap-2 sm:gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-bold transition-all duration-300 hover:scale-105"
                style={{ background: C.navy, color: C.white, boxShadow: `0 8px 32px ${C.shadow}`, fontFamily: bnFont }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = C.amber)}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = C.navy)}
              >
                <Building2 size={16} /> {t.hero.ctaRegister}
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <button onClick={onLoginClick}
                className="inline-flex items-center justify-center gap-2 sm:gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold border-2 transition-all duration-300"
                style={{ borderColor: C.navy, color: C.navy, fontFamily: bnFont }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = `${C.navy}08`)}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}
              >
                <LogIn size={14} /> {t.hero.ctaLogin}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 }}
              className="flex items-center gap-4 sm:gap-6 flex-wrap"
            >
              {[
                { val: "500+",  label: t.hero.statSchools },
                { val: "120K+", label: t.hero.statStudents },
                { val: "99.9%", label: t.hero.statUptime },
              ].map((s, i) => (
                <div key={s.label} className="flex items-center gap-3 sm:gap-4">
                  {i > 0 && <div className="w-px h-7 sm:h-8" style={{ background: C.border }} />}
                  <div>
                    <div className="text-xl sm:text-2xl font-black leading-none"
                      style={{ fontFamily: "Georgia, serif", color: C.navy }}>{s.val}</div>
                    <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] font-semibold mt-1"
                      style={{ color: C.textMuted, fontFamily: bnFont }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Dashboard card */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden lg:block"
          >
            <div className="relative rounded-3xl overflow-hidden border"
              style={{
                background: C.navy,
                borderColor: `${C.navy}20`,
                boxShadow: `0 40px 120px rgba(11,31,58,0.28), 0 0 0 1px rgba(255,255,255,0.08)`,
              }}>
              <div className="px-6 py-4 flex items-center justify-between border-b"
                style={{ borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)" }}>
                <div className="flex items-center gap-2">
                  <div className="relative" style={{ width: 32, height: 32 }}>
                    <Image src="/logo.png" alt="Bidyaloy" fill sizes="32px" className="object-contain" />
                  </div>
                  <span className="text-sm font-black"
                    style={{ fontFamily: lang === "bn" ? "'Hind Siliguri', sans-serif" : "Georgia, serif", color: "#FFFDF8" }}>
                    {t.hero.dashboardTitle}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400 opacity-70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 opacity-70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 opacity-70" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: t.hero.totalStudents, val: "1,247",  icon: <Users size={14} />,     up: "+12" },
                    { label: t.hero.todayAttend,   val: "94.2%",  icon: <UserCheck size={14} />, up: "+2.1%" },
                    { label: t.hero.feesCollected, val: "৳62,400", icon: <CreditCard size={14} />, up: "৳4,200" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl p-3"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div className="flex items-center justify-between mb-2">
                        <span style={{ color: C.amberLight, opacity: 0.8 }}>{item.icon}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(200,119,30,0.2)", color: C.amberLight }}>↑ {item.up}</span>
                      </div>
                      <div className="text-lg font-black leading-none mb-1"
                        style={{ color: "#FFFDF8", fontFamily: "Georgia, serif" }}>{item.val}</div>
                      <div className="text-[9px] uppercase tracking-wider font-medium"
                        style={{ color: "rgba(255,253,248,0.45)", fontFamily: bnFont }}>{item.label}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]"
                      style={{ color: "rgba(255,253,248,0.5)", fontFamily: bnFont }}>{t.hero.liveActivity}</span>
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: C.amberLight }} />
                  </div>
                  {[
                    { icon: <Bell size={11} />, text: t.hero.notif1, color: "#F87171" },
                    { icon: <CheckCircle size={11} />, text: t.hero.notif2, color: "#4ADE80" },
                    { icon: <CreditCard size={11} />, text: t.hero.notif3, color: C.amberLight },
                  ].map((n, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 text-[11px]"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", color: "rgba(255,253,248,0.8)", fontFamily: bnFont }}>
                      <span style={{ color: n.color }}>{n.icon}</span>
                      {n.text}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase tracking-wider font-bold"
                      style={{ color: "rgba(255,253,248,0.5)", fontFamily: bnFont }}>{t.hero.weeklyAttendance}</span>
                    <span className="text-xs font-bold" style={{ color: C.amberLight, fontFamily: bnFont }}>{t.hero.thisWeek}</span>
                  </div>
                  <div className="flex items-end gap-2 h-12">
                    {[88, 94, 91, 97, 93, 0, 0].map((v, i) => (
                      <div key={i} className="flex-1 rounded-sm"
                        style={{
                          height: v ? `${v}%` : "10%",
                          background: v === 0 ? "rgba(255,255,255,0.05)" : v > 95 ? C.amberLight : "rgba(255,255,255,0.25)",
                        }} />
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                      <div key={i} className="flex-1 text-center text-[8px] font-bold" style={{ color: "rgba(255,253,248,0.3)" }}>{d}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-6 px-4 py-2.5 rounded-2xl"
              style={{ background: C.white, border: `1px solid ${C.border}`, boxShadow: `0 12px 32px ${C.shadow}` }}
            >
              <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: C.textMuted, fontFamily: bnFont }}>
                {t.hero.mobileApp}
              </div>
              <div className="text-sm font-black" style={{ color: C.navy, fontFamily: bnFont }}>{t.hero.availableNow}</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute -bottom-4 -left-6 flex items-center gap-3 px-4 py-3 rounded-2xl"
              style={{ background: C.white, border: `1px solid ${C.border}`, boxShadow: `0 12px 32px ${C.shadow}` }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${C.amber}20` }}>
                <Shield size={14} style={{ color: C.amber }} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: C.textMuted, fontFamily: bnFont }}>
                  {t.hero.dataSecurity}
                </div>
                <div className="text-xs font-black" style={{ color: C.navy, fontFamily: bnFont }}>{t.hero.enterpriseGrade}</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Mobile/tablet preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="lg:hidden mt-4"
          >
            <div className="rounded-2xl overflow-hidden border"
              style={{ background: C.navy, borderColor: `${C.navy}20`, boxShadow: `0 20px 60px rgba(11,31,58,0.25)` }}>
              <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
                <div className="flex items-center gap-2">
                  <div className="relative" style={{ width: 28, height: 28 }}>
                    <Image src="/logo.png" alt="Bidyaloy" fill sizes="28px" className="object-contain" />
                  </div>
                  <span className="text-xs font-black" style={{ color: C.cream, fontFamily: bnFont }}>{t.hero.dashboardPreview}</span>
                </div>
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: C.amberLight }} />
              </div>
              <div className="p-4 grid grid-cols-3 gap-2">
                {[
                  { val: "1,247", label: t.hero.students },
                  { val: "94.2%", label: t.hero.attendance },
                  { val: "৳62K",  label: t.hero.collected },
                ].map(s => (
                  <div key={s.label} className="rounded-lg p-2.5 text-center" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className="text-sm font-black" style={{ color: C.cream }}>{s.val}</div>
                    <div className="text-[8px] uppercase font-bold mt-0.5" style={{ color: "rgba(255,253,248,0.5)", fontFamily: bnFont }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="relative z-10 pb-6 sm:pb-8 hidden sm:flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="w-5 h-9 sm:w-6 sm:h-10 rounded-full flex items-start justify-center pt-2 border-2"
          style={{ borderColor: `${C.navy}30` }}
        >
          <motion.div
            animate={{ y: [0, 12, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="w-1 h-2.5 rounded-full"
            style={{ background: C.navy }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}