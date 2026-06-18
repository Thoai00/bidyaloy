// components/dashboard/teacher/TeacherDashboard.tsx
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, Users, BarChart3, Bell,
  Award, CheckCircle, Clock, GraduationCap, ChevronDown,
  AlertTriangle, TrendingUp, Star, Save, Send, User,
  ClipboardList, CalendarDays, Video, FileText, Package,
  Plus, X, Link as LinkIcon, Trash2, PlayCircle, Tag,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ProfileTab from "@/components/dashboard/ProfileTab";
import NoticesTab      from "@/components/dashboard/principal/NoticesTab";
import { C } from "@/lib/tokens";
import {
  Teacher, Student, Notice, attendancePct, getGrade, ExamTerm,
} from "@/lib/data/schoolData";
import { useDashboardData } from "@/lib/hooks/useDashboardData";
import type { Session } from "@/lib/auth/demoCredentials";
import { buildTeacherNotifications } from "@/lib/notifications";

const ROLE_COLOR = "#06B6D4";
const MEDIUM     = "Bangla Medium";

export const CLASS_COLORS: Record<string, string> = {
  "6": "#3B82F6", "7": "#8B5CF6", "8": "#C8771E", "9": "#10B981", "10": "#EC4899",
};

const TABS = [
  { key: "overview",     label: "Overview",     icon: <LayoutDashboard size={17} />, desc: "My dashboard"      },
  { key: "subjects",     label: "My Subjects",  icon: <BookOpen size={17} />,        desc: "Class assignments"  },
  { key: "students",     label: "Students",     icon: <Users size={17} />,           desc: "My students"        },
  { key: "assignments",  label: "Assignments",  icon: <ClipboardList size={17} />,   desc: "Set & track tasks"  },
  { key: "videos",       label: "Videos",       icon: <PlayCircle size={17} />,      desc: "Topic learning"     },
  { key: "marks",        label: "Marks",        icon: <BarChart3 size={17} />,       desc: "Enter & publish"    },
  { key: "notices",      label: "Notices",      icon: <Bell size={17} />,            desc: "School notices"     },
  { key: "profile",      label: "Profile",      icon: <User size={17} />,            desc: "My account"         },
];

// ── Shared helpers ────────────────────────────────────────────────────────────

function gradeColor(pct: number): string {
  if (pct >= 80) return "#10B981";
  if (pct >= 70) return "#3B82F6";
  if (pct >= 60) return C.amber;
  if (pct >= 50) return "#F59E0B";
  return "#DC2626";
}

function gradeLabel(pct: number): string {
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "A-";
  if (pct >= 50) return "B";
  return "F";
}

function getSubjMark(s: Student, subject: string, term: "ct1" | "halfYearly" | "final"): number | null {
  const sm = s.subjectMarks.find(m => m.subject === subject);
  if (!sm) return null;
  return term === "ct1" ? sm.ct1 : term === "halfYearly" ? sm.halfYearly : sm.final;
}

// ── Examiner Banner ───────────────────────────────────────────────────────────

export const TERM_META: Record<string, { label: string; color: string }> = {
  halfTerm: { label: "Half Term Exam", color: "#3B82F6" },
  fullTerm: { label: "Full Term Exam", color: C.amber   },
  final:    { label: "Final Exam",     color: "#EF4444" },
};

