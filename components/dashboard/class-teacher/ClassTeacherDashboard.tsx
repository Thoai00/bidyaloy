"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, UserCheck, BarChart3, Bell, User,
  CheckCircle, X, AlertTriangle, Clock, Phone, BookOpen,
  TrendingUp, Award, ChevronDown, ChevronUp, Search,
  ArrowLeft, ChevronLeft, ChevronRight, Gift,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ProfileTab      from "@/components/dashboard/ProfileTab";
import NoticesTab      from "@/components/dashboard/principal/NoticesTab";
import { C }           from "@/lib/tokens";
import {
  Teacher, Student, Notice, attendancePct, getGrade,
  getMonthlyAttendance, getAcademicMonths,
} from "@/lib/data/schoolData";
import { useDashboardData }              from "@/lib/hooks/useDashboardData";
import { buildClassTeacherNotifications } from "@/lib/notifications";
import type { Session }                  from "@/lib/auth/demoCredentials";

const RC = "#3B82F6"; // role color

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function attColor(pct: number) { return pct < 75 ? C.error : pct < 90 ? C.amber : C.success; }
function feeChip(s: Student) {
  if (s.feeStatus === "paid")    return { label: "Paid",    color: C.success };
  if (s.feeStatus === "partial") return { label: "Partial", color: C.amber   };
  return                                { label: `৳${s.feeDue}`, color: C.error };
}

function useMyClass(session: Session, students: Student[], teachers: Teacher[]) {
  const me      = teachers.find(t => t.name === session.name) ?? teachers[0];
  const myClass = me?.classTeacherOf ?? null;
  const mySS    = myClass
    ? students.filter(s => s.cls === myClass.cls && s.section === myClass.section)
              .sort((a, b) => a.roll - b.roll)
    : [];
  return { me, myClass, mySS };
}

