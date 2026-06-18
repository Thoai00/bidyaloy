// components/dashboard/principal/PrincipalDashboard.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  UserCheck, BarChart3, Settings, Bell, LogOut,
  Menu, X, ChevronRight, User, ShieldCheck,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { getSession, clearSession, Session } from "@/lib/auth/demoCredentials";
import { useLang } from "@/lib/i18n/LanguageContext";
import { LanguageSwitcherPill } from "@/components/LanguageSwitcher";
import PanelSwitcher from "@/components/dashboard/PanelSwitcher";
import NotificationBell from "@/components/dashboard/NotificationBell";
import { buildAdminNotifications } from "@/lib/notifications";
import { ClassLevel, SectionLabel } from "@/lib/data/schoolData";
import { useDashboardData } from "@/lib/hooks/useDashboardData";
import OverviewTab   from "./OverviewTab";
import StudentsTab   from "./StudentsTab";
import ClassesTab    from "./ClassesTab";
import TeachersTab   from "./TeachersTab";
import AttendanceTab from "./AttendanceTab";
import ResultsTab    from "./ResultsTab";
import AssignTab     from "./AssignTab";
import NoticesTab    from "./NoticesTab";
import ProfileTab       from "@/components/dashboard/ProfileTab";
import PermissionsTab  from "./PermissionsTab";

export type TabKey = "overview" | "students" | "classes" | "teachers" | "attendance" | "results" | "assign" | "notices" | "permissions" | "profile";

const TABS: { key: TabKey; label: string; icon: React.ReactNode; desc: string }[] = [
  { key: "overview",   label: "Overview",   icon: <LayoutDashboard size={17} />, desc: "Dashboard summary" },
  { key: "students",   label: "Students",   icon: <Users size={17} />,           desc: "Browse all students" },
  { key: "classes",    label: "Classes",    icon: <BookOpen size={17} />,        desc: "Class-section view" },
  { key: "teachers",   label: "Teachers",   icon: <GraduationCap size={17} />,   desc: "Staff & examiners" },
  { key: "attendance", label: "Attendance", icon: <UserCheck size={17} />,       desc: "30-day records" },
  { key: "results",    label: "Results",    icon: <BarChart3 size={17} />,       desc: "Marks & publish" },
  { key: "assign",     label: "Assign",     icon: <Settings size={17} />,        desc: "Class teacher · examiner" },
  { key: "notices",     label: "Notices",     icon: <Bell size={17} />,        desc: "Post & manage"   },
  { key: "permissions", label: "Permissions", icon: <ShieldCheck size={17} />, desc: "Access & controls" },
  { key: "profile",     label: "Profile",     icon: <User size={17} />,        desc: "My account"      },
];

