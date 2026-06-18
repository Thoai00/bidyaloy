// components/dashboard/principal/TeachersTab.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Award, Mail, Phone, BookOpen, Users,
  GraduationCap, Bell, Shield, LayoutDashboard,
  BarChart3, ChevronDown, AlertTriangle, CheckCircle,
  TrendingUp, TrendingDown, Wallet, Clock,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { Teacher, Student, attendancePct } from "@/lib/data/schoolData";

interface Props {
  teachers: Teacher[];
  students: Student[];
}

// ── Permission definitions ────────────────────────────────────────────────────

type PermKey =
  | "canAccessAccount"
  | "isExaminer"
  | "canBeClassTeacher"
  | "canBeSubjectTeacher"
  | "canUploadNotices";

const PERMS: { key: PermKey; label: string; desc: string; color: string; icon: React.ReactNode }[] = [
  { key: "canAccessAccount",    label: "Account Panel",  desc: "Can open the accountant panel",    color: "#6366F1", icon: <LayoutDashboard size={10} /> },
  { key: "isExaminer",          label: "Examiner",        desc: "Can enter & publish exam results", color: C.success, icon: <Award size={10} /> },
  { key: "canBeClassTeacher",   label: "Class Teacher",  desc: "Authorised to be assigned as CT",  color: C.amber,   icon: <GraduationCap size={10} /> },
  { key: "canBeSubjectTeacher", label: "Subject Teacher", desc: "Authorised to be assigned as ST", color: "#3B82F6", icon: <BookOpen size={10} /> },
  { key: "canUploadNotices",    label: "Notice Upload",  desc: "Can post school notices",          color: "#EC4899", icon: <Bell size={10} /> },
];

function getPerm(t: Teacher, key: PermKey): boolean {
  return Boolean(t[key as keyof Teacher]);
}

// ── Performance data types ────────────────────────────────────────────────────

/** Class-level chip colors — mirrors ResultsTab */
const SECT_COLORS: Record<string, string> = {
  "6": "#3B82F6", "7": "#8B5CF6", "8": "#C8771E", "9": "#10B981", "10": "#EC4899",
};

const GRADE_BUCKETS = [
  { label: "A+/A", minPct: 70, color: "#10B981" },
  { label: "A-",   minPct: 60, color: "#3B82F6" },
  { label: "B",    minPct: 50, color: "#F59E0B" },
  { label: "C–D",  minPct: 33, color: "#F97316" },
  { label: "F",    minPct:  0, color: "#DC2626" },
];

type GradeBucket = { label: string; count: number; color: string };
type SectionBar  = { label: string; pct: number; noData?: boolean };

type SubjPerf = {
  subject:       string;
  overall:       number;
  gradeBuckets:  GradeBucket[];
  totalStudents: number;
  bars:          SectionBar[];
  hasData:       boolean;
};

type CTStats = {
  pct:          number;
  count:        number;
  classAvg:     number;
  lowAttCount:  number;
  feePaid:      number;
  feePartial:   number;
  feeDue:       number;
  attendBands:  { excellent: number; good: number; poor: number };
};

// ── Performance computation ───────────────────────────────────────────────────

function computeSubjPerf(teacher: Teacher, students: Student[]): SubjPerf[] {
  // Collect all assigned subjects (preserve insertion order)
  const bySub: Record<string, { cls: string; section: string }[]> = {};
  teacher.classAssignments.forEach(a => {
    if (!bySub[a.subject]) bySub[a.subject] = [];
    bySub[a.subject].push({ cls: a.cls, section: a.section });
  });

  return Object.entries(bySub).map(([subject, secs]) => {
    const bars: SectionBar[] = [];
    const allMarks: number[] = [];

    for (const { cls, section } of secs) {
      const ss    = students.filter(s => s.cls === cls && s.section === section);
      const marks = ss
        .map(s => s.subjectMarks.find(m => m.subject === subject)?.ct1)
        .filter((m): m is number => m !== null && m !== undefined);

      if (marks.length === 0) {
        // Include the section bar even without marks so it's visible
        bars.push({ label: `${cls}${section}`, pct: 0, noData: true });
        continue;
      }
      const avg = marks.reduce((a, b) => a + b, 0) / marks.length;
      bars.push({ label: `${cls}${section}`, pct: Math.round((avg / 30) * 100) });
      marks.forEach(mk => allMarks.push(Math.round((mk / 30) * 100)));
    }

    const hasData = allMarks.length > 0;

    const gradeBuckets: GradeBucket[] = GRADE_BUCKETS.map(b => ({ ...b, count: 0 }));
    if (hasData) {
      allMarks.forEach(pct => {
        const idx = GRADE_BUCKETS.findIndex((b, i) =>
          pct >= b.minPct && (i === 0 || pct < GRADE_BUCKETS[i - 1].minPct),
        );
        if (idx !== -1) gradeBuckets[idx].count++;
      });
    }

    const overall = hasData
      ? Math.round(allMarks.reduce((a, b) => a + b, 0) / allMarks.length)
      : 0;

    return { subject, overall, gradeBuckets, totalStudents: allMarks.length, bars, hasData };
  });
}

