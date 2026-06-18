// components/dashboard/DashboardLayout.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Menu, X, ChevronRight } from "lucide-react";
import { C } from "@/lib/tokens";
import { getSession, clearSession, Session, Role } from "@/lib/auth/demoCredentials";
import { useLang } from "@/lib/i18n/LanguageContext";
import { LanguageSwitcherPill } from "@/components/LanguageSwitcher";
import PanelSwitcher from "./PanelSwitcher";
import NotificationBell from "./NotificationBell";
import type { NotificationItem } from "@/lib/notifications";

export interface TabConfig {
  key:      string;
  label:    string;
  labelBn?: string;
  icon:     React.ReactNode;
  desc:     string;
}

interface Props {
  currentRole:        Role;
  roleColor:          string;
  roleLabelEn:        string;
  roleLabelBn:        string;
  tabs:               TabConfig[];
  renderTab:          (tab: string, session: Session, onTabChange: (t: string) => void) => React.ReactNode;
  defaultTab?:        string;
  getNotifications?:  (session: Session) => NotificationItem[];
  onActiveTabChange?: (tab: string) => void;
}

export default function DashboardLayout({
  currentRole, roleColor, roleLabelEn, roleLabelBn,
  tabs, renderTab, defaultTab, getNotifications, onActiveTabChange,
}: Props) {
  const router  = useRouter();
  const { lang } = useLang();
  const isBn    = lang === "bn";
  const bnFont  = isBn ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  const [session,     setSession]     = useState<Session | null>(null);
  const [activeTab,   setActiveTab]   = useState(defaultTab ?? tabs[0]?.key ?? "");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) { router.push("/"); return; }
    setSession(s);
  }, [router]);

  const handleTabChange = (tab: string) => {
    onActiveTabChange?.(tab);
    setActiveTab(tab);
    setSidebarOpen(false);
  };
  const handleLogout    = () => { clearSession(); router.push("/"); };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: C.cream }}>
        <motion.div animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 rounded-full border-2 border-t-transparent"
          style={{ borderColor: `${C.navy} transparent ${C.navy} ${C.navy}` }} />
      </div>
    );
  }

  const activeTabData   = tabs.find(t => t.key === activeTab) ?? tabs[0];
  const notifications   = getNotifications ? getNotifications(session) : [];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#F5F0E8" }}>

      {/* ── MOBILE SIDEBAR OVERLAY ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div key="backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="sm:hidden fixed inset-0 z-50"
              style={{ background: "rgba(11,31,58,0.55)", backdropFilter: "blur(4px)" }}
              onClick={() => setSidebarOpen(false)} />

            <motion.aside key="sidebar"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="sm:hidden fixed left-0 top-0 bottom-0 z-50 flex flex-col"
              style={{ width: 285, background: C.navy, boxShadow: "8px 0 40px rgba(11,31,58,0.4)" }}>

              {/* Sidebar header */}
              <div className="flex items-center justify-between px-5 pt-12 pb-6">
                <div className="flex items-center gap-3">
                  <div className="relative" style={{ width: 36, height: 36 }}>
                    <Image src="/logo.png" alt="Bidyaloy" fill sizes="36px" className="object-contain" />
                  </div>
                  <div>
                    <div className="text-[14px] font-black text-white leading-tight"
                      style={{ fontFamily: "'Palatino Linotype', Georgia, serif" }}>Bidyaloy</div>
                    <div className="text-[8px] font-bold uppercase tracking-[0.3em]" style={{ color: C.amber }}>.academy</div>
                  </div>
                </div>
                <button onClick={() => setSidebarOpen(false)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(255,255,255,0.08)" }}>
                  <X size={15} color="rgba(255,255,255,0.7)" />
                </button>
              </div>

              {/* User card */}
              <div className="mx-4 mb-5 rounded-2xl p-3.5 flex items-center gap-3"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                  style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)`, color: "#fff" }}>
                  {session.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-black text-white truncate">{session.name}</div>
                  <div className="text-[9px] truncate mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                    {session.schoolName}
                  </div>
                  <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-full"
                    style={{ background: `${roleColor}35` }}>
                    <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: roleColor }} />
                    <span className="text-[8px] font-bold" style={{ color: roleColor, ...bnFont }}>
                      {isBn ? roleLabelBn : roleLabelEn}
                    </span>
                  </div>
                </div>
              </div>

              {/* Nav label */}
              <div className="px-5 mb-2">
                <span className="text-[9px] font-black uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.28)" }}>Navigation</span>
              </div>

              {/* Nav items */}
              <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto no-scrollbar">
                {tabs.map(tab => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button key={tab.key}
                      onClick={() => handleTabChange(tab.key)}
                      className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all relative"
                      style={{
                        background: isActive ? `${roleColor}18` : "transparent",
                        border:     `1px solid ${isActive ? roleColor + "30" : "transparent"}`,
                      }}>
                      {isActive && (
                        <motion.div layoutId="sidebar-active-pill"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                          style={{ background: roleColor }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                      )}
                      <span style={{ color: isActive ? roleColor : "rgba(255,255,255,0.45)" }}>{tab.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-bold"
                          style={{ color: isActive ? "#fff" : "rgba(255,255,255,0.65)" }}>
                          {isBn && tab.labelBn ? tab.labelBn : tab.label}
                        </div>
                        <div className="text-[9px]" style={{ color: "rgba(255,255,255,0.3)" }}>{tab.desc}</div>
                      </div>
                      {isActive && <ChevronRight size={12} className="shrink-0" style={{ color: roleColor }} />}
                    </button>
                  );
                })}
              </nav>

              {/* Sidebar footer */}
              <div className="px-4 py-4 space-y-2.5 border-t"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <PanelSwitcher session={session} currentRole={currentRole} variant="dark" dropUp dropAlign="left" />
                  </div>
                  <LanguageSwitcherPill />
                </div>
                <button onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-bold"
                  style={{ background: "rgba(220,38,38,0.12)", color: "#F87171", border: "1px solid rgba(220,38,38,0.2)" }}>
                  <LogOut size={13} />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── TOP BAR ── */}
      <header className="sticky top-0 z-40 border-b"
        style={{
          background:     "rgba(255,253,248,0.97)",
          backdropFilter: "blur(20px)",
          borderColor:    C.border,
          boxShadow:      `0 1px 16px ${C.shadow}`,
        }}>
        <div className="flex items-center gap-3 px-3 sm:px-6 py-2.5 sm:py-3">

          {/* Mobile hamburger */}
          <button className="sm:hidden flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-colors"
            style={{ background: `${C.navy}08` }}
            onClick={() => setSidebarOpen(true)}>
            <Menu size={18} style={{ color: C.navy }} />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative hidden sm:block" style={{ width: 32, height: 32 }}>
              <Image src="/logo.png" alt="Bidyaloy" fill sizes="32px" className="object-contain" />
            </div>
            <div className="sm:hidden">
              <div className="text-[14px] font-black leading-tight"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>Bidyaloy</div>
            </div>
            <div className="hidden sm:block">
              <div className="text-[13px] font-black leading-tight"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>Bidyaloy</div>
              <div className="text-[8px] font-bold uppercase tracking-[0.25em]" style={{ color: C.amber }}>.academy</div>
            </div>
          </div>

          {/* Mobile: active tab center */}
          <div className="sm:hidden flex-1 flex items-center justify-center gap-1.5">
            <span style={{ color: roleColor }}>{activeTabData?.icon}</span>
            <span className="text-[13px] font-black" style={{ color: C.navy }}>
              {isBn && activeTabData?.labelBn ? activeTabData.labelBn : activeTabData?.label}
            </span>
          </div>

          <div className="hidden sm:block w-px h-6 shrink-0" style={{ background: C.border }} />

          {/* Desktop: role badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0"
            style={{ background: `${roleColor}12`, border: `1px solid ${roleColor}30` }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: roleColor }} />
            <span className="text-[10px] font-bold" style={{ color: roleColor, ...bnFont }}>
              {isBn ? roleLabelBn : roleLabelEn} Panel
            </span>
            {session.isExaminer && ["teacher", "class_teacher", "vice_principal"].includes(currentRole) && (
              <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                style={{ background: `${C.amber}20`, color: C.amber }}>+EXAM</span>
            )}
          </div>

          <div className="hidden sm:block flex-1" />

          {/* Desktop controls */}
          <div className="hidden sm:flex items-center gap-2">
            <PanelSwitcher session={session} currentRole={currentRole} />
            <NotificationBell notifications={notifications} roleColor={roleColor} />
            <LanguageSwitcherPill />
            <div className="flex items-center gap-2 pl-2 border-l shrink-0" style={{ borderColor: C.border }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black"
                style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)`, color: "#fff" }}>
                {session.name.charAt(0)}
              </div>
              <div className="hidden md:block min-w-0">
                <div className="text-[11px] font-bold truncate max-w-28" style={{ color: C.navy }}>{session.name}</div>
                <div className="text-[9px] truncate max-w-28" style={{ color: C.textMuted }}>{session.schoolName}</div>
              </div>
              <button onClick={handleLogout}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-bold ml-1 transition-colors"
                style={{ background: "rgba(220,38,38,0.08)", color: "#DC2626" }}>
                <LogOut size={11} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile: notification bell */}
          <div className="sm:hidden shrink-0">
            <NotificationBell notifications={notifications} roleColor={roleColor} />
          </div>

          {/* Mobile: avatar (opens sidebar) */}
          <button className="sm:hidden w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)`, color: "#fff" }}
            onClick={() => setSidebarOpen(true)}>
            {session.name.charAt(0)}
          </button>
        </div>
      </header>

      {/* ── DESKTOP TAB NAV ── */}
      <nav className="hidden sm:block sticky top-13 sm:top-15 z-30 border-b"
        style={{ background: "rgba(255,253,248,0.96)", backdropFilter: "blur(12px)", borderColor: C.border }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end gap-1 overflow-x-auto no-scrollbar">
            {tabs.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="relative flex items-center gap-1.5 px-3 py-3 text-[12px] font-bold whitespace-nowrap transition-colors outline-none"
                  style={{ color: isActive ? C.navy : C.textMuted }}>
                  {isActive && (
                    <motion.div layoutId="desktop-indicator"
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full"
                      style={{ background: roleColor }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                  <span style={{ color: isActive ? roleColor : C.textMuted }}>{tab.icon}</span>
                  {isBn && tab.labelBn ? tab.labelBn : tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── CONTENT ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {renderTab(activeTab, session, handleTabChange)}
      </main>
    </div>
  );
}
