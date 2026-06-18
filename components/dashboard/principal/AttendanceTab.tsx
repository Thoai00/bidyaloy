// components/dashboard/principal/AttendanceTab.tsx
"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, UserCheck, TrendingDown, TrendingUp,
  ArrowLeft, ArrowUpDown, ChevronUp, ChevronDown, ExternalLink,
} from "lucide-react";
import { C } from "@/lib/tokens";
import {
  Student, CLASS_SECTIONS, ClassLevel, SectionLabel, attendancePct,
} from "@/lib/data/schoolData";

interface Props {
  students:       Student[];
  onViewStudent?: (id: string) => void;
}

const PAGE_SIZE = 24;

type SortDir = "asc" | "desc" | "none";

const CLASS_COLORS: Record<string, string> = {
  "6": "#3B82F6", "7": "#8B5CF6", "8": C.amber, "9": "#10B981", "10": "#EC4899",
};

function attColor(pct: number) {
  return pct >= 85 ? C.success : pct >= 75 ? "#F59E0B" : C.error;
}

// ─── Section overview card ────────────────────────────────────────────────────

interface SectionStats { avg: number; count: number; low: number }

function SectionCard({
  cls, section, stats, selected, onClick,
}: {
  cls: ClassLevel; section: SectionLabel;
  stats: SectionStats; selected: boolean; onClick: () => void;
}) {
  const color    = attColor(stats.avg);
  const clsColor = CLASS_COLORS[cls] ?? C.navy;

  return (
    <motion.button
      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="rounded-xl p-3 border text-center w-full"
      style={{
        background:  selected ? `${clsColor}12` : "#fff",
        borderColor: selected ? clsColor : C.border,
        boxShadow:   selected ? `0 0 0 2px ${clsColor}28` : undefined,
      }}>
      <div className="text-[9px] font-black uppercase tracking-wider mb-1"
        style={{ color: selected ? clsColor : C.textMuted }}>
        {cls}-{section}
      </div>
      <div className="text-2xl font-black leading-none" style={{ color }}>{stats.avg}%</div>
      <div className="text-[9px] mt-1" style={{ color: C.textMuted }}>{stats.count} students</div>
      {stats.low > 0 && (
        <div className="text-[8px] font-bold mt-0.5" style={{ color: C.error }}>{stats.low} low</div>
      )}
    </motion.button>
  );
}

// ─── Student row (drill-down) ─────────────────────────────────────────────────