export function ExaminerBanner({ name, examRoles, students, onGoToMarks }: {
  name:          string;
  examRoles:     import("@/lib/data/schoolData").ExamRole[];
  students:      Student[];
  onGoToMarks?:  (cls: string, section: string) => void;
}) {
  const [open,        setOpen]        = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const hasRoles = examRoles.length > 0;
  const rKey = (r: import("@/lib/data/schoolData").ExamRole) => `${r.cls}-${r.section}`;

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: `${C.success}08`, border: `1.5px solid ${C.success}30` }}>

      {/* Header row */}
      <button onClick={() => hasRoles && setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
        style={{ cursor: hasRoles ? "pointer" : "default" }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${C.success}18` }}>
          <Award size={16} style={{ color: C.success }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black" style={{ color: C.navy }}>Examiner Authority</span>
            <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
              style={{ background: `${C.success}18`, color: C.success }}>Active</span>
          </div>
          <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
            {name} — authorised to enter marks &amp; publish results
            {hasRoles && (
              <span className="ml-1 font-bold" style={{ color: C.success }}>
                · {examRoles.length} section{examRoles.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
        {hasRoles && (
          <ChevronDown size={14} className="shrink-0 transition-transform"
            style={{ color: C.success, transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
        )}
      </button>

      {/* Expandable section list */}
      <AnimatePresence>
        {open && hasRoles && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden">
            <div className="px-4 pb-4 pt-1 space-y-2">
              <div className="text-[8px] font-black uppercase tracking-widest mb-1"
                style={{ color: C.textDim }}>Examiner Assignments</div>

              {examRoles.map((r, i) => {
                const col  = CLASS_COLORS[r.cls] ?? C.navy;
                const k    = rKey(r);
                const ss   = students.filter(s => s.cls === r.cls && s.section === r.section);
                const isEx = expandedKey === k;

                return (
                  <motion.div key={k}
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="rounded-xl overflow-hidden"
                    style={{ border: `1.5px solid ${isEx ? col : col + "25"}`, background: isEx ? `${col}06` : "#fff" }}>

                    {/* Card header — click to toggle students */}
                    <button onClick={() => setExpandedKey(isEx ? null : k)}
                      className="w-full flex items-center gap-2.5 p-2.5 text-left">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-[14px] shrink-0"
                        style={{ background: col, color: "#fff" }}>
                        {r.cls}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-black" style={{ color: C.navy }}>
                            Class {r.cls} – Section {r.section}
                          </span>
                          {/* Student count badge */}
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                            style={{ background: `${col}15`, color: col }}>
                            {ss.length} students
                          </span>
                        </div>
                        {/* Exam term pills */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {r.exams.map(term => {
                            const m = TERM_META[term] ?? { label: term, color: C.navy };
                            return (
                              <span key={term}
                                className="text-[8px] font-black px-1.5 py-0.5 rounded"
                                style={{ background: `${m.color}15`, color: m.color }}>
                                {m.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <ChevronDown size={13} className="shrink-0 transition-transform"
                        style={{ color: col, transform: isEx ? "rotate(180deg)" : "rotate(0deg)" }} />
                    </button>

                    {/* Student list */}
                    <AnimatePresence>
                      {isEx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="overflow-hidden">
                          <div className="border-t mx-2.5 mb-2.5 pt-2"
                            style={{ borderColor: `${col}20` }}>
                            {ss.length === 0 ? (
                              <div className="text-[10px] text-center py-2" style={{ color: C.textMuted }}>
                                No students in this section
                              </div>
                            ) : (
                              <div className="space-y-1">
                                {ss.map((s, si) => (
                                  <div key={s.id}
                                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                                    style={{ background: si % 2 === 0 ? `${col}06` : "transparent" }}>
                                    <span className="w-6 text-center text-[9px] font-black shrink-0"
                                      style={{ color: col }}>{s.roll}</span>
                                    <span className="flex-1 text-[10px] font-bold truncate"
                                      style={{ color: C.navy }}>{s.name}</span>
                                    <div className="flex gap-1 shrink-0">
                                      {r.exams.map(term => {
                                        const m   = TERM_META[term] ?? { label: term, color: C.navy };
                                        const val = term === "final"    ? s.final
                                                  : term === "halfTerm" ? s.halfYearly
                                                  : term === "fullTerm" ? s.halfYearly
                                                  : null;
                                        return (
                                          <span key={term}
                                            className="text-[7px] font-black px-1.5 py-0.5 rounded"
                                            style={{
                                              background: val !== null ? `${m.color}15` : `${C.textDim}10`,
                                              color:      val !== null ? m.color          : C.textDim,
                                            }}>
                                            {val !== null ? val : "—"}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Enter Marks button */}
                            {onGoToMarks && (
                              <motion.button
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                                onClick={() => onGoToMarks(r.cls, r.section)}
                                className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-black"
                                style={{ background: col, color: "#fff", boxShadow: `0 2px 8px ${col}40` }}>
                                <BarChart3 size={11} /> Enter Marks for Class {r.cls}-{r.section}
                              </motion.button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Overview ──────────────────────────────────────────────────────────────────

function TeacherOverview({ session, teachers, students, onTabChange, onGoToMarks }: {
  session: Session; teachers: Teacher[]; students: Student[];
  onTabChange:  (t: string) => void;
  onGoToMarks?: (cls: string, section: string) => void;
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];
  if (!me) return null;

  const myStudents   = students.filter(s =>
    me.classAssignments.some(a => a.cls === s.cls && a.section === s.section),
  );
  const uniqueSections = [...new Set(me.classAssignments.map(a => `${a.cls}-${a.section}`))];

  const statCards = [
    { label: "Subjects",  value: me.subjects.length,      sub: me.subjects.join(", "),         color: ROLE_COLOR,            icon: <BookOpen size={18} />     },
    { label: "Sections",  value: uniqueSections.length,   sub: uniqueSections.join(", "),      color: "#8B5CF6",             icon: <GraduationCap size={18} /> },
    { label: "Students",  value: myStudents.length,       sub: "across all my classes",        color: C.navy,                icon: <Users size={18} />        },
    { label: "Examiner",  value: me.isExaminer ? "Yes" : "No",
                          sub:   me.isExaminer ? "Can enter & view marks" : "View only",
                          color: me.isExaminer ? C.success : C.textMuted,                                                   icon: <Award size={18} />        },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Dashboard</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {me.qualification} · Joined {me.joinDate}
        </p>
      </div>

      {/* Examiner banner */}
      {me.isExaminer && <ExaminerBanner name={me.name} examRoles={me.examRoles} students={students} onGoToMarks={onGoToMarks} />}

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl border p-4"
            style={{ background: "#fff", borderColor: C.border }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${s.color}14`, color: s.color }}>{s.icon}</div>
            <div className="text-2xl font-black" style={{ color: C.navy }}>{s.value}</div>
            <div className="text-[11px] font-bold mt-0.5" style={{ color: C.textSub }}>{s.label}</div>
            <div className="text-[9px] mt-0.5 truncate" style={{ color: C.textDim }}>{s.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Subject assignments — class-level cards */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <BookOpen size={11} style={{ color: C.textMuted }} />
          <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
            My Class Assignments
          </span>
          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full ml-auto"
            style={{ background: `${C.navy}08`, color: C.textMuted }}>
            {me.classAssignments.length} total
          </span>
        </div>

        <div className="space-y-2">
          {me.classAssignments.map((a, i) => {
            const clsColor  = CLASS_COLORS[a.cls] ?? C.navy;
            const ss        = students.filter(s => s.cls === a.cls && s.section === a.section);
            const pubCount  = [
              ss.some(s => s.ct1Published),
              ss.some(s => s.halfYearlyPublished),
              ss.some(s => s.finalPublished),
            ].filter(Boolean).length;
            return (
              <motion.div key={i}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i, 8) * 0.04 }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                style={{ background: "#fff", border: `1px solid ${C.border}` }}>

                {/* Class badge */}
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[14px] shrink-0"
                  style={{ background: clsColor, color: "#fff" }}>
                  {a.cls}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-black" style={{ color: C.navy }}>
                      Class {a.cls} – Section {a.section}
                    </span>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                      style={{ background: `${clsColor}12`, color: clsColor }}>
                      {MEDIUM}
                    </span>
                  </div>
                  <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
                    {a.subject} · {ss.length} students
                  </div>
                </div>

                {pubCount > 0 && (
                  <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: `${C.success}12`, color: C.success }}>
                    <CheckCircle size={8} /> {pubCount} published
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "My Subjects",  tab: "subjects",    color: ROLE_COLOR, icon: <BookOpen size={14} />,      desc: "View & student results" },
          { label: "Assignments",  tab: "assignments", color: "#8B5CF6",  icon: <ClipboardList size={14} />, desc: "Set tasks & deadlines"    },
          { label: "Videos",       tab: "videos",      color: "#EC4899",  icon: <PlayCircle size={14} />,    desc: "Topic learning videos"    },
          { label: "Enter Marks",  tab: "marks",       color: C.amber,    icon: <BarChart3 size={14} />,     desc: session.isExaminer ? "Enter marks" : "View only" },
          { label: "Notices",      tab: "notices",     color: C.success,  icon: <Bell size={14} />,          desc: "School announcements" },
        ].map(a => (
          <button key={a.tab} onClick={() => onTabChange(a.tab)}
            className="flex flex-col items-center gap-2 p-3 rounded-2xl border text-center transition-all active:scale-95"
            style={{ background: "#fff", borderColor: C.border }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: `${a.color}14`, color: a.color }}>{a.icon}</div>
            <div>
              <div className="text-[10px] font-black" style={{ color: C.navy }}>{a.label}</div>
              <div className="text-[8px]" style={{ color: C.textMuted }}>{a.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Subjects Tab ──────────────────────────────────────────────────────────────

export function SubjectsTab({ session, teachers, students, onUpdate, onGoToMarks }: {
  session: Session; teachers: Teacher[]; students: Student[];
  onUpdate:     (updated: Student[]) => void;
  onGoToMarks?: (cls: string, section: string) => void;
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];
  if (!me) return null;

  const singleKey = me.classAssignments.length === 1
    ? `${me.classAssignments[0].cls}-${me.classAssignments[0].section}-${me.classAssignments[0].subject}`
    : null;
  const [expandedKey,  setExpandedKey]  = useState<string | null>(singleKey);
  // CTs per assignment key
  const [ctsByKey,     setCtsByKey]     = useState<Record<string, CtExam[]>>({});
  // Which CT is open per assignment key (null = show CT list)
  const [activeCtId,   setActiveCtId]   = useState<Record<string, string | null>>({});
  // Add-form open per assignment key
  const [showAdd,      setShowAdd]      = useState<Record<string, boolean>>({});
  const [addName,      setAddName]      = useState<Record<string, string>>({});
  const [addMax,       setAddMax]       = useState<Record<string, string>>({});

  const toggle = (key: string) => {
    setExpandedKey(prev => prev === key ? null : key);
    setShowAdd(p => ({ ...p, [key]: false }));
  };

  // ── CT helpers ─────────────────────────────────────────────────────────────

  const nextCtName = (key: string) => {
    const cts = ctsByKey[key] ?? [];
    const nums = cts.map(c => { const m = c.name.match(/(\d+)$/); return m ? parseInt(m[1]) : 0; });
    return `CT-${Math.max(0, ...nums) + 1}`;
  };

  const openAddForm = (key: string) => {
    setAddName(p => ({ ...p, [key]: nextCtName(key) }));
    setAddMax(p => ({ ...p, [key]: "30" }));
    setShowAdd(p => ({ ...p, [key]: true }));
  };

  const handleCreate = (key: string, cls: string, section: string, subject: string) => {
    const name = (addName[key] ?? "").trim();
    if (!name) return;
    const max = Math.max(1, parseInt(addMax[key] ?? "30") || 30);
    const id  = `${key}-${Date.now()}`;
    // Pre-populate from existing subjectMarks ct1 data
    const prefill: Record<string, string> = {};
    students.filter(s => s.cls === cls && s.section === section).forEach(s => {
      const v = s.subjectMarks.find(m => m.subject === subject)?.ct1;
      if (v !== null && v !== undefined) prefill[s.id] = String(v);
    });
    const ct: CtExam = { id, name, max, marks: prefill, saved: false, published: false };
    setCtsByKey(p => ({ ...p, [key]: [...(p[key] ?? []), ct] }));
    setActiveCtId(p => ({ ...p, [key]: id }));
    setShowAdd(p => ({ ...p, [key]: false }));
  };

  const handleCtInput = (aKey: string, ctId: string, sid: string, val: string, max: number) => {
    if (val !== "" && (isNaN(Number(val)) || Number(val) < 0 || Number(val) > max)) return;
    setCtsByKey(p => ({
      ...p,
      [aKey]: (p[aKey] ?? []).map(c =>
        c.id === ctId ? { ...c, saved: false, marks: { ...c.marks, [sid]: val } } : c,
      ),
    }));
  };

  const handleSave = useCallback((aKey: string, ctId: string, cls: string, section: string, subject: string) => {
    const ct = (ctsByKey[aKey] ?? []).find(c => c.id === ctId);
    if (!ct) return;
    const updated = students.map(s => {
      if (s.cls !== cls || s.section !== section) return s;
      const raw = ct.marks[s.id];
      if (raw === undefined || raw === "") return s;
      const newMark     = Number(raw);
      const newSubjMarks = s.subjectMarks.map(sm =>
        sm.subject === subject ? { ...sm, ct1: newMark } : sm,
      );
      const ct1Vals = newSubjMarks.map(sm => sm.ct1).filter((v): v is number => v !== null);
      const aggCt1  = ct1Vals.length > 0
        ? Math.round(ct1Vals.reduce((a, b) => a + b, 0) / ct1Vals.length) : s.ct1;
      return { ...s, subjectMarks: newSubjMarks, ct1: aggCt1 };
    });
    onUpdate(updated);
    setCtsByKey(p => ({
      ...p,
      [aKey]: (p[aKey] ?? []).map(c => c.id === ctId ? { ...c, saved: true } : c),
    }));
  }, [ctsByKey, students, onUpdate]);

  const handlePublish = useCallback((aKey: string, ctId: string, cls: string, section: string) => {
    onUpdate(students.map(s =>
      s.cls === cls && s.section === section ? { ...s, ct1Published: true } : s,
    ));
    setCtsByKey(p => ({
      ...p,
      [aKey]: (p[aKey] ?? []).map(c => c.id === ctId ? { ...c, published: true } : c),
    }));
  }, [students, onUpdate]);

  const totalStudents = students.filter(s =>
    me.classAssignments.some(a => a.cls === s.cls && a.section === s.section),
  ).length;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>My Subjects</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {me.classAssignments.length} assignments · {totalStudents} students · {me.subjects.length} subject{me.subjects.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Examiner banner */}
      {me.isExaminer && <ExaminerBanner name={me.name} examRoles={me.examRoles} students={students} onGoToMarks={onGoToMarks} />}

      {/* One card per class-assignment */}
      <div className="space-y-2">
        {me.classAssignments.map((a, idx) => {
          const key      = `${a.cls}-${a.section}-${a.subject}`;
          const isOpen   = expandedKey === key;
          const clsColor = CLASS_COLORS[a.cls] ?? C.navy;

          const ss       = students.filter(s => s.cls === a.cls && s.section === a.section);
          const ct1Pub   = ss.length > 0 && ss.every(s => s.ct1Published);
          const hyPub    = ss.length > 0 && ss.every(s => s.halfYearlyPublished);
          const finPub   = ss.length > 0 && ss.every(s => s.finalPublished);
          const pubTerms = [ct1Pub && "CT", hyPub && "Half-Yr", finPub && "Final"].filter(Boolean) as string[];

          const keyCts      = ctsByKey[key] ?? [];
          const currentCtId = activeCtId[key] ?? null;
          const currentCt   = keyCts.find(c => c.id === currentCtId) ?? null;
          const isAddOpen   = showAdd[key] ?? false;

          // Avg from saved CTs for header badge
          const savedCtMarks = ss.map(s => getSubjMark(s, a.subject, "ct1")).filter((m): m is number => m !== null);
          const avgCt1 = savedCtMarks.length > 0
            ? Math.round(savedCtMarks.reduce((x, y) => x + y, 0) / savedCtMarks.length) : null;
          const avgPct = avgCt1 !== null ? Math.round((avgCt1 / 30) * 100) : null;

          const lowAtts = ss.filter(s => attendancePct(s) < 75).length;

          return (
            <motion.div key={key}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx, 8) * 0.04 }}
              className="rounded-2xl border overflow-hidden"
              style={{
                background:  "#fff",
                borderColor: isOpen ? clsColor : C.border,
                boxShadow:   isOpen ? `0 0 0 2px ${clsColor}14` : undefined,
              }}>

              {/* Card header — non-clickable when only one assignment */}
              <button onClick={() => singleKey ? undefined : toggle(key)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
                style={{
                  background: isOpen ? `${clsColor}06` : "#fff",
                  cursor: singleKey ? "default" : "pointer",
                }}>

                <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-[15px] shrink-0"
                  style={{ background: clsColor, color: "#fff" }}>
                  {a.cls}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-black" style={{ color: C.navy }}>
                      Class {a.cls} – Section {a.section}
                    </span>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                      style={{ background: `${clsColor}12`, color: clsColor }}>
                      {MEDIUM}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: `${ROLE_COLOR}12`, color: ROLE_COLOR }}>
                      {a.subject}
                    </span>
                    <span className="text-[9px]" style={{ color: C.textMuted }}>
                      {ss.length} students
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  {pubTerms.length > 0 ? (
                    <div className="flex flex-wrap gap-1 justify-end">
                      {pubTerms.map(term => (
                        <span key={term}
                          className="flex items-center gap-0.5 text-[7px] font-black px-1.5 py-0.5 rounded-full"
                          style={{ background: `${C.success}12`, color: C.success }}>
                          <CheckCircle size={6} /> {term}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[8px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: `${C.navy}07`, color: C.textDim }}>
                      No results yet
                    </span>
                  )}
                  {avgPct !== null && (
                    <span className="text-[8px] font-black" style={{ color: gradeColor(avgPct) }}>
                      avg {gradeLabel(avgPct)} · {avgPct}%
                    </span>
                  )}
                </div>

                {!singleKey && (
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}
                    className="shrink-0 ml-1" style={{ color: isOpen ? clsColor : C.textDim }}>
                    <ChevronDown size={15} />
                  </motion.div>
                )}
              </button>

              {/* Expanded body */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 36 }}
                    style={{ overflow: "hidden" }}>

                    <div className="pb-4"
                      style={{ borderTop: `1px solid ${clsColor}20` }}>

                      {/* Alerts */}
                      {(lowAtts > 0 || pubTerms.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 px-4 pt-3 pb-1">
                          {lowAtts > 0 && (
                            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl"
                              style={{ background: "#FEF2F2", border: "1px solid #FCA5A5" }}>
                              <AlertTriangle size={9} style={{ color: "#DC2626" }} />
                              <span className="text-[8px] font-black" style={{ color: "#DC2626" }}>
                                {lowAtts} below 75% att.
                              </span>
                            </div>
                          )}
                          {pubTerms.map(t => (
                            <div key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-xl"
                              style={{ background: `${C.success}08`, border: `1px solid ${C.success}25` }}>
                              <CheckCircle size={9} style={{ color: C.success }} />
                              <span className="text-[8px] font-black" style={{ color: C.success }}>{t} published</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ══ Class Tests section ══ */}
                      <div className="px-4 pt-3 space-y-2.5">

                        {/* Section label */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <BarChart3 size={9} style={{ color: clsColor }} />
                            <span className="text-[8px] font-black uppercase tracking-widest"
                              style={{ color: clsColor }}>
                              Class Tests
                            </span>
                            {keyCts.length > 0 && (
                              <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                                style={{ background: `${clsColor}15`, color: clsColor }}>
                                {keyCts.length}
                              </span>
                            )}
                          </div>
                          {currentCt && (
                            <button onClick={() => setActiveCtId(p => ({ ...p, [key]: null }))}
                              className="flex items-center gap-1 text-[9px] font-black px-2 py-1 rounded-lg active:scale-95"
                              style={{ background: `${clsColor}12`, color: clsColor }}>
                              <ChevronDown size={10} className="rotate-90" /> Back to list
                            </button>
                          )}
                        </div>

                        {/* ── CT list view ── */}
                        {!currentCt && (
                          <div className="space-y-2">
                            {/* Existing CT cards */}
                            {keyCts.length > 0 && (
                              <div className="grid grid-cols-2 gap-2">
                                {keyCts.map(ct => {
                                  const filled = Object.values(ct.marks).filter(v => v !== "").length;
                                  const fpct   = ss.length > 0 ? Math.round((filled / ss.length) * 100) : 0;
                                  return (
                                    <motion.button key={ct.id}
                                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                                      onClick={() => setActiveCtId(p => ({ ...p, [key]: ct.id }))}
                                      className="rounded-xl border p-3 text-left flex flex-col gap-1.5 transition-all"
                                      style={{
                                        background:  ct.published ? `${C.success}06`
                                                   : ct.saved    ? `${clsColor}05` : "#fff",
                                        borderColor: ct.published ? C.success + "35"
                                                   : ct.saved    ? clsColor + "35" : C.border,
                                      }}>
                                      <div className="flex items-center justify-between gap-1">
                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[12px]"
                                          style={{ background: ct.published ? C.success : clsColor, color: "#fff" }}>
                                          {ct.name.replace(/[^0-9]/g, "") || "?"}
                                        </div>
                                        {ct.published
                                          ? <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                                              style={{ background: `${C.success}15`, color: C.success }}>Published</span>
                                          : ct.saved
                                          ? <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                                              style={{ background: `${clsColor}15`, color: clsColor }}>Saved</span>
                                          : null}
                                      </div>
                                      <div>
                                        <div className="text-[11px] font-black" style={{ color: C.navy }}>{ct.name}</div>
                                        <div className="text-[8px]" style={{ color: C.textMuted }}>
                                          Total: {ct.max} · {filled}/{ss.length} entered
                                        </div>
                                      </div>
                                      <div className="h-1 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
                                        <motion.div className="h-full rounded-full"
                                          style={{ background: ct.published ? C.success : clsColor }}
                                          initial={{ width: 0 }} animate={{ width: `${fpct}%` }}
                                          transition={{ duration: 0.5 }} />
                                      </div>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Empty state */}
                            {keyCts.length === 0 && !isAddOpen && (
                              <div className="flex flex-col items-center gap-2 py-6 rounded-xl"
                                style={{ background: `${clsColor}04`, border: `1.5px dashed ${clsColor}25` }}>
                                <BarChart3 size={18} style={{ color: clsColor + "80" }} />
                                <div className="text-center">
                                  <div className="text-[11px] font-black" style={{ color: C.navy }}>No class tests yet</div>
                                  <div className="text-[9px]" style={{ color: C.textMuted }}>Add a CT to start entering marks</div>
                                </div>
                              </div>
                            )}

                            {/* Add CT form */}
                            <AnimatePresence>
                              {isAddOpen && (
                                <motion.div
                                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -6 }}
                                  className="rounded-xl border p-3 space-y-2.5"
                                  style={{ background: `${clsColor}06`, borderColor: clsColor + "40" }}>
                                  <div className="text-[10px] font-black" style={{ color: C.navy }}>New Class Test</div>
                                  <div className="flex gap-2">
                                    <div className="flex-1">
                                      <label className="text-[7px] font-black uppercase tracking-widest block mb-1"
                                        style={{ color: C.textMuted }}>CT Name</label>
                                      <input value={addName[key] ?? ""} onChange={e => setAddName(p => ({ ...p, [key]: e.target.value }))}
                                        placeholder="e.g. CT-1"
                                        className="w-full px-2.5 py-1.5 rounded-xl text-[11px] font-black outline-none"
                                        style={{ background: "#fff", border: `1.5px solid ${clsColor}50`, color: C.navy }} />
                                    </div>
                                    <div className="w-24">
                                      <label className="text-[7px] font-black uppercase tracking-widest block mb-1"
                                        style={{ color: C.textMuted }}>Total Marks</label>
                                      <input type="number" min={1} max={200}
                                        value={addMax[key] ?? "30"}
                                        onChange={e => setAddMax(p => ({ ...p, [key]: e.target.value }))}
                                        className="w-full px-2 py-1.5 rounded-xl text-[11px] font-black outline-none text-center"
                                        style={{ background: "#fff", border: `1.5px solid ${clsColor}50`, color: C.navy, appearance: "textfield" }} />
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                      onClick={() => handleCreate(key, a.cls, a.section, a.subject)}
                                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black"
                                      style={{ background: clsColor, color: "#fff" }}>
                                      <CheckCircle size={11} /> Create &amp; Enter Marks
                                    </motion.button>
                                    <button onClick={() => setShowAdd(p => ({ ...p, [key]: false }))}
                                      className="px-3 py-1.5 rounded-xl text-[10px] font-bold"
                                      style={{ background: `${C.navy}08`, color: C.textMuted }}>Cancel</button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Add CT button */}
                            {me.isExaminer && !isAddOpen && (
                              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                                onClick={() => openAddForm(key)}
                                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[10px] font-black"
                                style={{ background: `${clsColor}08`, border: `1.5px dashed ${clsColor}35`, color: clsColor }}>
                                <span className="text-[16px] leading-none">+</span> Add Class Test
                              </motion.button>
                            )}
                          </div>
                        )}

                        {/* ── CT mark entry view ── */}
                        {currentCt && (
                          <div className="space-y-2">
                            {/* CT info bar */}
                            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                              style={{ background: `${clsColor}08`, border: `1px solid ${clsColor}25` }}>
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-[11px] shrink-0"
                                style={{ background: clsColor, color: "#fff" }}>
                                {currentCt.name.replace(/[^0-9]/g, "") || "?"}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-[11px] font-black" style={{ color: C.navy }}>{currentCt.name}</span>
                                <span className="text-[9px] ml-2" style={{ color: C.textMuted }}>
                                  Total marks: {currentCt.max} · {a.subject}
                                </span>
                              </div>
                              {currentCt.published && (
                                <span className="text-[8px] font-black px-2 py-0.5 rounded-full shrink-0"
                                  style={{ background: `${C.success}15`, color: C.success }}>Published</span>
                              )}
                            </div>

                            {/* Student table */}
                            <div className="rounded-xl overflow-hidden"
                              style={{ border: `1px solid ${C.border}` }}>

                              <div className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center px-3 py-2 gap-2"
                                style={{ background: `${C.navy}05`, borderBottom: `1px solid ${C.border}` }}>
                                <span className="w-5 text-center text-[7px] font-black uppercase tracking-widest"
                                  style={{ color: C.textMuted }}>#</span>
                                <span className="text-[7px] font-black uppercase tracking-widest"
                                  style={{ color: C.textMuted }}>Student</span>
                                <span className="w-9 text-center text-[7px] font-black uppercase tracking-widest"
                                  style={{ color: C.textMuted }}>Att.</span>
                                <span className="w-16 text-center text-[7px] font-black uppercase tracking-widest"
                                  style={{ color: clsColor }}>Marks/{currentCt.max}</span>
                                <span className="w-10 text-center text-[7px] font-black uppercase tracking-widest"
                                  style={{ color: C.textMuted }}>Grade</span>
                              </div>

                              {ss.map((s, si) => {
                                const val    = currentCt.marks[s.id] ?? "";
                                const num    = val !== "" ? Number(val) : null;
                                const pct    = num !== null ? Math.round((num / currentCt.max) * 100) : null;
                                const attPct = attendancePct(s);
                                const dirty  = s.id in currentCt.marks;

                                return (
                                  <div key={s.id}
                                    className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center px-3 py-2.5 gap-2"
                                    style={{
                                      borderBottom: si < ss.length - 1 ? `1px solid ${C.border}` : undefined,
                                      background:   si % 2 === 0 ? "#fff" : `${C.navy}012`,
                                    }}>
                                    <div className="w-5 text-center">
                                      <span className="text-[9px] font-black" style={{ color: C.textDim }}>{s.roll}</span>
                                    </div>
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                                        style={{ background: `${clsColor}14`, color: clsColor }}>
                                        {s.name.charAt(0)}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-[10px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                                        <div className="flex items-center gap-1 text-[7px]"
                                          style={{ color: attPct < 75 ? C.error : C.textDim }}>
                                          {attPct < 75 && <AlertTriangle size={7} />}{attPct}%
                                        </div>
                                      </div>
                                    </div>
                                    <div className="w-9 flex flex-col items-center gap-0.5">
                                      <span className="text-[8px] font-black"
                                        style={{ color: attPct < 75 ? C.error : C.success }}>{attPct}%</span>
                                      <div className="w-full h-1 rounded-full overflow-hidden"
                                        style={{ background: `${C.navy}08` }}>
                                        <div className="h-full rounded-full"
                                          style={{ width: `${attPct}%`, background: attPct < 75 ? C.error : C.success }} />
                                      </div>
                                    </div>
                                    <div className="w-16">
                                      {me.isExaminer ? (
                                        <input type="number" min={0} max={currentCt.max}
                                          value={val} placeholder="—"
                                          onChange={e => handleCtInput(key, currentCt.id, s.id, e.target.value, currentCt.max)}
                                          className="w-full text-center rounded-xl px-1 py-1.5 text-[12px] font-black outline-none transition-all"
                                          style={{
                                            background: dirty ? `${clsColor}12` : `${C.navy}06`,
                                            border:     `1.5px solid ${dirty ? clsColor + "60" : C.border}`,
                                            color:      pct !== null ? gradeColor(pct) : C.textDim,
                                            appearance: "textfield",
                                          }} />
                                      ) : (
                                        <div className="flex items-center justify-center">
                                          <span className="text-[10px] font-black"
                                            style={{ color: pct !== null ? gradeColor(pct) : C.textDim }}>
                                            {num !== null ? num : "—"}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                    <div className="w-10 flex items-center justify-center">
                                      {pct !== null
                                        ? <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                                            style={{ background: gradeColor(pct) + "18", color: gradeColor(pct) }}>
                                            {gradeLabel(pct)}
                                          </span>
                                        : <span className="text-[8px]" style={{ color: C.textDim }}>—</span>}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* ── Actions ── */}
                            {me.isExaminer && (() => {
                              const missingCount = ss.filter(s =>
                                !currentCt.marks[s.id] || currentCt.marks[s.id] === ""
                              ).length;
                              const allFilled = missingCount === 0 && ss.length > 0;
                              const canPublish = allFilled && currentCt.saved;

                              return (
                                <div className="space-y-2 pt-1">
                                  {/* Row 1: Save + missing count */}
                                  <div className="flex items-center gap-2.5">
                                    <motion.button
                                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                      onClick={() => handleSave(key, currentCt.id, a.cls, a.section, a.subject)}
                                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                                      style={{
                                        background: currentCt.saved ? `${C.success}15` : clsColor,
                                        color:      currentCt.saved ? C.success : "#fff",
                                        boxShadow:  currentCt.saved ? undefined : `0 2px 8px ${clsColor}40`,
                                      }}>
                                      {currentCt.saved
                                        ? <><CheckCircle size={12}/> Marks Saved</>
                                        : <><Save size={12}/> Save Marks</>}
                                    </motion.button>
                                    {missingCount > 0 && (
                                      <span className="text-[9px]" style={{ color: C.amber }}>
                                        {missingCount} student{missingCount !== 1 ? "s" : ""} missing
                                      </span>
                                    )}
                                    {allFilled && !currentCt.saved && (
                                      <span className="text-[9px]" style={{ color: C.textMuted }}>
                                        All filled — save to publish
                                      </span>
                                    )}
                                  </div>

                                  {/* Row 2: Publish button — always shown, disabled when not ready */}
                                  {!currentCt.published ? (
                                    <motion.button
                                      whileHover={canPublish ? { scale: 1.02 } : undefined}
                                      whileTap={canPublish   ? { scale: 0.97 } : undefined}
                                      onClick={() => canPublish && handlePublish(key, currentCt.id, a.cls, a.section)}
                                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-black transition-all"
                                      style={{
                                        background: canPublish
                                          ? `linear-gradient(135deg, ${C.success} 0%, #059669 100%)`
                                          : `${C.navy}08`,
                                        color:      canPublish ? "#fff" : C.textDim,
                                        boxShadow:  canPublish ? `0 3px 12px ${C.success}45` : undefined,
                                        cursor:     canPublish ? "pointer" : "not-allowed",
                                        border:     canPublish ? "none" : `1.5px dashed ${C.border}`,
                                      }}>
                                      <Send size={14}/>
                                      {canPublish
                                        ? `Publish ${currentCt.name} — Send to Principal & Students`
                                        : canPublish === false && !currentCt.saved
                                        ? "Save marks first, then publish"
                                        : "Fill all marks, then publish"}
                                    </motion.button>
                                  ) : (
                                    /* Published state */
                                    <div className="w-full flex items-center gap-3 px-4 py-3 rounded-xl"
                                      style={{ background: `${C.success}08`, border: `1.5px solid ${C.success}30` }}>
                                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                                        style={{ background: `${C.success}15` }}>
                                        <CheckCircle size={16} style={{ color: C.success }} />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="text-[11px] font-black" style={{ color: C.success }}>
                                          {currentCt.name} Results Published
                                        </div>
                                        <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
                                          Visible to principal &amp; all {ss.length} students in this section
                                        </div>
                                      </div>
                                      <div className="flex gap-1 flex-wrap justify-end shrink-0">
                                        <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                                          style={{ background: `${C.success}15`, color: C.success }}>Principal ✓</span>
                                        <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                                          style={{ background: `${C.success}15`, color: C.success }}>Students ✓</span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>

                      {/* Published term results (read-only) */}
                      {(hyPub || finPub) && (
                        <div className="mx-4 mt-3 px-3 py-3 rounded-xl"
                          style={{ background: `${C.success}06`, border: `1px solid ${C.success}20` }}>
                          <div className="flex items-center gap-1.5 mb-2">
                            <Star size={9} style={{ color: C.success }} />
                            <span className="text-[8px] font-black uppercase tracking-widest"
                              style={{ color: C.success }}>Official Results (Principal)</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {hyPub && (() => {
                              const marks = ss.map(s => getSubjMark(s, a.subject, "halfYearly")).filter((m): m is number => m !== null);
                              if (!marks.length) return null;
                              const avg = Math.round(marks.reduce((x,y)=>x+y,0)/marks.length);
                              return (
                                <div key="hy" className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
                                  style={{ background: "#fff", border: `1px solid ${C.border}` }}>
                                  <span className="text-[8px] font-black" style={{ color: C.textMuted }}>Half-Yr</span>
                                  <span className="text-[10px] font-black" style={{ color: gradeColor(avg) }}>
                                    {gradeLabel(avg)} · avg {avg}/100
                                  </span>
                                </div>
                              );
                            })()}
                            {finPub && (() => {
                              const marks = ss.map(s => getSubjMark(s, a.subject, "final")).filter((m): m is number => m !== null);
                              if (!marks.length) return null;
                              const avg = Math.round(marks.reduce((x,y)=>x+y,0)/marks.length);
                              return (
                                <div key="fin" className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
                                  style={{ background: "#fff", border: `1px solid ${C.border}` }}>
                                  <span className="text-[8px] font-black" style={{ color: C.textMuted }}>Final</span>
                                  <span className="text-[10px] font-black" style={{ color: gradeColor(avg) }}>
                                    {gradeLabel(avg)} · avg {avg}/100
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ── Assignment data model ─────────────────────────────────────────────────────

interface AssignTarget { cls: string; section: string; subject: string }

interface Assignment {
  id:             string;
  teacherName:    string;
  targets:        AssignTarget[];   // ← multiple class/section/subject combos
  title:          string;
  description:    string;
  videoUrl:       string;
  deadline:       string;           // YYYY-MM-DD
  submissionType: "pdf" | "physical" | "both";
  createdAt:      string;
}

const ASSIGN_KEY = "bidyaloy_assignments_v2";

function loadAssignments(): Assignment[] {
  try { return JSON.parse(localStorage.getItem(ASSIGN_KEY) ?? "[]"); } catch { return []; }
}
function saveAssignments(list: Assignment[]) {
  localStorage.setItem(ASSIGN_KEY, JSON.stringify(list));
}

function daysLeft(deadline: string): number {
  const d  = new Date(deadline);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
}

function DeadlineBadge({ deadline }: { deadline: string }) {
  const days  = daysLeft(deadline);
  const label = days < 0  ? `${Math.abs(days)}d overdue`
              : days === 0 ? "Due today"
              : days === 1 ? "Due tomorrow"
              : `${days} days left`;
  const color = days < 0 ? C.error : days <= 2 ? "#F59E0B" : C.success;
  return (
    <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full"
      style={{ background: `${color}15`, color }}>
      <CalendarDays size={8} /> {label}
    </span>
  );
}

function SubTypeBadge({ type }: { type: Assignment["submissionType"] }) {
  const map = {
    pdf:      { label: "PDF / Digital",  icon: <FileText size={8} />,  color: "#3B82F6" },
    physical: { label: "Physical Copy",  icon: <Package  size={8} />,  color: "#8B5CF6" },
    both:     { label: "PDF + Physical", icon: <ClipboardList size={8} />, color: C.amber },
  };
  const { label, icon, color } = map[type];
  return (
    <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full"
      style={{ background: `${color}15`, color }}>
      {icon} {label}
    </span>
  );
}

// ── Assignments Tab ───────────────────────────────────────────────────────────

export function AssignmentsTab({ session, teachers, students }: {
  session: Session; teachers: Teacher[]; students: Student[];
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];
  if (!me) return null;

  const [assignments,     setAssignments]     = useState<Assignment[]>([]);
  const [showForm,        setShowForm]        = useState(false);
  const [filterKey,       setFilterKey]       = useState("all");
  const [selectedTargets, setSelectedTargets] = useState<Set<string>>(new Set());

  // Form fields
  const [fTitle,    setFTitle]    = useState("");
  const [fDesc,     setFDesc]     = useState("");
  const [fVideo,    setFVideo]    = useState("");
  const [fDeadline, setFDeadline] = useState("");
  const [fSubType,  setFSubType]  = useState<Assignment["submissionType"]>("pdf");
  const [fError,    setFError]    = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAssignments(loadAssignments().filter(a => a.teacherName === me.name));
  }, [me.name]);

  const tKey = (t: AssignTarget) => `${t.cls}-${t.section}-${t.subject}`;

  const toggleTarget = (k: string) =>
    setSelectedTargets(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const selectAllTargets = () =>
    setSelectedTargets(new Set(me.classAssignments.map(a => tKey(a))));

  const openForm = () => {
    setFTitle(""); setFDesc(""); setFVideo(""); setFDeadline(""); setFSubType("pdf"); setFError("");
    setSelectedTargets(new Set());
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const handleSubmit = () => {
    if (selectedTargets.size === 0) { setFError("Select at least one class."); return; }
    if (!fTitle.trim())             { setFError("Title is required."); return; }
    if (!fDeadline)                 { setFError("Please set a deadline."); return; }
    setFError("");
    const targets = me.classAssignments.filter(a => selectedTargets.has(tKey(a)));
    const a: Assignment = {
      id: `asgn-${Date.now()}`, teacherName: me.name, targets,
      title: fTitle.trim(), description: fDesc.trim(), videoUrl: fVideo.trim(),
      deadline: fDeadline, submissionType: fSubType, createdAt: new Date().toISOString(),
    };
    const all = [...loadAssignments(), a];
    saveAssignments(all);
    setAssignments(prev => [...prev, a]);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const all = loadAssignments().filter(a => a.id !== id);
    saveAssignments(all);
    setAssignments(prev => prev.filter(a => a.id !== id));
  };

  const filterKeys = [
    { key: "all", label: "All" },
    ...me.classAssignments.map(a => ({ key: tKey(a), label: `${a.cls}-${a.section} · ${a.subject}` })),
  ];

  const visible = assignments
    .filter(a => filterKey === "all" || a.targets.some(t => tKey(t) === filterKey))
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  const today = new Date().toISOString().slice(0, 10);

  // Derive a representative color from selected targets (first selected, or navy)
  const firstSelCls = me.classAssignments.find(a => selectedTargets.has(tKey(a)))?.cls ?? "";
  const formColor   = CLASS_COLORS[firstSelCls] ?? ROLE_COLOR;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Assignments</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            Set tasks with deadlines, video resources &amp; submission type
          </p>
        </div>
        {!showForm && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={openForm}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[12px] font-black"
            style={{ background: ROLE_COLOR, color: "#fff", boxShadow: `0 3px 12px ${ROLE_COLOR}40` }}>
            <Plus size={14} /> New Assignment
          </motion.button>
        )}
      </div>

      {/* ── Create form ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div ref={formRef}
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border overflow-hidden"
            style={{ borderColor: formColor + "50", background: "#fff" }}>

            {/* Form header */}
            <div className="flex items-center justify-between px-4 py-3"
              style={{ background: `linear-gradient(135deg,${formColor}12,${formColor}06)`, borderBottom: `1px solid ${formColor}25` }}>
              <div className="flex items-center gap-2">
                <ClipboardList size={15} style={{ color: formColor }} />
                <span className="text-[12px] font-black" style={{ color: C.navy }}>New Assignment</span>
              </div>
              <button onClick={() => setShowForm(false)}
                className="w-7 h-7 rounded-xl flex items-center justify-center"
                style={{ background: `${C.navy}08` }}>
                <X size={13} style={{ color: C.textMuted }} />
              </button>
            </div>

            <div className="p-4 space-y-4">

              {/* ── Multi-class selector ── */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[8px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>
                    Classes · Sections · Subjects
                    <span className="ml-1 normal-case font-bold" style={{ color: C.textDim }}>
                      (select one or more)
                    </span>
                  </label>
                  <div className="flex gap-1.5">
                    <button onClick={selectAllTargets}
                      className="text-[8px] font-black px-2 py-0.5 rounded-lg"
                      style={{ background: `${ROLE_COLOR}12`, color: ROLE_COLOR }}>
                      All
                    </button>
                    <button onClick={() => setSelectedTargets(new Set())}
                      className="text-[8px] font-black px-2 py-0.5 rounded-lg"
                      style={{ background: `${C.navy}08`, color: C.textMuted }}>
                      Clear
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {me.classAssignments.map(a => {
                    const k   = tKey(a);
                    const sel = selectedTargets.has(k);
                    const col = CLASS_COLORS[a.cls] ?? C.navy;
                    return (
                      <button key={k} onClick={() => toggleTarget(k)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-black transition-all"
                        style={{
                          background: sel ? col : `${col}10`,
                          color:      sel ? "#fff" : col,
                          border:     `1.5px solid ${sel ? col : col + "30"}`,
                        }}>
                        {sel && <CheckCircle size={9} />}
                        <span className="font-black">{a.cls}-{a.section}</span>
                        <span className="opacity-60 mx-0.5">·</span>
                        {/* Subject name shown prominently */}
                        <span className={sel ? "font-black" : "font-bold"}>{a.subject}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedTargets.size > 0 && (
                  <div className="mt-1.5 text-[9px] font-bold" style={{ color: ROLE_COLOR }}>
                    {selectedTargets.size} class{selectedTargets.size !== 1 ? "es" : ""} selected
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                  style={{ color: C.textMuted }}>Title <span style={{ color: C.error }}>*</span></label>
                <input value={fTitle} onChange={e => { setFTitle(e.target.value); setFError(""); }}
                  placeholder="e.g. Chapter 4 – Photosynthesis Exercise"
                  className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                  style={{ background: `${C.navy}05`, border: `1.5px solid ${fTitle ? formColor + "60" : C.border}`, color: C.textPrimary }} />
              </div>

              {/* Description */}
              <div>
                <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                  style={{ color: C.textMuted }}>Description / Instructions <span style={{ color: C.textDim }}>(optional)</span></label>
                <textarea value={fDesc} onChange={e => setFDesc(e.target.value)} rows={3}
                  placeholder="Describe what students need to do, which pages to read, what to submit…"
                  className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none resize-none"
                  style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
              </div>

              {/* Video URL */}
              <div>
                <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                  style={{ color: C.textMuted }}>
                  <Video size={9} className="inline mr-1" />
                  Topic Video Link <span style={{ color: C.textDim }}>(optional — YouTube, Drive, etc.)</span>
                </label>
                <div className="relative">
                  <LinkIcon size={12} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: C.textMuted }} />
                  <input value={fVideo} onChange={e => setFVideo(e.target.value)}
                    placeholder="https://youtube.com/watch?v=…"
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                    style={{ background: `${C.navy}05`, border: `1.5px solid ${fVideo ? "#3B82F660" : C.border}`, color: C.textPrimary }} />
                </div>
              </div>

              {/* Deadline + Submission type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                    style={{ color: C.textMuted }}>
                    <CalendarDays size={9} className="inline mr-1" />
                    Last Date <span style={{ color: C.error }}>*</span>
                  </label>
                  <input type="date" value={fDeadline} min={today}
                    onChange={e => { setFDeadline(e.target.value); setFError(""); }}
                    className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                    style={{ background: `${C.navy}05`, border: `1.5px solid ${fDeadline ? formColor + "60" : C.border}`, color: C.textPrimary }} />
                  {fDeadline && <div className="mt-1"><DeadlineBadge deadline={fDeadline} /></div>}
                </div>
                <div>
                  <label className="text-[8px] font-black uppercase tracking-widest block mb-1.5"
                    style={{ color: C.textMuted }}>Submission Type</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {([
                      { v: "pdf"      as const, label: "PDF / Digital", icon: <FileText      size={11} />, color: "#3B82F6" },
                      { v: "physical" as const, label: "Physical",      icon: <Package       size={11} />, color: "#8B5CF6" },
                      { v: "both"     as const, label: "Both",          icon: <ClipboardList size={11} />, color: C.amber   },
                    ] as const).map(opt => (
                      <button key={opt.v} onClick={() => setFSubType(opt.v)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-black flex-1 justify-center"
                        style={{
                          background: fSubType === opt.v ? opt.color : `${opt.color}10`,
                          color:      fSubType === opt.v ? "#fff"     : opt.color,
                          border:     `1.5px solid ${fSubType === opt.v ? opt.color : opt.color + "30"}`,
                        }}>
                        {opt.icon} {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {fError && (
                <div className="text-[10px] font-bold px-3 py-2 rounded-xl"
                  style={{ background: `${C.error}10`, color: C.error, border: `1px solid ${C.error}25` }}>
                  {fError}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-[12px] font-black"
                  style={{ background: formColor, color: "#fff", boxShadow: `0 3px 12px ${formColor}40` }}>
                  <ClipboardList size={13} />
                  Post to {selectedTargets.size || "—"} class{selectedTargets.size !== 1 ? "es" : ""}
                </motion.button>
                <button onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl text-[11px] font-bold"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter chips */}
      {assignments.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {filterKeys.map(({ key, label }) => (
            <button key={key} onClick={() => setFilterKey(key)}
              className="px-3 py-1.5 rounded-xl text-[10px] font-bold"
              style={{
                background: filterKey === key ? ROLE_COLOR : `${ROLE_COLOR}10`,
                color:      filterKey === key ? "#fff"      : ROLE_COLOR,
              }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Assignment cards */}
      {visible.length === 0 && !showForm ? (
        <div className="flex flex-col items-center gap-3 py-14 rounded-2xl"
          style={{ background: `${ROLE_COLOR}04`, border: `1.5px dashed ${ROLE_COLOR}25` }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: `${ROLE_COLOR}12` }}>
            <ClipboardList size={22} style={{ color: ROLE_COLOR }} />
          </div>
          <div className="text-center">
            <div className="text-[13px] font-black" style={{ color: C.navy }}>No assignments yet</div>
            <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
              Create your first assignment to share tasks &amp; resources with students
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={openForm}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
            style={{ background: ROLE_COLOR, color: "#fff" }}>
            <Plus size={12} /> Create First Assignment
          </motion.button>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((a, i) => {
            const days    = daysLeft(a.deadline);
            const overdue = days < 0;
            const dueSoon = days >= 0 && days <= 2;
            // Count total affected students
            const totalSS = a.targets.reduce((sum, t) =>
              sum + students.filter(s => s.cls === t.cls && s.section === t.section).length, 0);
            // Border color = first target's class color
            const firstCol = CLASS_COLORS[a.targets[0]?.cls ?? ""] ?? ROLE_COLOR;
            return (
              <motion.div key={a.id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 8) * 0.04 }}
                className="rounded-2xl border p-4"
                style={{
                  background:  "#fff",
                  borderColor: overdue ? `${C.error}35` : dueSoon ? "#F59E0B35" : C.border,
                  borderLeft:  `4px solid ${firstCol}`,
                }}>

                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="min-w-0">
                    <div className="text-[13px] font-black" style={{ color: C.navy }}>{a.title}</div>
                    <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
                      {totalSS} students · {a.targets.length} class{a.targets.length !== 1 ? "es" : ""}
                    </div>
                  </div>
                  <button onClick={() => handleDelete(a.id)}
                    className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 hover:opacity-70"
                    style={{ background: `${C.error}10` }}>
                    <Trash2 size={12} style={{ color: C.error }} />
                  </button>
                </div>

                {/* Target class pills — subject name shown clearly */}
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {a.targets.map(t => {
                    const col = CLASS_COLORS[t.cls] ?? C.navy;
                    return (
                      <span key={tKey(t)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black"
                        style={{ background: `${col}12`, color: col, border: `1px solid ${col}25` }}>
                        <span>{t.cls}-{t.section}</span>
                        <span className="opacity-50">·</span>
                        {/* Subject name — prominent */}
                        <span style={{ fontWeight: 900 }}>{t.subject}</span>
                      </span>
                    );
                  })}
                </div>

                {/* Description */}
                {a.description && (
                  <p className="text-[10px] mb-2 leading-relaxed" style={{ color: C.textSub }}>
                    {a.description}
                  </p>
                )}

                {/* Video link */}
                {a.videoUrl && (
                  <a href={a.videoUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold mb-2 transition-opacity hover:opacity-70"
                    style={{ background: "#3B82F610", color: "#3B82F6", border: "1px solid #3B82F625" }}>
                    <Video size={10} /> Watch Topic Video
                  </a>
                )}

                {/* Badges row */}
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  <DeadlineBadge deadline={a.deadline} />
                  <SubTypeBadge type={a.submissionType} />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Mark cell helper ──────────────────────────────────────────────────────────

function MarkCell({ mark, max, published }: { mark: number | null; max: number; published: boolean }) {
  if (mark === null) {
    return (
      <div className="w-10 flex items-center justify-center">
        <span className="text-[8px]" style={{ color: C.textDim }}>—</span>
      </div>
    );
  }
  const pct = Math.round((mark / max) * 100);
  return (
    <div className="w-10 flex flex-col items-center">
      <span className="text-[9px] font-black" style={{ color: gradeColor(pct) }}>
        {mark}
      </span>
      {published && (
        <CheckCircle size={7} style={{ color: C.success }} />
      )}
    </div>
  );
}

// ── CT exam record (local to teacher marks session) ──────────────────────────

interface CtExam {
  id:        string;
  name:      string;
  max:       number;
  marks:     Record<string, string>;  // studentId -> raw input value
  saved:     boolean;
  published: boolean;
}

// ── Marks Entry Tab ───────────────────────────────────────────────────────────

export function MarksEntryTab({ session, teachers, students, onUpdate, jumpTo }: {
  session: Session; teachers: Teacher[]; students: Student[];
  onUpdate: (updated: Student[]) => void;
  jumpTo?:  { cls: string; section: string } | null;
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];

  // Auto-select when teacher has exactly one class assignment
  const singleAssignKey = me.classAssignments.length === 1
    ? `${me.classAssignments[0].cls}-${me.classAssignments[0].section}-${me.classAssignments[0].subject}`
    : null;

  // Navigation state
  const [selectedKey, setSelectedKey] = useState<string | null>(singleAssignKey);
  const [selectedCtId, setSelectedCtId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [addName, setAddName]   = useState("");
  const [addMax,  setAddMax]    = useState("30");

  // CT data per assignment key
  const [ctsByKey, setCtsByKey] = useState<Record<string, CtExam[]>>({});

  // Examiner-mode state (jump from ExaminerBanner)
  const [examinerMode,      setExaminerMode]      = useState(false);
  const [examinerTerm,      setExaminerTerm]       = useState<ExamTerm | null>(null);
  const [examinerMarks,     setExaminerMarks]      = useState<Record<string, string>>({});
  const [examinerSaved,     setExaminerSaved]      = useState(false);
  const [examinerPublished, setExaminerPublished]  = useState(false);

  // Auto-select class-section when jumping from examiner banner
  useEffect(() => {
    if (!jumpTo || !me) return;
    const match = me.classAssignments.find(a => a.cls === jumpTo.cls && a.section === jumpTo.section);
    if (match) {
      setSelectedKey(`${match.cls}-${match.section}-${match.subject}`);
      setSelectedCtId(null);
      setShowForm(false);
      setExaminerMode(true);
      setExaminerTerm(null);
      setExaminerMarks({});
      setExaminerSaved(false);
      setExaminerPublished(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpTo]);

  // Derived
  const active   = me.classAssignments.find(a => `${a.cls}-${a.section}-${a.subject}` === selectedKey);
  const clsColor = active ? (CLASS_COLORS[active.cls] ?? C.navy) : C.navy;
  const cts      = selectedKey ? (ctsByKey[selectedKey] ?? []) : [];
  const currentCt = cts.find(c => c.id === selectedCtId) ?? null;
  const ss = active
    ? students.filter(s => s.cls === active.cls && s.section === active.section)
    : [];

  // Suggest next CT name
  const nextName = () => {
    const nums = cts.map(c => { const m = c.name.match(/(\d+)$/); return m ? parseInt(m[1]) : 0; });
    return `CT-${Math.max(0, ...nums) + 1}`;
  };

  const openForm = () => { setAddName(nextName()); setAddMax("30"); setShowForm(true); };

  const handleCreate = () => {
    if (!addName.trim() || !selectedKey) return;
    const max = Math.max(1, parseInt(addMax) || 30);
    const id  = `${selectedKey}-${Date.now()}`;
    // Pre-populate from existing subjectMarks (ct1 field)
    const prefill: Record<string, string> = {};
    if (active) {
      students
        .filter(s => s.cls === active.cls && s.section === active.section)
        .forEach(s => {
          const existing = s.subjectMarks.find(m => m.subject === active.subject)?.ct1;
          if (existing !== null && existing !== undefined) prefill[s.id] = String(existing);
        });
    }
    const ct: CtExam = { id, name: addName.trim(), max, marks: prefill, saved: false, published: false };
    setCtsByKey(p => ({ ...p, [selectedKey]: [...(p[selectedKey] ?? []), ct] }));
    setSelectedCtId(id);
    setShowForm(false);
  };

  const handleInput = (sid: string, val: string) => {
    if (!currentCt || !selectedKey) return;
    if (val !== "" && (isNaN(Number(val)) || Number(val) < 0 || Number(val) > currentCt.max)) return;
    setCtsByKey(p => ({
      ...p,
      [selectedKey]: (p[selectedKey] ?? []).map(c =>
        c.id === currentCt.id ? { ...c, saved: false, marks: { ...c.marks, [sid]: val } } : c,
      ),
    }));
  };

  const handleSave = useCallback(() => {
    if (!currentCt || !active || !selectedKey) return;
    const updated = students.map(s => {
      if (s.cls !== active.cls || s.section !== active.section) return s;
      const raw = currentCt.marks[s.id];
      if (raw === undefined || raw === "") return s;
      const newMark = Number(raw);
      const newSubjMarks = s.subjectMarks.map(sm =>
        sm.subject === active.subject ? { ...sm, ct1: newMark } : sm,
      );
      const ct1Vals = newSubjMarks.map(sm => sm.ct1).filter((v): v is number => v !== null);
      const aggCt1  = ct1Vals.length > 0
        ? Math.round(ct1Vals.reduce((a, b) => a + b, 0) / ct1Vals.length) : s.ct1;
      return { ...s, subjectMarks: newSubjMarks, ct1: aggCt1 };
    });
    onUpdate(updated);
    setCtsByKey(p => ({
      ...p,
      [selectedKey]: (p[selectedKey] ?? []).map(c =>
        c.id === currentCt.id ? { ...c, saved: true } : c,
      ),
    }));
  }, [currentCt, active, selectedKey, students, onUpdate]);

  const handlePublish = useCallback(() => {
    if (!currentCt || !active || !selectedKey) return;
    const updated = students.map(s =>
      s.cls === active.cls && s.section === active.section ? { ...s, ct1Published: true } : s,
    );
    onUpdate(updated);
    setCtsByKey(p => ({
      ...p,
      [selectedKey]: (p[selectedKey] ?? []).map(c =>
        c.id === currentCt.id ? { ...c, published: true } : c,
      ),
    }));
  }, [currentCt, active, selectedKey, students, onUpdate]);

  const allFilled = currentCt !== null && ss.length > 0 &&
    ss.every(s => { const v = currentCt.marks[s.id]; return v !== undefined && v !== ""; });

  const mediumColor = me.educationMedium === "English" ? "#3B82F6" : C.amber;

  // Examiner mode helpers
  const activeExamRole = active
    ? me.examRoles.find(r => r.cls === active.cls && r.section === active.section) ?? null
    : null;

  const TERM_LABEL: Record<ExamTerm, string> = {
    halfTerm: "Half Term Exam", fullTerm: "Full Term Exam", final: "Final Exam",
  };
  const TERM_COLOR: Record<ExamTerm, string> = {
    halfTerm: "#3B82F6", fullTerm: C.amber, final: "#EF4444",
  };
  const TERM_FIELD: Record<ExamTerm, "halfYearly" | "final"> = {
    halfTerm: "halfYearly", fullTerm: "halfYearly", final: "final",
  };
  const TERM_PUB_FIELD: Record<ExamTerm, "halfYearlyPublished" | "finalPublished"> = {
    halfTerm: "halfYearlyPublished", fullTerm: "halfYearlyPublished", final: "finalPublished",
  };

  const handleExaminerInput = (sid: string, val: string) => {
    if (val !== "" && (isNaN(Number(val)) || Number(val) < 0 || Number(val) > 100)) return;
    setExaminerMarks(p => ({ ...p, [sid]: val }));
    setExaminerSaved(false);
  };

  const handleExaminerSave = () => {
    if (!examinerTerm || !active) return;
    const field = TERM_FIELD[examinerTerm];
    const updated = students.map(s => {
      if (s.cls !== active.cls || s.section !== active.section) return s;
      const raw = examinerMarks[s.id];
      if (raw === undefined || raw === "") return s;
      return { ...s, [field]: Number(raw) };
    });
    onUpdate(updated);
    setExaminerSaved(true);
  };

  const handleExaminerPublish = () => {
    if (!examinerTerm || !active) return;
    const pubField = TERM_PUB_FIELD[examinerTerm];
    const updated = students.map(s =>
      s.cls === active.cls && s.section === active.section ? { ...s, [pubField]: true } : s,
    );
    onUpdate(updated);
    setExaminerPublished(true);
  };

  const examinerAllFilled = ss.length > 0 &&
    ss.every(s => { const v = examinerMarks[s.id]; return v !== undefined && v !== ""; });

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-black" style={{ color: C.navy }}>
            {examinerMode ? "Exam Marks Entry" : "CT Marks Entry"}
          </h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            {examinerMode
              ? "Half Term / Full Term / Final · enter & publish results"
              : "Class tests · enter & edit marks per subject"}
          </p>
        </div>
        {/* Teacher medium badge */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-[8px] font-black px-2 py-0.5 rounded-full"
            style={{ background: mediumColor + "15", color: mediumColor }}>
            {me.educationMedium} Medium
          </span>
          <span className="text-[8px]" style={{ color: C.textDim }}>
            {me.subjects.join(", ")}
          </span>
        </div>
      </div>

      {/* ── Non-examiner guard ── */}
      {!me.isExaminer ? (
        <div className="flex items-center gap-3 px-4 py-4 rounded-2xl"
          style={{ background: `${C.amber}08`, border: `1.5px solid ${C.amber}30` }}>
          <AlertTriangle size={18} style={{ color: C.amber }} />
          <div>
            <div className="text-[12px] font-black" style={{ color: C.navy }}>
              Examiner authority required
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
              Only examiners can enter marks. Contact the principal for examiner status.
            </div>
          </div>
        </div>
      ) : !selectedKey ? (

        /* ════════════════════════════════════════════════════════════
           STEP 1 — Select assignment
        ════════════════════════════════════════════════════════════ */
        <div className="space-y-3">
          <div className="text-[9px] font-black uppercase tracking-widest px-1"
            style={{ color: C.textMuted }}>
            Select Class · Section · Subject
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {me.classAssignments.map((a, i) => {
              const key = `${a.cls}-${a.section}-${a.subject}`;
              const col = CLASS_COLORS[a.cls] ?? C.navy;
              const ctCount = (ctsByKey[key] ?? []).length;
              const pubCount = (ctsByKey[key] ?? []).filter(c => c.published).length;
              return (
                <motion.button key={key}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 8) * 0.04 }}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setSelectedKey(key); setSelectedCtId(null); setShowForm(false); }}
                  className="flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all"
                  style={{ background: "#fff", borderColor: C.border }}>

                  <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-[15px] shrink-0"
                    style={{ background: col, color: "#fff" }}>
                    {a.cls}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12px] font-black" style={{ color: C.navy }}>
                        Class {a.cls} – Section {a.section}
                      </span>
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                        style={{ background: `${col}12`, color: col }}>
                        {MEDIUM}
                      </span>
                    </div>
                    <div className="text-[10px] mt-0.5 font-bold" style={{ color: C.textMuted }}>
                      {a.subject}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {ctCount > 0 ? (
                        <>
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: `${col}12`, color: col }}>
                            {ctCount} CT{ctCount !== 1 ? "s" : ""}
                          </span>
                          {pubCount > 0 && (
                            <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full"
                              style={{ background: `${C.success}12`, color: C.success }}>
                              {pubCount} published
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[8px]" style={{ color: C.textDim }}>No CTs yet</span>
                      )}
                    </div>
                  </div>

                  <ChevronDown size={14} className="-rotate-90 shrink-0" style={{ color: C.textDim }} />
                </motion.button>
              );
            })}
          </div>
        </div>

      ) : examinerMode && !examinerTerm ? (

        /* ════════════════════════════════════════════════════════════
           EXAMINER STEP A — Select exam term
        ════════════════════════════════════════════════════════════ */
        <div className="space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            {!singleAssignKey && (
              <>
                <button onClick={() => { setSelectedKey(null); setExaminerMode(false); setExaminerTerm(null); }}
                  className="flex items-center gap-1 text-[9px] font-black px-2.5 py-1.5 rounded-xl active:scale-95"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>
                  <ChevronDown size={10} className="rotate-90" /> All Assignments
                </button>
                <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
              </>
            )}
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-black shrink-0"
                style={{ background: clsColor, color: "#fff" }}>{active?.cls}</div>
              <span className="text-[10px] font-black" style={{ color: C.navy }}>
                Class {active?.cls}-{active?.section}
              </span>
            </div>
          </div>

          <div className="text-[9px] font-black uppercase tracking-widest px-1"
            style={{ color: C.textMuted }}>Select Exam to Enter Marks</div>

          {activeExamRole ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activeExamRole.exams.map((term, i) => (
                <motion.button key={term}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setExaminerTerm(term); setExaminerSaved(false); setExaminerPublished(false); setExaminerMarks({}); }}
                  className="flex flex-col items-center gap-3 p-5 rounded-2xl border"
                  style={{ background: "#fff", borderColor: C.border }}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: `${TERM_COLOR[term]}12`, color: TERM_COLOR[term] }}>
                    <BarChart3 size={20} />
                  </div>
                  <div className="text-center">
                    <div className="text-[13px] font-black" style={{ color: C.navy }}>{TERM_LABEL[term]}</div>
                    <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
                      Class {active?.cls}-{active?.section} · {ss.length} students · out of 100
                    </div>
                  </div>
                  <div className="text-[9px] font-black px-3 py-1 rounded-full"
                    style={{ background: `${TERM_COLOR[term]}10`, color: TERM_COLOR[term] }}>
                    Tap to enter marks →
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10 rounded-2xl"
              style={{ background: `${C.amber}06`, border: `1.5px dashed ${C.amber}30` }}>
              <AlertTriangle size={24} style={{ color: C.amber }} />
              <div className="text-center">
                <div className="text-[12px] font-black" style={{ color: C.navy }}>No exam roles found</div>
                <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
                  No examiner assignment for Class {active?.cls}-{active?.section}
                </div>
              </div>
            </div>
          )}
        </div>

      ) : examinerMode && examinerTerm ? (

        /* ════════════════════════════════════════════════════════════
           EXAMINER STEP B — Enter marks for selected term
        ════════════════════════════════════════════════════════════ */
        <div className="space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 flex-wrap">
            {!singleAssignKey && (
              <>
                <button onClick={() => { setSelectedKey(null); setExaminerMode(false); setExaminerTerm(null); }}
                  className="text-[9px] font-black px-2.5 py-1.5 rounded-xl active:scale-95"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>All Assignments</button>
                <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
              </>
            )}
            <button onClick={() => setExaminerTerm(null)}
              className="text-[9px] font-black px-2.5 py-1.5 rounded-xl active:scale-95"
              style={{ background: `${clsColor}12`, color: clsColor }}>
              Class {active?.cls}-{active?.section}
            </button>
            <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
            <span className="text-[9px] font-black px-2.5 py-1.5 rounded-xl"
              style={{ background: `${TERM_COLOR[examinerTerm]}12`, color: TERM_COLOR[examinerTerm] }}>
              {TERM_LABEL[examinerTerm]}
            </span>
          </div>

          {/* Mark entry card */}
          <div className="rounded-2xl border overflow-hidden"
            style={{ borderColor: TERM_COLOR[examinerTerm] + "40", background: "#fff" }}>
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3"
              style={{
                background:   `linear-gradient(135deg, ${TERM_COLOR[examinerTerm]}10 0%, ${TERM_COLOR[examinerTerm]}04 100%)`,
                borderBottom: `1px solid ${TERM_COLOR[examinerTerm]}20`,
              }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: TERM_COLOR[examinerTerm], color: "#fff" }}>
                <BarChart3 size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-black" style={{ color: C.navy }}>
                  {TERM_LABEL[examinerTerm]} — Class {active?.cls}-{active?.section}
                </div>
                <div className="text-[10px]" style={{ color: C.textMuted }}>
                  {ss.length} students · out of 100
                </div>
              </div>
              {examinerPublished && (
                <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full"
                  style={{ background: `${C.success}15`, color: C.success }}>
                  <CheckCircle size={7} /> Published
                </span>
              )}
            </div>

            {/* Column headers */}
            <div className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2 gap-3"
              style={{ background: `${C.navy}04`, borderBottom: `1px solid ${C.border}` }}>
              <span className="w-6 text-center text-[7px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>#</span>
              <span className="text-[7px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>Student</span>
              <span className="w-20 text-center text-[7px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>Marks / 100</span>
              <span className="w-12 text-center text-[7px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>Grade</span>
            </div>

            {/* Students */}
            {ss.map((s, si) => {
              const val    = examinerMarks[s.id] ?? "";
              const num    = val !== "" ? Number(val) : null;
              const pct    = num !== null ? Math.round((num / 100) * 100) : null;
              const attPct = attendancePct(s);
              return (
                <div key={s.id}
                  className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2.5 gap-3"
                  style={{
                    borderBottom: si < ss.length - 1 ? `1px solid ${C.border}` : undefined,
                    background:   si % 2 === 0 ? "#fff" : `${C.navy}012`,
                  }}>
                  <div className="w-6 text-center">
                    <span className="text-[9px] font-black" style={{ color: C.textDim }}>{s.roll}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                      style={{ background: `${TERM_COLOR[examinerTerm!]}14`, color: TERM_COLOR[examinerTerm!] }}>
                      {s.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                      <div className="flex items-center gap-1 text-[8px]"
                        style={{ color: attPct < 75 ? C.error : C.textDim }}>
                        {attPct < 75 && <AlertTriangle size={7} />}
                        {attPct}% att.
                      </div>
                    </div>
                  </div>
                  <div className="w-20">
                    <input type="number" min={0} max={100}
                      value={val} placeholder="—"
                      onChange={e => handleExaminerInput(s.id, e.target.value)}
                      className="w-full text-center rounded-xl px-2 py-1.5 text-[12px] font-black outline-none transition-all"
                      style={{
                        background: val ? `${TERM_COLOR[examinerTerm!]}12` : `${C.navy}06`,
                        border:     `1.5px solid ${val ? TERM_COLOR[examinerTerm!] + "60" : C.border}`,
                        color:      pct !== null ? gradeColor(pct) : C.textDim,
                        appearance: "textfield",
                      }} />
                  </div>
                  <div className="w-12 flex items-center justify-center">
                    {pct !== null ? (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                        style={{ background: gradeColor(pct) + "18", color: gradeColor(pct) }}>
                        {gradeLabel(pct)}
                      </span>
                    ) : <span className="text-[8px]" style={{ color: C.textDim }}>—</span>}
                  </div>
                </div>
              );
            })}

            {/* Footer actions */}
            <div className="px-4 py-3 flex items-center gap-2.5 flex-wrap"
              style={{ borderTop: `1px solid ${C.border}`, background: `${C.navy}02` }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={handleExaminerSave}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                style={{
                  background: examinerSaved ? `${C.success}15` : TERM_COLOR[examinerTerm],
                  color:      examinerSaved ? C.success : "#fff",
                  boxShadow:  examinerSaved ? undefined : `0 2px 8px ${TERM_COLOR[examinerTerm]}40`,
                }}>
                {examinerSaved ? <><CheckCircle size={12}/> Saved</> : <><Save size={12}/> Save Marks</>}
              </motion.button>

              {examinerAllFilled && examinerSaved && !examinerPublished && (
                <motion.button
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={handleExaminerPublish}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                  style={{ background: C.success, color: "#fff", boxShadow: `0 2px 8px ${C.success}40` }}>
                  <Send size={12}/> Publish {TERM_LABEL[examinerTerm]}
                </motion.button>
              )}

              {examinerPublished && (
                <span className="flex items-center gap-1 text-[10px] font-black" style={{ color: C.success }}>
                  <CheckCircle size={12}/> Results published
                </span>
              )}

              {!examinerAllFilled && (
                <span className="text-[9px] ml-auto" style={{ color: C.textDim }}>
                  {ss.filter(s => !examinerMarks[s.id] || examinerMarks[s.id] === "").length} marks missing
                </span>
              )}
            </div>
          </div>
        </div>

      ) : !selectedCtId ? (

        /* ════════════════════════════════════════════════════════════
           STEP 2 — CT list for this assignment
        ════════════════════════════════════════════════════════════ */
        <div className="space-y-3">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            {!singleAssignKey && (
              <>
                <button onClick={() => { setSelectedKey(null); setShowForm(false); }}
                  className="flex items-center gap-1 text-[9px] font-black px-2.5 py-1.5 rounded-xl transition-all active:scale-95"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>
                  <ChevronDown size={10} className="rotate-90" /> All Assignments
                </button>
                <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
              </>
            )}
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-black shrink-0"
                style={{ background: clsColor, color: "#fff" }}>{active?.cls}</div>
              <span className="text-[10px] font-black" style={{ color: C.navy }}>
                {active?.cls} – {active?.section} · {active?.subject}
              </span>
            </div>
          </div>

          {/* CT cards grid */}
          {cts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {cts.map(ct => {
                const filled = Object.values(ct.marks).filter(v => v !== "").length;
                const pct    = ss.length > 0 ? Math.round((filled / ss.length) * 100) : 0;
                return (
                  <motion.button key={ct.id}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedCtId(ct.id)}
                    className="rounded-2xl border p-3.5 text-left flex flex-col gap-2 transition-all"
                    style={{
                      background:  ct.published ? `${C.success}06`
                                 : ct.saved    ? `${clsColor}05` : "#fff",
                      borderColor: ct.published ? C.success + "35"
                                 : ct.saved    ? clsColor + "35" : C.border,
                    }}>
                    <div className="flex items-start justify-between gap-1">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[13px] shrink-0"
                        style={{ background: ct.published ? C.success : clsColor, color: "#fff" }}>
                        {ct.name.replace(/[^0-9]/g, "") || "?"}
                      </div>
                      {ct.published
                        ? <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: `${C.success}15`, color: C.success }}>Published</span>
                        : ct.saved
                        ? <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: `${clsColor}15`, color: clsColor }}>Saved</span>
                        : null}
                    </div>
                    <div>
                      <div className="text-[13px] font-black" style={{ color: C.navy }}>{ct.name}</div>
                      <div className="text-[9px]" style={{ color: C.textMuted }}>
                        out of {ct.max} · {filled}/{ss.length} entered
                      </div>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
                      <motion.div className="h-full rounded-full"
                        style={{ background: ct.published ? C.success : clsColor }}
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5 }} />
                    </div>
                    <div className="text-[8px] font-black" style={{ color: ct.saved ? clsColor : C.textDim }}>
                      {ct.saved ? "Tap to edit marks →" : "Tap to enter marks →"}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Empty state */}
          {cts.length === 0 && !showForm && (
            <div className="flex flex-col items-center gap-3 py-10 rounded-2xl"
              style={{ background: `${clsColor}04`, border: `1.5px dashed ${clsColor}30` }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: `${clsColor}12` }}>
                <BarChart3 size={20} style={{ color: clsColor }} />
              </div>
              <div className="text-center">
                <div className="text-[12px] font-black" style={{ color: C.navy }}>No class tests yet</div>
                <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
                  Add your first CT below to start entering marks
                </div>
              </div>
            </div>
          )}

          {/* Add CT form */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-2xl border p-4 space-y-3"
                style={{ background: `${clsColor}06`, borderColor: clsColor + "40" }}>
                <div className="text-[11px] font-black" style={{ color: C.navy }}>New Class Test</div>
                <div className="flex gap-3 flex-wrap">
                  <div className="flex-1 min-w-30">
                    <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                      style={{ color: C.textMuted }}>CT Name</label>
                    <input value={addName} onChange={e => setAddName(e.target.value)}
                      placeholder="e.g. CT-1"
                      className="w-full px-3 py-2 rounded-xl text-[11px] font-black outline-none"
                      style={{ background: "#fff", border: `1.5px solid ${clsColor}50`, color: C.navy }} />
                  </div>
                  <div className="w-28">
                    <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                      style={{ color: C.textMuted }}>Max Marks</label>
                    <input type="number" min={1} max={200} value={addMax}
                      onChange={e => setAddMax(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-[11px] font-black outline-none text-center"
                      style={{ background: "#fff", border: `1.5px solid ${clsColor}50`, color: C.navy, appearance: "textfield" }} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={handleCreate}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                    style={{ background: clsColor, color: "#fff", boxShadow: `0 2px 8px ${clsColor}40` }}>
                    <CheckCircle size={12} /> Create &amp; Enter Marks
                  </motion.button>
                  <button onClick={() => setShowForm(false)}
                    className="px-3 py-2 rounded-xl text-[10px] font-bold"
                    style={{ background: `${C.navy}08`, color: C.textMuted }}>
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add CT button */}
          {!showForm && (
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
              onClick={openForm}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-[11px] font-black"
              style={{ background: `${clsColor}08`, border: `1.5px dashed ${clsColor}40`, color: clsColor }}>
              <span className="text-[18px] leading-none">+</span> Add Class Test
            </motion.button>
          )}
        </div>

      ) : (

        /* ════════════════════════════════════════════════════════════
           STEP 3 — Enter / edit marks for selected CT
        ════════════════════════════════════════════════════════════ */
        <div className="space-y-3">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 flex-wrap">
            {!singleAssignKey && (
              <>
                <button onClick={() => { setSelectedKey(null); setShowForm(false); }}
                  className="text-[9px] font-black px-2.5 py-1.5 rounded-xl active:scale-95"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>
                  All Assignments
                </button>
                <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
              </>
            )}
            <button onClick={() => setSelectedCtId(null)}
              className="text-[9px] font-black px-2.5 py-1.5 rounded-xl active:scale-95"
              style={{ background: `${clsColor}12`, color: clsColor }}>
              {active?.cls}–{active?.section} · {active?.subject}
            </button>
            <span className="text-[9px]" style={{ color: C.textDim }}>›</span>
            <span className="text-[9px] font-black px-2.5 py-1.5 rounded-xl"
              style={{ background: `${clsColor}20`, color: clsColor }}>
              {currentCt?.name}
            </span>
          </div>

          {/* CT mark entry card */}
          {currentCt && (
            <div className="rounded-2xl border overflow-hidden"
              style={{ borderColor: clsColor + "40", background: "#fff" }}>

              {/* Header */}
              <div className="flex items-center gap-3 px-4 py-3"
                style={{
                  background:   `linear-gradient(135deg, ${clsColor}10 0%, ${clsColor}04 100%)`,
                  borderBottom: `1px solid ${clsColor}20`,
                }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[15px] shrink-0"
                  style={{ background: clsColor, color: "#fff" }}>
                  {currentCt.name.replace(/[^0-9]/g, "") || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-black" style={{ color: C.navy }}>
                    {currentCt.name} — Class {active?.cls}-{active?.section}
                  </div>
                  <div className="text-[10px]" style={{ color: C.textMuted }}>
                    {active?.subject} · {MEDIUM} · out of {currentCt.max} · {ss.length} students
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {currentCt.published ? (
                    <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: `${C.success}15`, color: C.success }}>
                      <CheckCircle size={7} /> Published
                    </span>
                  ) : currentCt.saved ? (
                    <span className="text-[8px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: `${clsColor}15`, color: clsColor }}>Saved</span>
                  ) : null}
                  <span className="text-[8px]" style={{ color: C.textDim }}>
                    {Object.values(currentCt.marks).filter(v => v !== "").length}/{ss.length} filled
                  </span>
                </div>
              </div>

              {/* Student table */}
              <div>
                {/* Column headers */}
                <div className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2 gap-3"
                  style={{ background: `${C.navy}04`, borderBottom: `1px solid ${C.border}` }}>
                  <span className="w-6 text-center text-[7px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>#</span>
                  <span className="text-[7px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>Student</span>
                  <span className="w-20 text-center text-[7px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>Marks / {currentCt.max}</span>
                  <span className="w-12 text-center text-[7px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>Grade</span>
                </div>

                {ss.map((s, si) => {
                  const val     = currentCt.marks[s.id] ?? "";
                  const num     = val !== "" ? Number(val) : null;
                  const pct     = num !== null ? Math.round((num / currentCt.max) * 100) : null;
                  const attPct  = attendancePct(s);
                  const changed = s.id in currentCt.marks;

                  return (
                    <div key={s.id}
                      className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2.5 gap-3"
                      style={{
                        borderBottom: si < ss.length - 1 ? `1px solid ${C.border}` : undefined,
                        background:   si % 2 === 0 ? "#fff" : `${C.navy}012`,
                      }}>

                      <div className="w-6 text-center">
                        <span className="text-[9px] font-black" style={{ color: C.textDim }}>{s.roll}</span>
                      </div>

                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                          style={{ background: `${clsColor}14`, color: clsColor }}>
                          {s.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                          <div className="flex items-center gap-1 text-[8px]"
                            style={{ color: attPct < 75 ? C.error : C.textDim }}>
                            {attPct < 75 && <AlertTriangle size={7} />}
                            {attPct}% att.
                          </div>
                        </div>
                      </div>

                      <div className="w-20">
                        <input type="number" min={0} max={currentCt.max}
                          value={val} placeholder="—"
                          onChange={e => handleInput(s.id, e.target.value)}
                          className="w-full text-center rounded-xl px-2 py-1.5 text-[12px] font-black outline-none transition-all"
                          style={{
                            background:  changed ? `${clsColor}12` : `${C.navy}06`,
                            border:      `1.5px solid ${changed ? clsColor + "60" : C.border}`,
                            color:       pct !== null ? gradeColor(pct) : C.textDim,
                            appearance:  "textfield",
                          }} />
                      </div>

                      <div className="w-12 flex items-center justify-center">
                        {pct !== null ? (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: gradeColor(pct) + "18", color: gradeColor(pct) }}>
                            {gradeLabel(pct)}
                          </span>
                        ) : <span className="text-[8px]" style={{ color: C.textDim }}>—</span>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer actions */}
              <div className="px-4 py-3 flex items-center gap-2.5 flex-wrap"
                style={{ borderTop: `1px solid ${C.border}`, background: `${C.navy}02` }}>

                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                  style={{
                    background: currentCt.saved ? `${C.success}15` : clsColor,
                    color:      currentCt.saved ? C.success : "#fff",
                    boxShadow:  currentCt.saved ? undefined : `0 2px 8px ${clsColor}40`,
                  }}>
                  {currentCt.saved ? <><CheckCircle size={12}/> Saved</> : <><Save size={12}/> Save Marks</>}
                </motion.button>

                {allFilled && currentCt.saved && !currentCt.published && (
                  <motion.button
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={handlePublish}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
                    style={{ background: C.success, color: "#fff", boxShadow: `0 2px 8px ${C.success}40` }}>
                    <Send size={12}/> Publish {currentCt.name}
                  </motion.button>
                )}

                {currentCt.published && (
                  <span className="flex items-center gap-1 text-[10px] font-black" style={{ color: C.success }}>
                    <CheckCircle size={12}/> Results published
                  </span>
                )}

                {!allFilled && (
                  <span className="text-[9px] ml-auto" style={{ color: C.textDim }}>
                    {ss.filter(s => !currentCt.marks[s.id] || currentCt.marks[s.id] === "").length} marks missing
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Students Tab ──────────────────────────────────────────────────────────────

export function MyStudentsTab({ session, teachers, students }: {
  session: Session; teachers: Teacher[]; students: Student[];
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];
  if (!me) return null;
  const myStudents = students.filter(s =>
    me.classAssignments.some(a => a.cls === s.cls && a.section === s.section),
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>My Students</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {myStudents.length} students across my classes
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {myStudents.map((s, i) => {
          const pct = attendancePct(s);
          return (
            <motion.div key={s.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 9) * 0.03 }}
              className="rounded-2xl border p-4 flex items-center gap-3"
              style={{ background: "#fff", borderColor: C.border }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                style={{ background: `${ROLE_COLOR}12`, color: ROLE_COLOR }}>
                {s.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                <div className="text-[9px]" style={{ color: C.textMuted }}>
                  Roll {s.roll} · Class {s.cls}-{s.section}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: `${C.navy}08` }}>
                    <div className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: pct < 75 ? C.error : ROLE_COLOR }} />
                  </div>
                  <span className="text-[9px] font-bold shrink-0"
                    style={{ color: pct < 75 ? C.error : C.success }}>{pct}%</span>
                </div>
              </div>
              {s.ct1 !== null && (
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-black" style={{ color: C.navy }}>{s.ct1}/30</div>
                  <div className="text-[9px]" style={{ color: C.amber }}>{getGrade(s.ct1, 30)}</div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ── Video resources model ─────────────────────────────────────────────────────

interface VideoResource {
  id:          string;
  teacherName: string;
  targets:     AssignTarget[];
  title:       string;
  chapter:     string;
  description: string;
  videoUrl:    string;
  createdAt:   string;
}

const VIDEO_KEY = "bidyaloy_videos_v2";
function loadVideos(): VideoResource[] {
  try { return JSON.parse(localStorage.getItem(VIDEO_KEY) ?? "[]"); } catch { return []; }
}
function saveVideos(list: VideoResource[]) {
  localStorage.setItem(VIDEO_KEY, JSON.stringify(list));
}

function getYtId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) return u.searchParams.get("v");
    if (u.hostname === "youtu.be")          return u.pathname.slice(1).split("?")[0];
  } catch { /* invalid URL */ }
  return null;
}

// ── Video Resources Tab ───────────────────────────────────────────────────────

export function VideoResourcesTab({ session, teachers }: {
  session: Session; teachers: Teacher[];
}) {
  const me = teachers.find(t => t.name === session.name) ?? teachers[0];

  const [videos,          setVideos]          = useState<VideoResource[]>([]);
  const [showForm,        setShowForm]        = useState(false);
  const [filterKey,       setFilterKey]       = useState("all");
  const [selectedTargets, setSelectedTargets] = useState<Set<string>>(new Set());

  // Form fields
  const [fTitle,   setFTitle]   = useState("");
  const [fChapter, setFChapter] = useState("");
  const [fDesc,    setFDesc]    = useState("");
  const [fUrl,     setFUrl]     = useState("");
  const [fError,   setFError]   = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVideos(loadVideos().filter(v => v.teacherName === me.name));
  }, [me.name]);

  const vKey = (t: AssignTarget) => `${t.cls}-${t.section}-${t.subject}`;

  const toggleVTarget = (k: string) =>
    setSelectedTargets(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const openForm = () => {
    setFTitle(""); setFChapter(""); setFDesc(""); setFUrl(""); setFError("");
    setSelectedTargets(new Set());
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const handlePost = () => {
    if (selectedTargets.size === 0) { setFError("Select at least one class."); return; }
    if (!fTitle.trim())             { setFError("Topic title is required."); return; }
    if (!fUrl.trim())               { setFError("Video URL is required."); return; }
    setFError("");
    const targets = me.classAssignments.filter(a => selectedTargets.has(vKey(a)));
    const v: VideoResource = {
      id: `vid-${Date.now()}`, teacherName: me.name, targets,
      title: fTitle.trim(), chapter: fChapter.trim(),
      description: fDesc.trim(), videoUrl: fUrl.trim(),
      createdAt: new Date().toISOString(),
    };
    const all = [...loadVideos(), v];
    saveVideos(all);
    setVideos(prev => [...prev, v]);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const all = loadVideos().filter(v => v.id !== id);
    saveVideos(all);
    setVideos(prev => prev.filter(v => v.id !== id));
  };

  const filterKeys = [
    { key: "all", label: "All" },
    ...me.classAssignments.map(a => ({ key: vKey(a), label: `${a.cls}-${a.section} · ${a.subject}` })),
  ];

  const visible = videos
    .filter(v => filterKey === "all" || v.targets.some(t => vKey(t) === filterKey))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const firstSelCls  = me.classAssignments.find(a => selectedTargets.has(vKey(a)))?.cls ?? "";
  const formColor    = CLASS_COLORS[firstSelCls] ?? ROLE_COLOR;
  const ytPreviewId  = getYtId(fUrl);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Topic Videos</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            Post video links for students to learn from at home
          </p>
        </div>
        {!showForm && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={openForm}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[12px] font-black"
            style={{ background: ROLE_COLOR, color: "#fff", boxShadow: `0 3px 12px ${ROLE_COLOR}40` }}>
            <Plus size={14} /> Post Video
          </motion.button>
        )}
      </div>

      {/* ── Post form ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div ref={formRef}
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border overflow-hidden"
            style={{ borderColor: formColor + "50", background: "#fff" }}>

            <div className="flex items-center justify-between px-4 py-3"
              style={{ background: `linear-gradient(135deg,${formColor}12,${formColor}06)`, borderBottom: `1px solid ${formColor}25` }}>
              <div className="flex items-center gap-2">
                <PlayCircle size={15} style={{ color: formColor }} />
                <span className="text-[12px] font-black" style={{ color: C.navy }}>Post Topic Video</span>
              </div>
              <button onClick={() => setShowForm(false)}
                className="w-7 h-7 rounded-xl flex items-center justify-center"
                style={{ background: `${C.navy}08` }}>
                <X size={13} style={{ color: C.textMuted }} />
              </button>
            </div>

            <div className="p-4 space-y-4">

              {/* ── Multi-class selector ── */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[8px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted }}>
                    Classes · Sections · Subjects
                    <span className="ml-1 normal-case font-bold" style={{ color: C.textDim }}>(select one or more)</span>
                  </label>
                  <div className="flex gap-1.5">
                    <button onClick={() => setSelectedTargets(new Set(me.classAssignments.map(a => vKey(a))))}
                      className="text-[8px] font-black px-2 py-0.5 rounded-lg"
                      style={{ background: `${ROLE_COLOR}12`, color: ROLE_COLOR }}>All</button>
                    <button onClick={() => setSelectedTargets(new Set())}
                      className="text-[8px] font-black px-2 py-0.5 rounded-lg"
                      style={{ background: `${C.navy}08`, color: C.textMuted }}>Clear</button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {me.classAssignments.map(a => {
                    const k   = vKey(a);
                    const sel = selectedTargets.has(k);
                    const col = CLASS_COLORS[a.cls] ?? C.navy;
                    return (
                      <button key={k} onClick={() => toggleVTarget(k)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-black transition-all"
                        style={{
                          background: sel ? col : `${col}10`,
                          color:      sel ? "#fff" : col,
                          border:     `1.5px solid ${sel ? col : col + "30"}`,
                        }}>
                        {sel && <CheckCircle size={9} />}
                        <span className="font-black">{a.cls}-{a.section}</span>
                        <span className="opacity-60 mx-0.5">·</span>
                        <span className={sel ? "font-black" : "font-bold"}>{a.subject}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedTargets.size > 0 && (
                  <div className="mt-1.5 text-[9px] font-bold" style={{ color: ROLE_COLOR }}>
                    {selectedTargets.size} class{selectedTargets.size !== 1 ? "es" : ""} selected
                  </div>
                )}
              </div>

              {/* Topic title */}
              <div>
                <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                  style={{ color: C.textMuted }}>Topic Title <span style={{ color: C.error }}>*</span></label>
                <input value={fTitle} onChange={e => { setFTitle(e.target.value); setFError(""); }}
                  placeholder="e.g. Photosynthesis – Light Reactions Explained"
                  className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                  style={{ background: `${C.navy}05`, border: `1.5px solid ${fTitle ? formColor + "60" : C.border}`, color: C.textPrimary }} />
              </div>

              {/* Chapter tag + Video URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                    style={{ color: C.textMuted }}>
                    <Tag size={9} className="inline mr-1" />
                    Chapter / Unit <span style={{ color: C.textDim }}>(optional)</span>
                  </label>
                  <input value={fChapter} onChange={e => setFChapter(e.target.value)}
                    placeholder="e.g. Chapter 5, Unit 3…"
                    className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                    style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
                </div>
                <div>
                  <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                    style={{ color: C.textMuted }}>
                    <Video size={9} className="inline mr-1" />
                    Video URL <span style={{ color: C.error }}>*</span>
                  </label>
                  <div className="relative">
                    <LinkIcon size={12} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: C.textMuted }} />
                    <input value={fUrl} onChange={e => { setFUrl(e.target.value); setFError(""); }}
                      placeholder="https://youtube.com/watch?v=…"
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
                      style={{ background: `${C.navy}05`, border: `1.5px solid ${fUrl ? formColor + "60" : C.border}`, color: C.textPrimary }} />
                  </div>
                  {ytPreviewId && (
                    <div className="mt-2 rounded-xl overflow-hidden relative" style={{ border: `1px solid ${C.border}` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`https://img.youtube.com/vi/${ytPreviewId}/mqdefault.jpg`}
                        alt="YouTube preview" className="w-full object-cover" style={{ maxHeight: 90 }} />
                      <div className="absolute inset-0 flex items-center justify-center"
                        style={{ background: "rgba(0,0,0,0.25)" }}>
                        <PlayCircle size={28} color="#fff" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[8px] font-black uppercase tracking-widest block mb-1"
                  style={{ color: C.textMuted }}>What students will learn <span style={{ color: C.textDim }}>(optional)</span></label>
                <textarea value={fDesc} onChange={e => setFDesc(e.target.value)} rows={2}
                  placeholder="Brief note on what this video covers…"
                  className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none resize-none"
                  style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
              </div>

              {fError && (
                <div className="text-[10px] font-bold px-3 py-2 rounded-xl"
                  style={{ background: `${C.error}10`, color: C.error }}>
                  {fError}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handlePost}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-[12px] font-black"
                  style={{ background: formColor, color: "#fff", boxShadow: `0 3px 12px ${formColor}40` }}>
                  <PlayCircle size={13} />
                  Post to {selectedTargets.size || "—"} class{selectedTargets.size !== 1 ? "es" : ""}
                </motion.button>
                <button onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl text-[11px] font-bold"
                  style={{ background: `${C.navy}08`, color: C.textMuted }}>Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter chips */}
      {videos.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {filterKeys.map(({ key, label }) => (
            <button key={key} onClick={() => setFilterKey(key)}
              className="px-3 py-1.5 rounded-xl text-[10px] font-bold"
              style={{
                background: filterKey === key ? ROLE_COLOR : `${ROLE_COLOR}10`,
                color:      filterKey === key ? "#fff"      : ROLE_COLOR,
              }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Video cards */}
      {visible.length === 0 && !showForm ? (
        <div className="flex flex-col items-center gap-3 py-14 rounded-2xl"
          style={{ background: `${ROLE_COLOR}04`, border: `1.5px dashed ${ROLE_COLOR}25` }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: `${ROLE_COLOR}12` }}>
            <PlayCircle size={24} style={{ color: ROLE_COLOR }} />
          </div>
          <div className="text-center">
            <div className="text-[13px] font-black" style={{ color: C.navy }}>No videos posted yet</div>
            <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
              Share topic video links so students can learn at home
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={openForm}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-black"
            style={{ background: ROLE_COLOR, color: "#fff" }}>
            <Plus size={12} /> Post First Video
          </motion.button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {visible.map((v, i) => {
            const firstCol = CLASS_COLORS[v.targets[0]?.cls ?? ""] ?? C.navy;
            const ytId     = getYtId(v.videoUrl);
            const thumb    = ytId ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg` : null;
            return (
              <motion.div key={v.id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 9) * 0.04 }}
                className="rounded-2xl border overflow-hidden"
                style={{ background: "#fff", borderColor: C.border }}>

                {/* Thumbnail / placeholder */}
                <div className="relative w-full"
                  style={{ aspectRatio: "16/7", background: `linear-gradient(135deg, ${firstCol}20, ${firstCol}08)` }}>
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt={v.title} className="w-full h-full object-cover absolute inset-0" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <PlayCircle size={36} style={{ color: firstCol + "60" }} />
                    </div>
                  )}
                  {/* Delete */}
                  <button onClick={() => handleDelete(v.id)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(0,0,0,0.45)" }}>
                    <Trash2 size={11} color="#fff" />
                  </button>
                  {/* Play overlay */}
                  <a href={v.videoUrl} target="_blank" rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                    style={{ background: "rgba(0,0,0,0.35)" }}>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-[11px] font-black"
                      style={{ background: "rgba(0,0,0,0.5)" }}>
                      <PlayCircle size={15} /> Watch Video
                    </div>
                  </a>
                </div>

                {/* Info */}
                <div className="p-3.5">
                  <div className="text-[12px] font-black leading-snug mb-1.5" style={{ color: C.navy }}>
                    {v.title}
                  </div>

                  {/* Target class + subject pills — prominent */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {v.targets.map(t => {
                      const col = CLASS_COLORS[t.cls] ?? C.navy;
                      return (
                        <span key={vKey(t)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[8px] font-black"
                          style={{ background: `${col}12`, color: col, border: `1px solid ${col}20` }}>
                          <span>{t.cls}-{t.section}</span>
                          <span className="opacity-40">·</span>
                          <span style={{ fontWeight: 900 }}>{t.subject}</span>
                        </span>
                      );
                    })}
                  </div>

                  {v.chapter && (
                    <span className="inline-flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full mb-1.5"
                      style={{ background: `${firstCol}12`, color: firstCol }}>
                      <Tag size={7} /> {v.chapter}
                    </span>
                  )}
                  {v.description && (
                    <p className="text-[10px] leading-relaxed mb-2" style={{ color: C.textMuted }}>
                      {v.description}
                    </p>
                  )}
                  <a href={v.videoUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black transition-opacity hover:opacity-75"
                    style={{ background: `${firstCol}12`, color: firstCol, border: `1px solid ${firstCol}25` }}>
                    <PlayCircle size={11} /> Open Video
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Dashboard shell ───────────────────────────────────────────────────────────

export default function TeacherDashboard() {
  const { students, teachers, notices, setStudents, setNotices } = useDashboardData();
  const [jumpMarks, setJumpMarks] = useState<{ cls: string; section: string } | null>(null);

  return (
    <DashboardLayout
      currentRole="teacher"
      roleColor={ROLE_COLOR}
      roleLabelEn="Teacher"
      roleLabelBn="শিক্ষক"
      tabs={TABS}
      getNotifications={(session) => {
        const me = teachers.find(t => t.name === session.name) ?? teachers[0];
        if (!me) return [];
        const myStudents = students.filter(s =>
          me.classAssignments.some(a => a.cls === s.cls && a.section === s.section),
        );
        return buildTeacherNotifications(myStudents, notices, session.isExaminer);
      }}
      renderTab={(tab, session, onTabChange) => {
        const me = teachers.find(t => t.name === session.name) ?? teachers[0];
        if (!me) return null;

        const goToMarks = (cls: string, section: string) => {
          setJumpMarks({ cls, section });
          onTabChange("marks");
        };

        if (tab === "overview") return <TeacherOverview session={session} teachers={teachers} students={students} onTabChange={onTabChange} onGoToMarks={goToMarks} />;
        if (tab === "subjects") return <SubjectsTab session={session} teachers={teachers} students={students}
            onUpdate={(updated) => setStudents(students.map(s => updated.find((u: Student) => u.id === s.id) ?? s))}
            onGoToMarks={goToMarks} />;
        if (tab === "students")    return <MyStudentsTab   session={session} teachers={teachers} students={students} />;
        if (tab === "assignments") return <AssignmentsTab     session={session} teachers={teachers} students={students} />;
        if (tab === "videos")      return <VideoResourcesTab session={session} teachers={teachers} />;
        if (tab === "marks")    return (
          <MarksEntryTab session={session} teachers={teachers} students={students}
            onUpdate={(updated) => setStudents(students.map(s => updated.find((u: Student) => u.id === s.id) ?? s))}
            jumpTo={jumpMarks} />
        );
        if (tab === "notices")  return (
          <NoticesTab notices={notices} onUpdate={() => {}} viewOnly />
        );
        if (tab === "profile")  return <ProfileTab session={session} roleColor={ROLE_COLOR} />;
        return null;
      }}
    />
  );
}