// ─────────────────────────────────────────────────────────────────────────────
// Overview
// ─────────────────────────────────────────────────────────────────────────────
function OverviewTab({ session, students, teachers, onTabChange }: {
  session: Session; students: Student[]; teachers: Teacher[];
  onTabChange: (t: string) => void;
}) {
  const { me, myClass, mySS } = useMyClass(session, students, teachers);

  const total   = mySS.length;
  const avgAtt  = total ? Math.round(mySS.reduce((a, s) => a + attendancePct(s), 0) / total) : 0;
  const lowAtt  = mySS.filter(s => attendancePct(s) < 75).length;
  const feePend = mySS.filter(s => s.feeStatus !== "paid").length;
  const resOut  = mySS.filter(s => s.ct1Published || s.halfYearlyPublished || s.finalPublished).length;

  const stats = [
    { label: "Total Students", value: total,    sub: `Class ${myClass?.cls}-${myClass?.section}`, color: RC,        icon: <Users size={18} />     },
    { label: "Avg Attendance", value: `${avgAtt}%`, sub: `${lowAtt} below 75%`, color: attColor(avgAtt), icon: <UserCheck size={18} /> },
    { label: "Fees Pending",   value: feePend,  sub: "need collection",         color: feePend ? C.amber : C.success, icon: <Clock size={18} />  },
    { label: "Results Out",    value: resOut,   sub: "students have marks",      color: resOut  ? C.success : C.textMuted, icon: <BarChart3 size={18} /> },
  ];

  const alerts = [
    ...( lowAtt  ? [{ msg: `${lowAtt} student${lowAtt>1?"s":""} below 75% attendance`, color: C.error,  icon: <AlertTriangle size={13}/> }] : []),
    ...( feePend ? [{ msg: `${feePend} student${feePend>1?"s":""} with outstanding fees`, color: C.amber, icon: <Clock size={13}/> }] : []),
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>My Class</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {me?.name} · Class Teacher · Class {myClass?.cls}-{myClass?.section}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl border p-4"
            style={{ background: "#fff", borderColor: C.border }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${s.color}14`, color: s.color }}>{s.icon}</div>
            <div className="text-2xl font-black" style={{ color: C.navy }}>{s.value}</div>
            <div className="text-[11px] font-bold mt-0.5" style={{ color: C.textSub }}>{s.label}</div>
            <div className="text-[9px] mt-0.5" style={{ color: C.textDim }}>{s.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { tab: "students",   label: "View Students",   icon: <Users size={14} />,     color: RC       },
          { tab: "attendance", label: "Take Attendance", icon: <UserCheck size={14} />, color: "#8B5CF6" },
          { tab: "results",    label: "View Results",    icon: <BarChart3 size={14} />, color: "#10B981" },
          { tab: "notices",    label: "School Notices",  icon: <Bell size={14} />,      color: C.navy   },
        ].map(a => (
          <button key={a.tab} onClick={() => onTabChange(a.tab)}
            className="flex items-center gap-2.5 p-3.5 rounded-2xl border text-left transition-all"
            style={{ background: "#fff", borderColor: C.border }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = a.color}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = C.border}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${a.color}14`, color: a.color }}>{a.icon}</div>
            <span className="text-[11px] font-black" style={{ color: C.navy }}>{a.label}</span>
          </button>
        ))}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="rounded-2xl border p-4 space-y-2" style={{ background: "#fff", borderColor: C.border }}>
          <div className="text-[11px] font-black mb-1" style={{ color: C.navy }}>Attention Needed</div>
          {alerts.map((a, i) => (
            <div key={i} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
              style={{ background: `${a.color}08`, border: `1px solid ${a.color}20` }}>
              <span style={{ color: a.color }}>{a.icon}</span>
              <span className="text-[11px] font-bold" style={{ color: a.color }}>{a.msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Student Detail View
// ─────────────────────────────────────────────────────────────────────────────
function StudentDetail({ student, onBack }: { student: Student; onBack: () => void }) {
  const pct = attendancePct(student);
  const fee = feeChip(student);

  const now           = new Date();
  const acMonths      = getAcademicMonths(parseInt(student.admissionYear), now.getFullYear(), now.getMonth() + 1);
  const [mIdx, setMIdx] = useState(acMonths.length - 1);
  const mData  = getMonthlyAttendance(student, acMonths[mIdx].year, acMonths[mIdx].month);
  const mPct   = mData.workingDays ? Math.round((mData.presentCount / mData.workingDays) * 100) : 0;
  const firstDow    = new Date(mData.year, mData.month - 1, 1).getDay();
  const startOffset = firstDow === 0 ? 6 : firstDow - 1;

  const hasMarks = student.subjectMarks.some(m => m.ct1 !== null || m.halfYearly !== null || m.final !== null);

  return (
    <div className="space-y-4">

      {/* Back */}
      <motion.button onClick={onBack} whileTap={{ scale: 0.95 }}
        className="flex items-center gap-1.5 text-[11px] font-black"
        style={{ color: RC }}>
        <ArrowLeft size={13} /> Back to Students
      </motion.button>

      {/* Profile header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border p-4" style={{ background: "#fff", borderColor: C.border }}>
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-[22px] font-black shrink-0"
            style={{ background: `${RC}12`, color: RC }}>
            {student.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-black leading-tight" style={{ color: C.navy }}>{student.name}</div>
            <div className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
              Roll {student.roll} · Class {student.cls}-{student.section}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-lg"
                style={{ background: `${RC}10`, color: RC }}>Since {student.admissionYear}</span>
              {student.isTransfer && (
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-lg"
                  style={{ background: `${C.amber}12`, color: C.amber }}>Transfer</span>
              )}
            </div>
          </div>
          <div className="relative shrink-0" style={{ width: 56, height: 56 }}>
            <AttRing pct={pct} size={56} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black" style={{ color: attColor(pct) }}>{pct}%</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mt-3 pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-1.5">
            <User size={10} style={{ color: C.textDim }} />
            <span className="text-[10px] font-bold" style={{ color: C.navy }}>{student.guardianName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone size={10} style={{ color: C.textDim }} />
            <span className="text-[10px] font-bold" style={{ color: C.navy }}>{student.guardianPhone}</span>
          </div>
        </div>
      </motion.div>

      {/* Monthly Attendance Calendar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
        className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
        <div className="flex items-center justify-between px-4 py-3"
          style={{ background: "#8B5CF608", borderBottom: `1px solid ${C.border}` }}>
          <div>
            <div className="text-[11px] font-black" style={{ color: C.navy }}>{mData.monthLabel}</div>
            <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>
              {mData.presentCount} present · {mData.workingDays - mData.presentCount} absent ·{" "}
              <span style={{ color: attColor(mPct) }}>{mPct}%</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setMIdx(i => Math.max(0, i - 1))} disabled={mIdx === 0}
              className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background: `${C.navy}08`, color: mIdx === 0 ? C.textDim : C.navy, opacity: mIdx === 0 ? 0.4 : 1 }}>
              <ChevronLeft size={13} />
            </button>
            <button onClick={() => setMIdx(i => Math.min(acMonths.length - 1, i + 1))}
              disabled={mIdx === acMonths.length - 1}
              className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background: `${C.navy}08`, color: mIdx === acMonths.length - 1 ? C.textDim : C.navy, opacity: mIdx === acMonths.length - 1 ? 0.4 : 1 }}>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <div className="p-3">
          <div className="grid grid-cols-7 mb-1">
            {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => (
              <div key={d} className="text-[8px] font-black text-center py-1"
                style={{ color: d === "Sa" || d === "Su" ? C.textDim : C.textMuted }}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`e${i}`} style={{ aspectRatio: "1" }} />
            ))}
            {mData.days.map((dayData, di) => {
              const isWeekend = dayData === null;
              const isPresent = dayData === true;
              const bg  = isWeekend ? `${C.navy}06` : isPresent ? `${C.success}22` : `${C.error}16`;
              const col = isWeekend ? C.textDim    : isPresent ? C.success         : C.error;
              return (
                <div key={di} className="rounded-lg flex items-center justify-center"
                  style={{ aspectRatio: "1", background: bg }}>
                  <span className="text-[9px] font-bold" style={{ color: col }}>{di + 1}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 pt-2.5" style={{ borderTop: `1px solid ${C.border}` }}>
            {[
              { bg: `${C.success}22`, col: C.success, label: "Present"  },
              { bg: `${C.error}16`,   col: C.error,   label: "Absent"   },
              { bg: `${C.navy}06`,    col: C.textDim, label: "Holiday"  },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: l.bg }} />
                <span className="text-[8px]" style={{ color: l.col }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Fee Details */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border p-4" style={{ background: "#fff", borderColor: C.border }}>
        <div className="text-[9px] font-black uppercase tracking-widest mb-3" style={{ color: C.textDim }}>
          Fee Details
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-[11px] font-black px-3 py-1.5 rounded-xl"
            style={{ background: `${fee.color}12`, color: fee.color, border: `1px solid ${fee.color}25` }}>
            {fee.label}
          </span>
          {student.feeWaiver && (
            <span className="flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-xl"
              style={{ background: `${C.success}10`, color: C.success, border: `1px solid ${C.success}25` }}>
              <Gift size={11} /> Fee Waiver · ৳{student.feeWaiverAmt}/mo
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Monthly",     value: "৳1,200",   color: C.navy   },
            { label: "Waiver",      value: student.feeWaiver ? `৳${student.feeWaiverAmt}` : "None",
              color: student.feeWaiver ? C.success : C.textDim },
            { label: "Outstanding", value: student.feeDue > 0 ? `৳${student.feeDue}` : "৳0",
              color: student.feeDue > 0 ? C.error : C.success },
          ].map(it => (
            <div key={it.label} className="rounded-xl p-2.5 text-center" style={{ background: `${C.navy}04` }}>
              <div className="text-[8px] font-black uppercase tracking-wide mb-1.5" style={{ color: C.textDim }}>
                {it.label}
              </div>
              <div className="text-[13px] font-black" style={{ color: it.color }}>{it.value}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Exam Results */}
      {hasMarks && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
          <div className="px-4 py-3" style={{ borderBottom: `1px solid ${C.border}` }}>
            <div className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textDim }}>
              Exam Results
            </div>
          </div>
          <div className="px-4 pb-3 pt-2">
            <div className="grid gap-x-2 mb-2"
              style={{ gridTemplateColumns: "1fr repeat(3, 52px)" }}>
              {["Subject", "CT-1", "H-Yr", "Final"].map((h, hi) => (
                <div key={h} className="text-[8px] font-black uppercase tracking-wide"
                  style={{ color: C.textDim, textAlign: hi === 0 ? "left" : "center" }}>{h}</div>
              ))}
            </div>
            {student.subjectMarks.map(sm => (
              <div key={sm.subject} className="grid gap-x-2 py-2"
                style={{ gridTemplateColumns: "1fr repeat(3, 52px)", borderTop: `1px solid ${C.border}` }}>
                <div className="text-[10px] font-bold truncate" style={{ color: C.navy }}>{sm.subject}</div>
                {([
                  { val: sm.ct1,        out: 30  },
                  { val: sm.halfYearly, out: 100 },
                  { val: sm.final,      out: 100 },
                ] as const).map((m, mi) => (
                  <div key={mi} className="text-center">
                    {m.val !== null ? (
                      <>
                        <span className="text-[10px] font-black" style={{ color: C.navy }}>{m.val}</span>
                        <span className="text-[8px]" style={{ color: C.textDim }}>/{m.out}</span>
                      </>
                    ) : (
                      <span className="text-[8px]" style={{ color: C.textDim }}>—</span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Students Tab
// ─────────────────────────────────────────────────────────────────────────────
function StudentsTab({ session, students, teachers }: {
  session: Session; students: Student[]; teachers: Teacher[];
}) {
  const { myClass, mySS } = useMyClass(session, students, teachers);
  const [search,     setSearch]     = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = mySS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    String(s.roll).includes(search),
  );

  const selected = selectedId ? mySS.find(s => s.id === selectedId) ?? null : null;

  if (selected) {
    return <StudentDetail student={selected} onBack={() => setSelectedId(null)} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Students</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            Class {myClass?.cls}-{myClass?.section} · {mySS.length} students
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border"
          style={{ background: "#fff", borderColor: C.border }}>
          <Search size={13} style={{ color: C.textDim }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name or roll…"
            className="text-[11px] outline-none w-36"
            style={{ background: "transparent", color: C.navy }} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center rounded-2xl border" style={{ background: "#fff", borderColor: C.border }}>
          <Users size={26} className="mx-auto mb-2" style={{ color: C.textDim }} />
          <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>No students found</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((s, i) => {
            const pct = attendancePct(s);
            const fee = feeChip(s);
            return (
              <motion.button key={s.id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 9) * 0.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedId(s.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border text-left"
                style={{ background: "#fff", borderColor: C.border }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                  style={{ background: `${RC}12`, color: RC }}>{s.roll}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                  <div className="text-[9px]" style={{ color: C.textMuted }}>{s.guardianName}</div>
                </div>
                <div className="hidden sm:flex flex-col items-end gap-0.5 w-20 shrink-0">
                  <span className="text-[9px] font-black" style={{ color: attColor(pct) }}>{pct}% att</span>
                  <div className="w-full h-1.5 rounded-full" style={{ background: `${C.navy}08` }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: attColor(pct) }} />
                  </div>
                </div>
                <span className="text-[9px] font-black px-2 py-0.5 rounded-lg shrink-0"
                  style={{ background: `${fee.color}12`, color: fee.color }}>{fee.label}</span>
                {s.feeWaiver && (
                  <Gift size={11} className="shrink-0" style={{ color: C.success }} />
                )}
                <ChevronRight size={14} className="shrink-0" style={{ color: C.textDim }} />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Attendance Ring (SVG donut)
// ─────────────────────────────────────────────────────────────────────────────
function AttRing({ pct, size = 52 }: { pct: number; size?: number }) {
  const r   = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const col  = attColor(pct);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={`${col}18`} strokeWidth={6} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={col} strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct / 100)}
        style={{ transition: "stroke-dashoffset 0.6s ease" }} />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Attendance Tab
// ─────────────────────────────────────────────────────────────────────────────
function AttendanceTab({ session, students, teachers, onUpdate }: {
  session: Session; students: Student[]; teachers: Teacher[];
  onUpdate: (updated: Student[]) => void;
}) {
  const { myClass, mySS } = useMyClass(session, students, teachers);

  // null = not yet touched, true = present, false = absent
  const [marks,   setMarks]   = useState<Record<string, boolean | null>>(() => {
    const init: Record<string, boolean | null> = {};
    mySS.forEach(s => { init[s.id] = s.attendance[0] ?? null; });
    return init;
  });
  const [saved,   setSaved]   = useState(false);
  const [view,    setView]    = useState<"take" | "history">("take");
  const [sortBy,  setSortBy]  = useState<"roll" | "name" | "pct">("roll");
  const [saveAnim, setSaveAnim] = useState(false);

  const toggle = (id: string) => {
    setMarks(p => ({ ...p, [id]: p[id] === false ? true : false }));
    setSaved(false);
  };
  const markAll = (v: boolean) => {
    const n: Record<string, boolean | null> = {};
    mySS.forEach(s => { n[s.id] = v; });
    setMarks(n); setSaved(false);
  };

  const save = () => {
    const updated = students.map(s => {
      if (s.cls !== myClass?.cls || s.section !== myClass?.section) return s;
      const m = marks[s.id];
      if (m === null) return s;
      const att = [...s.attendance]; att[0] = m;
      return { ...s, attendance: att };
    });
    onUpdate(updated);
    setSaved(true);
    setSaveAnim(true);
    setTimeout(() => setSaveAnim(false), 1800);
  };

  const total   = mySS.length;
  const present = mySS.filter(s => marks[s.id] === true).length;
  const absent  = mySS.filter(s => marks[s.id] === false).length;
  const unmarked = total - present - absent;
  const pctDone = total ? Math.round(((present + absent) / total) * 100) : 0;

  const today   = new Date();
  const todayStr = today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const sortedHistory = [...mySS].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "pct")  return attendancePct(a) - attendancePct(b);
    return a.roll - b.roll;
  });

  return (
    <div className="space-y-5">

      {/* ── Header + tab toggle ── */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Attendance</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            Class {myClass?.cls ?? "–"}-{myClass?.section ?? "–"} · {total} students
          </p>
        </div>
        <div className="flex rounded-xl overflow-hidden shrink-0"
          style={{ border: `1.5px solid ${C.border}` }}>
          {(["take", "history"] as const).map((v, i) => (
            <button key={v} onClick={() => setView(v)}
              className="px-3.5 py-2 text-[10px] font-black transition-colors"
              style={{
                background:  view === v ? RC : "#fff",
                color:       view === v ? "#fff" : C.textMuted,
                borderRight: i === 0 ? `1px solid ${C.border}` : undefined,
              }}>
              {v === "take" ? "Take Attendance" : "History"}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          TAKE ATTENDANCE VIEW
      ══════════════════════════════════════════════════════ */}
      {view === "take" && (
        <div className="space-y-4">

          {/* Date + live counters */}
          <div className="rounded-2xl p-4"
            style={{ background: `linear-gradient(135deg, ${RC}12 0%, ${RC}06 100%)`, border: `1.5px solid ${RC}25` }}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="text-[13px] font-black" style={{ color: C.navy }}>{todayStr}</div>
                <div className="text-[10px] mt-0.5 font-bold" style={{ color: C.textMuted }}>
                  {unmarked > 0 ? `${unmarked} not yet marked` : "All students marked"}
                </div>
              </div>
              {/* Live stat pills */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                  style={{ background: `${C.success}18`, border: `1px solid ${C.success}30` }}>
                  <div className="w-2 h-2 rounded-full" style={{ background: C.success }} />
                  <span className="text-[11px] font-black" style={{ color: C.success }}>
                    {present} Present
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                  style={{ background: `${C.error}12`, border: `1px solid ${C.error}25` }}>
                  <div className="w-2 h-2 rounded-full" style={{ background: C.error }} />
                  <span className="text-[11px] font-black" style={{ color: C.error }}>
                    {absent} Absent
                  </span>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-black uppercase tracking-widest"
                  style={{ color: C.textDim }}>
                  {pctDone}% marked
                </span>
                <span className="text-[9px]" style={{ color: C.textDim }}>
                  {present + absent}/{total}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: `${C.navy}10` }}>
                <motion.div className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${RC}, ${C.success})` }}
                  animate={{ width: `${pctDone}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              </div>
            </div>
          </div>

          {/* Bulk action bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[9px] font-black uppercase tracking-widest mr-1" style={{ color: C.textDim }}>
              Mark all:
            </span>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
              onClick={() => markAll(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-black"
              style={{ background: `${C.success}12`, color: C.success, border: `1px solid ${C.success}30` }}>
              <CheckCircle size={12} /> All Present
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
              onClick={() => markAll(false)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-black"
              style={{ background: `${C.error}10`, color: C.error, border: `1px solid ${C.error}25` }}>
              <X size={12} /> All Absent
            </motion.button>
            {(present + absent) > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                onClick={() => { setMarks(p => { const n = { ...p }; mySS.forEach(s => { n[s.id] = null; }); return n; }); setSaved(false); }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-black ml-auto"
                style={{ background: `${C.navy}06`, color: C.textMuted }}>
                Reset
              </motion.button>
            )}
          </div>

          {/* Student card grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {mySS.map((s, i) => {
              const state = marks[s.id]; // null | true | false
              const isPresent = state === true;
              const isAbsent  = state === false;
              const isPending = state === null;

              const cardBg    = isPresent ? `${C.success}10`
                              : isAbsent  ? `${C.error}08`
                              : "#fff";
              const cardBorder = isPresent ? `${C.success}45`
                               : isAbsent  ? `${C.error}35`
                               : C.border;
              const nameColor  = isPresent ? C.success
                               : isAbsent  ? C.error
                               : C.navy;

              return (
                <motion.button key={s.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 12) * 0.03 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => toggle(s.id)}
                  className="relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border text-center"
                  style={{
                    background:  cardBg,
                    borderColor: cardBorder,
                    borderWidth:  isPending ? "1px" : "2px",
                    cursor: "pointer",
                    transition: "background 0.25s, border-color 0.25s",
                  }}>

                  {/* Status icon — top right */}
                  <AnimatePresence>
                    {!isPending && (
                      <motion.div
                        key={String(isPresent)}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: isPresent ? C.success : C.error }}>
                        {isPresent
                          ? <CheckCircle size={11} color="#fff" />
                          : <X size={11} color="#fff" />}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-[15px] font-black shrink-0"
                    style={{
                      background: isPending ? `${RC}12`
                                : isPresent ? `${C.success}18`
                                : `${C.error}12`,
                      color: isPending ? RC : isPresent ? C.success : C.error,
                      transition: "background 0.25s, color 0.25s",
                    }}>
                    {s.name.charAt(0)}
                  </div>

                  {/* Name */}
                  <div className="w-full min-w-0">
                    <div className="text-[10px] font-black truncate"
                      style={{ color: nameColor, transition: "color 0.25s" }}>
                      {s.name.split(" ")[0]}
                    </div>
                    <div className="text-[8px] font-bold" style={{ color: C.textDim }}>
                      Roll {s.roll}
                    </div>
                  </div>

                  {/* Status label */}
                  <div className="text-[9px] font-black px-2.5 py-1 rounded-lg w-full"
                    style={{
                      background: isPending ? `${C.navy}06`
                                : isPresent ? `${C.success}15`
                                : `${C.error}12`,
                      color: isPending ? C.textDim : isPresent ? C.success : C.error,
                      transition: "background 0.25s, color 0.25s",
                    }}>
                    {isPending ? "Tap to mark" : isPresent ? "Present" : "Absent"}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Save button */}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={save}
            disabled={unmarked === total}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl text-[13px] font-black relative overflow-hidden"
            style={{
              background:  saved ? `${C.success}12`
                         : unmarked === total ? `${C.navy}08`
                         : RC,
              color:       saved ? C.success
                         : unmarked === total ? C.textMuted
                         : "#fff",
              border:      saved ? `2px solid ${C.success}35` : "none",
              boxShadow:   (!saved && unmarked < total) ? `0 6px 20px ${RC}40` : "none",
              cursor:      unmarked === total ? "not-allowed" : "pointer",
            }}>
            <AnimatePresence mode="wait">
              {saveAnim ? (
                <motion.span key="ok"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-2">
                  <CheckCircle size={16} /> Attendance Saved!
                </motion.span>
              ) : (
                <motion.span key="save"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex items-center gap-2">
                  <UserCheck size={16} />
                  {unmarked === total ? "Mark students first" : `Save Attendance · ${present}P / ${absent}A`}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          30-DAY HISTORY VIEW
      ══════════════════════════════════════════════════════ */}
      {view === "history" && (
        <div className="space-y-4">

          {/* Sort bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textDim }}>
              Sort:
            </span>
            {([
              { key: "roll",  label: "Roll No." },
              { key: "name",  label: "Name"     },
              { key: "pct",   label: "Lowest %" },
            ] as const).map(opt => (
              <button key={opt.key} onClick={() => setSortBy(opt.key)}
                className="px-3 py-1.5 rounded-xl text-[9px] font-black transition-all"
                style={{
                  background: sortBy === opt.key ? RC : `${C.navy}06`,
                  color:      sortBy === opt.key ? "#fff" : C.textMuted,
                }}>
                {opt.label}
              </button>
            ))}

            {/* Legend */}
            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ background: `${C.success}80` }} />
                <span className="text-[8px] font-bold" style={{ color: C.textDim }}>Present</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ background: `${C.error}55` }} />
                <span className="text-[8px] font-bold" style={{ color: C.textDim }}>Absent</span>
              </div>
            </div>
          </div>

          {/* Class summary ring row */}
          <div className="grid grid-cols-3 gap-3 px-1">
            {(() => {
              const classAvg = mySS.length
                ? Math.round(mySS.reduce((a, s) => a + attendancePct(s), 0) / mySS.length) : 0;
              const low  = mySS.filter(s => attendancePct(s) < 75).length;
              const good = mySS.filter(s => attendancePct(s) >= 90).length;
              return [
                { label: "Class Avg",    val: `${classAvg}%`, sub: "30-day average",      color: attColor(classAvg) },
                { label: "Below 75%",    val: low,            sub: "need attention",        color: low ? C.error : C.success  },
                { label: "Above 90%",    val: good,           sub: "excellent attendance", color: good ? C.success : C.textDim },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border p-3 text-center"
                  style={{ background: "#fff", borderColor: C.border }}>
                  <div className="text-[18px] font-black" style={{ color: s.color }}>{s.val}</div>
                  <div className="text-[9px] font-black mt-0.5" style={{ color: C.textSub }}>{s.label}</div>
                  <div className="text-[8px] mt-0.5" style={{ color: C.textDim }}>{s.sub}</div>
                </div>
              ));
            })()}
          </div>

          {/* Per-student cards */}
          <div className="space-y-2.5">
            {sortedHistory.map((s, i) => {
              const pct      = attendancePct(s);
              const daysPres = s.attendance.filter(Boolean).length;
              const streak   = (() => {
                let count = 0;
                for (let d = 0; d < s.attendance.length; d++) {
                  if (s.attendance[d]) count++; else break;
                }
                return count;
              })();

              return (
                <motion.div key={s.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 12) * 0.03 }}
                  className="rounded-2xl border p-4"
                  style={{
                    background:  "#fff",
                    borderColor: pct < 75 ? `${C.error}40` : C.border,
                    borderWidth: pct < 75 ? 2 : 1,
                  }}>

                  {/* Top row */}
                  <div className="flex items-center gap-3 mb-3">
                    {/* Ring */}
                    <div className="relative shrink-0" style={{ width: 52, height: 52 }}>
                      <AttRing pct={pct} size={52} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-black" style={{ color: attColor(pct) }}>
                          {pct}%
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-black truncate" style={{ color: C.navy }}>
                          {s.name}
                        </span>
                        {pct < 75 && (
                          <span className="flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: `${C.error}12`, color: C.error }}>
                            <AlertTriangle size={8} /> Low
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[9px]" style={{ color: C.textMuted }}>
                          Roll {s.roll} · {daysPres}/30 days
                        </span>
                        {streak >= 5 && (
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full"
                            style={{ background: `${C.success}12`, color: C.success }}>
                            🔥 {streak}-day streak
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Absent count badge */}
                    <div className="shrink-0 text-right">
                      <div className="text-[13px] font-black"
                        style={{ color: (30 - daysPres) > 5 ? C.error : C.textDim }}>
                        {30 - daysPres}
                      </div>
                      <div className="text-[8px]" style={{ color: C.textDim }}>absent</div>
                    </div>
                  </div>

                  {/* Day strip — newest on right */}
                  <div className="space-y-1">
                    <div className="text-[8px] font-black uppercase tracking-widest"
                      style={{ color: C.textDim }}>Last 30 days</div>
                    <div className="flex gap-[3px]">
                      {s.attendance.map((p, di) => (
                        <div key={di}
                          title={`Day ${di + 1}: ${p ? "Present" : "Absent"}`}
                          className="flex-1 h-4 rounded-sm transition-all"
                          style={{
                            background: p ? C.success : C.error,
                            opacity:    p ? 0.75 : 0.45,
                            minWidth:   4,
                          }} />
                      ))}
                    </div>
                    {/* Day numbers below - show every 5th */}
                    <div className="flex justify-between px-px">
                      {[1, 6, 11, 16, 21, 26, 30].map(d => (
                        <span key={d} className="text-[7px]" style={{ color: C.textDim }}>{d}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Results Tab (view-only for class teacher)
// ─────────────────────────────────────────────────────────────────────────────
function ResultsTab({ session, students, teachers }: {
  session: Session; students: Student[]; teachers: Teacher[];
}) {
  const { myClass, mySS } = useMyClass(session, students, teachers);
  const [expanded, setExpanded] = useState<string | null>(null);

  const exams = [
    { key: "ct1",        label: "CT-1",        field: "ct1"        as const, pubField: "ct1Published"        as const, out: 30  },
    { key: "halfYearly", label: "Half-Yearly",  field: "halfYearly" as const, pubField: "halfYearlyPublished" as const, out: 100 },
    { key: "final",      label: "Final Exam",   field: "final"      as const, pubField: "finalPublished"      as const, out: 100 },
  ];

  const published = exams.filter(e => mySS.some(s => s[e.pubField]));

  function gradeColor(pct: number) {
    if (pct >= 80) return C.success;
    if (pct >= 60) return RC;
    if (pct >= 40) return C.amber;
    return C.error;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Results</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          Class {myClass?.cls}-{myClass?.section} · published results
        </p>
      </div>

      {published.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border" style={{ background: "#fff", borderColor: C.border }}>
          <BarChart3 size={28} className="mx-auto mb-3" style={{ color: C.textDim }} />
          <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>No results published yet</div>
        </div>
      ) : (
        <div className="space-y-4">
          {published.map(exam => {
            const ss = mySS.filter(s => s[exam.pubField]);
            const avg = ss.length
              ? Math.round(ss.reduce((a, s) => a + (s[exam.field] ?? 0), 0) / ss.length) : 0;
            const avgPct = Math.round((avg / exam.out) * 100);
            const isOpen = expanded === exam.key;

            return (
              <div key={exam.key} className="rounded-2xl border overflow-hidden"
                style={{ background: "#fff", borderColor: isOpen ? RC : C.border }}>

                {/* Header */}
                <button onClick={() => setExpanded(isOpen ? null : exam.key)}
                  className="w-full flex items-center gap-4 px-4 py-3.5 text-left"
                  style={{ background: isOpen ? `${RC}05` : "#fff" }}>
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${RC}12`, color: RC }}>
                    <Award size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-black" style={{ color: C.navy }}>{exam.label}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
                      {ss.length} students · avg {avg}/{exam.out} · out of {exam.out}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[16px] font-black" style={{ color: gradeColor(avgPct) }}>{avgPct}%</div>
                    <div className="text-[9px]" style={{ color: C.textDim }}>class avg</div>
                  </div>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.18 }}
                    style={{ color: C.textDim }}>
                    <ChevronDown size={14} />
                  </motion.div>
                </button>

                {/* Student rows */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div key="rows"
                      initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                      transition={{ duration: 0.22 }} style={{ overflow: "hidden" }}>
                      <div style={{ borderTop: `1px solid ${C.border}` }}>
                        {/* Col headers */}
                        <div className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2 gap-3"
                          style={{ background: `${C.navy}04`, borderBottom: `1px solid ${C.border}` }}>
                          <span className="w-7 text-[7px] font-black uppercase tracking-widest text-center"
                            style={{ color: C.textMuted }}>#</span>
                          <span className="text-[7px] font-black uppercase tracking-widest"
                            style={{ color: C.textMuted }}>Student</span>
                          <span className="w-20 text-center text-[7px] font-black uppercase tracking-widest"
                            style={{ color: C.textMuted }}>Marks</span>
                          <span className="w-12 text-center text-[7px] font-black uppercase tracking-widest"
                            style={{ color: C.textMuted }}>Grade</span>
                        </div>
                        {ss.sort((a, b) => (b[exam.field] ?? 0) - (a[exam.field] ?? 0)).map((s, si) => {
                          const mark = s[exam.field] ?? 0;
                          const pct  = Math.round((mark / exam.out) * 100);
                          return (
                            <div key={s.id}
                              className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-2.5 gap-3"
                              style={{
                                borderBottom: si < ss.length - 1 ? `1px solid ${C.border}` : undefined,
                                background:   si % 2 === 0 ? "#fff" : `${C.navy}012`,
                              }}>
                              <div className="w-7 text-center">
                                <span className="text-[9px] font-black" style={{ color: C.textDim }}>{s.roll}</span>
                              </div>
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                                  style={{ background: `${RC}14`, color: RC }}>{s.name.charAt(0)}</div>
                                <span className="text-[10px] font-black truncate" style={{ color: C.navy }}>{s.name}</span>
                              </div>
                              <div className="w-20 text-center text-[12px] font-black"
                                style={{ color: gradeColor(pct) }}>
                                {mark}<span className="text-[9px] font-bold" style={{ color: C.textDim }}>/{exam.out}</span>
                              </div>
                              <div className="w-12 flex items-center justify-center">
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                                  style={{ background: gradeColor(pct) + "18", color: gradeColor(pct) }}>
                                  {getGrade(mark, exam.out)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard shell
// ─────────────────────────────────────────────────────────────────────────────
const TABS = [
  { key: "overview",    label: "Overview",    icon: <LayoutDashboard size={17}/>, desc: "Class summary"       },
  { key: "students",    label: "Students",    icon: <Users size={17}/>,           desc: "All class students"  },
  { key: "attendance",  label: "Attendance",  icon: <UserCheck size={17}/>,       desc: "Take & view records" },
  { key: "results",     label: "Results",     icon: <BarChart3 size={17}/>,       desc: "Published marks"     },
  { key: "notices",     label: "Notices",     icon: <Bell size={17}/>,            desc: "School notices"      },
  { key: "profile",     label: "Profile",     icon: <User size={17}/>,            desc: "My account"          },
];

export default function ClassTeacherDashboard() {
  const { students, teachers, notices, setStudents, setNotices } = useDashboardData();

  return (
    <DashboardLayout
      currentRole="class_teacher"
      roleColor={RC}
      roleLabelEn="Class Teacher"
      roleLabelBn="শ্রেণি শিক্ষক"
      tabs={TABS}
      getNotifications={(session) => {
        const me      = teachers.find(t => t.name === session.name) ?? teachers[0];
        const myClass = me?.classTeacherOf;
        const mySS    = myClass
          ? students.filter(s => s.cls === myClass.cls && s.section === myClass.section)
          : [];
        return buildClassTeacherNotifications(mySS, notices, session.isExaminer ?? false);
      }}
      renderTab={(tab, session, onTabChange) => {
        const updateStudents = (updated: Student[]) =>
          setStudents(students.map(s => updated.find((u: Student) => u.id === s.id) ?? s));

        if (tab === "overview")   return <OverviewTab    session={session} students={students} teachers={teachers} onTabChange={onTabChange} />;
        if (tab === "students")   return <StudentsTab    session={session} students={students} teachers={teachers} />;
        if (tab === "attendance") return <AttendanceTab  session={session} students={students} teachers={teachers} onUpdate={updateStudents} />;
        if (tab === "results")    return <ResultsTab     session={session} students={students} teachers={teachers} />;
        if (tab === "notices")    return <NoticesTab     notices={notices} onUpdate={setNotices} viewOnly />;
        if (tab === "profile")    return <ProfileTab     session={session} roleColor={RC} />;
        return null;
      }}
    />
  );
}