function StudentRow({
  s, rank, pct, onView,
}: {
  s: Student; rank: number; pct: number; onView?: () => void;
}) {
  const color   = attColor(pct);
  const present = s.attendance.filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(rank, 15) * 0.025 }}
      className="rounded-2xl border p-3.5"
      style={{ background: "#fff", borderColor: C.border }}>

      <div className="flex items-center gap-3">
        <div className="w-6 text-[10px] font-black text-center shrink-0" style={{ color: C.textDim }}>
          {rank + 1}
        </div>
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
          style={{ background: `${color}15`, color }}>
          {s.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
          <div className="text-[10px]" style={{ color: C.textMuted }}>ID: {s.id} · Roll {s.roll}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xl font-black leading-none" style={{ color }}>{pct}%</div>
          <div className="text-[9px]" style={{ color: C.textMuted }}>{present}/30</div>
        </div>
      </div>

      <div className="mt-2.5 h-1.5 rounded-full" style={{ background: `${C.navy}08` }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>

      {onView && (
        <button onClick={onView}
          className="mt-2 flex items-center gap-1 text-[10px] font-bold transition-opacity hover:opacity-70"
          style={{ color: CLASS_COLORS[s.cls] ?? C.navy }}>
          <ExternalLink size={10} /> View full profile
        </button>
      )}

      {pct < 75 && (
        <div className="mt-2 flex items-center gap-1.5 px-2 py-1.5 rounded-lg"
          style={{ background: `${C.error}08` }}>
          <UserCheck size={10} style={{ color: C.error }} />
          <span className="text-[9px] font-bold" style={{ color: C.error }}>
            Below minimum — guardian alert required
          </span>
        </div>
      )}
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AttendanceTab({ students, onViewStudent }: Props) {
  const [filterRange, setFilterRange] = useState<"all" | "low" | "high">("all");
  const [search,      setSearch]      = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [drill,   setDrill]   = useState<{ cls: ClassLevel; section: SectionLabel } | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("none");

  // ── Pre-compute attendance % once per student ──────────────────────────────
  const pctMap = useMemo(() => {
    const m = new Map<string, number>();
    students.forEach(s => m.set(s.id, attendancePct(s)));
    return m;
  }, [students]);

  const getPct = useCallback((s: Student) => pctMap.get(s.id) ?? 0, [pctMap]);

  // ── Pre-compute section stats once ────────────────────────────────────────
  const sectionStats = useMemo(() => {
    const map = new Map<string, SectionStats>();
    CLASS_SECTIONS.forEach(({ cls, section }) => {
      const sec = students.filter(s => s.cls === cls && s.section === section);
      const avg = sec.length
        ? Math.round(sec.reduce((a, s) => a + getPct(s), 0) / sec.length)
        : 0;
      const low = sec.filter(s => getPct(s) < 75).length;
      map.set(`${cls}${section}`, { avg, count: sec.length, low });
    });
    return map;
  }, [students, getPct]);

  const below75 = useMemo(() => students.filter(s => getPct(s) < 75).length, [students, getPct]);
  const above85 = useMemo(() => students.filter(s => getPct(s) >= 85).length, [students, getPct]);

  // ── Overview filtered list ─────────────────────────────────────────────────
  const overviewList = useMemo(() => {
    const q = search.toLowerCase().trim();
    return students.filter(s => {
      const pct = getPct(s);
      if (filterRange === "low"  && pct >= 75) return false;
      if (filterRange === "high" && pct < 85)  return false;
      if (q && !s.name.toLowerCase().includes(q) &&
               !String(s.roll).includes(q) &&
               !s.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, filterRange, search, getPct]);

  // Reset pagination when filters change
  useMemo(() => { setVisibleCount(PAGE_SIZE); }, [filterRange, search]);

  // ── Drill-down list ────────────────────────────────────────────────────────
  const drillList = useMemo(() => {
    if (!drill) return [];
    const sec = students.filter(s => s.cls === drill.cls && s.section === drill.section);
    if (sortDir === "asc")  return [...sec].sort((a, b) => getPct(a) - getPct(b));
    if (sortDir === "desc") return [...sec].sort((a, b) => getPct(b) - getPct(a));
    return sec;
  }, [students, drill, sortDir, getPct]);

  const drillAvg = drillList.length
    ? Math.round(drillList.reduce((a, s) => a + getPct(s), 0) / drillList.length)
    : 0;

  const cycleSortDir = () =>
    setSortDir(d => d === "none" ? "asc" : d === "asc" ? "desc" : "none");

  const SortIcon = sortDir === "asc" ? ChevronUp : sortDir === "desc" ? ChevronDown : ArrowUpDown;

  const card = { background: "#fff", borderRadius: 16, border: `1px solid ${C.border}` } as const;
  const visible = overviewList.slice(0, visibleCount);

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Attendance</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          30-day overview · click a section card to drill down · click a student to view full profile
        </p>
      </div>

      {/* ── Class-section grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {CLASS_SECTIONS.map(({ cls, section }) => {
          const key   = `${cls}${section}`;
          const stats = sectionStats.get(key) ?? { avg: 0, count: 0, low: 0 };
          return (
            <SectionCard
              key={key} cls={cls} section={section} stats={stats}
              selected={drill?.cls === cls && drill?.section === section}
              onClick={() => {
                if (drill?.cls === cls && drill?.section === section) {
                  setDrill(null);
                } else {
                  setDrill({ cls, section });
                  setSortDir("none");
                }
              }}
            />
          );
        })}
      </div>

      {/* ── Drill-down panel ── */}
      <AnimatePresence>
        {drill && (
          <motion.div
            key={`${drill.cls}${drill.section}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden">
            <div className="space-y-3">

              {/* Drill header */}
              <div className="rounded-2xl p-4 flex items-center gap-3 flex-wrap"
                style={{
                  background: `linear-gradient(135deg, ${CLASS_COLORS[drill.cls] ?? C.navy}14, ${CLASS_COLORS[drill.cls] ?? C.navy}06)`,
                  border: `1.5px solid ${CLASS_COLORS[drill.cls] ?? C.navy}30`,
                }}>
                <button onClick={() => setDrill(null)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0"
                  style={{ background: "rgba(255,255,255,0.7)", color: C.textMuted, border: `1px solid ${C.border}` }}>
                  <ArrowLeft size={12} /> Back
                </button>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shrink-0 text-white"
                  style={{ background: CLASS_COLORS[drill.cls] ?? C.navy }}>
                  {drill.cls}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-black" style={{ color: C.navy }}>
                    Class {drill.cls} — Section {drill.section}
                  </div>
                  <div className="text-[11px]" style={{ color: C.textMuted }}>
                    {drillList.length} students · avg {drillAvg}%
                    {onViewStudent && (
                      <span> · click "View full profile" to open in Students tab</span>
                    )}
                  </div>
                </div>
                <button onClick={cycleSortDir}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold shrink-0"
                  style={{
                    background: sortDir !== "none" ? `${CLASS_COLORS[drill.cls] ?? C.navy}15` : "rgba(255,255,255,0.7)",
                    color:      sortDir !== "none" ? (CLASS_COLORS[drill.cls] ?? C.navy) : C.textMuted,
                    border: `1px solid ${sortDir !== "none" ? (CLASS_COLORS[drill.cls] ?? C.navy) + "40" : C.border}`,
                  }}>
                  <SortIcon size={13} />
                  {sortDir === "asc" ? "Lowest first" : sortDir === "desc" ? "Highest first" : "Sort by %"}
                </button>
              </div>

              {/* Student list */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {drillList.map((s, i) => (
                  <StudentRow key={s.id} s={s} rank={i} pct={getPct(s)}
                    onView={onViewStudent ? () => onViewStudent(s.id) : undefined} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Overview section ── */}
      <div className="space-y-4">

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap">
          {[
            { label: `${below75} below 75%`, color: C.error,   icon: <TrendingDown size={11} />, range: "low"  as const },
            { label: `${above85} at 85%+`,   color: C.success, icon: <TrendingUp   size={11} />, range: "high" as const },
          ].map(p => (
            <button key={p.range}
              onClick={() => setFilterRange(filterRange === p.range ? "all" : p.range)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold"
              style={{
                background: filterRange === p.range ? p.color : `${p.color}12`,
                color:      filterRange === p.range ? "#fff" : p.color,
              }}>
              {p.icon} {p.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={card} className="p-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, roll number, or student ID…"
              className="w-full pl-8 pr-3 py-2.5 rounded-xl text-[12px] font-medium outline-none"
              style={{ background: `${C.navy}05`, border: `1.5px solid ${C.border}`, color: C.textPrimary }} />
          </div>
          {search && (
            <div className="mt-1.5 text-[10px]" style={{ color: C.textMuted }}>
              {overviewList.length} result{overviewList.length !== 1 ? "s" : ""} for "{search}"
            </div>
          )}
        </div>

        {/* Student cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visible.map((s, i) => {
            const pct     = getPct(s);
            const present = s.attendance.filter(Boolean).length;
            const color   = attColor(pct);
            return (
              <motion.div key={s.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i % PAGE_SIZE, 9) * 0.04 }}
                className="rounded-2xl border p-4"
                style={{ background: "#fff", borderColor: C.border }}>

                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                      style={{ background: `${color}15`, color }}>
                      {s.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                      <div className="text-[10px]" style={{ color: C.textMuted }}>
                        {s.id} · Roll {s.roll} · {s.cls}-{s.section}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-black leading-none" style={{ color }}>{pct}%</div>
                    <div className="text-[9px] mt-0.5" style={{ color: C.textMuted }}>{present}/30 days</div>
                  </div>
                </div>

                <div className="h-2 rounded-full mb-3" style={{ background: `${C.navy}08` }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>

                <div className="grid grid-cols-10 gap-0.5 mb-2">
                  {s.attendance.map((p, idx) => (
                    <div key={idx} className="aspect-square rounded-sm"
                      title={`Day ${idx + 1}: ${p ? "Present" : "Absent"}`}
                      style={{ background: p ? `${C.success}30` : `${C.error}25` }} />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  {pct < 75 ? (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
                      style={{ background: `${C.error}08` }}>
                      <UserCheck size={10} style={{ color: C.error }} />
                      <span className="text-[9px] font-bold" style={{ color: C.error }}>Alert required</span>
                    </div>
                  ) : <div />}

                  {onViewStudent && (
                    <button onClick={() => onViewStudent(s.id)}
                      className="flex items-center gap-1 text-[10px] font-bold ml-auto"
                      style={{ color: C.navy }}>
                      <ExternalLink size={10} /> View profile
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Show more */}
        {overviewList.length > visibleCount && (
          <div className="flex justify-center pt-2">
            <button
              onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
              className="px-6 py-2.5 rounded-2xl text-[12px] font-bold border"
              style={{ background: "#fff", borderColor: C.border, color: C.navy }}>
              Show {Math.min(PAGE_SIZE, overviewList.length - visibleCount)} more
              <span style={{ color: C.textMuted }}>
                {" "}({overviewList.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}

        {overviewList.length === 0 && (
          <div className="py-16 text-center rounded-2xl border"
            style={{ background: "#fff", borderColor: C.border }}>
            <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>
              No students match the filters
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