function computeCTStats(teacher: Teacher, students: Student[]): CTStats | null {
  if (!teacher.classTeacherOf) return null;
  const { cls, section } = teacher.classTeacherOf;
  const ss = students.filter(s => s.cls === cls && s.section === section);
  if (ss.length === 0) return null;

  const classStudents = students.filter(s => s.cls === cls);
  const classAvg = Math.round(
    classStudents.reduce((sum, s) => sum + attendancePct(s), 0) / classStudents.length,
  );

  return {
    pct:          Math.round(ss.reduce((sum, s) => sum + attendancePct(s), 0) / ss.length),
    count:        ss.length,
    classAvg,
    lowAttCount:  ss.filter(s => attendancePct(s) < 75).length,
    feePaid:      ss.filter(s => s.feeStatus === "paid").length,
    feePartial:   ss.filter(s => s.feeStatus === "partial").length,
    feeDue:       ss.filter(s => s.feeStatus === "due").length,
    attendBands: {
      excellent: ss.filter(s => attendancePct(s) >= 90).length,
      good:      ss.filter(s => attendancePct(s) >= 75 && attendancePct(s) < 90).length,
      poor:      ss.filter(s => attendancePct(s) < 75).length,
    },
  };
}

// ── Grade / color helpers ─────────────────────────────────────────────────────

function scoreColor(pct: number): string {
  if (pct >= 80) return "#10B981";
  if (pct >= 70) return "#3B82F6";
  if (pct >= 60) return C.amber;
  if (pct >= 50) return "#F59E0B";
  return "#DC2626";
}

function scoreGrade(pct: number): string {
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "A-";
  if (pct >= 50) return "B";
  return "C";
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Row({ icon, label, value, mono }: { icon: React.ReactNode; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span style={{ color: C.textMuted }}>{icon}</span>
      <span className="text-[9px] font-black uppercase tracking-wider w-12 shrink-0"
        style={{ color: C.textDim }}>{label}</span>
      <span className={`text-[10px] font-semibold truncate${mono ? " font-mono" : ""}`}
        style={{ color: C.navy }}>{value}</span>
    </div>
  );
}

function HBar({ pct, color, label, thick }: { pct: number; color: string; label?: string; thick?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {label !== undefined && (
        <span className="text-[8px] font-bold w-8 shrink-0 text-right" style={{ color: C.textMuted }}>
          {label}
        </span>
      )}
      <div className={`flex-1 ${thick ? "h-2.5" : "h-1.5"} rounded-full overflow-hidden`}
        style={{ background: `${C.navy}08` }}>
        <motion.div className={`h-full rounded-full`} style={{ background: color }}
          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 0.65, ease: "easeOut" }} />
      </div>
      <span className="text-[9px] font-black w-8 shrink-0" style={{ color }}>{pct}%</span>
    </div>
  );
}

function Ring({ pct, color, size = 64, strokeWidth = 5 }: { pct: number; color: string; size?: number; strokeWidth?: number }) {
  const r    = (size / 2) - strokeWidth - 2;
  const circ = 2 * Math.PI * r;
  const off  = circ * (1 - pct / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke={`${color}18`} strokeWidth={strokeWidth} />
      <motion.circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: off }}
        transition={{ duration: 0.9, ease: "easeOut" }} />
    </svg>
  );
}

