// components/dashboard/shared/StudentPanelTabs.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle, AlertTriangle, Clock, Bell,
  BookOpen, ChevronLeft, ChevronRight, Award,
  GraduationCap, User, ClipboardList, BarChart3,
  UserCheck, Calendar, TrendingUp, Phone,
  CreditCard, Banknote, BadgeCheck, XCircle,
} from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Student, Teacher, Notice,
  attendancePct, getGrade,
  getMonthlyAttendance, getAcademicMonths,
  getSubjectTeachers, getClassTeacher,
} from "@/lib/data/schoolData";

// ─── Design tokens ─────────────────────────────────────────────────────────────

const card = {
  background:   "#fff",
  borderRadius: 16,
  border:       `1px solid ${C.border}`,
  boxShadow:    "0 1px 6px rgba(11,31,58,0.06)",
} as const;

// ─── Colour maps ───────────────────────────────────────────────────────────────

const SUBJ_COLOR: Record<string, string> = {
  "Bangla":            "#EC4899",
  "English":           "#3B82F6",
  "Mathematics":       "#8B5CF6",
  "Science":           "#10B981",
  "Social Studies":    "#F59E0B",
  "Physics":           "#06B6D4",
  "Chemistry":         "#EF4444",
  "ICT":               "#6366F1",
  "Religion":          "#84CC16",
  "Physical Education":"#F97316",
  "Home Science":      "#D946EF",
  "Agriculture":       "#65A30D",
};

const GRADE_COLOR: Record<string, string> = {
  "A+": "#10B981", "A": "#3B82F6", "A-": "#6366F1",
  "B":  "#F59E0B", "C": "#F97316", "D":  "#EF4444", "F": "#DC2626",
};

// ─── Routine / Assignment helpers ──────────────────────────────────────────────

const BD_DAYS   = ["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday"];
const BD_DAYS_S = ["SAT","SUN","MON","TUE","WED","THU"];
const PERIODS   = [
  { time: "8:00–8:45",   isBreak: false },
  { time: "8:45–9:30",   isBreak: false },
  { time: "9:30–10:15",  isBreak: false },
  { time: "Recess",      isBreak: true  },
  { time: "10:30–11:15", isBreak: false },
  { time: "11:15–12:00", isBreak: false },
  { time: "12:00–12:45", isBreak: false },
  { time: "12:45–1:30",  isBreak: false },
];

function buildSubjectTeacherMap(teachers: Teacher[], student: Student): Record<string, string> {
  const map: Record<string, string> = {};
  getSubjectTeachers(teachers, student.cls, student.section).forEach(t =>
    t.classAssignments
      .filter(a => a.cls === student.cls && a.section === student.section)
      .forEach(a => { map[a.subject] = t.name; }),
  );
  return map;
}

function buildRoutine(teachers: Teacher[], student: Student): (string | null)[][] {
  const map   = buildSubjectTeacherMap(teachers, student);
  const subjs = Object.keys(map);
  if (!subjs.length) return BD_DAYS.map(() => PERIODS.map(() => null));

  const n          = parseInt(student.id.slice(1));
  const classPeriods = PERIODS.filter(p => !p.isBreak).length; // 7 non-break periods

  return BD_DAYS.map((_, di) => {
    // Deterministic shuffle of subjects for this day — each subject appears at most once per day,
    // then cycles if there are fewer subjects than periods.
    const pool = [...subjs];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = ((n * 7 + di * 17 + i * 13) % (i + 1) + (i + 1)) % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // Fill periods: cycle through shuffled pool so every period gets a subject
    let pi2 = 0;
    return PERIODS.map(({ isBreak }) => {
      if (isBreak) return null;
      const subj = pool[pi2 % pool.length];
      pi2++;
      return subj ?? null;
    });
  });
}

interface Assignment {
  id: string; subject: string; title: string;
  teacher: string; givenDate: string; dueDate: string;
  status: "submitted" | "pending" | "late";
}

const ASSIGN_TITLES: Record<string, string[]> = {
  "Bangla":            ["Essay on Mother Language Day","Poem analysis & summary","Paragraph on village life"],
  "English":           ["Letter to your headmaster","Paragraph on environment","Story writing task"],
  "Mathematics":       ["Chapter 3 exercise problems","Geometry construction set","Algebra worksheet"],
  "Science":           ["Lab report — seed germination","Chapter 5 questions","Solar system diagram"],
  "Social Studies":    ["Map work — Bangladesh districts","Freedom fighters project","Chapter 4 review"],
  "Physics":           ["Optics numerical problems","Chapter 6 practice sheet","Experiment report"],
  "Chemistry":         ["Acid-base reactions worksheet","Periodic table quiz","Chapter 7 exercises"],
  "ICT":               ["HTML page design project","Spreadsheet task","Presentation on AI"],
  "Religion":          ["Hadith memorisation task","Essay on honesty","Chapter 3 review"],
  "Physical Education":["Fitness log report","Game rules essay","Exercise chart"],
  "Home Science":      ["Recipe write-up","Nutrition chart","Chapter 4 questions"],
  "Agriculture":       ["Crop rotation diagram","Fertiliser types essay","Field visit report"],
};

function buildAssignments(teachers: Teacher[], student: Student): Assignment[] {
  const map  = buildSubjectTeacherMap(teachers, student);
  const n    = parseInt(student.id.slice(1));
  const base = new Date(2026, 4, 1);
  const list: Assignment[] = [];
  Object.entries(map).forEach(([subj, teacher], si) => {
    const topics = ASSIGN_TITLES[subj] ?? ["Chapter review","Practice worksheet"];
    topics.forEach((_, ti) => {
      const s1     = ((n * 5 + si * 9 + ti * 7) % 100 + 100) % 100;
      const s2     = ((n * 7 + si * 3 + ti * 11) % topics.length + topics.length) % topics.length;
      const given  = new Date(base); given.setDate(given.getDate() - (s1 % 20 + 1));
      const due    = new Date(given); due.setDate(due.getDate() + ((n + si) % 5 + 3));
      list.push({
        id: `${student.id}-${si}-${ti}`, subject: subj, title: topics[s2], teacher,
        givenDate: given.toISOString().slice(0, 10),
        dueDate:   due.toISOString().slice(0, 10),
        status: s1 < 55 ? "submitted" : s1 < 78 ? "pending" : "late",
      });
    });
  });
  return list.slice(0, 10);
}

// ─── Micro components ──────────────────────────────────────────────────────────

function SectionLabel({ icon, label, right }: { icon: React.ReactNode; label: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-1.5">
        <span style={{ color: C.textMuted }}>{icon}</span>
        <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
          {label}
        </span>
      </div>
      {right}
    </div>
  );
}

function StatCard({ value, label, color, sub }: { value: string | number; label: string; color: string; sub?: string }) {
  return (
    <div className="rounded-2xl p-4 text-center flex flex-col items-center justify-center gap-0.5"
      style={{ ...card }}>
      <div className="text-[26px] sm:text-[30px] font-black leading-none" style={{ color }}>{value}</div>
      <div className="text-[10px] font-bold mt-1.5" style={{ color: C.textSub }}>{label}</div>
      {sub && <div className="text-[8px] mt-0.5" style={{ color: C.textDim }}>{sub}</div>}
    </div>
  );
}

