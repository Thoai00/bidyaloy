// components/dashboard/principal/PermissionsTab.tsx
"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck, Users, BarChart3,
  Search, X, ChevronDown, ChevronUp,
  ClipboardList, ClipboardCheck,
  Save, Check, AlertTriangle, RotateCcw,
  GraduationCap, BookOpen, Wallet, Megaphone,
  UserCheck, ArrowLeft, CheckSquare, Square,
} from "lucide-react";
import { C } from "@/lib/tokens";
import type { Teacher } from "@/lib/data/schoolData";

// ─── Permission module definitions ──────────────────────────────────────────

interface PermDef {
  id:        string;
  label:     string;
  note?:     string;
  elevated?: boolean;
}

interface GrantModule {
  id:    string;
  title: string;
  icon:  React.ReactNode;
  color: string;
  items: PermDef[];
}

const GRANT_MODULES: GrantModule[] = [
  {
    id: "notices", title: "Notices",
    icon: <Megaphone size={16} />, color: "#EC4899",
    items: [
      { id: "notices.post.targeted", label: "Post targeted notices",    note: "Students / Teachers / Guardians" },
      { id: "notices.post.all",      label: "Post notices to all roles" },
      { id: "notices.edit.own",      label: "Edit own notices" },
      { id: "notices.delete",        label: "Delete any notice",        elevated: true },
    ],
  },
  {
    id: "results", title: "Results & Assessment",
    icon: <BarChart3 size={16} />, color: "#EF4444",
    items: [
      { id: "results.view.all",           label: "View results of all classes" },
      { id: "results.ct.publish",         label: "Publish CT results (own classes)" },
      { id: "results.halfyearly.publish", label: "Publish Half-Yearly results", elevated: true },
      { id: "results.final.publish",      label: "Publish Final exam results",  elevated: true },
    ],
  },
  {
    id: "students", title: "Student Records",
    icon: <Users size={16} />, color: "#3B82F6",
    items: [
      { id: "students.view",   label: "View all student records" },
      { id: "students.edit",   label: "Edit student info & class",       elevated: true },
      { id: "attendance.view", label: "View attendance of all classes" },
      { id: "attendance.mark", label: "Mark attendance (own classes)" },
    ],
  },
  {
    id: "assignments", title: "Assignments",
    icon: <ClipboardList size={16} />, color: "#F59E0B",
    items: [
      { id: "assignments.create",   label: "Create & assign homework" },
      { id: "assignments.grade",    label: "Grade submitted assignments" },
      { id: "assignments.view.all", label: "View assignments of all classes" },
    ],
  },
  {
    id: "academic", title: "Academic Roles",
    icon: <GraduationCap size={16} />, color: "#10B981",
    items: [
      { id: "academic.classTeacher",   label: "Can be assigned as class teacher" },
      { id: "academic.subjectTeacher", label: "Can be assigned as subject teacher" },
      { id: "academic.examiner",       label: "Can be assigned as examiner" },
    ],
  },
  {
    id: "account", title: "Finance & Account",
    icon: <Wallet size={16} />, color: "#6366F1",
    items: [
      { id: "account.access", label: "Access accountant panel", elevated: true },
    ],
  },
];

const ALL_PERM_IDS = GRANT_MODULES.flatMap(m => m.items.map(i => i.id));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function defaultPermsFor(t: Teacher): string[] {
  const p: string[] = ["students.view", "results.view.all", "attendance.mark"];
  if (t.canUploadNotices)    p.push("notices.post.targeted", "notices.edit.own");
  if (t.canBeClassTeacher)   p.push("academic.classTeacher");
  if (t.canBeSubjectTeacher) p.push("academic.subjectTeacher", "assignments.create", "assignments.grade");
  if (t.isExaminer)          p.push("academic.examiner");
  if (t.canAccessAccount)    p.push("account.access");
  if (t.classTeacherOf)      p.push("results.ct.publish", "attendance.view");
  return [...new Set(p)];
}

type PermState = "all" | "some" | "none";
const STORAGE_KEY = "bidyaloy_teacher_perms_v1";

// ─── Tri-state toggle ─────────────────────────────────────────────────────────

