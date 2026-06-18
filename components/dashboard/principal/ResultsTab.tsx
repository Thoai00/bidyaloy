// components/dashboard/principal/ResultsTab.tsx
"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle, Clock, ChevronDown, BarChart3,
  GraduationCap, BookOpen, Users, AlertCircle,
  Bell, Send, AlarmClock, X, BellRing,
  ChevronLeft, ChevronRight, Zap,
} from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Student, Teacher, SubjectMark, ClassLevel, SectionLabel,
  CLASS_SECTIONS, SUBJECTS, getClassTeacher,
} from "@/lib/data/schoolData";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Props {
  students:     Student[];
  teachers:     Teacher[];
  onUpdate:     (students: Student[]) => void;
  allowedTerms?: ExamType[];
}

type ExamType  = "ct1" | "halfYearly" | "final";
type ToastKind = "success" | "warn" | "info";

// ── Constants ─────────────────────────────────────────────────────────────────

const EXAMS: ExamType[] = ["ct1", "halfYearly", "final"];

const EXAM_LABEL: Record<ExamType, string> = {
  ct1: "Class Test 1", halfYearly: "Half Yearly", final: "Final Exam",
};
const EXAM_SHORT: Record<ExamType, string> = {
  ct1: "CT-1", halfYearly: "Half-Yr", final: "Final",
};
const PUB_FIELD: Record<ExamType, "ct1Published" | "halfYearlyPublished" | "finalPublished"> = {
  ct1: "ct1Published", halfYearly: "halfYearlyPublished", final: "finalPublished",
};
const CLASS_COLORS: Record<string, string> = {
  "6": "#3B82F6", "7": "#8B5CF6", "8": C.amber, "9": "#10B981", "10": "#EC4899",
};
const MEDIUM = "Bangla Medium";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAY_ABBREV = ["Su","Mo","Tu","We","Th","Fr","Sa"];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getMarkValue(sm: SubjectMark | undefined, term: ExamType): number | null {
  if (!sm) return null;
  return term === "ct1" ? sm.ct1 : term === "halfYearly" ? sm.halfYearly : sm.final;
}