function AlertCard({ icon, title, body, color }: { icon: React.ReactNode; title: string; body: string; color: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl border"
      style={{ background: `${color}06`, borderColor: `${color}28`, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `${color}15`, color }}>
        {icon}
      </div>
      <div>
        <div className="text-[11px] font-black" style={{ color }}>{title}</div>
        <div className="text-[9px] mt-0.5 leading-relaxed" style={{ color: C.textMuted }}>{body}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── OVERVIEW ──────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedOverview({
  student, teachers, notices, roleColor, isGuardian = false, onTabChange,
}: {
  student: Student; teachers: Teacher[]; notices: Notice[];
  roleColor: string; isGuardian?: boolean; onTabChange: (t: string) => void;
}) {
  const pct      = attendancePct(student);
  const present  = student.attendance.filter(Boolean).length;
  const ct1G     = student.ct1 !== null && student.ct1Published   ? getGrade(student.ct1, 30)        : null;
  const hyG      = student.halfYearly !== null && student.halfYearlyPublished ? getGrade(student.halfYearly, 100) : null;
  const ct       = getClassTeacher(teachers, student.cls, student.section);
  const urgentN  = notices.filter(n => n.urgent && (
    n.targetRoles.includes(isGuardian ? "guardians" : "students") ||
    n.targetRoles.includes("all staff")
  ));

  return (
    <div className="space-y-4">

      {/* ── Identity card ── */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${roleColor} 0%, ${C.navy} 100%)`, color: "#fff",
                 boxShadow: `0 6px 24px ${roleColor}30` }}>
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: `radial-gradient(#fff 1.5px, transparent 1.5px)`, backgroundSize: "24px 24px" }} />

        <div className="relative p-5 sm:p-6">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[26px] font-black shrink-0"
              style={{ background: "rgba(255,255,255,0.18)", border: "2px solid rgba(255,255,255,0.28)" }}>
              {student.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              {isGuardian && (
                <div className="text-[8px] font-black uppercase tracking-[0.22em] opacity-55 mb-0.5">Your Ward</div>
              )}
              <div className="text-[19px] sm:text-[22px] font-black leading-snug truncate"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif" }}>
                {student.name}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[`Class ${student.cls} – ${student.section}`, `Roll ${student.roll}`, ct ? `CT: ${ct.name}` : null]
                  .filter(Boolean).map(chip => (
                    <span key={chip as string}
                      className="text-[9px] font-bold px-2.5 py-0.5 rounded-full"
                      style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.22)" }}>
                      {chip}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          {/* Stat strip */}
          <div className="grid grid-cols-3 gap-2 mt-5">
            {[
              { label: "Attendance",  val: `${pct}%`,       col: pct < 75 ? "#FCA5A5" : "#6EE7B7" },
              { label: "CT-1",        val: ct1G ?? "—",     col: "#FCD34D" },
              { label: "Half-Yearly", val: hyG  ?? "—",     col: "#93C5FD" },
            ].map(s => (
              <div key={s.label} className="rounded-2xl py-3 px-2 text-center"
                style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.14)" }}>
                <div className="text-[20px] font-black leading-none" style={{ color: s.col }}>{s.val}</div>
                <div className="text-[8px] font-bold opacity-60 mt-1.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Alert cards ── */}
      {(pct < 75 || student.feeStatus !== "paid" || urgentN.length > 0) && (
        <div className="space-y-2">
          {pct < 75 && (
            <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
              <AlertCard icon={<AlertTriangle size={14} />} color={C.error}
                title={`Attendance Warning — ${pct}% (minimum 75%)`}
                body={`${present} present · ${30 - present} absent out of 30 working days`} />
            </motion.div>
          )}
          {student.feeStatus !== "paid" && (
            <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 }}>
              <AlertCard icon={<Clock size={14} />} color={C.amber}
                title={`Fee Due: ৳${student.feeDue.toLocaleString()}`}
                body="Please visit the accounts office to clear outstanding fees" />
            </motion.div>
          )}
          {urgentN.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.06 + i * 0.03 }}>
              <AlertCard icon={<Bell size={14} />} color={roleColor}
                title={n.title} body={n.content.slice(0, 90) + "…"} />
            </motion.div>
          ))}
        </div>
      )}

      {/* ── 3 summary stat cards ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        className="grid grid-cols-3 gap-3">
        <StatCard value={`${pct}%`}  label="Attendance"
          color={pct < 75 ? C.error : "#06B6D4"}
          sub={`${present} / 30 days`} />
        <StatCard value={ct1G ?? "—"} label="CT-1"
          color={ct1G ? (GRADE_COLOR[ct1G] ?? C.navy) : C.textDim}
          sub={student.ct1Published && student.ct1 !== null ? `${student.ct1}/30` : "Pending"} />
        <StatCard value={hyG ?? "—"} label="Half-Yearly"
          color={hyG ? (GRADE_COLOR[hyG] ?? C.navy) : C.textDim}
          sub={student.halfYearlyPublished && student.halfYearly !== null ? `${student.halfYearly}/100` : "Pending"} />
      </motion.div>

      {/* ── Fee card ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
        className="rounded-2xl flex items-center gap-3 p-4"
        style={{ ...card, borderLeftWidth: 4, borderLeftColor: student.feeStatus === "paid" ? C.success : C.amber }}>
        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: `${student.feeStatus === "paid" ? C.success : C.amber}15`,
            color:       student.feeStatus === "paid" ? C.success : C.amber,
          }}>
          {student.feeStatus === "paid" ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-black" style={{ color: C.navy }}>
            Fee Status:{" "}
            <span className="capitalize"
              style={{ color: student.feeStatus === "paid" ? C.success : C.amber }}>
              {student.feeStatus}
            </span>
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
            {student.feeStatus === "paid"
              ? "All fees cleared — no dues outstanding"
              : `৳${student.feeDue.toLocaleString()} outstanding · please contact the accounts office`}
          </div>
        </div>
      </motion.div>

      {/* ── Info cards row ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
        className="grid sm:grid-cols-2 gap-3">
        {/* Class teacher */}
        <div className="rounded-2xl p-4 flex items-center gap-3" style={card}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}14`, color: roleColor }}>
            <GraduationCap size={18} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
              Class Teacher
            </div>
            <div className="text-[13px] font-black truncate" style={{ color: C.navy }}>
              {ct?.name ?? "—"}
            </div>
            {ct?.qualification && (
              <div className="text-[9px] truncate" style={{ color: C.textMuted }}>{ct.qualification}</div>
            )}
          </div>
        </div>

        {/* Guardian */}
        <div className="rounded-2xl p-4 flex items-center gap-3" style={card}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}14`, color: roleColor }}>
            <User size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
              Guardian
            </div>
            <div className="text-[13px] font-black truncate" style={{ color: C.navy }}>
              {student.guardianName}
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <Phone size={8} style={{ color: C.textDim }} />
              <span className="text-[9px]" style={{ color: C.textMuted }}>{student.guardianPhone}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Quick nav tiles ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <p className="text-[9px] font-black uppercase tracking-widest mb-3" style={{ color: C.textMuted }}>
          Quick Access
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Attendance",  tab: "attendance",  color: "#06B6D4",  icon: <UserCheck size={18} />,    desc: "Month-wise record" },
            { label: "Subjects",    tab: "subjects",    color: roleColor,  icon: <BookOpen size={18} />,     desc: "Teachers & routine" },
            { label: "Assignments", tab: "assignments", color: C.amber,    icon: <ClipboardList size={18} />,desc: "Tasks & status" },
            { label: "Results",     tab: "results",     color: C.success,  icon: <BarChart3 size={18} />,    desc: "Exam marks" },
          ].map((a, i) => (
            <motion.button key={a.tab}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.22 + i * 0.04 }}
              onClick={() => onTabChange(a.tab)}
              whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
              className="flex flex-col items-center gap-3 p-4 rounded-2xl text-center"
              style={{ ...card }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: `${a.color}14`, color: a.color }}>{a.icon}</div>
              <div>
                <div className="text-[12px] font-black" style={{ color: C.navy }}>{a.label}</div>
                <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>{a.desc}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── ATTENDANCE ────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedAttendance({ student, roleColor }: { student: Student; roleColor: string }) {
  const allMonths = getAcademicMonths(parseInt(student.admissionYear));
  const [idx, setIdx] = useState(allMonths.length - 1);
  const sel      = allMonths[idx];
  const data     = getMonthlyAttendance(student, sel.year, sel.month);
  const overall  = attendancePct(student);
  const totalP   = student.attendance.filter(Boolean).length;
  const totalA   = 30 - totalP;
  const monthPct = data.workingDays > 0 ? Math.round((data.presentCount / data.workingDays) * 100) : 0;
  const monthA   = data.workingDays - data.presentCount;
  const DOW      = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  return (
    <div className="space-y-4">

      {/* ── Page header ── */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Attendance</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          Month-wise record · {student.name}
        </p>
      </div>

      {/* ── Top stat cards ── */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard value={`${overall}%`} label="Overall"
          color={overall < 75 ? C.error : roleColor}
          sub="all time" />
        <StatCard value={totalP} label="Present"
          color={C.success} sub="days" />
        <StatCard value={totalA} label="Absent"
          color={C.error} sub="days" />
      </div>

      {/* ── Low attendance warning ── */}
      {overall < 75 && (
        <AlertCard icon={<AlertTriangle size={14} />} color={C.error}
          title={`Attendance ${overall}% — below minimum 75%`}
          body="Contact your class teacher immediately to discuss attendance improvement" />
      )}

      {/* ── Month calendar card ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-4 sm:p-5" style={card}>

        {/* Month header */}
        <div className="flex items-center justify-between mb-4">
          <button disabled={idx === 0} onClick={() => setIdx(i => i - 1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-25 active:scale-95"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <ChevronLeft size={16} />
          </button>

          <div className="text-center">
            <div className="text-[15px] font-black" style={{ color: C.navy }}>{data.monthLabel}</div>
            <div className="text-[10px] mt-0.5 flex items-center justify-center gap-2"
              style={{ color: C.textMuted }}>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: roleColor }} />
                {data.presentCount} present
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: C.error }} />
                {monthA} absent
              </span>
            </div>
          </div>

          <button disabled={idx === allMonths.length - 1} onClick={() => setIdx(i => i + 1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-25 active:scale-95"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Month % bar */}
        <div className="mb-5 rounded-xl p-3" style={{ background: `${C.navy}04` }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black" style={{ color: C.textSub }}>
              This month: {data.workingDays} school days
            </span>
            <span className="text-[13px] font-black" style={{ color: monthPct < 75 ? C.error : roleColor }}>
              {monthPct}%
            </span>
          </div>
          <div className="h-2.5 rounded-full" style={{ background: `${C.navy}10` }}>
            <motion.div className="h-full rounded-full"
              initial={{ width: 0 }} animate={{ width: `${monthPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ background: monthPct < 75 ? C.error : roleColor }} />
          </div>
        </div>

        {/* DOW headers */}
        <div className="grid grid-cols-7 gap-1 mb-1.5">
          {DOW.map(d => (
            <div key={d} className="text-center text-[8px] font-black" style={{ color: C.textDim }}>{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        {(() => {
          const firstDow = new Date(data.year, data.month - 1, 1).getDay();
          const cells: Array<boolean | null | "pad"> = [
            ...Array(firstDow).fill("pad") as "pad"[],
            ...data.days,
          ];
          while (cells.length % 7 !== 0) cells.push("pad");
          return (
            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell, ci) => {
                if (cell === "pad") return <div key={ci} className="aspect-square" />;
                const day = ci - firstDow + 1;
                const isHoliday = cell === null;
                const isPresent = cell === true;
                const bg = isHoliday ? `${C.navy}05` : isPresent ? `${roleColor}18` : `${C.error}14`;
                const fg = isHoliday ? C.textDim    : isPresent ? roleColor         : C.error;
                return (
                  <div key={ci}
                    className="aspect-square rounded-lg flex flex-col items-center justify-center gap-0 relative group cursor-default"
                    style={{ background: bg }}>
                    <span className="text-[8px] sm:text-[9px] font-bold" style={{ color: fg }}>{day}</span>
                    {!isHoliday && (
                      <span className="w-1.5 h-1.5 rounded-full mt-0.5"
                        style={{ background: isPresent ? roleColor : C.error }} />
                    )}
                    {/* Tooltip */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:flex
                      text-[7px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap z-10 pointer-events-none"
                      style={{ background: C.navy, color: "#fff" }}>
                      {isHoliday ? "Holiday" : isPresent ? "Present" : "Absent"}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Legend */}
        <div className="flex gap-4 mt-4 flex-wrap">
          {[
            { bg: `${roleColor}18`, dot: roleColor, label: `Present (${data.presentCount})` },
            { bg: `${C.error}14`,   dot: C.error,   label: `Absent (${monthA})` },
            { bg: `${C.navy}05`,    dot: C.textDim, label: "Weekend / Holiday" },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 rounded" style={{ background: l.bg,
                border: `1.5px solid ${l.dot}30` }} />
              <span className="text-[8px] font-bold" style={{ color: C.textMuted }}>{l.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Monthly summary card ── */}
      <div className="rounded-2xl p-4" style={card}>
        <SectionLabel icon={<Calendar size={11} />} label="All Months Summary" />
        <div className="space-y-1">
          {allMonths.map((m, mi) => {
            const d      = getMonthlyAttendance(student, m.year, m.month);
            const p      = d.workingDays > 0 ? Math.round((d.presentCount / d.workingDays) * 100) : 0;
            const active = mi === idx;
            return (
              <button key={mi} onClick={() => setIdx(mi)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
                style={{
                  background: active ? `${roleColor}10` : "transparent",
                  border: `1px solid ${active ? roleColor + "28" : "transparent"}`,
                }}>
                <div className="text-[10px] font-black shrink-0 w-25"
                  style={{ color: active ? roleColor : C.textSub }}>{d.monthLabel}</div>
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
                  <div className="h-full rounded-full transition-all"
                    style={{ width: `${p}%`, background: p < 75 ? C.error : roleColor }} />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[9px] font-black"
                    style={{ color: p < 75 ? C.error : C.success }}>{p}%</span>
                  <span className="text-[8px] hidden sm:inline" style={{ color: C.textDim }}>
                    {d.presentCount}/{d.workingDays}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── SUBJECTS ──────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedSubjects({
  student, teachers, roleColor,
}: { student: Student; teachers: Teacher[]; roleColor: string }) {
  const [view,   setView]   = useState<"subjects" | "routine">("subjects");
  const [dayIdx, setDayIdx] = useState(0);

  const ct      = getClassTeacher(teachers, student.cls, student.section);
  const subjMap = buildSubjectTeacherMap(teachers, student);
  const routine = buildRoutine(teachers, student);

  // Class teacher's subject in this class/section
  const ctSubject = ct?.classAssignments
    .find(a => a.cls === student.cls && a.section === student.section)?.subject ?? null;

  // Other subjects (excluding class teacher's own subject so we don't duplicate)
  const otherSubjects = Object.entries(subjMap).filter(([s]) => s !== ctSubject);

  return (
    <div className="space-y-4">

      {/* ── Page header + view toggle ── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Subjects & Routine</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            Class {student.cls}-{student.section} · {Object.keys(subjMap).length} subjects
          </p>
        </div>
        <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: C.border }}>
          {(["subjects", "routine"] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className="px-4 py-2 text-[10px] font-black transition-all"
              style={{ background: view === v ? roleColor : "#fff", color: view === v ? "#fff" : C.textMuted }}>
              {v === "subjects" ? "Subjects" : "Routine"}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ════════════════════════════════════════
            SUBJECTS VIEW
        ════════════════════════════════════════ */}
        {view === "subjects" && (
          <motion.div key="subjects" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="space-y-3">

            {/* ── Class Teacher card (full-width, prominent) ── */}
            {ct && ctSubject && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl overflow-hidden"
                style={{ ...card, border: `2px solid ${roleColor}40` }}>

                {/* Badge strip */}
                <div className="flex items-center gap-2 px-4 py-2.5"
                  style={{ background: `linear-gradient(90deg, ${roleColor}18 0%, ${roleColor}06 100%)`,
                           borderBottom: `1px solid ${roleColor}25` }}>
                  <GraduationCap size={13} style={{ color: roleColor }} />
                  <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: roleColor }}>
                    Class Teacher
                  </span>
                </div>

                {/* Content row */}
                <div className="flex items-center gap-4 px-4 py-4">
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-[18px] font-black shrink-0"
                    style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)`, color: "#fff",
                             boxShadow: `0 4px 12px ${roleColor}30` }}>
                    {ct.name.charAt(0)}
                  </div>

                  {/* Name + info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-black truncate" style={{ color: C.navy }}>{ct.name}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>{ct.qualification}</div>
                    {/* Subject badge */}
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: SUBJ_COLOR[ctSubject] ?? roleColor }} />
                      <span className="text-[10px] font-black" style={{ color: C.navy }}>{ctSubject}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold"
                        style={{ background: `${SUBJ_COLOR[ctSubject] ?? roleColor}14`,
                                 color: SUBJ_COLOR[ctSubject] ?? roleColor }}>
                        Subject
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Other subject teacher cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherSubjects.map(([subj, teacher], i) => {
                const col = SUBJ_COLOR[subj] ?? roleColor;
                return (
                  <motion.div key={subj}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="rounded-2xl overflow-hidden" style={card}>

                    {/* Subject colour strip */}
                    <div className="flex items-center gap-3 px-4 py-3"
                      style={{ background: `${col}10`, borderBottom: `1px solid ${col}20` }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-black shrink-0"
                        style={{ background: col, color: "#fff" }}>
                        {subj.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{subj}</div>
                        <div className="text-[8px] font-bold uppercase tracking-wide"
                          style={{ color: col }}>Subject</div>
                      </div>
                    </div>

                    {/* Teacher row */}
                    <div className="flex items-center gap-3 px-4 py-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-black shrink-0"
                        style={{ background: `${col}14`, color: col }}>
                        {teacher.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[9px] font-black uppercase tracking-wide mb-0.5"
                          style={{ color: C.textMuted }}>Subject Teacher</div>
                        <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{teacher}</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ════════════════════════════════════════
            ROUTINE VIEW — day-tab based, fully responsive
        ════════════════════════════════════════ */}
        {view === "routine" && (
          <motion.div key="routine" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="rounded-2xl overflow-hidden" style={card}>

            {/* Day selector tabs */}
            <div className="flex border-b" style={{ borderColor: C.border, background: `${C.navy}03` }}>
              {BD_DAYS.map((day, di) => {
                const active = di === dayIdx;
                return (
                  <button key={day} onClick={() => setDayIdx(di)}
                    className="flex-1 py-3 text-center transition-all relative"
                    style={{ minWidth: 0 }}>
                    {active && (
                      <motion.div layoutId="routine-day-indicator"
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full"
                        style={{ background: roleColor }}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                    )}
                    <div className="text-[10px] sm:text-[11px] font-black"
                      style={{ color: active ? roleColor : C.textMuted }}>
                      {BD_DAYS_S[di]}
                    </div>
                    <div className="text-[8px] hidden sm:block mt-0.5"
                      style={{ color: active ? roleColor : C.textDim }}>
                      {day.slice(0, 3)}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Periods for selected day */}
            <div className="divide-y" style={{ borderColor: C.border }}>
              {PERIODS.map(({ time, isBreak }, pi) => {
                const subj = isBreak ? null : (routine[dayIdx]?.[pi] ?? null);
                const col  = subj ? (SUBJ_COLOR[subj] ?? roleColor) : C.amber;
                const teacher = subj ? subjMap[subj] : null;

                if (isBreak) {
                  return (
                    <div key={pi} className="flex items-center gap-3 px-4 py-3"
                      style={{ background: `${C.amber}06` }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-[10px] font-black"
                        style={{ background: `${C.amber}18`, color: C.amber }}>
                        ☕
                      </div>
                      <div>
                        <div className="text-[11px] font-black" style={{ color: C.amber }}>Recess / Break</div>
                        <div className="text-[9px]" style={{ color: C.textMuted }}>10:15 – 10:30</div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={pi} className="flex items-center gap-3 px-4 py-3"
                    style={{ background: pi % 2 === 0 ? "#fff" : `${C.navy}01` }}>

                    {/* Period number */}
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black shrink-0"
                      style={{ background: subj ? `${col}14` : `${C.navy}06`, color: subj ? col : C.textDim }}>
                      {pi < 3 ? pi + 1 : pi}
                    </div>

                    {/* Time */}
                    <div className="w-[72px] shrink-0">
                      <div className="text-[9px] font-bold" style={{ color: C.textDim }}>{time}</div>
                    </div>

                    {/* Subject + teacher */}
                    <div className="flex-1 min-w-0">
                      {subj ? (
                        <>
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: col }} />
                            <span className="text-[12px] font-black truncate" style={{ color: C.navy }}>{subj}</span>
                          </div>
                          {teacher && (
                            <div className="text-[9px] mt-0.5 flex items-center gap-1" style={{ color: C.textMuted }}>
                              <User size={8} /> {teacher}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-[11px]" style={{ color: C.textDim }}>Free Period</span>
                      )}
                    </div>

                    {/* Subject chip */}
                    {subj && (
                      <div className="shrink-0 px-2.5 py-1 rounded-lg text-[9px] font-black"
                        style={{ background: `${col}14`, color: col }}>
                        {subj.slice(0, 5)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Colour legend */}
            <div className="flex flex-wrap gap-2 px-4 py-3 border-t" style={{ borderColor: C.border, background: `${C.navy}02` }}>
              <span className="text-[8px] font-black uppercase tracking-widest shrink-0 self-center"
                style={{ color: C.textDim }}>Subjects:</span>
              {Object.keys(subjMap).map(s => {
                const col = SUBJ_COLOR[s] ?? roleColor;
                return (
                  <div key={s} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-sm" style={{ background: col }} />
                    <span className="text-[8px] font-bold" style={{ color: C.textMuted }}>{s}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── ASSIGNMENTS ───────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedAssignments({
  student, teachers, roleColor,
}: { student: Student; teachers: Teacher[]; roleColor: string }) {

  const [filter,       setFilter]       = useState<"all"|"pending"|"submitted"|"late">("all");
  // track which assignments have been locally submitted this session
  const [localSubmit,  setLocalSubmit]  = useState<Set<string>>(new Set());
  // which card is open in "upload" mode
  const [uploadingId,  setUploadingId]  = useState<string | null>(null);
  // fake selected file name per assignment
  const [fileNames,    setFileNames]    = useState<Record<string, string>>({});

  const baseList = buildAssignments(teachers, student);

  // Merge local submission state
  const all: Assignment[] = baseList.map(a =>
    localSubmit.has(a.id) ? { ...a, status: "submitted" as const } : a,
  );

  const counts = {
    all:       all.length,
    submitted: all.filter(a => a.status === "submitted").length,
    pending:   all.filter(a => a.status === "pending").length,
    late:      all.filter(a => a.status === "late").length,
  };
  const visible = filter === "all" ? all : all.filter(a => a.status === filter);

  const STATUS: Record<Assignment["status"], { bg: string; color: string; label: string }> = {
    submitted: { bg: `${C.success}12`, color: C.success, label: "Submitted" },
    pending:   { bg: `${C.amber}12`,   color: C.amber,   label: "Pending"   },
    late:      { bg: `${C.error}12`,   color: C.error,   label: "Late"      },
  };

  const DUMMY_FILES = [
    "assignment_answer.pdf", "homework.docx", "my_work.pdf",
    "solution.pdf", "bangla_prachad.docx", "math_exercise.pdf",
  ];

  function pickFile(id: string) {
    const n    = parseInt(student.id.slice(1)) + id.length;
    const name = DUMMY_FILES[n % DUMMY_FILES.length];
    setFileNames(prev => ({ ...prev, [id]: name }));
  }

  function handleSubmit(id: string) {
    setLocalSubmit(prev => new Set([...prev, id]));
    setUploadingId(null);
    setFileNames(prev => { const n = { ...prev }; delete n[id]; return n; });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Assignments</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {all.length} total · {counts.submitted} submitted · {counts.pending} pending · {counts.late} late
        </p>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard value={counts.submitted} label="Submitted" color={C.success} />
        <StatCard value={counts.pending}   label="Pending"   color={C.amber}   />
        <StatCard value={counts.late}      label="Late"      color={C.error}    />
      </div>

      {/* ── Filter pills ── */}
      <div className="flex gap-2 flex-wrap">
        {(["all","submitted","pending","late"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3.5 py-1.5 rounded-full text-[10px] font-black transition-all"
            style={{
              background: filter === f ? roleColor : `${C.navy}07`,
              color:      filter === f ? "#fff"    : C.textMuted,
            }}>
            {f === "all"
              ? `All (${counts.all})`
              : `${f[0].toUpperCase() + f.slice(1)} (${counts[f]})`}
          </button>
        ))}
      </div>

      {/* ── Assignment cards ── */}
      <div className="space-y-3">
        {visible.map((a, i) => {
          const st      = STATUS[a.status];
          const col     = SUBJ_COLOR[a.subject] ?? roleColor;
          const canUpload = a.status === "pending" || a.status === "late";
          const isOpen  = uploadingId === a.id;
          const fname   = fileNames[a.id];

          return (
            <motion.div key={a.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-2xl overflow-hidden" style={card}>

              {/* ── Card header ── */}
              <div className="flex items-center justify-between gap-3 px-4 py-3"
                style={{ background: `${col}10`, borderBottom: `1px solid ${col}20` }}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[9px] font-black shrink-0"
                    style={{ background: col, color: "#fff" }}>
                    {a.subject.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{a.subject}</div>
                    <div className="text-[9px] flex items-center gap-1" style={{ color: C.textMuted }}>
                      <User size={8} /> {a.teacher}
                    </div>
                  </div>
                </div>
                <span className="text-[9px] font-black px-2.5 py-1 rounded-full shrink-0"
                  style={{ background: st.bg, color: st.color }}>
                  {st.label}
                </span>
              </div>

              {/* ── Body ── */}
              <div className="px-4 py-3">
                <div className="text-[13px] font-black mb-2" style={{ color: C.navy }}>{a.title}</div>
                <div className="flex gap-4 flex-wrap mb-3">
                  {[
                    { icon: <Calendar size={9} />, label: "Given", val: a.givenDate, err: false },
                    { icon: <Clock size={9} />,    label: "Due",   val: a.dueDate,   err: a.status === "late" },
                  ].map(row => (
                    <div key={row.label} className="flex items-center gap-1.5">
                      <span style={{ color: row.err ? C.error : C.textDim }}>{row.icon}</span>
                      <span className="text-[9px] font-bold"
                        style={{ color: row.err ? C.error : C.textMuted }}>
                        {row.label}: {row.val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Submit button (pending / late only) */}
                {canUpload && !isOpen && (
                  <button onClick={() => setUploadingId(a.id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black transition-all active:scale-95"
                    style={{ background: `${col}12`, color: col, border: `1.5px dashed ${col}50` }}>
                    <ClipboardList size={13} />
                    Upload &amp; Submit Assignment
                  </button>
                )}

                {/* Submitted checkmark */}
                {a.status === "submitted" && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                    style={{ background: `${C.success}10` }}>
                    <CheckCircle size={13} style={{ color: C.success }} />
                    <span className="text-[10px] font-black" style={{ color: C.success }}>
                      Assignment submitted successfully
                    </span>
                  </div>
                )}
              </div>

              {/* ── Upload panel (inline, expands) ── */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 36 }}
                    style={{ overflow: "hidden" }}>

                    <div className="px-4 pb-4 pt-1 space-y-3"
                      style={{ borderTop: `1px dashed ${col}30` }}>

                      <div className="text-[10px] font-black uppercase tracking-widest"
                        style={{ color: C.textMuted }}>Upload your answer</div>

                      {/* File drop zone */}
                      <div
                        onClick={() => pickFile(a.id)}
                        className="flex flex-col items-center justify-center gap-2 py-6 rounded-2xl cursor-pointer transition-all"
                        style={{
                          border: `2px dashed ${fname ? col : C.border}`,
                          background: fname ? `${col}08` : `${C.navy}03`,
                        }}>
                        {fname ? (
                          <>
                            <CheckCircle size={22} style={{ color: col }} />
                            <div className="text-[11px] font-black" style={{ color: col }}>{fname}</div>
                            <div className="text-[9px]" style={{ color: C.textMuted }}>
                              Tap to change file
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: `${C.navy}08` }}>
                              <ClipboardList size={20} style={{ color: C.textDim }} />
                            </div>
                            <div className="text-[11px] font-black" style={{ color: C.textSub }}>
                              Tap to choose a file
                            </div>
                            <div className="text-[9px]" style={{ color: C.textDim }}>
                              PDF, DOC, DOCX, JPG, PNG
                            </div>
                          </>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          disabled={!fname}
                          onClick={() => handleSubmit(a.id)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[11px] font-black transition-all disabled:opacity-40"
                          style={{
                            background: fname ? col : `${C.navy}08`,
                            color:      fname ? "#fff" : C.textDim,
                            boxShadow:  fname ? `0 2px 10px ${col}35` : undefined,
                          }}>
                          <CheckCircle size={13} />
                          Submit Assignment
                        </button>
                        <button
                          onClick={() => { setUploadingId(null); setFileNames(p => { const n = {...p}; delete n[a.id]; return n; }); }}
                          className="px-4 py-2.5 rounded-xl text-[10px] font-black transition-all"
                          style={{ background: `${C.navy}07`, color: C.textMuted }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {visible.length === 0 && (
          <div className="py-16 text-center rounded-2xl" style={card}>
            <ClipboardList size={32} className="mx-auto mb-3" style={{ color: C.textDim }} />
            <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>No assignments here</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── RESULTS ───────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedResults({
  student, teachers, roleColor,
}: { student: Student; teachers: Teacher[]; roleColor: string }) {
  const [year, setYear] = useState("current");
  const subjMap  = buildSubjectTeacherMap(teachers, student);
  const yearOpts = [
    { key: "current", label: "Current (2025–26)" },
    ...student.pastYears.map(y => ({ key: y.academicYear, label: `Class ${y.cls} · ${y.academicYear}` })).reverse(),
  ];
  const pastYear = year !== "current" ? student.pastYears.find(y => y.academicYear === year) : null;
  const marks    = pastYear ? pastYear.subjects : student.subjectMarks;

  const ct1Pub = year === "current" ? student.ct1Published       : true;
  const hyPub  = year === "current" ? student.halfYearlyPublished : true;
  const finPub = year === "current" ? student.finalPublished      : true;

  // Pass = every subject with a published final mark is ≥ 33 (grade not "F")
  const finalPublishedMarks = marks.map(m => m.final).filter((m): m is number => m !== null);
  const passed: boolean | null = finPub && finalPublishedMarks.length > 0
    ? !marks.some(m => m.final !== null && getGrade(m.final, 100) === "F")
    : null;

  // Past-year pass derived from the stored result
  const pastPassed = pastYear ? pastYear.result === "promoted" : null;

  const EXAM_DEFS = [
    { key: "ct1",        label: "CT-1 Class Test",  outOf: 30,  pub: ct1Pub, accentCol: "#06B6D4",
      getMark: (m: { ct1: number | null }) => m.ct1 },
    { key: "halfYearly", label: "Half-Yearly Exam", outOf: 100, pub: hyPub,  accentCol: "#8B5CF6",
      getMark: (m: { halfYearly: number | null }) => m.halfYearly },
    { key: "final",      label: "Final Examination",outOf: 100, pub: finPub, accentCol: roleColor,
      getMark: (m: { final: number | null }) => m.final },
  ] as const;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Exam Results</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          Exam-wise subject marks — {year === "current" ? "2025–26" : year}
        </p>
      </div>

      {/* ── Year selector ── */}
      {yearOpts.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {yearOpts.map(y => (
            <button key={y.key} onClick={() => setYear(y.key)}
              className="px-3.5 py-1.5 rounded-full text-[10px] font-black transition-all"
              style={{
                background: year === y.key ? roleColor : `${C.navy}07`,
                color:      year === y.key ? "#fff"    : C.textMuted,
              }}>
              {y.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Exam-wise cards ── */}
      {EXAM_DEFS.map((exam, ei) => {
        const examMarks = marks.map(m => ({
          subject: m.subject,
          mark:    exam.getMark(m as never) as number | null,
        }));
        const validNums = examMarks.filter(s => s.mark !== null).map(s => s.mark as number);
        const avgMark   = validNums.length > 0
          ? Math.round(validNums.reduce((a, b) => a + b, 0) / validNums.length) : null;
        const avgGrade  = avgMark !== null && exam.pub ? getGrade(avgMark, exam.outOf) : null;
        const isFinal   = exam.key === "final";
        const passResult = isFinal ? (pastYear ? pastPassed : passed) : null;

        return (
          <motion.div key={exam.key}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ei * 0.08 }}
            className="rounded-2xl overflow-hidden" style={card}>

            {/* ── Exam card header ── */}
            <div className="flex items-center justify-between gap-3 px-4 py-4"
              style={{ background: `${exam.accentCol}10`, borderBottom: `1px solid ${exam.accentCol}20` }}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[13px] font-black shrink-0"
                  style={{ background: exam.accentCol, color: "#fff" }}>
                  {ei + 1}
                </div>
                <div>
                  <div className="text-[14px] font-black" style={{ color: C.navy }}>{exam.label}</div>
                  <div className="text-[9px]" style={{ color: C.textMuted }}>
                    Full marks: {exam.outOf} · {marks.length} subjects
                  </div>
                </div>
              </div>

              {/* Aggregate grade badge */}
              {exam.pub && avgGrade ? (
                <div className="text-center px-3 py-2 rounded-xl shrink-0"
                  style={{ background: `${GRADE_COLOR[avgGrade] ?? exam.accentCol}12`,
                           border: `1.5px solid ${GRADE_COLOR[avgGrade] ?? exam.accentCol}30` }}>
                  <div className="text-[22px] font-black leading-none"
                    style={{ color: GRADE_COLOR[avgGrade] ?? C.navy }}>{avgGrade}</div>
                  <div className="text-[8px] font-bold mt-0.5" style={{ color: C.textMuted }}>
                    avg {avgMark}/{exam.outOf}
                  </div>
                </div>
              ) : (
                <div className="text-[10px] font-bold px-3 py-2 rounded-xl shrink-0"
                  style={{ background: `${C.navy}06`, color: C.textDim }}>
                  {exam.pub ? "No marks" : "Not published"}
                </div>
              )}
            </div>

            {/* ── Subject rows ── */}
            {exam.pub ? (
              <div>
                {examMarks.map((s, si) => {
                  const grade   = s.mark !== null ? getGrade(s.mark, exam.outOf) : null;
                  const pct     = s.mark !== null ? Math.round((s.mark / exam.outOf) * 100) : 0;
                  const subjCol = SUBJ_COLOR[s.subject] ?? exam.accentCol;
                  const fail    = grade === "F";
                  return (
                    <div key={s.subject}
                      className="flex items-center gap-3 px-4 py-3"
                      style={{
                        borderBottom: si < examMarks.length - 1 ? `1px solid ${C.border}` : undefined,
                        background:   fail ? `${C.error}04` : undefined,
                      }}>
                      {/* Subject dot */}
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: subjCol }} />

                      {/* Subject name + bar */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-black truncate" style={{ color: C.navy }}>
                            {s.subject}
                          </span>
                          {year === "current" && subjMap[s.subject] && (
                            <span className="text-[8px] shrink-0" style={{ color: C.textDim }}>
                              · {subjMap[s.subject]}
                            </span>
                          )}
                        </div>
                        {s.mark !== null ? (
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
                            <motion.div className="h-full rounded-full"
                              initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6, delay: si * 0.03 }}
                              style={{ background: GRADE_COLOR[grade ?? "F"] ?? exam.accentCol }} />
                          </div>
                        ) : (
                          <div className="text-[9px]" style={{ color: C.textDim }}>Marks not available</div>
                        )}
                      </div>

                      {/* Grade + marks */}
                      {s.mark !== null ? (
                        <div className="text-right shrink-0 min-w-[52px]">
                          <div className="text-[14px] font-black leading-none"
                            style={{ color: GRADE_COLOR[grade ?? "F"] ?? C.navy }}>{grade}</div>
                          <div className="text-[9px] mt-0.5" style={{ color: C.textDim }}>
                            {s.mark}/{exam.outOf}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] shrink-0" style={{ color: C.textDim }}>—</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 text-center">
                <BarChart3 size={26} className="mx-auto mb-2" style={{ color: C.textDim }} />
                <div className="text-[12px] font-bold" style={{ color: C.textDim }}>
                  Results not published yet
                </div>
              </div>
            )}

            {/* ── Final exam: Pass / Fail verdict ── */}
            {isFinal && exam.pub && passResult !== null && (
              <div className="px-4 py-5 border-t"
                style={{
                  borderColor: C.border,
                  background:  passResult ? `${C.success}06` : `${C.error}06`,
                }}>
                <div className="flex items-center justify-between gap-4 flex-wrap">

                  {/* Verdict */}
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-[22px] font-black shrink-0"
                      style={{
                        background: passResult ? C.success : C.error,
                        color: "#fff",
                        boxShadow: `0 4px 14px ${passResult ? C.success : C.error}40`,
                      }}>
                      {passResult ? "✓" : "✗"}
                    </div>
                    <div>
                      <div className="text-[20px] font-black leading-none"
                        style={{ color: passResult ? C.success : C.error }}>
                        {passResult ? "PASSED" : "FAILED"}
                      </div>
                      <div className="text-[10px] mt-1" style={{ color: C.textMuted }}>
                        {passResult
                          ? "Congratulations! Eligible for promotion"
                          : "Minimum grade D required in all subjects"}
                      </div>
                    </div>
                  </div>

                  {/* Roll number — shown only on pass */}
                  {passResult && (
                    <div className="flex flex-col items-center px-5 py-3 rounded-2xl shrink-0"
                      style={{
                        background: `${C.success}10`,
                        border: `2px solid ${C.success}30`,
                      }}>
                      <div className="text-[9px] font-black uppercase tracking-widest mb-1"
                        style={{ color: C.textMuted }}>Roll Number</div>
                      <div className="text-[32px] font-black leading-none"
                        style={{ color: C.success }}>{student.roll}</div>
                      <div className="text-[9px] mt-1" style={{ color: C.textMuted }}>
                        Class {student.cls}-{student.section}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        );
      })}

      {/* ── Academic history card ── */}
      {student.pastYears.length > 0 && year === "current" && (
        <div className="rounded-2xl p-4" style={card}>
          <SectionLabel icon={<TrendingUp size={11} />} label="Academic History" />
          <div className="space-y-3">
            {[...student.pastYears].reverse().map(py => {
              const g   = getGrade(py.final, 100);
              const pct = Math.round((py.final / 100) * 100);
              return (
                <div key={py.academicYear}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-black" style={{ color: C.textSub }}>
                      Class {py.cls} · {py.academicYear}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                        style={{
                          background: py.result === "promoted" ? `${C.success}12` : `${C.error}12`,
                          color:      py.result === "promoted" ? C.success        : C.error,
                        }}>
                        {py.result === "promoted" ? "Promoted" : "Retained"}
                      </span>
                      <span className="text-[10px] font-black"
                        style={{ color: GRADE_COLOR[g] ?? C.navy }}>{g}</span>
                      <span className="text-[9px]" style={{ color: C.textDim }}>{py.final}/100</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
                    <motion.div className="h-full rounded-full"
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6 }}
                      style={{ background: GRADE_COLOR[g] ?? roleColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── FEES ──────────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

type FeeStatus = "paid" | "due" | "waived";

interface FeeItem {
  name: string;
  amount: number;
  status: FeeStatus;
  note?: string;
}

export function SharedFees({ student, roleColor }: { student: Student; roleColor: string }) {

  // ── Rate by class level ──
  const monthlyRate   = parseInt(student.cls) >= 9 ? 600 : 500;
  const isHighClass   = parseInt(student.cls) >= 9;
  const MONTHS_BILLED = ["January","February","March","April","May","June"] as const;

  // How many recent months are unpaid
  const monthsDue =
    student.feeStatus === "paid"    ? 0
    : student.feeStatus === "partial" ? 1
    : Math.min(Math.ceil(student.feeDue / monthlyRate), MONTHS_BILLED.length);

  // ── Monthly tuition ──
  const monthlyItems: FeeItem[] = MONTHS_BILLED.map((month, mi) => ({
    name:   `${month} 2026 — Tuition`,
    amount: monthlyRate,
    status: mi >= MONTHS_BILLED.length - monthsDue ? "due" : "paid",
  }));

  // ── Exam fees ──
  const examItems: FeeItem[] = [
    {
      name:   "CT-1 Examination Fee",
      amount: 100,
      status: student.ct1Published ? "paid" : "due",
      note:   student.ct1Published ? "Paid before exam" : "Payable before exam",
    },
    {
      name:   "Half-Yearly Examination Fee",
      amount: 200,
      status: student.halfYearlyPublished ? "paid" : "due",
      note:   student.halfYearlyPublished ? "Paid before exam" : "Payable before exam",
    },
    {
      name:   "Final Examination Fee",
      amount: 300,
      status: student.finalPublished ? "paid" : "due",
      note:   "Payable in November 2026",
    },
  ];

  // ── Other annual fees ──
  const otherItems: FeeItem[] = [
    { name: "Session / Registration Fee", amount: 1000, status: "paid", note: "Paid at session start" },
    { name: "Library Fee (Annual)",        amount: 600,  status: student.feeStatus === "paid" ? "paid" : "due" },
    { name: "Sports Fee (Annual)",         amount: 200,  status: "paid" },
    ...(isHighClass
      ? [{ name: "Science Lab Fee (Annual)", amount: 300, status: "paid" as FeeStatus }]
      : [{ name: "Craft / Art Fee (Annual)", amount: 150, status: "paid" as FeeStatus }]),
    { name: "Magazine / Publication Fee",  amount: 100,  status: "paid" },
    { name: "Red Cross / Scout Fund",      amount: 50,   status: "paid" },
  ];

  // ── Aggregate totals ──
  function totals(items: FeeItem[]) {
    return {
      paid: items.filter(f => f.status === "paid").reduce((s, f) => s + f.amount, 0),
      due:  items.filter(f => f.status === "due").reduce((s, f) => s + f.amount, 0),
    };
  }
  const mt = totals(monthlyItems);
  const et = totals(examItems);
  const ot = totals(otherItems);

  const grandPaid  = mt.paid + et.paid + ot.paid;
  const grandDue   = mt.due  + et.due  + ot.due;
  const grandTotal = grandPaid + grandDue;
  const paidPct    = grandTotal > 0 ? Math.round((grandPaid / grandTotal) * 100) : 100;

  // ── Fee row component ──
  function FeeRow({ item, accent }: { item: FeeItem; accent: string }) {
    const paid = item.status === "paid";
    return (
      <div className="flex items-center gap-3 py-3 px-4"
        style={{ borderBottom: `1px solid ${C.border}` }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: paid ? `${C.success}12` : `${C.error}10`,
                   color:      paid ? C.success : C.error }}>
          {paid ? <BadgeCheck size={15} /> : <XCircle size={15} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-black" style={{ color: C.navy }}>{item.name}</div>
          {item.note && (
            <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>{item.note}</div>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="text-[12px] font-black"
            style={{ color: paid ? C.success : C.error }}>
            ৳{item.amount.toLocaleString()}
          </div>
          <div className="text-[8px] font-black px-1.5 py-0.5 rounded-full inline-block mt-0.5"
            style={{ background: paid ? `${C.success}12` : `${C.error}10`,
                     color:      paid ? C.success : C.error }}>
            {paid ? "PAID" : "DUE"}
          </div>
        </div>
      </div>
    );
  }

  // ── Section card ──
  function FeeSection({
    icon, title, subtitle, items, paidAmt, dueAmt, accent,
  }: {
    icon: React.ReactNode; title: string; subtitle: string;
    items: FeeItem[]; paidAmt: number; dueAmt: number; accent: string;
  }) {
    const [open, setOpen] = useState(true);
    return (
      <div className="rounded-2xl overflow-hidden" style={card}>
        {/* Section header */}
        <button className="w-full flex items-center gap-3 px-4 py-4 text-left"
          style={{ background: `${accent}08`, borderBottom: open ? `1px solid ${accent}18` : undefined }}
          onClick={() => setOpen(o => !o)}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${accent}15`, color: accent }}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-black" style={{ color: C.navy }}>{title}</div>
            <div className="text-[9px]" style={{ color: C.textMuted }}>{subtitle}</div>
          </div>
          {/* Totals */}
          <div className="flex items-center gap-3 shrink-0">
            {paidAmt > 0 && (
              <div className="text-right hidden sm:block">
                <div className="text-[10px] font-black" style={{ color: C.success }}>
                  ৳{paidAmt.toLocaleString()} paid
                </div>
              </div>
            )}
            {dueAmt > 0 && (
              <div className="text-right">
                <div className="text-[10px] font-black" style={{ color: C.error }}>
                  ৳{dueAmt.toLocaleString()} due
                </div>
              </div>
            )}
            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}
              style={{ color: C.textMuted }}>
              <ChevronRight size={14} className="rotate-90" />
            </motion.div>
          </div>
        </button>

        {/* Rows */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              style={{ overflow: "hidden" }}>
              <div>
                {items.map((item, i) => (
                  <FeeRow key={i} item={item} accent={accent} />
                ))}
              </div>
              {/* Section total row */}
              <div className="flex items-center justify-between px-4 py-3 gap-4"
                style={{ background: `${C.navy}03`, borderTop: `1px solid ${C.border}` }}>
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
                  Section Total
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-black" style={{ color: C.success }}>
                    ৳{paidAmt.toLocaleString()} paid
                  </span>
                  {dueAmt > 0 && (
                    <>
                      <span style={{ color: C.textDim, fontSize: 10 }}>·</span>
                      <span className="text-[11px] font-black" style={{ color: C.error }}>
                        ৳{dueAmt.toLocaleString()} due
                      </span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* ── Page header ── */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Fee Details</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {student.name} · Class {student.cls}-{student.section} · Academic Year 2026
        </p>
      </div>

      {/* ── Grand summary card ── */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl overflow-hidden relative"
        style={{ background: `linear-gradient(135deg, ${roleColor} 0%, ${C.navy} 100%)`,
                 boxShadow: `0 6px 24px ${roleColor}30` }}>
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: `radial-gradient(#fff 1.5px, transparent 1.5px)`, backgroundSize: "24px 24px" }} />

        <div className="relative p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(255,255,255,0.18)" }}>
              <CreditCard size={18} color="#fff" />
            </div>
            <div>
              <div className="text-[13px] font-black text-white">Total Fee Summary</div>
              <div className="text-[10px] opacity-65 text-white">January – June 2026</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-[24px] font-black text-white leading-none">
                ৳{grandTotal.toLocaleString()}
              </div>
              <div className="text-[9px] opacity-60 text-white">Grand Total</div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-3">
            <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.18)" }}>
              <motion.div className="h-full rounded-full"
                initial={{ width: 0 }} animate={{ width: `${paidPct}%` }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                style={{ background: "rgba(255,255,255,0.85)" }} />
            </div>
            <div className="text-[9px] text-right mt-1 opacity-65 text-white">{paidPct}% paid</div>
          </div>

          {/* Paid vs Due pills */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-3.5 text-center"
              style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)" }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <div className="w-2 h-2 rounded-full" style={{ background: "#6EE7B7" }} />
                <span className="text-[9px] font-black opacity-70 text-white">PAID</span>
              </div>
              <div className="text-[22px] font-black text-white leading-none">
                ৳{grandPaid.toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl p-3.5 text-center"
              style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)" }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <div className="w-2 h-2 rounded-full" style={{ background: "#FCA5A5" }} />
                <span className="text-[9px] font-black opacity-70 text-white">DUE</span>
              </div>
              <div className="text-[22px] font-black leading-none"
                style={{ color: grandDue > 0 ? "#FCA5A5" : "#6EE7B7" }}>
                ৳{grandDue.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Due alert */}
          {grandDue > 0 && (
            <div className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-xl"
              style={{ background: "rgba(252,165,165,0.15)", border: "1px solid rgba(252,165,165,0.3)" }}>
              <AlertTriangle size={13} color="#FCA5A5" />
              <span className="text-[10px] font-black" style={{ color: "#FCA5A5" }}>
                ৳{grandDue.toLocaleString()} outstanding — please clear dues at the accounts office
              </span>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Quick stat cards ── */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard value={`৳${mt.due.toLocaleString()}`}   label="Tuition Due"  color={mt.due  > 0 ? C.error   : C.success} />
        <StatCard value={`৳${et.due.toLocaleString()}`}   label="Exam Due"     color={et.due  > 0 ? C.amber   : C.success} />
        <StatCard value={`৳${ot.due.toLocaleString()}`}   label="Others Due"   color={ot.due  > 0 ? C.amber   : C.success} />
      </div>

      {/* ── Monthly Tuition ── */}
      <FeeSection
        icon={<Banknote size={17} />}
        accent="#06B6D4"
        title="Monthly Tuition Fee"
        subtitle={`৳${monthlyRate}/month · ${MONTHS_BILLED.length} months billed`}
        items={monthlyItems}
        paidAmt={mt.paid}
        dueAmt={mt.due}
      />

      {/* ── Exam Fees ── */}
      <FeeSection
        icon={<BarChart3 size={17} />}
        accent={roleColor}
        title="Examination Fees"
        subtitle="CT-1 · Half-Yearly · Final"
        items={examItems}
        paidAmt={et.paid}
        dueAmt={et.due}
      />

      {/* ── Other Annual Fees ── */}
      <FeeSection
        icon={<CreditCard size={17} />}
        accent="#8B5CF6"
        title="Other Annual Fees"
        subtitle="Session, Library, Sports & more"
        items={otherItems}
        paidAmt={ot.paid}
        dueAmt={ot.due}
      />

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── NOTICES ───────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export function SharedNotices({
  notices, roleFilter, roleColor,
}: { notices: Notice[]; roleFilter: string; roleColor: string }) {
  const visible = notices.filter(n =>
    n.targetRoles.includes(roleFilter) || n.targetRoles.includes("all staff"),
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Notices</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>{visible.length} notices</p>
      </div>

      <div className="space-y-3">
        {visible.map((n, i) => (
          <motion.div key={n.id}
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl overflow-hidden"
            style={{ ...card, borderLeftWidth: 4, borderLeftColor: n.urgent ? C.error : roleColor }}>
            <div className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  background: n.urgent ? `${C.error}12` : `${roleColor}12`,
                  color:      n.urgent ? C.error         : roleColor,
                }}>
                <Bell size={17} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap mb-1.5">
                  <span className="text-[13px] font-black leading-snug" style={{ color: C.navy }}>
                    {n.title}
                  </span>
                  {n.urgent && (
                    <span className="text-[8px] font-black px-2 py-0.5 rounded-full shrink-0 mt-0.5"
                      style={{ background: `${C.error}15`, color: C.error }}>URGENT</span>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: C.textSub }}>{n.content}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <Calendar size={9} style={{ color: C.textDim }} />
                  <span className="text-[10px] font-bold" style={{ color: C.textMuted }}>{n.date}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {visible.length === 0 && (
          <div className="py-20 text-center rounded-2xl" style={card}>
            <Bell size={32} className="mx-auto mb-3" style={{ color: C.textDim }} />
            <div className="text-[14px] font-bold" style={{ color: C.textMuted }}>No notices at this time</div>
          </div>
        )}
      </div>
    </div>
  );
}
