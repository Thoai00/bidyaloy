// components/dashboard/principal/StudentsTab.tsx
"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ChevronDown, ChevronUp, BookOpen, TrendingUp,
  Calendar, GraduationCap, ArrowRight, School,
} from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Teacher, Student, YearRecord, SubjectMark, CLASSES, SECTIONS, ClassLevel, SectionLabel,
  attendancePct, getGrade, getClassTeacher, yearsInSchool,
  MonthlyAttendance, getMonthlyAttendance, getAcademicMonths,
} from "@/lib/data/schoolData";

const PAGE_SIZE = 20;

interface Props {
  students:       Student[];
  teachers:       Teacher[];
  classFilter?:   ClassLevel | "all";
  sectionFilter?: SectionLabel | "all";
  openStudentId?: string | null;
}

const FEE_COLOR: Record<string, string> = { paid: C.success, due: C.error, partial: "#F59E0B" };
const FEE_BG:    Record<string, string> = { paid: `${C.success}15`, due: `${C.error}15`, partial: "#F59E0B20" };

function gradeColor(g: string): string {
  if (g === "A+") return C.success;
  if (g.startsWith("A")) return "#3B82F6";
  if (g === "B") return "#F59E0B";
  return C.error;
}

// ── Subject marks table ───────────────────────────────────────────────────────
function SubjectTable({
  subjects, yearLabel, isCurrent,
}: {
  subjects: SubjectMark[];
  yearLabel: string;
  isCurrent: boolean;
}) {
  const accentClr = isCurrent ? C.amber : C.navy;
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${accentClr}25` }}>
      <div className="flex items-center justify-between px-3.5 py-2.5"
        style={{ background: `${accentClr}08`, borderBottom: `1px solid ${accentClr}20` }}>
        <span className="text-[10px] font-black" style={{ color: accentClr }}>
          {yearLabel} — Subject-wise Marks
        </span>
        <div className="flex items-center gap-3 text-[9px] font-bold" style={{ color: C.textMuted }}>
          <span>CT-1 /30</span>
          <span>H.Y. /100</span>
          <span>Final /100</span>
        </div>
      </div>
      <div className="divide-y" style={{ ['--tw-divide-opacity' as string]: 1 }}>
        {subjects.map((sub, i) => {
          const refMark = sub.final ?? sub.halfYearly ?? sub.ct1;
          const refOut  = sub.final != null ? 100 : sub.halfYearly != null ? 100 : 30;
          const g = refMark !== null ? getGrade(refMark, refOut) : null;
          return (
            <div key={sub.subject}
              className="flex items-center px-3.5 py-2"
              style={{ background: i % 2 === 0 ? "#fff" : `${C.navy}02`, borderColor: `${C.border}` }}>
              {/* Subject */}
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold" style={{ color: C.navy }}>{sub.subject}</span>
              </div>
              {/* CT-1 */}
              <div className="w-16 text-center">
                {sub.ct1 !== null ? (
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-[11px] font-black" style={{ color: C.textSub }}>{sub.ct1}</span>
                    <div className="w-10 h-1 rounded-full" style={{ background: `${C.navy}10` }}>
                      <div className="h-full rounded-full"
                        style={{ width: `${Math.round((sub.ct1 / 30) * 100)}%`, background: gradeColor(getGrade(sub.ct1, 30)) }} />
                    </div>
                  </div>
                ) : <span className="text-[10px] font-bold" style={{ color: C.amber }}>⏳</span>}
              </div>
              {/* H.Y. */}
              <div className="w-16 text-center">
                {sub.halfYearly !== null ? (
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-[11px] font-black" style={{ color: C.textSub }}>{sub.halfYearly}</span>
                    <div className="w-10 h-1 rounded-full" style={{ background: `${C.navy}10` }}>
                      <div className="h-full rounded-full"
                        style={{ width: `${sub.halfYearly}%`, background: gradeColor(getGrade(sub.halfYearly, 100)) }} />
                    </div>
                  </div>
                ) : <span className="text-[10px] font-bold" style={{ color: C.textDim }}>—</span>}
              </div>
              {/* Final */}
              <div className="w-16 text-center">
                {sub.final !== null ? (
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-[11px] font-black" style={{ color: C.textSub }}>{sub.final}</span>
                    <div className="w-10 h-1 rounded-full" style={{ background: `${C.navy}10` }}>
                      <div className="h-full rounded-full"
                        style={{ width: `${sub.final}%`, background: gradeColor(getGrade(sub.final, 100)) }} />
                    </div>
                  </div>
                ) : <span className="text-[10px] font-bold" style={{ color: C.textDim }}>—</span>}
              </div>
              {/* Grade */}
              <div className="w-10 text-center">
                {g !== null ? (
                  <span className="text-[11px] font-black" style={{ color: gradeColor(g) }}>{g}</span>
                ) : (
                  <span className="text-[10px]" style={{ color: C.textDim }}>—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Past year card ────────────────────────────────────────────────────────────
function YearCard({ yr, selected, onClick }: { yr: YearRecord; selected?: boolean; onClick?: () => void }) {
  const avgPct   = Math.round(((yr.ct1 / 30 + yr.halfYearly / 100 + yr.final / 100) / 3) * 100);
  const avgClr   = avgPct >= 80 ? C.success : avgPct >= 60 ? "#F59E0B" : C.error;
  const attClr   = yr.attendancePct >= 85 ? C.success : yr.attendancePct >= 75 ? "#F59E0B" : C.error;
  const promoted = yr.result === "promoted";

  return (
    <div className="rounded-xl p-3 shrink-0 cursor-pointer transition-all"
      onClick={onClick}
      style={{
        width: 122,
        background: selected ? `${C.navy}08` : `${C.navy}04`,
        border: `${selected ? 2 : 1}px solid ${selected ? C.navy : C.border}`,
        boxShadow: selected ? `0 0 0 3px ${C.navy}18` : undefined,
      }}>
      {/* Year + class */}
      <div className="text-[8px] font-black uppercase tracking-wide" style={{ color: C.textMuted }}>
        {yr.academicYear}
      </div>
      <div className="text-[11px] font-black mt-0.5 mb-0.5" style={{ color: C.navy }}>
        Class {yr.cls}
      </div>
      <div className="text-[8px] mb-2.5 truncate" style={{ color: C.textDim }}>{yr.school}</div>

      {/* Marks */}
      <div className="space-y-1.5 mb-2.5">
        {([
          ["CT-1",   yr.ct1,       30],
          ["H.Y.",   yr.halfYearly, 100],
          ["Final",  yr.final,     100],
        ] as [string, number, number][]).map(([label, marks, outOf]) => {
          const g = getGrade(marks, outOf);
          const pct = Math.round((marks / outOf) * 100);
          return (
            <div key={label}>
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[8px] font-medium" style={{ color: C.textDim }}>{label}</span>
                <span className="flex items-center gap-1">
                  <span className="text-[9px] font-black" style={{ color: C.textSub }}>
                    {marks}/{outOf}
                  </span>
                  <span className="text-[9px] font-black" style={{ color: gradeColor(g) }}>{g}</span>
                </span>
              </div>
              <div className="h-1 rounded-full" style={{ background: `${C.navy}08` }}>
                <div className="h-full rounded-full"
                  style={{ width: `${pct}%`, background: gradeColor(g) }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance */}
      <div className="mb-2.5">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[8px] font-bold uppercase tracking-wide" style={{ color: C.textDim }}>
            Attendance
          </span>
          <span className="text-[9px] font-black" style={{ color: attClr }}>
            {yr.attendancePct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
          <div className="h-full rounded-full" style={{ width: `${yr.attendancePct}%`, background: attClr }} />
        </div>
      </div>

      {/* Footer: avg + result */}
      <div className="pt-2 border-t flex items-center justify-between"
        style={{ borderColor: `${C.navy}10` }}>
        <span className="text-[9px] font-black" style={{ color: avgClr }}>{avgPct}%</span>
        <span className="text-[7px] font-bold px-1.5 py-0.5 rounded"
          style={{
            background: promoted ? `${C.success}15` : `${C.error}15`,
            color:      promoted ? C.success : C.error,
          }}>
          {promoted ? "✓ Pass" : "⚠ Retained"}
        </span>
      </div>
    </div>
  );
}

// ── Current year card ─────────────────────────────────────────────────────────
function CurrentYearCard({ s, selected, onClick }: { s: Student; selected?: boolean; onClick?: () => void }) {
  const curAttPct = attendancePct(s);
  const attClr    = curAttPct >= 85 ? C.success : curAttPct >= 75 ? "#F59E0B" : C.error;

  const exams = [
    { label: "CT-1",  marks: s.ct1,       outOf: 30,  pub: s.ct1Published },
    { label: "H.Y.",  marks: s.halfYearly, outOf: 100, pub: s.halfYearlyPublished },
    { label: "Final", marks: s.final,     outOf: 100, pub: s.finalPublished },
  ];

  return (
    <div className="rounded-xl p-3 shrink-0 cursor-pointer transition-all"
      onClick={onClick}
      style={{
        width: 122,
        background: selected ? `${C.amber}15` : `${C.amber}08`,
        border: `${selected ? 2 : 1.5}px solid ${selected ? C.amber : `${C.amber}35`}`,
        boxShadow: selected ? `0 0 0 3px ${C.amber}25` : undefined,
      }}>
      {/* Header */}
      <div className="flex items-center gap-1 mb-0.5">
        <span className="text-[8px] font-black uppercase tracking-wide" style={{ color: C.amber }}>
          2025-26
        </span>
        <span className="text-[7px] font-black px-1 py-0.5 rounded leading-tight"
          style={{ background: `${C.amber}25`, color: C.amber }}>NOW</span>
      </div>
      <div className="text-[11px] font-black mb-0.5" style={{ color: C.navy }}>Class {s.cls}</div>
      <div className="text-[8px] mb-2.5 truncate" style={{ color: C.textDim }}>Bidyaloy Academy</div>

      {/* Marks */}
      <div className="space-y-1.5 mb-2.5">
        {exams.map(ex => {
          const g = ex.marks !== null ? getGrade(ex.marks, ex.outOf) : null;
          const pct = ex.marks !== null ? Math.round((ex.marks / ex.outOf) * 100) : 0;
          return (
            <div key={ex.label}>
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[8px] font-medium" style={{ color: C.textDim }}>{ex.label}</span>
                <span className="flex items-center gap-1">
                  {ex.marks !== null && (
                    <span className="text-[9px] font-black" style={{ color: C.textSub }}>
                      {ex.marks}/{ex.outOf}
                    </span>
                  )}
                  <span className="text-[9px] font-black"
                    style={{ color: ex.marks !== null ? (ex.pub ? gradeColor(g!) : C.amber) : C.textDim }}>
                    {ex.marks !== null ? (ex.pub ? g : "⏳") : "—"}
                  </span>
                </span>
              </div>
              <div className="h-1 rounded-full" style={{ background: `${C.navy}08` }}>
                {ex.marks !== null && ex.pub && (
                  <div className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: gradeColor(g!) }} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance */}
      <div>
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[8px] font-bold uppercase tracking-wide" style={{ color: C.textDim }}>
            Attendance
          </span>
          <span className="text-[9px] font-black" style={{ color: attClr }}>{curAttPct}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
          <div className="h-full rounded-full" style={{ width: `${curAttPct}%`, background: attClr }} />
        </div>
      </div>
    </div>
  );
}

// ── Attendance section — calendar system ─────────────────────────────────────
function AttendanceSection({ s }: { s: Student }) {
  const months = getAcademicMonths(parseInt(s.admissionYear), 2026, 5);
  const [selectedIdx, setSelectedIdx] = useState(months.length - 1); // default: current month

  const attClr = (pct: number) => pct >= 85 ? C.success : pct >= 75 ? "#F59E0B" : C.error;

  const allMonthData: MonthlyAttendance[] = months.map(m =>
    getMonthlyAttendance(s, m.year, m.month)
  );

  const mData      = allMonthData[selectedIdx];
  const firstDow   = new Date(mData.year, mData.month - 1, 1).getDay();
  const monOffset  = (firstDow + 6) % 7; // Mon=0
  const mPct       = mData.workingDays > 0 ? Math.round((mData.presentCount / mData.workingDays) * 100) : 0;
  const absent     = mData.workingDays - mData.presentCount;
  const isNowMonth = selectedIdx === months.length - 1;

  const totalWorking = allMonthData.reduce((a, m) => a + m.workingDays, 0);
  const totalPresent = allMonthData.reduce((a, m) => a + m.presentCount, 0);
  const overallPct   = totalWorking > 0 ? Math.round((totalPresent / totalWorking) * 100) : 0;

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: "#fff", border: `1px solid ${C.border}` }}>

      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b"
        style={{ borderColor: C.border, background: `${C.navy}03` }}>
        <span className="text-[11px] font-black" style={{ color: C.navy }}>Attendance</span>
        <span className="text-[10px] font-black" style={{ color: attClr(overallPct) }}>
          {overallPct}% overall · {totalPresent}/{totalWorking} days
        </span>
      </div>

      {/* Month pill selector */}
      <div className="flex gap-1.5 px-3 pt-2.5 pb-2 overflow-x-auto no-scrollbar border-b"
        style={{ borderColor: C.border }}>
        {allMonthData.map((md, i) => {
          const mp    = md.workingDays > 0 ? Math.round((md.presentCount / md.workingDays) * 100) : 0;
          const isSel = i === selectedIdx;
          const isNow = i === months.length - 1;
          const short = new Date(md.year, md.month - 1, 1)
            .toLocaleDateString("en-US", { month: "short" });
          return (
            <button key={i} onClick={() => setSelectedIdx(i)}
              className="shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl transition-all"
              style={{
                minWidth: 46,
                background: isSel ? C.navy : `${C.navy}05`,
                border: `1.5px solid ${isSel ? C.navy : C.border}`,
              }}>
              <span className="text-[9px] font-black whitespace-nowrap"
                style={{ color: isSel ? "#fff" : C.navy }}>{short}</span>
              {isNow ? (
                <span className="text-[7px] font-black px-1 rounded leading-tight mt-0.5"
                  style={{ background: isSel ? `${C.amber}50` : `${C.amber}25`, color: C.amber }}>
                  NOW
                </span>
              ) : (
                <span className="text-[8px] font-black mt-0.5"
                  style={{ color: isSel ? attClr(mp) : attClr(mp) }}>
                  {mp}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Calendar view */}
      <AnimatePresence mode="wait">
        <motion.div key={selectedIdx}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="p-3.5">

          {/* Month title + stats */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-black" style={{ color: C.navy }}>
                {mData.monthLabel} {mData.year}
              </span>
              {isNowMonth && (
                <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                  style={{ background: `${C.amber}20`, color: C.amber }}>CURRENT</span>
              )}
            </div>
            <span className="text-[9px] font-bold" style={{ color: C.textMuted }}>
              {mData.workingDays} school days
            </span>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { label: "Present", value: mData.presentCount, color: C.success },
              { label: "Absent",  value: absent,              color: absent > 0 ? C.error : C.textDim },
              { label: "Rate",    value: `${mPct}%`,          color: attClr(mPct) },
            ].map(st => (
              <div key={st.label} className="rounded-xl px-2 py-2.5 text-center"
                style={{ background: `${st.color}10`, border: `1px solid ${st.color}22` }}>
                <div className="text-[15px] font-black leading-tight" style={{ color: st.color }}>
                  {st.value}
                </div>
                <div className="text-[8px] font-bold mt-0.5" style={{ color: st.color }}>{st.label}</div>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: `${C.navy}10` }}>
            <motion.div className="h-full rounded-full"
              initial={{ width: 0 }} animate={{ width: `${mPct}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{ background: attClr(mPct) }} />
          </div>

          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d, i) => (
              <div key={d} className="text-center text-[8px] font-black py-1"
                style={{ color: i >= 5 ? C.textDim : C.textMuted }}>{d}</div>
            ))}
          </div>

          {/* Calendar cells */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: monOffset }).map((_, i) => <div key={`e${i}`} />)}
            {mData.days.map((present, di) => {
              const isWk = present === null;
              return (
                <div key={di}
                  title={isWk ? `${di+1} (Weekend)` : `${di+1}: ${present ? "Present" : "Absent"}`}
                  className="aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5"
                  style={{
                    background: isWk ? `${C.navy}05` : present ? `${C.success}20` : `${C.error}15`,
                    border: `1px solid ${isWk ? `${C.navy}08` : present ? `${C.success}35` : `${C.error}30`}`,
                  }}>
                  <span className="text-[9px] font-black leading-none"
                    style={{ color: isWk ? C.textDim : present ? C.success : C.error }}>
                    {di + 1}
                  </span>
                  {!isWk && (
                    <span className="text-[7px] leading-none"
                      style={{ color: present ? C.success : C.error }}>
                      {present ? "●" : "×"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-3 text-[8px] font-bold" style={{ color: C.textMuted }}>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded inline-block"
                style={{ background: `${C.success}20`, border: `1px solid ${C.success}35` }} />
              Present
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded inline-block"
                style={{ background: `${C.error}15`, border: `1px solid ${C.error}30` }} />
              Absent
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded inline-block"
                style={{ background: `${C.navy}05`, border: `1px solid ${C.navy}08` }} />
              Weekend
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ── Student expanded detail ───────────────────────────────────────────────────
function StudentDetail({ student: s, teachers }: { student: Student; teachers: Teacher[] }) {
  const ct  = getClassTeacher(teachers, s.cls, s.section);
  const yrs = yearsInSchool(s);
  const [selectedYearKey, setSelectedYearKey] = useState<string>("current");

  const selectedSubjects: SubjectMark[] = selectedYearKey === "current"
    ? s.subjectMarks
    : (s.pastYears.find(yr => yr.academicYear === selectedYearKey)?.subjects ?? []);

  const selectedLabel = selectedYearKey === "current"
    ? `2025-26 (Current)`
    : `${selectedYearKey} — Class ${s.pastYears.find(yr => yr.academicYear === selectedYearKey)?.cls ?? ""}`;

  // Academic trend across past years
  const trend = (() => {
    if (s.pastYears.length < 2) return null;
    const last  = s.pastYears[s.pastYears.length - 1];
    const first = s.pastYears[0];
    const pLast  = Math.round(((last.ct1  / 30 + last.halfYearly  / 100 + last.final  / 100) / 3) * 100);
    const pFirst = Math.round(((first.ct1 / 30 + first.halfYearly / 100 + first.final / 100) / 3) * 100);
    const d = pLast - pFirst;
    if (d >  5) return { text: `↑ ${d}% improved`,         color: C.success };
    if (d < -5) return { text: `↓ ${Math.abs(d)}% declined`, color: C.error };
    return           { text: "→ Consistent",                 color: "#3B82F6" };
  })();

  return (
    <div className="p-4 space-y-4" style={{ background: `${C.amber}04` }}>

      {/* ── Info row ── */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "Guardian",  value: s.guardianName,  icon: <BookOpen size={10} />,      color: undefined },
          { label: "Phone",     value: s.guardianPhone, icon: <TrendingUp size={10} />,    color: undefined },
          { label: "Class T.",  value: ct?.name || "—", icon: <GraduationCap size={10} />, color: undefined },
          { label: "Fee Due",
            value: s.feeDue > 0 ? `৳${s.feeDue.toLocaleString()}` : "None",
            icon: <Calendar size={10} />,
            color: s.feeDue > 0 ? C.error : C.success },
        ].map(row => (
          <div key={row.label} className="rounded-xl p-2.5"
            style={{ background: "#fff", border: `1px solid ${C.border}` }}>
            <div className="flex items-center gap-1 mb-0.5 text-[10px]" style={{ color: C.textMuted }}>
              {row.icon}<span className="font-bold">{row.label}</span>
            </div>
            <div className="text-[11px] font-black truncate" style={{ color: row.color || C.navy }}>
              {row.value}
            </div>
          </div>
        ))}
      </div>

      {/* ── School / Admission background ── */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#fff", border: `1px solid ${s.isTransfer ? "#6366F130" : C.border}` }}>
        <div className="flex items-center gap-2.5 px-3.5 py-3"
          style={{ background: s.isTransfer ? "#6366F108" : `${C.navy}03` }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: s.isTransfer ? "#6366F118" : `${C.navy}10` }}>
            <School size={14} style={{ color: s.isTransfer ? "#6366F1" : C.navy }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-black" style={{ color: C.navy }}>
                {s.isTransfer ? "Transferred from:" : "Admitted from:"}
              </span>
              {s.isTransfer && (
                <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                  style={{ background: "#6366F118", color: "#6366F1" }}>TRANSFER</span>
              )}
            </div>
            <div className="text-[10px] font-bold mt-0.5 truncate" style={{ color: C.textSub }}>
              {s.previousSchool}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] font-black" style={{ color: C.amber }}>
              {s.admissionYear}
            </div>
            <div className="text-[8px]" style={{ color: C.textDim }}>
              Class {s.admissionClass} entry
            </div>
            <div className="text-[8px] font-bold" style={{ color: C.navy }}>
              {yrs} yr{yrs > 1 ? "s" : ""} here
            </div>
          </div>
        </div>
      </div>

      {/* ── Academic Journey ── */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#fff", border: `1px solid ${C.border}` }}>
        <div className="flex items-center justify-between px-3.5 py-2.5 border-b"
          style={{ borderColor: C.border, background: `${C.navy}03` }}>
          <span className="text-[11px] font-black" style={{ color: C.navy }}>
            Academic History
          </span>
          <div className="flex items-center gap-2">
            {trend && (
              <span className="text-[9px] font-bold" style={{ color: trend.color }}>
                {trend.text}
              </span>
            )}
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: `${C.amber}15`, color: C.amber }}>
              {yrs} Year{yrs > 1 ? "s" : ""} Total
            </span>
          </div>
        </div>

        <div className="p-3 overflow-x-auto no-scrollbar">
          {s.pastYears.length === 0 ? (
            /* First year at Bidyaloy — just show current */
            <div className="flex items-center gap-3">
              <div className="text-[10px] font-bold" style={{ color: C.textMuted }}>
                {s.isTransfer
                  ? `First year at Bidyaloy Academy (transferred from ${s.previousSchool.split(",")[0]})`
                  : "First year at Bidyaloy Academy (2025-26)"}
              </div>
              <ArrowRight size={14} style={{ color: C.textDim }} />
              <CurrentYearCard s={s}
                selected={selectedYearKey === "current"}
                onClick={() => setSelectedYearKey("current")} />
            </div>
          ) : (
            <div className="flex items-start gap-0"
              style={{ minWidth: `${(s.pastYears.length + 1) * 140}px` }}>
              {s.pastYears.map((yr, i) => (
                <React.Fragment key={yr.academicYear}>
                  <div className="shrink-0">
                    <div className="text-center mb-1.5" style={{ width: 122 }}>
                      <span className="text-[7px] font-bold uppercase tracking-wider"
                        style={{ color: C.textDim }}>
                        Year {i + 1}
                      </span>
                    </div>
                    <YearCard yr={yr}
                      selected={selectedYearKey === yr.academicYear}
                      onClick={() => setSelectedYearKey(yr.academicYear)} />
                  </div>
                  <div className="shrink-0 self-center px-1.5">
                    <ArrowRight size={14} style={{ color: `${C.navy}25` }} />
                  </div>
                </React.Fragment>
              ))}
              {/* Current year */}
              <div className="shrink-0">
                <div className="text-center mb-1.5" style={{ width: 122 }}>
                  <span className="text-[7px] font-bold uppercase tracking-wider"
                    style={{ color: C.amber }}>
                    Year {s.pastYears.length + 1} · Now
                  </span>
                </div>
                <CurrentYearCard s={s}
                  selected={selectedYearKey === "current"}
                  onClick={() => setSelectedYearKey("current")} />
              </div>
            </div>
          )}
        </div>

        {/* Subject marks table for selected year */}
        {selectedSubjects.length > 0 && (
          <div className="px-3 pb-3">
            <SubjectTable
              subjects={selectedSubjects}
              yearLabel={selectedLabel}
              isCurrent={selectedYearKey === "current"} />
          </div>
        )}
      </div>

      {/* ── Attendance (30-day + monthly calendar) ── */}
      <AttendanceSection s={s} />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function StudentsTab({ students, teachers, classFilter, sectionFilter, openStudentId }: Props) {
  const [filterClass,   setFilterClass]   = useState<ClassLevel | "all">(classFilter   ?? "all");
  const [filterSection, setFilterSection] = useState<SectionLabel | "all">(sectionFilter ?? "all");
  const [filterFee,     setFilterFee]     = useState<"all"|"paid"|"due"|"partial">("all");
  const [filterAdm,     setFilterAdm]     = useState<"all"|"direct"|"transfer">("all");
  const [search,        setSearch]        = useState("");
  const [expandedId,    setExpandedId]    = useState<string | null>(null);
  const [visibleCount,  setVisibleCount]  = useState(PAGE_SIZE);

  // Track which openStudentId we have already handled to avoid re-triggering
  const lastOpenId = useRef<string | null>(null);
  // Map student id → card DOM element for scroll targeting
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // ── Pre-compute attendancePct once ──────────────────────────────────────────
  const pctMap = useMemo(() => {
    const m = new Map<string, number>();
    students.forEach(s => m.set(s.id, attendancePct(s)));
    return m;
  }, [students]);
  const getPct = useCallback((s: Student) => pctMap.get(s.id) ?? 0, [pctMap]);

  // ── Sync from Classes tab navigation (class+section pre-filter) ─────────────
  useEffect(() => {
    if (classFilter   !== undefined) setFilterClass(classFilter);
    if (sectionFilter !== undefined) setFilterSection(sectionFilter);
  }, [classFilter, sectionFilter]);

  // ── Auto-expand + scroll when navigating from Attendance tab ────────────────
  useEffect(() => {
    if (!openStudentId || openStudentId === lastOpenId.current) return;
    lastOpenId.current = openStudentId;
    // Clear all filters so the student is always visible
    setFilterClass("all");
    setFilterSection("all");
    setFilterFee("all");
    setFilterAdm("all");
    setSearch("");
    setVisibleCount(students.length);   // render all so the card mounts
    setExpandedId(openStudentId);
    // Scroll after the card has time to mount and expand
    const timer = setTimeout(() => {
      cardRefs.current.get(openStudentId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 220);
    return () => clearTimeout(timer);
  }, [openStudentId, students.length]);

  // ── Reset pagination when filters change ────────────────────────────────────
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filterClass, filterSection, filterFee, filterAdm, search]);

  const filtered = useMemo(() => students.filter(s => {
    if (filterClass   !== "all" && s.cls       !== filterClass)   return false;
    if (filterSection !== "all" && s.section   !== filterSection) return false;
    if (filterFee     !== "all" && s.feeStatus !== filterFee)     return false;
    if (filterAdm === "transfer" && !s.isTransfer)                return false;
    if (filterAdm === "direct"   &&  s.isTransfer)                return false;
    if (search) {
      const q = search.toLowerCase();
      if (!s.name.toLowerCase().includes(q) &&
          !String(s.roll).includes(q) &&
          !s.id.toLowerCase().includes(q) &&
          !s.previousSchool.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [students, filterClass, filterSection, filterFee, filterAdm, search]);

  const transferCount = students.filter(s => s.isTransfer).length;
  const visible       = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Students</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            {filtered.length} of {students.length} students shown
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            { label: "Paid",     count: students.filter(s => s.feeStatus === "paid").length,  color: C.success },
            { label: "Due",      count: students.filter(s => s.feeStatus === "due").length,   color: C.error },
            { label: "↓75%",     count: students.filter(s => getPct(s) < 75).length,         color: "#F59E0B" },
            { label: "Transfer", count: transferCount,                                         color: "#6366F1" },
          ].map(st => (
            <div key={st.label} className="px-3 py-1.5 rounded-xl text-center"
              style={{ background: `${st.color}12`, border: `1px solid ${st.color}25` }}>
              <div className="text-base font-black leading-none" style={{ color: st.color }}>
                {st.count}
              </div>
              <div className="text-[9px] font-bold mt-0.5" style={{ color: st.color }}>{st.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-2xl border p-3 sm:p-4" style={{ background: "#fff", borderColor: C.border }}>
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[160px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, roll or school…"
              className="w-full pl-8 pr-3 py-2 rounded-xl text-[12px] font-medium outline-none"
              style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
          </div>
          {[
            { value: filterClass,   onChange: (v: string) => setFilterClass(v as ClassLevel | "all"),
              options: [["all","All Classes"], ...CLASSES.map(c => [c, `Class ${c}`])] },
            { value: filterSection, onChange: (v: string) => setFilterSection(v as SectionLabel | "all"),
              options: [["all","All Sec"], ...SECTIONS.map(s => [s, `Sec ${s}`])] },
            { value: filterFee,     onChange: (v: string) => setFilterFee(v as typeof filterFee),
              options: [["all","All Fees"],["paid","Paid"],["due","Due"],["partial","Partial"]] },
            { value: filterAdm,     onChange: (v: string) => setFilterAdm(v as typeof filterAdm),
              options: [["all","All Students"],["direct","Direct Admission"],["transfer","Transfer"]] },
          ].map((f, fi) => (
            <select key={fi} value={f.value} onChange={e => f.onChange(e.target.value)}
              className="px-3 py-2 rounded-xl text-[12px] font-medium outline-none"
              style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.navy }}>
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* Student cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((s, i) => {
          const pct        = getPct(s);
          const isExpanded = expandedId === s.id;
          const yrs        = yearsInSchool(s);
          return (
            <motion.div key={s.id}
              ref={(el: HTMLDivElement | null) => {
                if (el) cardRefs.current.set(s.id, el);
                else    cardRefs.current.delete(s.id);
              }}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i % PAGE_SIZE, 9) * 0.04 }}
              className="rounded-2xl border overflow-hidden cursor-pointer"
              style={{ background: "#fff", borderColor: isExpanded ? C.amber : C.border }}
              onClick={() => setExpandedId(isExpanded ? null : s.id)}>

              <div className="p-4">
                <div className="flex items-start gap-3">
                  {/* Avatar with years badge */}
                  <div className="relative w-10 h-10 shrink-0">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black"
                      style={{ background: `linear-gradient(135deg, ${C.navy}20, ${C.navy}10)`, color: C.navy }}>
                      {s.name.charAt(0)}
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full
                      flex items-center justify-center text-[7px] font-black"
                      style={{ background: s.isTransfer ? "#6366F1" : C.amber, color: "#fff" }}>
                      {yrs}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <div className="text-[13px] font-black leading-tight truncate"
                            style={{ color: C.navy }}>
                            {s.name}
                          </div>
                          {s.isTransfer && (
                            <span className="text-[7px] font-black px-1 py-0.5 rounded shrink-0"
                              style={{ background: "#6366F115", color: "#6366F1" }}>
                              TRANSFER
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] mt-0.5 font-medium" style={{ color: C.textMuted }}>
                          Roll {s.roll} · Class {s.cls}-{s.section}
                          <span style={{ color: s.isTransfer ? "#6366F1" : C.amber }}>
                            {" "}· {yrs} yr{yrs > 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="text-[9px] mt-0.5 truncate" style={{ color: C.textDim }}>
                          {s.isTransfer ? "⇢ " : "↳ "}{s.previousSchool.split(",")[0]}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full capitalize"
                          style={{ background: FEE_BG[s.feeStatus], color: FEE_COLOR[s.feeStatus] }}>
                          {s.feeStatus}{s.feeDue > 0 ? ` ৳${(s.feeDue / 1000).toFixed(1)}k` : ""}
                        </span>
                        {isExpanded
                          ? <ChevronUp   size={13} style={{ color: C.amber }} />
                          : <ChevronDown size={13} style={{ color: C.textMuted }} />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attendance bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-bold" style={{ color: C.textMuted }}>Attendance</span>
                    <span className="text-[10px] font-black"
                      style={{ color: pct >= 85 ? C.success : pct >= 75 ? "#F59E0B" : C.error }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: C.border }}>
                    <div className="h-full rounded-full transition-all"
                      style={{
                        width:      `${pct}%`,
                        background: pct >= 85 ? C.success : pct >= 75 ? "#F59E0B" : C.error,
                      }} />
                  </div>
                </div>

                {/* Exam + year dots */}
                <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                  {[
                    { label: "CT1",   pub: s.ct1Published,       marks: s.ct1 },
                    { label: "HY",    pub: s.halfYearlyPublished, marks: s.halfYearly },
                    { label: "Final", pub: s.finalPublished,      marks: s.final },
                  ].map(ex => (
                    <span key={ex.label}
                      className="text-[8px] font-black px-1.5 py-0.5 rounded"
                      style={{
                        background: ex.marks === null ? `${C.navy}06` : ex.pub ? `${C.success}15` : `${C.amber}15`,
                        color:      ex.marks === null ? C.textDim     : ex.pub ? C.success         : C.amber,
                      }}>
                      {ex.label} {ex.marks === null ? "–" : ex.pub ? "✓" : "⏳"}
                    </span>
                  ))}
                  <div className="ml-auto flex items-center gap-0.5">
                    {Array.from({ length: yrs }, (_, i) => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full"
                        style={{
                          background: i === yrs - 1
                            ? (s.isTransfer ? "#6366F1" : C.amber)
                            : `${C.navy}25`,
                        }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Expanded detail — stop propagation so clicks inside don't close the card */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={  { height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden border-t"
                    style={{ borderColor: `${C.amber}30` }}
                    onClick={e => e.stopPropagation()}>
                    <StudentDetail student={s} teachers={teachers} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Show more */}
      {filtered.length > visibleCount && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-2xl text-[12px] font-bold border"
            style={{ background: "#fff", borderColor: C.border, color: C.navy }}>
            Show {Math.min(PAGE_SIZE, filtered.length - visibleCount)} more
            <span style={{ color: C.textMuted }}>
              {" "}({filtered.length - visibleCount} remaining)
            </span>
          </button>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="py-16 text-center rounded-2xl border" style={{ background: "#fff", borderColor: C.border }}>
          <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>
            No students match the current filters
          </div>
        </div>
      )}
    </div>
  );
}