function PanelSection({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 mb-3">
      <span style={{ color: C.textDim }}>{icon}</span>
      <span className="text-[8px] font-black uppercase tracking-[0.12em]"
        style={{ color: C.textDim }}>{label}</span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function TeachersTab({ teachers, students }: Props) {
  const [search,        setSearch]        = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterPerm,    setFilterPerm]    = useState<PermKey | "all">("all");
  const [expandedPerf,  setExpandedPerf]  = useState<Set<string>>(new Set());

  const allSubjects = Array.from(new Set(teachers.flatMap(t => t.subjects))).sort();

  const filtered = teachers.filter(t => {
    if (filterSubject !== "all" && !t.subjects.includes(filterSubject)) return false;
    if (filterPerm    !== "all" && !getPerm(t, filterPerm))             return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !t.name.toLowerCase().includes(q) &&
        !t.id.toLowerCase().includes(q) &&
        !t.subjects.some(s => s.toLowerCase().includes(q))
      ) return false;
    }
    return true;
  });

  const togglePerf = (id: string) =>
    setExpandedPerf(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const permCounts = PERMS.map(p => ({
    ...p,
    count: teachers.filter(t => getPerm(t, p.key)).length,
  }));

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Teachers</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {filtered.length} of {teachers.length} staff members
        </p>
      </div>

      {/* ── Permission quick-filter chips ── */}
      <div className="flex flex-wrap gap-2">
        {permCounts.map(p => {
          const active = filterPerm === p.key;
          return (
            <button key={p.key} onClick={() => setFilterPerm(active ? "all" : p.key)}
              title={p.desc}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-black transition-all active:scale-95"
              style={{
                background: active ? `${p.color}15` : `${C.navy}06`,
                color:      active ? p.color : C.textMuted,
                border:     `1px solid ${active ? p.color + "40" : "transparent"}`,
              }}>
              {p.icon} {p.label}
              <span className="text-[9px] font-black px-1.5 rounded-full ml-0.5"
                style={{ background: active ? `${p.color}22` : `${C.navy}08`, color: active ? p.color : C.textDim }}>
                {p.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Filter bar ── */}
      <div className="rounded-2xl border p-3" style={{ background: "#fff", borderColor: C.border }}>
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-40">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, ID, or subject…"
              className="w-full pl-8 pr-3 py-2 rounded-xl text-[12px] font-medium outline-none"
              style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
          </div>
          <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)}
            className="px-3 py-2 rounded-xl text-[12px] font-medium outline-none"
            style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.navy }}>
            <option value="all">All Subjects</option>
            {allSubjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* ── Teacher cards ── */}
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((t, i) => {
          const ct          = t.classTeacherOf;
          const subjPerfs   = computeSubjPerf(t, students);
          const ctStats     = computeCTStats(t, students);
          const hasPerf     = subjPerfs.length > 0 || ctStats !== null;
          const isOpen      = expandedPerf.has(t.id);

          const scoredPerfs   = subjPerfs.filter(p => p.hasData);
          const teachingScore = scoredPerfs.length > 0
            ? Math.round(scoredPerfs.reduce((s, p) => s + p.overall * p.totalStudents, 0) /
                scoredPerfs.reduce((s, p) => s + p.totalStudents, 0))
            : null;

          const scores     = [teachingScore, ctStats?.pct].filter((x): x is number => x !== null);
          const overallPct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

          const subjSecs: Record<string, string[]> = {};
          t.classAssignments.forEach(a => {
            const code = `${a.cls}${a.section}`;
            if (!subjSecs[a.subject]) subjSecs[a.subject] = [];
            if (!subjSecs[a.subject].includes(code)) subjSecs[a.subject].push(code);
          });

          return (
            <motion.div key={t.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 9) * 0.05 }}
              className="rounded-2xl border overflow-hidden"
              style={{ background: "#fff", borderColor: C.border }}>

              {/* ══ Identity ═══════════════════════════════════════════════ */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-[16px] font-black shrink-0"
                    style={{ background: `${C.navy}12`, color: C.navy }}>
                    {t.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-black" style={{ color: C.navy }}>{t.name}</span>
                      <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                        style={{ background: `${C.navy}08`, color: C.textMuted }}>{t.id}</span>
                    </div>
                    <div className="text-[10px] mt-0.5 truncate" style={{ color: C.textMuted }}>
                      {t.qualification}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {t.subjects.map(s => (
                        <span key={s} className="text-[8px] font-black px-2 py-0.5 rounded-full"
                          style={{ background: `${C.amber}15`, color: C.amber }}>{s}</span>
                      ))}
                    </div>
                  </div>
                  {ct && (
                    <div className="shrink-0 flex flex-col items-center px-2.5 py-2 rounded-xl gap-0.5"
                      style={{ background: `${C.amber}12`, border: `1px solid ${C.amber}25` }}>
                      <GraduationCap size={13} style={{ color: C.amber }} />
                      <span className="text-[10px] font-black leading-tight" style={{ color: C.amber }}>
                        {ct.cls}-{ct.section}
                      </span>
                      <span className="text-[7px] font-bold" style={{ color: C.amber + "99" }}>CT</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ══ Contact ════════════════════════════════════════════════ */}
              <div className="px-4 pb-3">
                <div className="h-px mb-2.5" style={{ background: C.border }} />
                <div className="space-y-1">
                  <Row icon={<Phone size={10} />} label="Phone"  value={t.phone} />
                  <Row icon={<Mail size={10} />}  label="Email"  value={t.email} mono />
                  <Row icon={<Users size={10} />} label="Joined" value={t.joinDate} />
                </div>
              </div>

              {/* ══ Subject assignments ════════════════════════════════════ */}
              {(() => {
                const subjEntries   = Object.entries(subjSecs);
                if (subjEntries.length === 0) return null;
                const totalSections = subjEntries.reduce((sum, [, s]) => sum + s.length, 0);
                return (
                  <div className="px-4 pb-3">
                    <div className="h-px mb-2.5" style={{ background: C.border }} />

                    {/* Header */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-1.5">
                        <BookOpen size={9} style={{ color: C.textMuted }} />
                        <span className="text-[8px] font-black uppercase tracking-widest"
                          style={{ color: C.textMuted }}>
                          Subject Assignments
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[8px] font-black px-2 py-0.5 rounded-full"
                          style={{ background: `${C.amber}14`, color: C.amber }}>
                          {subjEntries.length} subj
                        </span>
                        <span className="text-[8px] font-black px-2 py-0.5 rounded-full"
                          style={{ background: `${C.navy}08`, color: C.textMuted }}>
                          {totalSections} sec
                        </span>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="rounded-xl overflow-hidden"
                      style={{ border: `1px solid ${C.border}` }}>
                      {subjEntries.map(([subj, secs], idx) => {
                        const sorted = [...secs].sort();
                        return (
                          <div key={subj}
                            style={{
                              borderBottom: idx < subjEntries.length - 1 ? `1px solid ${C.border}` : undefined,
                              background:   idx % 2 === 0 ? "#fff" : `${C.navy}025`,
                            }}>

                            {/* Row header: subject name + count */}
                            <div className="flex items-center justify-between px-3 pt-2 pb-1">
                              <span className="text-[9px] font-black truncate" style={{ color: C.navy }}>
                                {subj}
                              </span>
                              <span className="text-[7px] font-black px-1.5 py-0.5 rounded-full ml-2 shrink-0"
                                style={{ background: `${C.navy}08`, color: C.textDim }}>
                                {sorted.length} {sorted.length === 1 ? "section" : "sections"}
                              </span>
                            </div>

                            {/* Section chips */}
                            <div className="flex flex-wrap gap-1 px-3 pb-2">
                              {sorted.map(sec => {
                                const clsNum   = sec.match(/\d+/)?.[0] ?? "";
                                const chipCol  = SECT_COLORS[clsNum] ?? C.navy;
                                return (
                                  <span key={sec}
                                    className="text-[9px] font-black px-2 py-0.5 rounded-lg"
                                    style={{ background: `${chipCol}14`, color: chipCol }}>
                                    {sec}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* ══ Performance toggle button ══════════════════════════════ */}
              {hasPerf && (
                <div className="px-4 pb-2">
                  <div className="h-px mb-2.5" style={{ background: C.border }} />
                  <button onClick={() => togglePerf(t.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all active:scale-[0.98]"
                    style={{
                      background: isOpen
                        ? `linear-gradient(135deg, ${scoreColor(overallPct ?? 0)}10 0%, ${scoreColor(overallPct ?? 0)}05 100%)`
                        : `${C.navy}04`,
                      border: `1.5px solid ${isOpen ? scoreColor(overallPct ?? 0) + "30" : C.border}`,
                    }}>

                    {/* Mini ring preview */}
                    {overallPct !== null ? (
                      <div className="relative shrink-0" style={{ width: 36, height: 36 }}>
                        <Ring pct={overallPct} color={scoreColor(overallPct)} size={36} strokeWidth={4} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[9px] font-black leading-none"
                            style={{ color: scoreColor(overallPct) }}>
                            {scoreGrade(overallPct)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-9 h-9 flex items-center justify-center shrink-0 rounded-full"
                        style={{ background: `${C.navy}08` }}>
                        <BarChart3 size={14} style={{ color: C.textMuted }} />
                      </div>
                    )}

                    <div className="flex-1 text-left">
                      <div className="text-[11px] font-black"
                        style={{ color: isOpen ? C.navy : C.textSub }}>
                        Performance Report
                      </div>
                      {!isOpen && overallPct !== null && (
                        <div className="flex gap-2 mt-0.5 flex-wrap">
                          {teachingScore !== null && (
                            <span className="text-[8px] font-bold" style={{ color: C.textMuted }}>
                              Teaching
                              <span className="ml-1" style={{ color: scoreColor(teachingScore) }}>
                                {teachingScore}%
                              </span>
                            </span>
                          )}
                          {ctStats && (
                            <span className="text-[8px] font-bold" style={{ color: C.textMuted }}>
                              Att.
                              <span className="ml-1" style={{ color: scoreColor(ctStats.pct) }}>
                                {ctStats.pct}%
                              </span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.22 }}
                      className="shrink-0">
                      <ChevronDown size={14} style={{ color: isOpen ? C.navy : C.textMuted }} />
                    </motion.div>
                  </button>
                </div>
              )}

              {/* ══ PERFORMANCE PANEL ══════════════════════════════════════ */}
              <AnimatePresence initial={false}>
                {isOpen && hasPerf && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 340, damping: 36 }}
                    style={{ overflow: "hidden" }}>

                    <div className="space-y-4 px-4 pt-3 pb-5"
                      style={{ borderTop: `1px solid ${C.border}` }}>

                      {/* ══ OVERALL SCORE BANNER ══════════════════════════ */}
                      {overallPct !== null && (
                        <div className="rounded-2xl overflow-hidden"
                          style={{
                            background: `linear-gradient(135deg, ${scoreColor(overallPct)}14 0%, ${scoreColor(overallPct)}06 100%)`,
                            border: `1.5px solid ${scoreColor(overallPct)}28`,
                          }}>
                          <div className="flex items-center gap-4 px-4 py-3.5">
                            {/* Big ring */}
                            <div className="relative shrink-0" style={{ width: 78, height: 78 }}>
                              <Ring pct={overallPct} color={scoreColor(overallPct)} size={78} strokeWidth={6} />
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-[20px] font-black leading-none"
                                  style={{ color: scoreColor(overallPct) }}>
                                  {scoreGrade(overallPct)}
                                </span>
                                <span className="text-[9px] font-bold mt-0.5" style={{ color: C.textDim }}>
                                  {overallPct}%
                                </span>
                              </div>
                            </div>

                            {/* Score breakdown bars */}
                            <div className="flex-1 space-y-2 min-w-0">
                              <div className="text-[11px] font-black" style={{ color: C.navy }}>
                                Overall Performance
                              </div>
                              {teachingScore !== null && (
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[8px] font-bold flex items-center gap-1"
                                      style={{ color: C.textMuted }}>
                                      <BarChart3 size={8} /> Teaching Score
                                    </span>
                                    <span className="text-[9px] font-black"
                                      style={{ color: scoreColor(teachingScore) }}>
                                      {scoreGrade(teachingScore)} · {teachingScore}%
                                    </span>
                                  </div>
                                  <HBar pct={teachingScore} color={scoreColor(teachingScore)} thick />
                                </div>
                              )}
                              {ctStats && (
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[8px] font-bold flex items-center gap-1"
                                      style={{ color: C.textMuted }}>
                                      <Users size={8} /> Section Attendance
                                    </span>
                                    <span className="text-[9px] font-black"
                                      style={{ color: scoreColor(ctStats.pct) }}>
                                      {scoreGrade(ctStats.pct)} · {ctStats.pct}%
                                    </span>
                                  </div>
                                  <HBar pct={ctStats.pct} color={scoreColor(ctStats.pct)} thick />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ══ TEACHING PERFORMANCE ══════════════════════════ */}
                      {subjPerfs.length > 0 && (
                        <div>
                          <PanelSection label="Teaching Performance (CT1 Marks)" icon={<BarChart3 size={9} />} />

                          <div className="space-y-3">
                            {subjPerfs.map(sp => {
                              const failing    = (sp.gradeBuckets[3]?.count ?? 0) + (sp.gradeBuckets[4]?.count ?? 0);
                              const filled     = sp.gradeBuckets.filter(b => b.count > 0);
                              const cardColor  = sp.hasData ? scoreColor(sp.overall) : C.textDim;

                              return (
                                <div key={sp.subject}
                                  className="rounded-xl overflow-hidden"
                                  style={{
                                    border:     `1.5px solid ${cardColor}22`,
                                    background: sp.hasData ? `${cardColor}05` : `${C.navy}03`,
                                  }}>

                                  {/* Subject header */}
                                  <div className="flex items-center gap-2 px-3 py-2.5"
                                    style={{ borderBottom: `1px solid ${cardColor}15` }}>
                                    <BookOpen size={11} style={{ color: cardColor, flexShrink: 0 }} />
                                    <span className="text-[11px] font-black flex-1 min-w-0 truncate"
                                      style={{ color: C.navy }}>
                                      {sp.subject}
                                    </span>
                                    {sp.hasData ? (
                                      <>
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full shrink-0"
                                          style={{ background: `${cardColor}18`, color: cardColor }}>
                                          {scoreGrade(sp.overall)} · avg {sp.overall}%
                                        </span>
                                        <span className="text-[8px] shrink-0" style={{ color: C.textDim }}>
                                          {sp.totalStudents} stu.
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full shrink-0"
                                        style={{ background: `${C.navy}08`, color: C.textDim }}>
                                        Marks pending
                                      </span>
                                    )}
                                  </div>

                                  <div className="px-3 py-3 space-y-3">

                                    {sp.hasData ? (
                                      <>
                                        {/* Grade distribution stacked bar */}
                                        <div>
                                          <div className="text-[7px] font-black uppercase tracking-widest mb-1.5"
                                            style={{ color: C.textDim }}>
                                            Grade Distribution
                                          </div>
                                          <div className="flex h-3.5 rounded-full overflow-hidden gap-px">
                                            {GRADE_BUCKETS.map((b, bi) => {
                                              const bucket = sp.gradeBuckets[bi];
                                              if (!bucket || bucket.count === 0) return null;
                                              return (
                                                <motion.div key={b.label}
                                                  initial={{ flex: 0 }}
                                                  animate={{ flex: bucket.count }}
                                                  transition={{ duration: 0.55, ease: "easeOut" }}
                                                  style={{ background: b.color, minWidth: 0 }}
                                                  title={`${b.label}: ${bucket.count} students`}
                                                />
                                              );
                                            })}
                                          </div>
                                          <div className="flex flex-wrap gap-x-2.5 gap-y-1 mt-2">
                                            {filled.map(b => (
                                              <span key={b.label} className="flex items-center gap-1 text-[8px] font-bold"
                                                style={{ color: C.textMuted }}>
                                                <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: b.color }} />
                                                {b.label} {b.count}
                                                <span style={{ color: C.textDim }}>
                                                  ({Math.round((b.count / sp.totalStudents) * 100)}%)
                                                </span>
                                              </span>
                                            ))}
                                          </div>
                                          {failing > 0 && (
                                            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                              className="flex items-center gap-1.5 mt-2 px-2.5 py-1.5 rounded-xl"
                                              style={{ background: "#FEF2F2", border: "1px solid #FCA5A5" }}>
                                              <AlertTriangle size={10} style={{ color: "#DC2626" }} />
                                              <span className="text-[8px] font-black" style={{ color: "#DC2626" }}>
                                                {failing} student{failing !== 1 ? "s" : ""} need urgent attention
                                              </span>
                                            </motion.div>
                                          )}
                                        </div>

                                        {/* Section averages */}
                                        {sp.bars.length > 0 && (
                                          <div>
                                            <div className="text-[7px] font-black uppercase tracking-widest mb-2"
                                              style={{ color: C.textDim }}>
                                              Section Averages
                                            </div>
                                            <div className="space-y-1.5">
                                              {[...sp.bars]
                                                .sort((a, b) => (b.noData ? -1 : 1) - (a.noData ? -1 : 1) || b.pct - a.pct)
                                                .map(bar => bar.noData ? (
                                                  <div key={bar.label} className="flex items-center gap-2">
                                                    <span className="text-[8px] font-bold w-8 shrink-0 text-right"
                                                      style={{ color: C.textMuted }}>{bar.label}</span>
                                                    <div className="flex-1 h-1.5 rounded-full"
                                                      style={{ background: `${C.navy}08` }} />
                                                    <span className="text-[8px] w-8 shrink-0"
                                                      style={{ color: C.textDim }}>—</span>
                                                  </div>
                                                ) : (
                                                  <HBar key={bar.label} label={bar.label} pct={bar.pct}
                                                    color={scoreColor(bar.pct)} />
                                                ))}
                                            </div>
                                          </div>
                                        )}
                                      </>
                                    ) : (
                                      /* No marks entered at all for this subject */
                                      <div>
                                        <div className="text-[7px] font-black uppercase tracking-widest mb-2"
                                          style={{ color: C.textDim }}>
                                          Assigned Sections
                                        </div>
                                        <div className="flex flex-wrap gap-1.5 mb-2">
                                          {sp.bars.map(bar => {
                                            const clsNum  = bar.label.match(/\d+/)?.[0] ?? "";
                                            const chipCol = SECT_COLORS[clsNum] ?? C.navy;
                                            return (
                                              <span key={bar.label}
                                                className="text-[9px] font-black px-2 py-0.5 rounded-lg"
                                                style={{ background: `${chipCol}12`, color: chipCol }}>
                                                {bar.label}
                                              </span>
                                            );
                                          })}
                                        </div>
                                        <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl"
                                          style={{ background: `${C.navy}05`, border: `1px solid ${C.border}` }}>
                                          <Clock size={10} style={{ color: C.textDim }} />
                                          <span className="text-[8px]" style={{ color: C.textMuted }}>
                                            CT1 marks not yet entered for this subject
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* ══ CLASS TEACHER DASHBOARD ════════════════════════ */}
                      {ctStats && t.classTeacherOf && (
                        <div className={subjPerfs.length > 0 ? "border-t pt-4" : "pt-0"}
                          style={{ borderColor: C.border }}>
                          <PanelSection
                            label={`Class Teacher · ${t.classTeacherOf.cls}-${t.classTeacherOf.section} Dashboard`}
                            icon={<GraduationCap size={9} />}
                          />

                          <div className="rounded-2xl overflow-hidden"
                            style={{
                              border: `1.5px solid ${scoreColor(ctStats.pct)}28`,
                              background: "#fff",
                            }}>

                            {/* ── Attendance ring + breakdown ── */}
                            <div className="px-3 py-3.5"
                              style={{
                                background: `linear-gradient(135deg, ${scoreColor(ctStats.pct)}10 0%, ${scoreColor(ctStats.pct)}04 100%)`,
                                borderBottom: `1px solid ${C.border}`,
                              }}>

                              <div className="flex gap-3 items-center">
                                {/* Ring */}
                                <div className="relative shrink-0" style={{ width: 74, height: 74 }}>
                                  <Ring pct={ctStats.pct} color={scoreColor(ctStats.pct)} size={74} strokeWidth={6} />
                                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-[16px] font-black leading-none"
                                      style={{ color: scoreColor(ctStats.pct) }}>
                                      {ctStats.pct}%
                                    </span>
                                    <span className="text-[7px] font-bold mt-0.5" style={{ color: C.textDim }}>
                                      att.
                                    </span>
                                  </div>
                                </div>

                                {/* Attendance bands */}
                                <div className="flex-1 min-w-0">
                                  <div className="text-[9px] font-black mb-1.5" style={{ color: C.navy }}>
                                    Attendance Breakdown
                                  </div>
                                  {[
                                    { label: "Excellent ≥90%", count: ctStats.attendBands.excellent, color: "#10B981" },
                                    { label: "Good 75–90%",    count: ctStats.attendBands.good,      color: "#3B82F6" },
                                    { label: "At Risk <75%",   count: ctStats.attendBands.poor,      color: "#DC2626" },
                                  ].map(band => (
                                    <div key={band.label} className="flex items-center gap-2 mb-1">
                                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: band.color }} />
                                      <span className="text-[8px] font-medium flex-1 truncate"
                                        style={{ color: C.textSub }}>
                                        {band.label}
                                      </span>
                                      <div className="h-1.5 rounded-full overflow-hidden w-10 shrink-0"
                                        style={{ background: `${band.color}14` }}>
                                        <motion.div className="h-full rounded-full"
                                          style={{ background: band.color }}
                                          initial={{ width: 0 }}
                                          animate={{ width: `${ctStats.count > 0 ? (band.count / ctStats.count) * 100 : 0}%` }}
                                          transition={{ duration: 0.6, ease: "easeOut" }} />
                                      </div>
                                      <span className="text-[9px] font-black w-4 shrink-0 text-right"
                                        style={{ color: band.color }}>
                                        {band.count}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* ── Section vs Class comparison ── */}
                            <div className="px-3 py-3"
                              style={{ borderBottom: `1px solid ${C.border}` }}>
                              <div className="text-[7px] font-black uppercase tracking-widest mb-2.5"
                                style={{ color: C.textDim }}>
                                Section vs Class Average
                              </div>
                              <div className="space-y-1.5">
                                {[
                                  { label: `Sec ${t.classTeacherOf.section}`, pct: ctStats.pct,      color: scoreColor(ctStats.pct) },
                                  { label: `Cls ${t.classTeacherOf.cls} avg`, pct: ctStats.classAvg, color: `${C.navy}40` },
                                ].map(row => (
                                  <HBar key={row.label} label={row.label} pct={row.pct} color={row.color} />
                                ))}
                              </div>
                              <div className="flex items-center justify-end gap-1 mt-2">
                                {ctStats.pct >= ctStats.classAvg
                                  ? <TrendingUp size={10} style={{ color: "#10B981" }} />
                                  : <TrendingDown size={10} style={{ color: "#DC2626" }} />}
                                <span className="text-[9px] font-black"
                                  style={{ color: ctStats.pct >= ctStats.classAvg ? "#10B981" : "#DC2626" }}>
                                  {ctStats.pct >= ctStats.classAvg ? "+" : "-"}{Math.abs(ctStats.pct - ctStats.classAvg)}%
                                  {" "}vs class avg
                                </span>
                              </div>
                            </div>

                            {/* ── Fee status blocks ── */}
                            <div className="px-3 py-3">
                              <div className="text-[7px] font-black uppercase tracking-widest mb-2.5 flex items-center gap-1"
                                style={{ color: C.textDim }}>
                                <Wallet size={8} /> Fee Status ({ctStats.count} students)
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {[
                                  { label: "Paid",    count: ctStats.feePaid,    color: "#10B981", bg: "#F0FDF4", border: "#BBF7D0" },
                                  { label: "Partial", count: ctStats.feePartial, color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
                                  { label: "Due",     count: ctStats.feeDue,     color: "#DC2626", bg: "#FEF2F2", border: "#FCA5A5" },
                                ].map(f => (
                                  <div key={f.label}
                                    className="flex flex-col items-center py-3 rounded-xl"
                                    style={{ background: f.bg, border: `1.5px solid ${f.border}` }}>
                                    <span className="text-[22px] font-black leading-none" style={{ color: f.color }}>
                                      {f.count}
                                    </span>
                                    <span className="text-[8px] font-bold mt-1" style={{ color: f.color + "aa" }}>
                                      {f.label}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              {/* Alert if any at risk */}
                              {(ctStats.attendBands.poor > 0 || ctStats.feeDue > 0) && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {ctStats.attendBands.poor > 0 && (
                                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
                                      style={{ background: "#FEF2F2", border: "1px solid #FCA5A5" }}>
                                      <AlertTriangle size={9} style={{ color: "#DC2626" }} />
                                      <span className="text-[8px] font-black" style={{ color: "#DC2626" }}>
                                        {ctStats.attendBands.poor} low attendance
                                      </span>
                                    </div>
                                  )}
                                  {ctStats.feeDue > 0 && (
                                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
                                      style={{ background: "#FFFBEB", border: "1px solid #FDE68A" }}>
                                      <AlertTriangle size={9} style={{ color: "#D97706" }} />
                                      <span className="text-[8px] font-black" style={{ color: "#D97706" }}>
                                        {ctStats.feeDue} fee due
                                      </span>
                                    </div>
                                  )}
                                  {ctStats.attendBands.poor === 0 && ctStats.feeDue === 0 && (
                                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
                                      style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
                                      <CheckCircle size={9} style={{ color: "#10B981" }} />
                                      <span className="text-[8px] font-black" style={{ color: "#10B981" }}>
                                        Section all clear
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ══ Permissions (read-only — manage in Permissions tab) ══════ */}
              <div className="px-4 pb-4">
                <div className="h-px mb-2.5" style={{ background: C.border }} />
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <Shield size={9} style={{ color: C.textMuted }} />
                    <span className="text-[8px] font-black uppercase tracking-widest"
                      style={{ color: C.textMuted }}>Permissions</span>
                  </div>
                  <span className="text-[8px] font-bold" style={{ color: C.textDim }}>
                    Manage in Permissions tab
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PERMS.map(p => {
                    const isOn = getPerm(t, p.key);
                    return (
                      <div key={p.key} title={p.desc}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black"
                        style={{
                          background: isOn ? `${p.color}15` : `${C.navy}06`,
                          color:      isOn ? p.color : C.textDim,
                          border:     `1px solid ${isOn ? p.color + "35" : "transparent"}`,
                        }}>
                        {p.icon} {p.label}
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          );
        })}
      </div>

      {/* ── Empty state ── */}
      {filtered.length === 0 && (
        <div className="py-16 text-center rounded-2xl border"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>
            No teachers match the current filters
          </div>
        </div>
      )}
    </div>
  );
}