function Toggle({ state, onChange }: { state: PermState; onChange: () => void }) {
  const bg = state === "all" ? "#10B981" : state === "some" ? "#F59E0B" : "rgba(11,31,58,0.14)";
  const x  = state === "all" ? 17 : state === "some" ? 9 : 2;
  return (
    <button onClick={onChange} aria-label="Toggle permission"
      className="relative inline-flex shrink-0 rounded-full transition-colors"
      style={{ width: 36, height: 20, background: bg }}>
      <motion.span
        animate={{ x }}
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        className="absolute top-0.5 w-4 h-4 rounded-full bg-white"
        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.18)" }}
      />
    </button>
  );
}

// ─── Teacher card (multi-select aware) ───────────────────────────────────────

function TeacherCard({
  teacher, selected, onClick,
}: { teacher: Teacher; selected: boolean; onClick: () => void }) {
  const initials = teacher.name.split(" ").slice(0, 2).map(w => w[0]).join("");
  const cls = teacher.classTeacherOf
    ? `${teacher.classTeacherOf.cls}${teacher.classTeacherOf.section}`
    : teacher.classAssignments[0]
    ? `${teacher.classAssignments[0].cls}${teacher.classAssignments[0].section}`
    : "—";
  return (
    <button onClick={onClick} className="w-full text-left rounded-2xl p-3 transition-all"
      style={{
        background: selected ? `${C.amber}12` : "#fff",
        border: `1.5px solid ${selected ? C.amber : C.border}`,
        boxShadow: selected ? `0 0 0 2px ${C.amber}28` : "0 1px 4px rgba(11,31,58,0.06)",
      }}>
      <div className="flex items-center gap-2.5">
        {/* Checkbox indicator */}
        <div className="shrink-0" style={{ color: selected ? C.amber : C.textDim }}>
          {selected ? <CheckSquare size={14} /> : <Square size={14} />}
        </div>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-[11px] font-black text-white"
          style={{ background: selected ? C.amber : `linear-gradient(135deg, ${C.navy}, ${C.navyLight})` }}>
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-black truncate" style={{ color: C.textPrimary }}>{teacher.name}</div>
          <div className="text-[10px] truncate" style={{ color: C.textMuted }}>{teacher.subjects[0] ?? "—"}</div>
          <div className="text-[9px] font-bold mt-0.5" style={{ color: selected ? C.amber : C.textDim }}>
            Class {cls}
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Stacked avatars ──────────────────────────────────────────────────────────

function AvatarStack({ teachers }: { teachers: Teacher[] }) {
  const visible = teachers.slice(0, 5);
  const overflow = teachers.length - 5;
  return (
    <div className="flex items-center">
      {visible.map((t, i) => (
        <div key={t.id}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-white"
          style={{
            background: C.amber,
            marginLeft: i === 0 ? 0 : -8,
            zIndex: visible.length - i,
            boxShadow: "0 1px 4px rgba(11,31,58,0.18)",
          }}>
          {t.name.split(" ").slice(0, 2).map(w => w[0]).join("")}
        </div>
      ))}
      {overflow > 0 && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-[9px] font-black border-2 border-white"
          style={{
            background: C.navy,
            color: C.amber,
            marginLeft: -8,
            zIndex: 0,
          }}>
          +{overflow}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface Props {
  teachers: Teacher[];
}

export default function PermissionsTab({ teachers }: Props) {
  const [query,       setQuery]       = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [perms,       setPerms]       = useState<Record<string, string[]>>({});
  const [saveState,   setSaveState]   = useState<"idle" | "saved">("idle");
  const [expanded,    setExpanded]    = useState<Set<string>>(new Set(GRANT_MODULES.map(m => m.id)));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPerms(JSON.parse(raw));
    } catch {}
  }, []);

  const getPermsFor = useCallback((id: string): Set<string> => {
    if (perms[id]) return new Set(perms[id]);
    const t = teachers.find(t => t.id === id);
    return new Set(t ? defaultPermsFor(t) : []);
  }, [perms, teachers]);

  const selectedTeachers = useMemo(
    () => teachers.filter(t => selectedIds.has(t.id)),
    [teachers, selectedIds],
  );

  // Tri-state: "all" if every selected teacher has perm, "some" if some, "none" if none
  const getPermState = useCallback((permId: string): PermState => {
    if (selectedTeachers.length === 0) return "none";
    const count = selectedTeachers.filter(t => getPermsFor(t.id).has(permId)).length;
    if (count === 0) return "none";
    if (count === selectedTeachers.length) return "all";
    return "some";
  }, [selectedTeachers, getPermsFor]);

  // Toggle: none/some → grant all; all → revoke all
  const toggle = (permId: string) => {
    if (selectedTeachers.length === 0) return;
    const state = getPermState(permId);
    const shouldGrant = state !== "all";
    setPerms(p => {
      const next = { ...p };
      selectedTeachers.forEach(t => {
        const cur = getPermsFor(t.id);
        if (shouldGrant) cur.add(permId); else cur.delete(permId);
        next[t.id] = [...cur];
      });
      return next;
    });
    setSaveState("idle");
  };

  const grantAll = () => {
    if (selectedTeachers.length === 0) return;
    setPerms(p => {
      const next = { ...p };
      selectedTeachers.forEach(t => { next[t.id] = ALL_PERM_IDS; });
      return next;
    });
    setSaveState("idle");
  };

  const resetDefaults = () => {
    if (selectedTeachers.length === 0) return;
    setPerms(p => {
      const next = { ...p };
      selectedTeachers.forEach(t => { delete next[t.id]; });
      return next;
    });
    setSaveState("idle");
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(perms));
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2200);
    } catch {}
  };

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return teachers;
    return teachers.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.subjects.some(s => s.toLowerCase().includes(q)),
    );
  }, [teachers, query]);

  // Select / deselect all visible filtered teachers
  const allFilteredSelected = filtered.length > 0 && filtered.every(t => selectedIds.has(t.id));
  const toggleSelectFiltered = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filtered.forEach(t => next.delete(t.id));
      } else {
        filtered.forEach(t => next.add(t.id));
      }
      return next;
    });
    setSaveState("idle");
  };

  const toggleTeacher = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    setSaveState("idle");
  };

  const toggleModule = (id: string) =>
    setExpanded(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const hasSelection = selectedTeachers.length > 0;

  const card = {
    background: "#fff",
    borderRadius: 16,
    border: `1px solid ${C.border}`,
    boxShadow: "0 1px 6px rgba(11,31,58,0.06)",
  } as const;

  return (
    <div className="space-y-5">

      {/* ── Hero ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
        style={{
          background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)`,
          boxShadow: `0 4px 24px rgba(11,31,58,0.18)`,
        }}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: `${C.amber}22`, border: `1.5px solid ${C.amber}40` }}>
          <ShieldCheck size={28} style={{ color: C.amber }} />
        </div>
        <div className="flex-1">
          <div className="text-[18px] sm:text-[20px] font-black text-white leading-tight">
            Teacher Permission Management
          </div>
          <div className="text-[12px] mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>
            Select one or multiple teachers, then grant or restrict their feature access
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: `${teachers.length} Teachers`, icon: <Users size={11} /> },
            { label: `${GRANT_MODULES.length} Modules`, icon: <BookOpen size={11} /> },
          ].map(b => (
            <div key={b.label}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold"
              style={{ background: `${C.amber}18`, color: C.amber, border: `1px solid ${C.amber}30` }}>
              {b.icon}{b.label}
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Teacher search + multi-select ── */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}
        style={card}>
        {/* Toolbar */}
        <div className="px-4 pt-4 pb-3 border-b flex items-center gap-3 flex-wrap"
          style={{ borderColor: C.border }}>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-black uppercase tracking-widest mb-2"
              style={{ color: C.textMuted }}>Select Teachers</div>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: C.textMuted }} />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name or subject…"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl text-[13px] outline-none"
                style={{
                  background: "rgba(11,31,58,0.04)",
                  border: `1px solid ${C.border}`,
                  color: C.textPrimary,
                }}
              />
              {query && (
                <button onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X size={13} style={{ color: C.textMuted }} />
                </button>
              )}
            </div>
          </div>
          {/* Select all / deselect all for visible results */}
          <div className="flex gap-2 shrink-0 self-end pb-0.5">
            <button onClick={toggleSelectFiltered}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition-all"
              style={{
                background: allFilteredSelected ? `${C.amber}14` : "rgba(11,31,58,0.04)",
                color: allFilteredSelected ? C.amber : C.textMuted,
                border: `1px solid ${allFilteredSelected ? C.amber + "40" : C.border}`,
              }}>
              {allFilteredSelected ? <CheckSquare size={12} /> : <Square size={12} />}
              {allFilteredSelected ? "Deselect all" : "Select all"}
            </button>
            {selectedIds.size > 0 && (
              <button onClick={() => { setSelectedIds(new Set()); setSaveState("idle"); }}
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-bold"
                style={{ background: "#FEE2E2", color: "#DC2626", border: "1px solid #FECACA" }}>
                <X size={11} /> Clear ({selectedIds.size})
              </button>
            )}
          </div>
        </div>

        {/* Teacher grid */}
        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="col-span-full py-8 text-center text-[12px]"
              style={{ color: C.textMuted }}>No teachers found</div>
          )}
          {filtered.map(t => (
            <TeacherCard
              key={t.id}
              teacher={t}
              selected={selectedIds.has(t.id)}
              onClick={() => toggleTeacher(t.id)}
            />
          ))}
        </div>

        {/* Selection count strip */}
        <AnimatePresence>
          {hasSelection && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden">
              <div className="px-4 py-2.5 border-t flex items-center gap-3"
                style={{ borderColor: C.border, background: `${C.amber}06` }}>
                <AvatarStack teachers={selectedTeachers} />
                <span className="text-[12px] font-black" style={{ color: C.textPrimary }}>
                  {selectedTeachers.length} teacher{selectedTeachers.length > 1 ? "s" : ""} selected
                </span>
                <span className="text-[11px]" style={{ color: C.textMuted }}>
                  — permissions below apply to all of them
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── Permission editor ── */}
      <AnimatePresence>
        {hasSelection && (
          <motion.div
            key="editor"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.28 }}
            className="space-y-3">

            {/* Header bar */}
            <div className="rounded-2xl p-4 flex items-center gap-3 flex-wrap"
              style={{
                background: `linear-gradient(135deg, ${C.amber}12, ${C.amber}06)`,
                border: `1.5px solid ${C.amber}30`,
                borderRadius: 16,
              }}>
              <AvatarStack teachers={selectedTeachers} />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-black" style={{ color: C.textPrimary }}>
                  {selectedTeachers.length === 1
                    ? selectedTeachers[0].name
                    : `${selectedTeachers.length} Teachers Selected`}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
                  {selectedTeachers.length === 1
                    ? selectedTeachers[0].subjects.join(" · ")
                    : selectedTeachers.map(t => t.name.split(" ")[0]).join(", ")}
                </div>
              </div>

              {/* Tri-state legend */}
              <div className="hidden sm:flex items-center gap-3 text-[10px]" style={{ color: C.textMuted }}>
                <span className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 rounded-full" style={{ background: "#10B981" }} /> All
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 rounded-full" style={{ background: "#F59E0B" }} /> Partial
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgba(11,31,58,0.14)" }} /> None
                </span>
              </div>

              {/* Quick actions */}
              <div className="flex gap-2 shrink-0">
                <button onClick={grantAll}
                  className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold"
                  style={{ background: "#D1FAE5", color: "#059669", border: "1px solid #A7F3D0" }}>
                  Grant All
                </button>
                <button onClick={resetDefaults}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold"
                  style={{ background: "rgba(11,31,58,0.05)", color: C.textMuted, border: `1px solid ${C.border}` }}>
                  <RotateCcw size={10} /> Reset
                </button>
              </div>
            </div>

            {/* Elevated warning */}
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl"
              style={{ background: "#FEF3C7", border: "1px solid #FDE68A" }}>
              <AlertTriangle size={13} className="shrink-0" style={{ color: "#92400E", marginTop: 1 }} />
              <p className="text-[11px]" style={{ color: "#92400E" }}>
                Items marked <strong>⚠ Elevated</strong> grant significant control.
                {selectedTeachers.length > 1 && (
                  <> <strong>Yellow toggles</strong> mean only some of the selected teachers have this permission — tap to grant to all.</>
                )}
              </p>
            </div>

            {/* Permission modules */}
            {GRANT_MODULES.map((mod, idx) => {
              const isOpen = expanded.has(mod.id);
              // Count: how many items are "all" granted across selected teachers
              const grantedAll  = mod.items.filter(i => getPermState(i.id) === "all").length;
              const grantedSome = mod.items.filter(i => getPermState(i.id) === "some").length;
              const progressPct = ((grantedAll + grantedSome * 0.5) / mod.items.length) * 100;

              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  style={card}>

                  <button
                    onClick={() => toggleModule(mod.id)}
                    className="w-full flex items-center gap-3 px-4 py-3.5"
                    style={{ borderBottom: isOpen ? `1px solid ${C.border}` : "none" }}>
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${mod.color}14`, color: mod.color }}>
                      {mod.icon}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="text-[13px] font-black" style={{ color: C.textPrimary }}>{mod.title}</div>
                      <div className="text-[10px]" style={{ color: C.textMuted }}>
                        {grantedAll} fully granted · {grantedSome} partial
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="w-16 h-1.5 rounded-full overflow-hidden"
                        style={{ background: "rgba(11,31,58,0.08)" }}>
                        <div className="h-full rounded-full transition-all"
                          style={{ width: `${progressPct}%`, background: mod.color }} />
                      </div>
                      <span className="text-[10px] font-bold" style={{ color: mod.color }}>
                        {grantedAll}/{mod.items.length}
                      </span>
                    </div>
                    {isOpen
                      ? <ChevronUp   size={14} className="shrink-0" style={{ color: C.textMuted }} />
                      : <ChevronDown size={14} className="shrink-0" style={{ color: C.textMuted }} />}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden">
                        <div className="px-4 pb-2">
                          {mod.items.map(item => {
                            const state = getPermState(item.id);
                            return (
                              <div key={item.id}
                                className="flex items-center gap-3 py-3 border-b last:border-0"
                                style={{ borderColor: "rgba(11,31,58,0.06)" }}>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[12px] font-medium" style={{ color: C.textPrimary }}>
                                      {item.label}
                                    </span>
                                    {item.elevated && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-bold"
                                        style={{ background: "#FEF3C7", color: "#92400E" }}>
                                        <AlertTriangle size={7} /> Elevated
                                      </span>
                                    )}
                                  </div>
                                  {item.note && (
                                    <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>
                                      {item.note}
                                    </div>
                                  )}
                                  {state === "some" && selectedTeachers.length > 1 && (
                                    <div className="text-[9px] mt-0.5 font-bold" style={{ color: "#92400E" }}>
                                      {selectedTeachers.filter(t => getPermsFor(t.id).has(item.id)).length} of {selectedTeachers.length} teachers have this
                                    </div>
                                  )}
                                </div>
                                <Toggle state={state} onChange={() => toggle(item.id)} />
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}

            {/* Save / clear row */}
            <div className="flex items-center justify-between gap-3 py-2">
              <button
                onClick={() => { setSelectedIds(new Set()); setSaveState("idle"); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold"
                style={{ background: "rgba(11,31,58,0.05)", color: C.textMuted, border: `1px solid ${C.border}` }}>
                <ArrowLeft size={13} /> Clear selection
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-black transition-all"
                style={{
                  background: saveState === "saved"
                    ? "linear-gradient(135deg, #059669, #10B981)"
                    : `linear-gradient(135deg, ${C.amber}, ${C.amberLight})`,
                  color: "#fff",
                  boxShadow: "0 2px 12px rgba(200,119,30,0.3)",
                }}>
                {saveState === "saved"
                  ? <><Check size={15} /> Saved!</>
                  : <><Save size={15} /> Save for {selectedTeachers.length} teacher{selectedTeachers.length > 1 ? "s" : ""}</>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Empty state ── */}
      <AnimatePresence>
        {!hasSelection && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="rounded-2xl flex flex-col items-center justify-center py-12 gap-3"
            style={{ ...card, borderStyle: "dashed" }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: `${C.amber}12` }}>
              <UserCheck size={22} style={{ color: C.amber }} />
            </div>
            <div className="text-center">
              <div className="text-[14px] font-black" style={{ color: C.textPrimary }}>
                Select teachers above
              </div>
              <div className="text-[12px] mt-1" style={{ color: C.textMuted }}>
                Click one or more teacher cards, then configure their permissions
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