export default function PrincipalDashboard() {
  const router = useRouter();
  const { lang } = useLang();
  const isBn   = lang === "bn";
  const bnFont = isBn ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  const [session,    setSession]    = useState<Session | null>(null);
  const [activeTab,  setActiveTab]  = useState<TabKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    students, teachers, notices, staff: STAFF,
    setStudents, setTeachers, setNotices,
    loading: dataLoading,
  } = useDashboardData();

  const [studentsClassFilter,   setStudentsClassFilter]   = useState<ClassLevel | "all">("all");
  const [studentsSectionFilter, setStudentsSectionFilter] = useState<SectionLabel | "all">("all");
  const [openStudentId,         setOpenStudentId]         = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) { router.push("/"); return; }
    setSession(s);
  }, [router]);

  // Close sidebar on route/tab change
  const handleTabChange = (tab: TabKey) => {
    if (tab === "students") {
      setStudentsClassFilter("all");
      setStudentsSectionFilter("all");
    }
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  // Navigate from Classes tab → Students tab pre-filtered
  const handleViewClassStudents = (cls: ClassLevel, section: SectionLabel) => {
    setStudentsClassFilter(cls);
    setStudentsSectionFilter(section);
    setOpenStudentId(null);
    setActiveTab("students");
    setSidebarOpen(false);
  };

  // Navigate from Attendance tab → Students tab, auto-expand student
  const handleViewStudent = (id: string) => {
    setOpenStudentId(id);
    setStudentsClassFilter("all");
    setStudentsSectionFilter("all");
    setActiveTab("students");
    setSidebarOpen(false);
  };

  const handleLogout = () => { clearSession(); router.push("/"); };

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

  const activeTabData   = TABS.find(t => t.key === activeTab)!;
  const notifications   = buildAdminNotifications(students, notices);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#F5F0E8" }}>

      {/* ── MOBILE SIDEBAR OVERLAY ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="sm:hidden fixed inset-0 z-50"
              style={{ background: "rgba(11,31,58,0.55)", backdropFilter: "blur(4px)" }}
              onClick={() => setSidebarOpen(false)} />

            {/* Sidebar panel */}
            <motion.aside
              key="sidebar"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="sm:hidden fixed left-0 top-0 bottom-0 z-50 flex flex-col"
              style={{
                width: 285,
                background: C.navy,
                boxShadow: "8px 0 40px rgba(11,31,58,0.4)",
              }}>

              {/* Sidebar header */}
              <div className="flex items-center justify-between px-5 pt-12 pb-6">
                <div className="flex items-center gap-3">
                  <div className="relative" style={{ width: 36, height: 36 }}>
                    <Image src="/logo.png" alt="Bidyaloy" fill sizes="36px" className="object-contain" />
                  </div>
                  <div>
                    <div className="text-[14px] font-black text-white leading-tight"
                      style={{ fontFamily: "'Palatino Linotype', Georgia, serif" }}>
                      Bidyaloy
                    </div>
                    <div className="text-[8px] font-bold uppercase tracking-[0.3em]"
                      style={{ color: C.amber }}>.academy</div>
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
                  style={{ background: `linear-gradient(135deg, ${C.amber}, ${C.amberLight})`, color: "#fff" }}>
                  {session.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-black text-white truncate">{session.name}</div>
                  <div className="text-[9px] truncate mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                    {session.schoolName}
                  </div>
                  <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-full"
                    style={{ background: `${C.amber}25` }}>
                    <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: C.amber }} />
                    <span className="text-[8px] font-bold" style={{ color: C.amber, ...bnFont }}>
                      {isBn ? "প্রধান শিক্ষক" : "Principal"}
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
              <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
                {TABS.map(tab => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button key={tab.key}
                      onClick={() => handleTabChange(tab.key)}
                      className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all group relative"
                      style={{
                        background: isActive ? `${C.amber}18` : "transparent",
                        border: `1px solid ${isActive ? C.amber + "30" : "transparent"}`,
                      }}>
                      {isActive && (
                        <motion.div layoutId="sidebar-active-pill"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                          style={{ background: C.amber }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                      )}
                      <span style={{ color: isActive ? C.amber : "rgba(255,255,255,0.45)" }}>{tab.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-bold"
                          style={{ color: isActive ? "#fff" : "rgba(255,255,255,0.65)" }}>
                          {tab.label}
                        </div>
                        <div className="text-[9px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                          {tab.desc}
                        </div>
                      </div>
                      {isActive && (
                        <ChevronRight size={12} className="shrink-0" style={{ color: C.amber }} />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Sidebar footer */}
              <div className="px-4 py-4 space-y-2.5 border-t"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}>
                {/* Panel switcher + language in a row */}
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <PanelSwitcher session={session} currentRole="principal" variant="dark" dropUp dropAlign="left" />
                  </div>
                  <LanguageSwitcherPill />
                </div>
                {/* Logout */}
                <button onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-bold transition-all"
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
          background: "rgba(255,253,248,0.97)",
          backdropFilter: "blur(20px)",
          borderColor: C.border,
          boxShadow: `0 1px 16px ${C.shadow}`,
        }}>
        <div className="flex items-center gap-3 px-3 sm:px-6 py-2.5 sm:py-3">

          {/* Mobile: hamburger only */}
          <button
            className="sm:hidden flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-colors"
            style={{ background: `${C.navy}08` }}
            onClick={() => setSidebarOpen(true)}>
            <Menu size={18} style={{ color: C.navy }} />
          </button>

          {/* Logo — always visible */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative hidden sm:block" style={{ width: 32, height: 32 }}>
              <Image src="/logo.png" alt="Bidyaloy" fill sizes="32px" className="object-contain" />
            </div>
            {/* Mobile: show logo text only since hamburger is left */}
            <div className="sm:hidden">
              <div className="text-[14px] font-black leading-tight"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
                Bidyaloy
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="text-[13px] font-black leading-tight"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
                Bidyaloy
              </div>
              <div className="text-[8px] font-bold uppercase tracking-[0.25em]" style={{ color: C.amber }}>
                .academy
              </div>
            </div>
          </div>

          {/* Mobile: current tab indicator in center */}
          <div className="sm:hidden flex-1 flex items-center justify-center gap-1.5">
            <span style={{ color: C.amber }}>{activeTabData.icon}</span>
            <span className="text-[13px] font-black" style={{ color: C.navy }}>
              {activeTabData.label}
            </span>
          </div>

          <div className="hidden sm:block w-px h-6 shrink-0" style={{ background: C.border }} />

          {/* Desktop: role badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0"
            style={{ background: `${C.amber}12`, border: `1px solid ${C.amber}30` }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.amber }} />
            <span className="text-[10px] font-bold" style={{ color: C.amber, ...bnFont }}>
              {isBn ? "প্রধান শিক্ষক" : "Principal"} Panel
            </span>
          </div>

          <div className="hidden sm:block flex-1" />

          {/* Desktop controls */}
          <div className="hidden sm:flex items-center gap-2">
            <PanelSwitcher session={session} currentRole="principal" />
            <NotificationBell notifications={notifications} roleColor={C.amber} />
            <LanguageSwitcherPill />
            <div className="flex items-center gap-2 pl-2 border-l shrink-0" style={{ borderColor: C.border }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black"
                style={{ background: `linear-gradient(135deg, ${C.navy}, #163054)`, color: C.cream }}>
                {session.name.charAt(0)}
              </div>
              <div className="hidden md:block min-w-0">
                <div className="text-[11px] font-bold truncate max-w-28" style={{ color: C.navy }}>
                  {session.name}
                </div>
                <div className="text-[9px] truncate max-w-28" style={{ color: C.textMuted }}>
                  {session.schoolName}
                </div>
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
            <NotificationBell notifications={notifications} roleColor={C.amber} />
          </div>

          {/* Mobile: user avatar (right side) */}
          <button
            className="sm:hidden w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${C.navy}, #163054)`, color: C.cream }}
            onClick={() => setSidebarOpen(true)}>
            {session.name.charAt(0)}
          </button>
        </div>
      </header>

      {/* ── DESKTOP TAB NAV (sm+) ── */}
      <nav className="hidden sm:block sticky top-13 sm:top-15 z-30 border-b"
        style={{ background: "rgba(255,253,248,0.96)", backdropFilter: "blur(12px)", borderColor: C.border }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end gap-1">
            {TABS.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="relative flex items-center gap-1.5 px-3 py-3 text-[12px] font-bold whitespace-nowrap transition-colors outline-none"
                  style={{ color: isActive ? C.navy : C.textMuted }}>
                  {isActive && (
                    <motion.div layoutId="desktop-indicator"
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full"
                      style={{ background: C.amber }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                  <span style={{ color: isActive ? C.amber : C.textMuted }}>{tab.icon}</span>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── CONTENT ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {activeTab === "overview"   && <OverviewTab   teachers={teachers} students={students} staff={STAFF} notices={notices} onTabChange={handleTabChange} />}
        {activeTab === "students"   && <StudentsTab   students={students} teachers={teachers}
                                         classFilter={studentsClassFilter} sectionFilter={studentsSectionFilter}
                                         openStudentId={openStudentId} />}
        {activeTab === "classes"    && <ClassesTab    teachers={teachers} students={students}
                                         onViewStudents={handleViewClassStudents} onUpdate={setTeachers} />}
        {activeTab === "teachers"   && <TeachersTab   teachers={teachers} students={students} />}
        {activeTab === "attendance" && <AttendanceTab students={students} onViewStudent={handleViewStudent} />}
        {activeTab === "results"    && <ResultsTab    students={students} teachers={teachers} onUpdate={setStudents} allowedTerms={["halfYearly", "final"]} />}
        {activeTab === "assign"     && <AssignTab     teachers={teachers} onUpdate={setTeachers} />}
        {activeTab === "notices"     && <NoticesTab     notices={notices} onUpdate={setNotices} />}
        {activeTab === "permissions" && <PermissionsTab teachers={teachers} />}
        {activeTab === "profile"     && session && <ProfileTab session={session} roleColor={C.amber} />}
      </main>
    </div>
  );
}