function hasMarks(ss: Student[], subject: string, term: ExamType): boolean {
  if (ss.length === 0) return false;
  return ss.every(s => {
    const sm  = s.subjectMarks.find(m => m.subject === subject);
    const val = getMarkValue(sm, term);
    return val !== null && val !== undefined;
  });
}

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr + "T00:00:00");
  const today  = new Date(); today.setHours(0,0,0,0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function urgencyColor(days: number | null): string {
  if (days === null) return C.textMuted;
  if (days <= 0)     return C.error;
  if (days <= 2)     return "#F97316";
  if (days <= 5)     return C.amber;
  return C.success;
}

function urgencyLabel(days: number | null): string {
  if (days === null) return "No deadline set";
  if (days < 0)      return `${Math.abs(days)}d overdue`;
  if (days === 0)    return "Due today!";
  if (days === 1)    return "Tomorrow!";
  return `${days} days left`;
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

function todayNorm(): Date {
  const d = new Date(); d.setHours(0,0,0,0); return d;
}

// ── CalendarPicker ────────────────────────────────────────────────────────────

interface CalProps {
  value:    string;   // YYYY-MM-DD or ""
  onChange: (v: string) => void;
  urgColor: string;
}

function CalendarPicker({ value, onChange, urgColor }: CalProps) {
  const today    = todayNorm();
  const selected = value ? new Date(value + "T00:00:00") : null;

  const [vm, setVm] = useState(() => {
    const d = selected ?? today;
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  // Sync view when deadline changes externally (term switch)
  useEffect(() => {
    if (value) {
      const d = new Date(value + "T00:00:00");
      setVm({ year: d.getFullYear(), month: d.getMonth() });
    }
  }, [value]);

  const daysInMonth    = new Date(vm.year, vm.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(vm.year, vm.month, 1).getDay();

  // Build grid cells (null = empty prefix)
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++)    cells.push(d);
  while (cells.length % 7 !== 0)             cells.push(null);

  const prevMonth = () => setVm(({ year, month }) =>
    month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 });
  const nextMonth = () => setVm(({ year, month }) =>
    month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 });

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-3 px-1">
        <button
          onClick={prevMonth}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all active:scale-90"
          style={{ background: `${C.navy}08`, color: C.navy }}>
          <ChevronLeft size={13} />
        </button>

        <span className="text-[12px] font-black" style={{ color: C.navy }}>
          {MONTH_NAMES[vm.month]} {vm.year}
        </span>

        <button
          onClick={nextMonth}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all active:scale-90"
          style={{ background: `${C.navy}08`, color: C.navy }}>
          <ChevronRight size={13} />
        </button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 mb-1.5">
        {DAY_ABBREV.map(d => (
          <div key={d} className="flex items-center justify-center">
            <span className="text-[8px] font-black uppercase tracking-wide"
              style={{ color: d === "Su" ? "#EF4444" : C.textMuted }}>
              {d}
            </span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} className="h-8" />;

          const cellDate = new Date(vm.year, vm.month, day);
          cellDate.setHours(0,0,0,0);
          const isPast       = cellDate < today;
          const isToday      = cellDate.getTime() === today.getTime();
          const isSelected   = selected !== null && cellDate.getTime() === selected.getTime();
          const isSunday     = cellDate.getDay() === 0;
          const dateStr      = toDateStr(vm.year, vm.month, day);

          return (
            <motion.button
              key={day}
              whileHover={!isPast ? { scale: 1.12 } : undefined}
              whileTap={!isPast  ? { scale: 0.92 } : undefined}
              onClick={() => !isPast && onChange(isSelected ? "" : dateStr)}
              disabled={isPast}
              className="h-8 w-full flex items-center justify-center rounded-xl text-[11px] font-bold transition-colors relative"
              style={{
                background: isSelected
                  ? urgColor
                  : isToday
                  ? `${C.navy}14`
                  : "transparent",
                color: isSelected
                  ? "#fff"
                  : isPast
                  ? C.textDim
                  : isSunday
                  ? "#EF4444"
                  : C.navy,
                opacity:  isPast ? 0.38 : 1,
                cursor:   isPast ? "default" : "pointer",
                fontWeight: isSelected || isToday ? 900 : 600,
                boxShadow: isSelected ? `0 2px 8px ${urgColor}50` : undefined,
              }}>
              {day}
              {/* Today dot */}
              {isToday && !isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ background: C.navy }} />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ResultsTab({ students, teachers, onUpdate, allowedTerms }: Props) {
  const visibleTerms = allowedTerms ?? EXAMS;
  const [activeTerm,        setActiveTerm]        = useState<ExamType>(() => visibleTerms[0] ?? "ct1");
  const [expandedKey,       setExpandedKey]       = useState<string | null>(null);
  const [deadlines,         setDeadlines]         = useState<Record<ExamType, string>>({ ct1: "", halfYearly: "", final: "" });
  const [remindedIds,       setRemindedIds]       = useState<Set<string>>(new Set());
  const [showReminderPanel, setShowReminderPanel] = useState(false);
  const [toast,             setToast]             = useState<{ msg: string; kind: ToastKind } | null>(null);

  // Reset reminders on term switch
  useEffect(() => {
    setRemindedIds(new Set());
    setShowReminderPanel(false);
  }, [activeTerm]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const flash = useCallback((msg: string, kind: ToastKind = "success") =>
    setToast({ msg, kind }), []);

  const toggle = (key: string) =>
    setExpandedKey(prev => prev === key ? null : key);

  // ── Publish helpers ─────────────────────────────────────────────────────────

  const publishSection = useCallback((cls: ClassLevel, section: SectionLabel) =>
    onUpdate(students.map(s =>
      s.cls === cls && s.section === section
        ? { ...s, [PUB_FIELD[activeTerm]]: true } : s,
    )), [students, activeTerm, onUpdate]);

  const unpublishSection = useCallback((cls: ClassLevel, section: SectionLabel) =>
    onUpdate(students.map(s =>
      s.cls === cls && s.section === section
        ? { ...s, [PUB_FIELD[activeTerm]]: false } : s,
    )), [students, activeTerm, onUpdate]);

  // ── Computed section data ───────────────────────────────────────────────────

  const sections = useMemo(() => CLASS_SECTIONS.map(({ cls, section }) => {
    const key      = `${cls}-${section}`;
    const color    = CLASS_COLORS[cls] ?? C.navy;
    const ct       = getClassTeacher(teachers, cls, section);
    const subjects = SUBJECTS[cls] ?? [];
    const ss       = students.filter(s => s.cls === cls && s.section === section);

    const subjectRows = subjects.map(subject => {
      const teacher = teachers.find(t =>
        t.classAssignments.some(a => a.cls === cls && a.section === section && a.subject === subject),
      );
      return { subject, teacher, marked: hasMarks(ss, subject, activeTerm) };
    });

    const enteredCount = subjectRows.filter(r => r.marked).length;
    const allEntered   = enteredCount === subjects.length && subjects.length > 0;
    const isPublished  = ss.length > 0 && ss.every(s => s[PUB_FIELD[activeTerm]]);

    return { key, cls, section, color, ct, subjectRows, enteredCount, allEntered, isPublished, studentCount: ss.length };
  }), [students, teachers, activeTerm]);

  // ── Pending teachers (examiner + unmarked subject) ─────────────────────────

  const pendingTeachers = useMemo(() => {
    const map = new Map<string, { teacher: Teacher; items: string[] }>();
    sections.forEach(({ cls, section, subjectRows }) => {
      subjectRows.forEach(({ subject, teacher, marked }) => {
        if (!marked && teacher && teacher.isExaminer) {
          const entry = map.get(teacher.id) ?? { teacher, items: [] };
          entry.items.push(`${cls}-${section} · ${subject}`);
          map.set(teacher.id, entry);
        }
      });
    });
    return Array.from(map.values());
  }, [sections]);

  // ── Summary counts ──────────────────────────────────────────────────────────

  const publishedCount  = sections.filter(s => s.isPublished).length;
  const readyCount      = sections.filter(s => s.allEntered && !s.isPublished).length;
  const inProgressCount = sections.length - publishedCount - readyCount;

  // ── Deadline / urgency ──────────────────────────────────────────────────────

  const deadline = deadlines[activeTerm];
  const days     = daysUntil(deadline);
  const urgColor = urgencyColor(days);

  // ── Publish All ─────────────────────────────────────────────────────────────

  const publishAll = useCallback(() => {
    const ready = sections.filter(s => s.allEntered && !s.isPublished);
    if (ready.length === 0) return;
    onUpdate(students.map(s => {
      const isReady = ready.some(r => r.cls === s.cls && r.section === s.section);
      return isReady ? { ...s, [PUB_FIELD[activeTerm]]: true } : s;
    }));
    flash(`Published ${ready.length} section${ready.length !== 1 ? "s" : ""}`, "success");
  }, [sections, students, activeTerm, onUpdate, flash]);

  // ── Reminder helpers ────────────────────────────────────────────────────────

  const allAlreadyReminded = pendingTeachers.length > 0 &&
    pendingTeachers.every(({ teacher }) => remindedIds.has(teacher.id));

  const remindTeacher = (id: string, name: string) => {
    setRemindedIds(prev => new Set(prev).add(id));
    flash(`Reminder sent to ${name.split(" ").slice(0, 2).join(" ")}`, "success");
  };
  const remindAll = () => {
    if (allAlreadyReminded) return;
    const next = new Set(remindedIds);
    pendingTeachers.forEach(({ teacher }) => next.add(teacher.id));
    setRemindedIds(next);
    flash(`Reminder sent to ${pendingTeachers.length} teacher${pendingTeachers.length !== 1 ? "s" : ""}`, "success");
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Results</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {publishedCount} of {sections.length} sections published
          {readyCount > 0 && ` · ${readyCount} ready to publish`}
        </p>
      </div>

      {/* ── Term selector ── */}
      <div className="flex gap-1 p-1 rounded-2xl"
        style={{ background: `${C.navy}07`, border: `1px solid ${C.border}` }}>
        {visibleTerms.map(exam => (
          <button key={exam} onClick={() => setActiveTerm(exam)}
            className="flex-1 py-2.5 rounded-xl text-[12px] font-black transition-all"
            style={{
              background: activeTerm === exam ? "#fff" : "transparent",
              color:      activeTerm === exam ? C.navy : C.textMuted,
              boxShadow:  activeTerm === exam ? `0 1px 6px ${C.navy}15` : undefined,
            }}>
            {EXAM_SHORT[exam]}
          </button>
        ))}
      </div>

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Published",   value: publishedCount,  color: C.success },
          { label: "Ready",       value: readyCount,      color: "#3B82F6" },
          { label: "In Progress", value: inProgressCount, color: C.amber   },
        ].map(item => (
          <div key={item.label}
            className="flex flex-col items-center py-3 rounded-xl"
            style={{ background: `${item.color}10`, border: `1px solid ${item.color}25` }}>
            <span className="text-[22px] font-black leading-tight" style={{ color: item.color }}>
              {item.value}
            </span>
            <span className="text-[8px] font-bold mt-0.5" style={{ color: C.textMuted }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          DEADLINE CALENDAR CARD
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="rounded-2xl overflow-hidden"
        style={{
          border:    `1.5px solid ${days !== null && days <= 2 ? urgColor + "80" : C.border}`,
          background: "#fff",
          boxShadow:  days !== null && days <= 0 ? `0 0 0 3px ${C.error}18` : undefined,
        }}>

        {/* Card gradient header */}
        <div className="px-4 py-3.5 flex items-center gap-2.5"
          style={{
            background:   `linear-gradient(135deg, ${urgColor}14 0%, ${urgColor}06 100%)`,
            borderBottom: `1px solid ${urgColor}22`,
          }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: urgColor + "20" }}>
            <AlarmClock size={16} style={{ color: urgColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-black" style={{ color: C.navy }}>
              Mark Submission Deadline
            </div>
            <div className="text-[9px] font-medium" style={{ color: C.textMuted }}>
              {EXAM_LABEL[activeTerm]} — set last date for mark entry
            </div>
          </div>
          {days !== null && (
            <motion.div key={`${activeTerm}-${days}`}
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <span className="text-[9px] font-black px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap"
                style={{ background: urgColor + "20", color: urgColor }}>
                {urgencyLabel(days)}
              </span>
            </motion.div>
          )}
        </div>

        {/* Calendar body */}
        <div className="px-4 pt-4 pb-3">
          <CalendarPicker
            value={deadline}
            onChange={v => setDeadlines(prev => ({ ...prev, [activeTerm]: v }))}
            urgColor={urgColor}
          />
        </div>

        {/* Selected date display */}
        <div className="mx-4 mb-3">
          {deadline ? (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
              style={{
                background:  urgColor + "10",
                border:      `1px solid ${urgColor}30`,
              }}>
              <div className="w-5 h-5 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: urgColor + "20" }}>
                <AlarmClock size={10} style={{ color: urgColor }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black" style={{ color: C.navy }}>
                  Deadline: {new Date(deadline + "T00:00:00").toLocaleDateString("en-BD", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </div>
                {days !== null && (
                  <div className="text-[9px] font-bold" style={{ color: urgColor }}>
                    {days < 0
                      ? `${Math.abs(days)} day${Math.abs(days) !== 1 ? "s" : ""} past deadline`
                      : days === 0 ? "Due today"
                      : `${days} day${days !== 1 ? "s" : ""} remaining for teachers to submit`}
                  </div>
                )}
              </div>
              <button onClick={() => setDeadlines(prev => ({ ...prev, [activeTerm]: "" }))}
                className="w-6 h-6 flex items-center justify-center rounded-lg transition-all active:scale-90 shrink-0"
                style={{ background: `${C.error}12`, color: C.error }}>
                <X size={10} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: `${C.navy}05`, border: `1px solid ${C.border}` }}>
              <AlarmClock size={10} style={{ color: C.textDim }} />
              <span className="text-[9px]" style={{ color: C.textMuted }}>
                Tap a date above to set the submission deadline
              </span>
            </div>
          )}
        </div>

        {/* ── Overdue / urgent banners ── */}
        {days !== null && days <= 0 && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            className="mx-4 mb-3 flex items-center gap-2 px-3 py-2.5 rounded-xl"
            style={{ background: `${C.error}08`, border: `1px solid ${C.error}30` }}>
            <AlertCircle size={13} style={{ color: C.error, flexShrink: 0 }} />
            <span className="text-[10px] font-black" style={{ color: C.error }}>
              Deadline has passed!{" "}
              {pendingTeachers.length > 0
                ? `${pendingTeachers.length} teacher${pendingTeachers.length !== 1 ? "s" : ""} still pending.`
                : "All marks have been submitted."}
            </span>
          </motion.div>
        )}
        {days !== null && days > 0 && days <= 2 && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            className="mx-4 mb-3 flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: `${urgColor}08`, border: `1px solid ${urgColor}30` }}>
            <Clock size={11} style={{ color: urgColor, flexShrink: 0 }} />
            <span className="text-[10px] font-bold" style={{ color: urgColor }}>
              {days === 1 ? "Deadline tomorrow — " : "2 days left — "}
              send a reminder to pending teachers now.
            </span>
          </motion.div>
        )}

        {/* ── Pending teachers / remind section ── */}
        <div className="mx-4 mb-4 space-y-2">
          {pendingTeachers.length > 0 ? (
            <>
              <div className="flex items-center gap-2">
                <BellRing size={11} style={{ color: C.amber, flexShrink: 0 }} />
                <span className="flex-1 text-[10px] font-bold min-w-0" style={{ color: C.textSub }}>
                  <span style={{ color: C.navy, fontWeight: 900 }}>{pendingTeachers.length}</span>
                  {` teacher${pendingTeachers.length !== 1 ? "s" : ""} haven't submitted`}
                </span>
                <button onClick={() => setShowReminderPanel(p => !p)}
                  className="text-[9px] font-black px-2 py-1 rounded-lg transition-all active:scale-95 shrink-0"
                  style={{ background: `${C.navy}08`, color: C.textSub }}>
                  {showReminderPanel ? "Hide" : "View list"}
                </button>
                <button onClick={remindAll} disabled={allAlreadyReminded}
                  className="flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded-lg transition-all active:scale-95 shrink-0"
                  style={{
                    background: allAlreadyReminded ? `${C.success}12` : `${C.amber}18`,
                    color:      allAlreadyReminded ? C.success       : C.amber,
                  }}>
                  {allAlreadyReminded
                    ? <><CheckCircle size={8} /> All Reminded</>
                    : <><Send size={8} /> Remind All</>}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {showReminderPanel && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 38 }}
                    style={{ overflow: "hidden" }}>
                    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
                      {pendingTeachers.map(({ teacher, items }, idx) => {
                        const reminded  = remindedIds.has(teacher.id);
                        const initials  = teacher.name.split(" ").map((w: string) => w[0]).slice(0,2).join("").toUpperCase();
                        return (
                          <div key={teacher.id}
                            className="flex items-start gap-3 px-3 py-2.5"
                            style={{
                              borderBottom: idx < pendingTeachers.length - 1 ? `1px solid ${C.border}` : undefined,
                              background:   reminded ? `${C.success}04` : "#fff",
                              transition:   "background 0.3s",
                            }}>
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5"
                              style={{ background: `${C.navy}12`, color: C.navy }}>
                              {initials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[10px] font-black truncate" style={{ color: C.navy }}>
                                {teacher.name.split(" ").slice(0,3).join(" ")}
                              </div>
                              <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                                {items.map((item, i) => (
                                  <span key={i} className="text-[8px] font-medium" style={{ color: C.textMuted }}>
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                            {reminded ? (
                              <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full shrink-0 mt-1"
                                style={{ background: `${C.success}15`, color: C.success }}>
                                <CheckCircle size={7} /> Reminded
                              </span>
                            ) : (
                              <button onClick={() => remindTeacher(teacher.id, teacher.name)}
                                className="flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded-lg shrink-0 mt-0.5 transition-all active:scale-95"
                                style={{ background: `${C.amber}15`, color: C.amber }}>
                                <Bell size={8} /> Remind
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
              style={{ background: `${C.success}08`, border: `1px solid ${C.success}25` }}>
              <CheckCircle size={12} style={{ color: C.success, flexShrink: 0 }} />
              <span className="text-[10px] font-bold" style={{ color: C.success }}>
                All examiners have entered marks for {EXAM_SHORT[activeTerm]}!
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION STATUS BOARD
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="rounded-2xl overflow-hidden"
        style={{ border: `1px solid ${C.border}`, background: "#fff" }}>

        {/* Board header */}
        <div className="flex items-center gap-2.5 px-4 py-3"
          style={{ borderBottom: `1px solid ${C.border}`, background: `${C.navy}04` }}>
          <BarChart3 size={14} style={{ color: C.navy }} />
          <span className="flex-1 text-[12px] font-black" style={{ color: C.navy }}>
            Section Status — {EXAM_LABEL[activeTerm]}
          </span>

          {/* Publish All button */}
          {readyCount > 0 && (
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={publishAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all"
              style={{ background: C.success, color: "#fff", boxShadow: `0 2px 8px ${C.success}40` }}>
              <Zap size={10} />
              Publish All Ready
              <span className="w-4 h-4 flex items-center justify-center rounded-full text-[8px] font-black"
                style={{ background: "rgba(255,255,255,0.25)" }}>
                {readyCount}
              </span>
            </motion.button>
          )}
        </div>

        {/* Section grid — 2 columns */}
        <div className="p-3 grid grid-cols-2 gap-2">
          {sections.map(({ key, cls, section, color, ct, enteredCount, allEntered, isPublished, subjectRows }) => (
            <motion.div key={key}
              layout
              className="rounded-xl p-3 flex flex-col gap-2"
              style={{
                background:  isPublished
                  ? `${C.success}07`
                  : allEntered
                  ? "#3B82F607"
                  : `${C.navy}04`,
                border: `1px solid ${
                  isPublished ? C.success + "35"
                  : allEntered ? "#3B82F635"
                  : C.border}`,
              }}>

              {/* Top row: badge + name + student count */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[13px] shrink-0"
                  style={{ background: color, color: "#fff" }}>
                  {cls}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-black leading-tight" style={{ color: C.navy }}>
                    Class {cls}-{section}
                  </div>
                  <div className="text-[8px] truncate" style={{ color: C.textMuted }}>
                    {ct ? ct.name.split(" ").slice(0,2).join(" ") : "No CT"}
                  </div>
                </div>
              </div>

              {/* Status area */}
              {isPublished ? (
                /* ── Published ── */
                <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg"
                  style={{ background: `${C.success}12` }}>
                  <CheckCircle size={11} style={{ color: C.success }} />
                  <span className="text-[9px] font-black" style={{ color: C.success }}>
                    Published
                  </span>
                </div>

              ) : allEntered ? (
                /* ── Ready to publish ── */
                <motion.button
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  onClick={() => publishSection(cls as ClassLevel, section as SectionLabel)}
                  className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[9px] font-black transition-all"
                  style={{ background: C.success, color: "#fff", boxShadow: `0 2px 6px ${C.success}35` }}>
                  <CheckCircle size={10} /> Publish
                </motion.button>

              ) : (
                /* ── In Progress ── */
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-bold" style={{ color: C.textMuted }}>
                      {enteredCount}/{subjectRows.length} subjects done
                    </span>
                    <span className="text-[8px] font-black" style={{ color: C.amber }}>
                      {Math.round((enteredCount / subjectRows.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: `${C.navy}10` }}>
                    <motion.div className="h-full rounded-full"
                      style={{ background: C.amber }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(enteredCount / subjectRows.length) * 100}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }} />
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Publish all confirmation note */}
        {readyCount === 0 && publishedCount === sections.length && (
          <div className="mx-3 mb-3 flex items-center gap-2 px-3 py-2.5 rounded-xl"
            style={{ background: `${C.success}08`, border: `1px solid ${C.success}25` }}>
            <CheckCircle size={12} style={{ color: C.success }} />
            <span className="text-[10px] font-bold" style={{ color: C.success }}>
              All {sections.length} sections published for {EXAM_SHORT[activeTerm]}
            </span>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          DETAILED SECTION CARDS (expandable)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="space-y-2">
        {sections.map(({ key, cls, section, color, ct, subjectRows, enteredCount, allEntered, isPublished, studentCount }) => {
          const isOpen = expandedKey === key;
          return (
            <motion.div key={key}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border overflow-hidden"
              style={{
                background:  "#fff",
                borderColor: isOpen ? color : C.border,
                boxShadow:   isOpen ? `0 0 0 2px ${color}15` : undefined,
              }}>

              {/* Collapsed header */}
              <button onClick={() => toggle(key)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
                style={{ background: isOpen ? `${color}06` : "#fff" }}>

                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[15px] shrink-0"
                  style={{ background: color, color: "#fff" }}>
                  {cls}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-black" style={{ color: C.navy }}>
                      Class {cls} – Section {section}
                    </span>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                      style={{ background: `${color}12`, color }}>
                      {MEDIUM}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1 text-[10px]" style={{ color: C.textMuted }}>
                      <GraduationCap size={9} />
                      {ct ? ct.name : "No class teacher"}
                    </span>
                    <span className="flex items-center gap-1 text-[10px]" style={{ color: C.textMuted }}>
                      <Users size={9} /> {studentCount}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {isPublished ? (
                    <span className="flex items-center gap-1 text-[9px] font-black px-2 py-1 rounded-full"
                      style={{ background: `${C.success}15`, color: C.success }}>
                      <CheckCircle size={9} /> Published
                    </span>
                  ) : allEntered ? (
                    <span className="flex items-center gap-1 text-[9px] font-black px-2 py-1 rounded-full"
                      style={{ background: "#3B82F615", color: "#3B82F6" }}>
                      Ready
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-black px-2 py-1 rounded-full"
                      style={{ background: `${C.amber}15`, color: C.amber }}>
                      <Clock size={9} /> {enteredCount}/{subjectRows.length}
                    </span>
                  )}
                </div>

                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}
                  className="shrink-0" style={{ color: isOpen ? color : C.textDim }}>
                  <ChevronDown size={15} />
                </motion.div>
              </button>

              {/* Expanded body */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 38 }}
                    style={{ overflow: "hidden" }}>

                    <div className="px-4 pb-4 space-y-3"
                      style={{ borderTop: `1px solid ${color}20` }}>

                      {/* Progress bar */}
                      <div className="flex items-center gap-2 pt-3">
                        <BarChart3 size={10} style={{ color }} />
                        <span className="text-[9px] font-black uppercase tracking-widest" style={{ color }}>
                          {EXAM_LABEL[activeTerm]}
                        </span>
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden ml-1"
                          style={{ background: `${C.navy}08` }}>
                          <motion.div className="h-full rounded-full"
                            style={{ background: allEntered ? C.success : color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${(enteredCount / subjectRows.length) * 100}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }} />
                        </div>
                        <span className="text-[9px] font-black shrink-0"
                          style={{ color: allEntered ? C.success : C.textMuted }}>
                          {enteredCount}/{subjectRows.length} done
                        </span>
                      </div>

                      {/* Subject table */}
                      <div className="rounded-xl overflow-hidden"
                        style={{ border: `1px solid ${C.border}` }}>
                        <div className="grid grid-cols-[1fr_1.4fr_auto] px-3 py-2 gap-2"
                          style={{ background: `${C.navy}05`, borderBottom: `1px solid ${C.border}` }}>
                          {["Subject", "Subject Teacher", "Marks"].map(h => (
                            <span key={h}
                              className="text-[8px] font-black uppercase tracking-widest last:text-right"
                              style={{ color: C.textMuted }}>{h}</span>
                          ))}
                        </div>

                        {subjectRows.map(({ subject, teacher, marked }, idx) => (
                          <div key={subject}
                            className="grid grid-cols-[1fr_1.4fr_auto] items-center px-3 py-2.5 gap-2"
                            style={{
                              borderBottom: idx < subjectRows.length - 1 ? `1px solid ${C.border}` : undefined,
                              background:   marked ? `${C.success}04` : "#fff",
                            }}>
                            <div className="flex items-center gap-1.5 min-w-0">
                              <BookOpen size={9} style={{ color: color + "99" }} />
                              <span className="text-[10px] font-bold truncate" style={{ color: C.navy }}>
                                {subject}
                              </span>
                            </div>
                            <div className="min-w-0">
                              {teacher ? (
                                <div>
                                  <div className="text-[10px] font-semibold truncate"
                                    style={{ color: teacher.isExaminer ? C.navy : C.textMuted }}>
                                    {teacher.name.split(" ").slice(0,2).join(" ")}
                                  </div>
                                  <div className="flex items-center gap-1 text-[8px]" style={{ color: C.textDim }}>
                                    {teacher.id}
                                    {!teacher.isExaminer && (
                                      <span className="font-black" style={{ color: C.amber }}>
                                        · no examiner auth
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[9px] font-black" style={{ color: C.error }}>
                                  Unassigned
                                </span>
                              )}
                            </div>
                            {marked ? (
                              <span className="flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap"
                                style={{ background: `${C.success}12`, color: C.success }}>
                                <CheckCircle size={8} /> Added
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap"
                                style={{ background: `${C.amber}12`, color: C.amber }}>
                                <Clock size={8} /> Pending
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Publish / Unpublish */}
                      {isPublished ? (
                        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
                          style={{ background: `${C.success}08`, border: `1px solid ${C.success}30` }}>
                          <CheckCircle size={14} style={{ color: C.success }} />
                          <span className="flex-1 text-[11px] font-black" style={{ color: C.success }}>
                            {EXAM_LABEL[activeTerm]} results published
                          </span>
                          <button onClick={() => unpublishSection(cls as ClassLevel, section as SectionLabel)}
                            className="px-2.5 py-1 rounded-lg text-[9px] font-black transition-all active:scale-95"
                            style={{ background: `${C.error}10`, color: C.error }}>
                            Unpublish
                          </button>
                        </div>
                      ) : allEntered ? (
                        <button
                          onClick={() => publishSection(cls as ClassLevel, section as SectionLabel)}
                          className="w-full py-2.5 rounded-xl text-[12px] font-black flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                          style={{ background: C.success, color: "#fff" }}>
                          <CheckCircle size={14} />
                          Publish {EXAM_SHORT[activeTerm]} Results — Class {cls}-{section}
                        </button>
                      ) : (
                        <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl"
                          style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}25` }}>
                          <AlertCircle size={13} className="mt-px shrink-0" style={{ color: C.amber }} />
                          <span className="text-[10px] font-bold" style={{ color: C.amber }}>
                            {subjectRows.length - enteredCount} subject
                            {subjectRows.length - enteredCount !== 1 ? "s" : ""} still pending —
                            publish unlocks once all marks are entered
                          </span>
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

      {/* ══ FLOATING TOAST ══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.msg}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{    opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50
                       flex items-center gap-2.5 px-4 py-2.5 rounded-2xl shadow-2xl"
            style={{
              background: toast.kind === "success" ? C.success : toast.kind === "warn" ? C.amber : "#3B82F6",
              color:      "#fff",
              maxWidth:   "90vw",
              minWidth:   "200px",
            }}>
            <Bell size={13} />
            <span className="text-[11px] font-black">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
