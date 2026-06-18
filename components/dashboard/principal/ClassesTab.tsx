// components/dashboard/principal/ClassesTab.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, ChevronUp, Users, UserCheck,
  Search, ArrowRight, GraduationCap, BookOpen,
  UserPlus, X, CheckCircle, Info,
} from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Teacher, Student, ClassLevel, SectionLabel, CLASS_SECTIONS, SUBJECTS,
  getClassTeacher, getStudentsBySection, attendancePct,
} from "@/lib/data/schoolData";

interface Props {
  teachers:       Teacher[];
  students:       Student[];
  onViewStudents: (cls: ClassLevel, section: SectionLabel) => void;
  onUpdate:       (teachers: Teacher[]) => void;
}

const CLASS_COLORS: Record<string, string> = {
  "6": "#3B82F6", "7": "#8B5CF6", "8": C.amber, "9": "#10B981", "10": "#EC4899",
};

export default function ClassesTab({ teachers, students, onViewStudents, onUpdate }: Props) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const toggle = (key: string) =>
    setExpandedKey(prev => (prev === key ? null : key));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Classes</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          {CLASS_SECTIONS.length} sections · click a class to view details and manage assignments
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {CLASS_SECTIONS.map(({ cls, section }) => {
          const key         = `${cls}-${section}`;
          const color       = CLASS_COLORS[cls] || C.navy;
          const ct        = getClassTeacher(teachers, cls, section);
          const sStudents = getStudentsBySection(students, cls, section);
          const avgAtt      = sStudents.length
            ? Math.round(sStudents.reduce((a, s) => a + attendancePct(s), 0) / sStudents.length)
            : 0;
          const attClr = avgAtt >= 85 ? C.success : avgAtt >= 75 ? "#F59E0B" : C.error;
          const isOpen = expandedKey === key;

          return (
            <motion.div key={key}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border overflow-hidden"
              style={{ background: "#fff", borderColor: isOpen ? color : C.border,
                       boxShadow: isOpen ? `0 0 0 2px ${color}25` : undefined }}>

              {/* ── Collapsed header (always visible, clickable) ── */}
              <button
                onClick={() => toggle(key)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
                style={{ background: isOpen ? `${color}08` : "#fff",
                         borderBottom: isOpen ? `1px solid ${color}20` : undefined }}>

                {/* Class badge */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base shrink-0"
                  style={{ background: color, color: "#fff" }}>
                  {cls}
                </div>

                {/* Title + class teacher */}
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-black leading-tight" style={{ color: C.navy }}>
                    Class {cls} — Section {section}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <GraduationCap size={9} style={{ color: C.textMuted }} />
                    <span className="text-[10px] font-semibold truncate" style={{ color: C.textMuted }}>
                      {ct ? ct.name : "No class teacher"}
                    </span>
                  </div>
                </div>

                {/* Right badges */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: attClr }}>
                    <UserCheck size={9} /> {avgAtt}%
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: C.textMuted }}>
                    <Users size={9} /> {sStudents.length}
                  </span>
                </div>

                {/* Chevron */}
                <div className="shrink-0 ml-1" style={{ color: isOpen ? color : C.textDim }}>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {/* ── Expanded body ── */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 38 }}
                    style={{ overflow: "hidden" }}>
                    <ExpandedBody
                      cls={cls} section={section} color={color}
                      sStudents={sStudents} avgAtt={avgAtt} attClr={attClr}
                      teachers={teachers}
                      onUpdate={onUpdate}
                      onViewStudents={() => onViewStudents(cls, section)} />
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

// ── Expanded body ─────────────────────────────────────────────────────────────
function ExpandedBody({
  cls, section, color, sStudents, avgAtt, attClr,
  teachers, onUpdate, onViewStudents,
}: {
  cls: ClassLevel; section: SectionLabel; color: string;
  sStudents: Student[];
  avgAtt: number; attClr: string;
  teachers: Teacher[];
  onUpdate: (teachers: Teacher[]) => void;
  onViewStudents: () => void;
}) {
  // Derived — always fresh after any onUpdate
  const ct             = getClassTeacher(teachers, cls, section);
  const subjectsForCls = SUBJECTS[cls] || [];

  const [search,    setSearch]    = useState("");
  const [feeFilter, setFeeFilter] = useState<"all" | "paid" | "due" | "partial">("all");

  // Class teacher is read-only here — assign/change via the Assign tab

  // ── Subject teacher state — tracks which subject row is open for assignment ──
  const [assigningSubject, setAssigningSubject] = useState<string | null>(null);
  const [stTeacherId,      setStTeacherId]      = useState("");
  const [stFlash,          setStFlash]          = useState<string | null>(null);

  const filteredStudents = sStudents.filter(s => {
    if (feeFilter !== "all" && s.feeStatus !== feeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!s.name.toLowerCase().includes(q) && !String(s.roll).includes(q)) return false;
    }
    return true;
  });

  const paidCount    = sStudents.filter(s => s.feeStatus === "paid").length;
  const dueCount     = sStudents.filter(s => s.feeStatus === "due").length;
  const partialCount = sStudents.filter(s => s.feeStatus === "partial").length;
  const lowAttCount  = sStudents.filter(s => attendancePct(s) < 75).length;

  const FEE_COLOR: Record<string, string> = { paid: C.success, due: C.error, partial: "#F59E0B" };

  // ── Assign subject teacher for a given subject row ──
  const handleAssignST = (subject: string) => {
    if (!stTeacherId) return;
    const updated = teachers.map(t => {
      // Remove this subject from whoever currently holds it in this class-section
      if (t.id !== stTeacherId && t.classAssignments.some(
        a => a.cls === cls && a.section === section && a.subject === subject,
      )) {
        return {
          ...t,
          classAssignments: t.classAssignments.filter(
            a => !(a.cls === cls && a.section === section && a.subject === subject),
          ),
        };
      }
      // Add to selected teacher (skip if already assigned)
      if (t.id === stTeacherId) {
        const alreadyHas = t.classAssignments.some(
          a => a.cls === cls && a.section === section && a.subject === subject,
        );
        if (alreadyHas) return t;
        return {
          ...t,
          classAssignments: [...t.classAssignments, { cls, section, subject }],
          subjects: t.subjects.includes(subject) ? t.subjects : [...t.subjects, subject],
        };
      }
      return t;
    });
    onUpdate(updated);
    setStFlash(subject);
    setAssigningSubject(null);
    setStTeacherId("");
    setTimeout(() => setStFlash(null), 2000);
  };

  // ── Remove a subject assignment ──
  const handleRemoveST = (subject: string) => {
    const updated = teachers.map(t => ({
      ...t,
      classAssignments: t.classAssignments.filter(
        a => !(a.cls === cls && a.section === section && a.subject === subject),
      ),
    }));
    onUpdate(updated);
  };

  return (
    <div className="px-4 pb-4 space-y-4">

      {/* ══ CLASS TEACHER (read-only — assign in the Assign tab) ════════════ */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <GraduationCap size={11} style={{ color }} />
            <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
              Class Teacher
            </span>
          </div>
          <div className="flex items-center gap-1" style={{ color: C.textDim }}>
            <Info size={9} />
            <span className="text-[9px]">Assign in Assign tab</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
          style={{
            background: ct ? `${color}07` : `${C.navy}04`,
            border: `1px solid ${ct ? color + "25" : C.border}`,
          }}>
          {ct ? (
            <>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
                style={{ background: `${color}25`, color }}>
                {ct.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-bold truncate" style={{ color: C.navy }}>{ct.name}</div>
                <div className="text-[9px]" style={{ color: C.textMuted }}>{ct.subjects.join(", ")}</div>
              </div>
            </>
          ) : (
            <span className="text-[11px] italic" style={{ color: C.textDim }}>
              No class teacher assigned — use the Assign tab
            </span>
          )}
        </div>
      </div>

      {/* ══ SUBJECT TEACHERS — one row per subject ═════════════════════════════ */}
      <div>
        <div className="flex items-center gap-1.5 mb-2.5">
          <BookOpen size={11} style={{ color }} />
          <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
            Subject Teachers
          </span>
          <span className="text-[8px] font-bold ml-auto" style={{ color: C.textDim }}>
            {subjectsForCls.length} subjects
          </span>
        </div>

        <div className="space-y-1.5">
          {subjectsForCls.map(subject => {
            // Find the teacher currently assigned to this subject in this class-section
            const assignedTeacher = teachers.find(t =>
              t.classAssignments.some(
                a => a.cls === cls && a.section === section && a.subject === subject,
              ),
            );
            const isExpanded   = assigningSubject === subject;
            const isFlashed    = stFlash === subject;
            const borderColor  = isFlashed
              ? C.success + "70"
              : assignedTeacher ? `${color}30` : C.border;
            const bgColor      = isFlashed
              ? `${C.success}08`
              : assignedTeacher ? `${color}05` : `${C.navy}03`;

            return (
              <div key={subject} className="rounded-xl overflow-hidden transition-all"
                style={{ border: `1px solid ${borderColor}` }}>

                {/* Subject row */}
                <div className="flex items-center gap-2.5 px-3 py-2" style={{ background: bgColor }}>
                  {/* Subject chip */}
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap"
                    style={{ background: `${color}18`, color }}>
                    {subject}
                  </span>

                  {/* Assigned teacher or placeholder */}
                  {assignedTeacher ? (
                    <>
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black shrink-0"
                        style={{ background: `${color}22`, color }}>
                        {assignedTeacher.name.charAt(0)}
                      </div>
                      <span className="flex-1 text-[11px] font-semibold truncate" style={{ color: C.navy }}>
                        {assignedTeacher.name}
                      </span>
                      {isFlashed && <CheckCircle size={11} style={{ color: C.success }} />}
                    </>
                  ) : (
                    <span className="flex-1 text-[10px] italic" style={{ color: C.textDim }}>
                      Unassigned
                    </span>
                  )}

                  {/* Action buttons */}
                  <button
                    onClick={() => {
                      setAssigningSubject(isExpanded ? null : subject);
                      setStTeacherId("");
                    }}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-black shrink-0 transition-all active:scale-95"
                    style={{
                      background: isExpanded ? `${C.navy}10` : `${color}15`,
                      color: isExpanded ? C.textMuted : color,
                    }}>
                    {isExpanded ? (
                      <X size={8} />
                    ) : (
                      <>
                        <UserPlus size={8} />
                        {assignedTeacher ? "Change" : "Assign"}
                      </>
                    )}
                  </button>

                  {/* Remove only if assigned */}
                  {assignedTeacher && !isExpanded && (
                    <button
                      onClick={() => handleRemoveST(subject)}
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors"
                      style={{ background: `${C.error}12`, color: C.error }}
                      title="Remove assignment">
                      <X size={8} />
                    </button>
                  )}
                </div>

                {/* Inline teacher picker (expands under the row) */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 38 }}
                      style={{ overflow: "hidden" }}>
                      <div className="px-3 py-2.5 space-y-2 border-t"
                        style={{ background: `${color}07`, borderColor: `${color}20` }}>
                        <span className="text-[9px] font-bold" style={{ color: C.textMuted }}>
                          All school teachers
                        </span>
                        <div className="relative">
                          <select
                            value={stTeacherId}
                            onChange={e => setStTeacherId(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl text-[11px] font-medium outline-none appearance-none pr-8"
                            style={{ background: "#fff", border: `1.5px solid ${color}40`, color: C.navy }}>
                            <option value="">Select teacher…</option>
                            {teachers.map(t => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                                {t.classAssignments.some(
                                  a => a.cls === cls && a.section === section && a.subject === subject,
                                ) ? " ✓ current" : ""}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ color }} />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAssignST(subject)}
                            disabled={!stTeacherId}
                            className="flex-1 py-1.5 rounded-xl text-[11px] font-black transition-all disabled:opacity-40 active:scale-95"
                            style={{ background: color, color: "#fff" }}>
                            Confirm
                          </button>
                          <button
                            onClick={() => { setAssigningSubject(null); setStTeacherId(""); }}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-bold"
                            style={{ background: `${C.navy}08`, color: C.textMuted }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* ══ ATTENDANCE SUMMARY ═════════════════════════════════════════════════ */}
      <div className="rounded-xl p-3" style={{ background: `${attClr}08`, border: `1px solid ${attClr}25` }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
            Class Attendance (30-day avg)
          </span>
          <span className="text-[14px] font-black" style={{ color: attClr }}>{avgAtt}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: `${C.navy}10` }}>
          <motion.div className="h-full rounded-full"
            initial={{ width: 0 }} animate={{ width: `${avgAtt}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ background: attClr }} />
        </div>
        <div className="flex gap-3 flex-wrap text-[9px] font-bold">
          <span style={{ color: C.success }}>≥85%: {sStudents.filter(s => attendancePct(s) >= 85).length} students</span>
          <span style={{ color: "#F59E0B" }}>
            75–84%: {sStudents.filter(s => { const p = attendancePct(s); return p >= 75 && p < 85; }).length}
          </span>
          <span style={{ color: C.error }}>&lt;75%: {lowAttCount}</span>
        </div>
      </div>

      {/* ══ STUDENTS ═══════════════════════════════════════════════════════════ */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Users size={11} style={{ color }} />
            <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: C.textMuted }}>
              Students ({sStudents.length})
            </span>
          </div>
          {/* Mini fee stats */}
          <div className="flex gap-2 text-[9px] font-bold">
            <span style={{ color: C.success }}>✓ {paidCount}</span>
            {dueCount     > 0 && <span style={{ color: C.error   }}>Due {dueCount}</span>}
            {partialCount > 0 && <span style={{ color: "#F59E0B" }}>Partial {partialCount}</span>}
          </div>
        </div>

        {/* Filter row */}
        <div className="flex gap-2 mb-2.5 flex-wrap">
          <div className="relative flex-1 min-w-30">
            <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name or roll…"
              className="w-full pl-7 pr-2 py-1.5 rounded-xl text-[11px] font-medium outline-none"
              style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
          </div>
          <div className="flex rounded-xl overflow-hidden" style={{ border: `1.5px solid ${C.border}` }}>
            {(["all", "paid", "due", "partial"] as const).map(f => (
              <button key={f}
                onClick={() => setFeeFilter(f)}
                className="px-2.5 py-1.5 text-[10px] font-bold capitalize transition-colors"
                style={{
                  background: feeFilter === f ? color : "#fff",
                  color: feeFilter === f ? "#fff" : C.textMuted,
                }}>
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Student list */}
        <div className="space-y-1 max-h-48 overflow-y-auto no-scrollbar">
          {filteredStudents.slice(0, 8).map(s => {
            const att  = attendancePct(s);
            const attC = att >= 85 ? C.success : att >= 75 ? "#F59E0B" : C.error;
            return (
              <div key={s.id}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
                style={{ background: `${C.navy}03`, border: `1px solid ${C.border}` }}>
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                  style={{ background: `${color}18`, color }}>
                  {s.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-bold truncate" style={{ color: C.navy }}>{s.name}</div>
                  <div className="text-[9px]" style={{ color: C.textMuted }}>Roll {s.roll}</div>
                </div>
                <span className="text-[9px] font-bold" style={{ color: attC }}>{att}%</span>
                <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full capitalize"
                  style={{ background: `${FEE_COLOR[s.feeStatus]}15`, color: FEE_COLOR[s.feeStatus] }}>
                  {s.feeStatus}
                </span>
              </div>
            );
          })}
          {filteredStudents.length === 0 && (
            <div className="text-[11px] text-center py-3" style={{ color: C.textMuted }}>
              No students match
            </div>
          )}
          {filteredStudents.length > 8 && (
            <div className="text-[10px] text-center py-1 font-bold" style={{ color: C.textMuted }}>
              +{filteredStudents.length - 8} more…
            </div>
          )}
        </div>

        {/* View all → Students tab */}
        <button
          onClick={onViewStudents}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-black transition-all active:scale-95"
          style={{ background: color, color: "#fff" }}>
          <Users size={13} />
          View all {sStudents.length} students
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
