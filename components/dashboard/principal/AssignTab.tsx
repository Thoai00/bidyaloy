// components/dashboard/principal/AssignTab.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, BookOpen, CheckCircle, ChevronDown } from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Teacher, CLASS_SECTIONS, ClassLevel, SectionLabel,
  getClassTeacher,
} from "@/lib/data/schoolData";

interface Props {
  teachers: Teacher[];
  onUpdate: (teachers: Teacher[]) => void;
}

export default function AssignTab({ teachers, onUpdate }: Props) {
  const [selectedSection,   setSelectedSection]   = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [ctFlash,           setCtFlash]           = useState<string | null>(null);
  const [examFlash,         setExamFlash]         = useState<string | null>(null);

  const assignClassTeacher = () => {
    if (!selectedSection || !selectedTeacherId) return;
    const [cls, section] = selectedSection.split("-") as [ClassLevel, SectionLabel];
    const updated = teachers.map(t => {
      if (t.classTeacherOf?.cls === cls && t.classTeacherOf?.section === section)
        return { ...t, classTeacherOf: null };
      if (t.id === selectedTeacherId)
        return { ...t, classTeacherOf: { cls, section } };
      return t;
    });
    onUpdate(updated);
    setCtFlash(`${cls}-${section}`);
    setTimeout(() => setCtFlash(null), 2500);
    setSelectedSection("");
    setSelectedTeacherId("");
  };

  const toggleExaminer = (id: string) => {
    onUpdate(teachers.map(t => t.id === id ? { ...t, isExaminer: !t.isExaminer } : t));
    setExamFlash(id);
    setTimeout(() => setExamFlash(null), 1800);
  };

  const examinerCount = teachers.filter(t => t.isExaminer).length;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Assignments</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          Assign class teachers and manage examiner authority
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">

        {/* ── Assign Class Teacher ── */}
        <div className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
          <div className="px-5 py-4 border-b flex items-center gap-3"
            style={{ borderColor: C.border, background: `${C.amber}08` }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${C.amber}20`, color: C.amber }}>
              <BookOpen size={16} />
            </div>
            <div>
              <div className="text-[13px] font-black" style={{ color: C.navy }}>Class Teacher</div>
              <div className="text-[10px]" style={{ color: C.textMuted }}>Assign a teacher to manage each section</div>
            </div>
          </div>

          {/* Current assignments */}
          <div className="p-4 space-y-1.5">
            <div className="text-[9px] font-black uppercase tracking-widest mb-2" style={{ color: C.textMuted }}>
              Current Assignments
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CLASS_SECTIONS.map(({ cls, section }) => {
                const ct  = getClassTeacher(teachers, cls, section);
                const key = `${cls}-${section}`;
                return (
                  <div key={key}
                    className="flex items-center justify-between px-3 py-2 rounded-xl transition-all"
                    style={{
                      background: ctFlash === key ? `${C.success}10` : `${C.navy}04`,
                      border: `1px solid ${ctFlash === key ? C.success : "transparent"}40`,
                    }}>
                    <span className="text-[10px] font-black" style={{ color: C.navy }}>{cls}-{section}</span>
                    <span className="text-[9px] truncate ml-2 max-w-24"
                      style={{ color: ct ? C.amber : C.textDim }}>
                      {ct ? ct.name.split(" ")[1] || ct.name : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Assign form */}
          <div className="px-4 pb-4 space-y-2.5 border-t pt-4" style={{ borderColor: C.border }}>
            <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: C.textMuted }}>
              New Assignment
            </div>
            <div className="relative">
              <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none appearance-none pr-8"
                style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.navy }}>
                <option value="">Select class–section…</option>
                {CLASS_SECTIONS.map(({ cls, section }) => (
                  <option key={`${cls}${section}`} value={`${cls}-${section}`}>
                    Class {cls} – Section {section}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: C.textMuted }} />
            </div>
            <div className="relative">
              <select value={selectedTeacherId} onChange={e => setSelectedTeacherId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-[12px] font-medium outline-none appearance-none pr-8"
                style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.navy }}>
                <option value="">Select teacher…</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name} — {t.subjects.join(", ")}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: C.textMuted }} />
            </div>
            <button onClick={assignClassTeacher}
              disabled={!selectedSection || !selectedTeacherId}
              className="w-full py-2.5 rounded-xl text-[12px] font-black transition-all disabled:opacity-40"
              style={{ background: C.amber, color: "#fff" }}>
              Assign Class Teacher
            </button>
          </div>
        </div>

        {/* ── Examiner Authority ── */}
        <div className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
          <div className="px-5 py-4 border-b flex items-center gap-3"
            style={{ borderColor: C.border, background: `${C.success}08` }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${C.success}20`, color: C.success }}>
              <Award size={16} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-black" style={{ color: C.navy }}>Examiner Authority</div>
              <div className="text-[10px]" style={{ color: C.textMuted }}>
                {examinerCount} of {teachers.length} teachers authorised
              </div>
            </div>
            {/* Progress */}
            <div className="w-16">
              <div className="h-1.5 rounded-full" style={{ background: `${C.success}20` }}>
                <div className="h-full rounded-full"
                  style={{ width: `${Math.round((examinerCount/teachers.length)*100)}%`, background: C.success }} />
              </div>
            </div>
          </div>

          <div className="p-4">
            <div className="text-[10px] mb-3 px-1" style={{ color: C.textMuted }}>
              Examiners can enter and publish exam results. Toggle to grant or revoke.
            </div>
            <div className="space-y-2">
              <AnimatePresence>
                {teachers.map(t => (
                  <motion.div key={t.id} layout
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
                    style={{
                      background: examFlash === t.id
                        ? `${C.success}12`
                        : t.isExaminer ? `${C.success}07` : `${C.navy}04`,
                      border: `1px solid ${t.isExaminer ? C.success : C.border}25`,
                    }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shrink-0"
                      style={{
                        background: t.isExaminer ? `${C.success}20` : `${C.navy}10`,
                        color: t.isExaminer ? C.success : C.navy,
                      }}>
                      {t.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold truncate" style={{ color: C.navy }}>{t.name}</div>
                      <div className="text-[9px]" style={{ color: C.textMuted }}>{t.subjects.join(", ")}</div>
                    </div>
                    <button onClick={() => toggleExaminer(t.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-black shrink-0 transition-all"
                      style={{
                        background: t.isExaminer ? `${C.success}20` : `${C.navy}08`,
                        color: t.isExaminer ? C.success : C.textMuted,
                      }}>
                      {t.isExaminer && <CheckCircle size={9} />}
                      {t.isExaminer ? "Examiner" : "Grant"}
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
