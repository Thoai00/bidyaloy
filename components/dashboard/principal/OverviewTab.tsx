// components/dashboard/principal/OverviewTab.tsx
"use client";

import { motion } from "framer-motion";
import {
  Users, GraduationCap, Briefcase, BookOpen,
  CreditCard, UserCheck, Bell, ChevronRight,
  AlertCircle, CheckCircle, TrendingUp,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { Teacher, Student, Staff, Notice, CLASS_SECTIONS, attendancePct } from "@/lib/data/schoolData";
import { TabKey } from "./PrincipalDashboard";

interface Props {
  teachers: Teacher[];
  students: Student[];
  staff: Staff[];
  notices: Notice[];
  onTabChange: (tab: TabKey) => void;
}

export default function OverviewTab({ teachers, students, staff, notices, onTabChange }: Props) {
  const totalStudents  = students.length;
  const totalTeachers  = teachers.length;
  const totalStaff     = staff.length;

  const paidStudents   = students.filter(s => s.feeStatus === "paid").length;
  const dueStudents    = students.filter(s => s.feeStatus === "due");
  const feeRate        = Math.round((paidStudents / totalStudents) * 100);
  const avgAttendance  = Math.round(
    students.reduce((a, s) => a + attendancePct(s), 0) / totalStudents
  );
  const lowAttendance  = students.filter(s => attendancePct(s) < 75);
  const examiners      = teachers.filter(t => t.isExaminer).length;
  const pendingResults = students.filter(s =>
    (s.halfYearly !== null && !s.halfYearlyPublished) ||
    (s.ct1 !== null && !s.ct1Published)
  ).length;

  const stats = [
    { label: "Total Students",     value: totalStudents,          icon: Users,         color: "#3B82F6", sub: `${CLASS_SECTIONS.length} class sections`,      tab: "students"   as TabKey },
    { label: "Teachers",           value: totalTeachers,          icon: GraduationCap, color: C.amber,   sub: `${examiners} with examiner authority`,          tab: "teachers"   as TabKey },
    { label: "Non-Teaching Staff", value: totalStaff,             icon: Briefcase,     color: "#10B981", sub: "Admin · Security · Support",                   tab: null },
    { label: "Class Sections",     value: CLASS_SECTIONS.length,  icon: BookOpen,      color: "#8B5CF6", sub: "Class 6 through Class 10",                     tab: "classes"    as TabKey },
    { label: "Fee Collection",     value: `${feeRate}%`,          icon: CreditCard,    color: "#EC4899", sub: `${dueStudents.length} students with dues`,      tab: "students"   as TabKey },
    { label: "Avg Attendance",     value: `${avgAttendance}%`,    icon: UserCheck,     color: "#06B6D4", sub: `${lowAttendance.length} students below 75%`,    tab: "attendance" as TabKey },
  ];

  const alerts = [
    dueStudents.length > 0 && {
      label: "Fee Dues Outstanding", sub: `${dueStudents.length} students have unpaid fees`,
      color: C.error, tab: "students" as TabKey,
    },
    lowAttendance.length > 0 && {
      label: "Low Attendance Alert", sub: `${lowAttendance.length} students below 75%`,
      color: "#F59E0B", tab: "attendance" as TabKey,
    },
    pendingResults > 0 && {
      label: "Results Pending Publish", sub: "Some results awaiting publication",
      color: "#3B82F6", tab: "results" as TabKey,
    },
  ].filter(Boolean) as { label: string; sub: string; color: string; tab: TabKey }[];

  return (
    <div className="space-y-5">

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              className={`rounded-2xl p-4 sm:p-5 border ${s.tab ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
              style={{ background: "#fff", borderColor: C.border }}
              onClick={() => s.tab && onTabChange(s.tab)}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.color}14`, color: s.color }}>
                  <Icon size={18} />
                </div>
                {s.tab && <ChevronRight size={14} style={{ color: C.textDim }} />}
              </div>
              <div className="text-3xl font-black leading-none mb-1"
                style={{ fontFamily: "'Palatino Linotype', Georgia, serif", color: C.navy }}>
                {s.value}
              </div>
              <div className="text-[11px] font-bold" style={{ color: C.navy }}>{s.label}</div>
              <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>{s.sub}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Alerts + Notices */}
      <div className="grid md:grid-cols-2 gap-4">

        {/* Alerts */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-2xl border p-4 sm:p-5" style={{ background: "#fff", borderColor: C.border }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black" style={{ color: C.navy }}>Action Required</h3>
              <p className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>Items needing your attention</p>
            </div>
            {alerts.length > 0 && (
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full"
                style={{ background: `${C.error}12`, color: C.error }}>
                {alerts.length} {alerts.length === 1 ? "issue" : "issues"}
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {alerts.map(a => (
              <button key={a.label} onClick={() => onTabChange(a.tab)}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all hover:scale-[1.01]"
                style={{ background: `${a.color}08`, border: `1px solid ${a.color}20` }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${a.color}15` }}>
                  <AlertCircle size={14} style={{ color: a.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-bold" style={{ color: C.navy }}>{a.label}</div>
                  <div className="text-[10px]" style={{ color: C.textMuted }}>{a.sub}</div>
                </div>
                <ChevronRight size={12} style={{ color: C.textMuted }} />
              </button>
            ))}

            {alerts.length === 0 && (
              <div className="flex items-center gap-3 px-3.5 py-4 rounded-xl"
                style={{ background: `${C.success}08`, border: `1px solid ${C.success}20` }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: `${C.success}15` }}>
                  <CheckCircle size={14} style={{ color: C.success }} />
                </div>
                <div>
                  <div className="text-[12px] font-bold" style={{ color: C.navy }}>All clear!</div>
                  <div className="text-[10px]" style={{ color: C.textMuted }}>No urgent actions needed</div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Notices */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}
          className="rounded-2xl border p-4 sm:p-5" style={{ background: "#fff", borderColor: C.border }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black" style={{ color: C.navy }}>Recent Notices</h3>
              <p className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>{notices.length} notices posted</p>
            </div>
            <button onClick={() => onTabChange("notices")}
              className="flex items-center gap-1 text-[10px] font-bold transition-opacity hover:opacity-70"
              style={{ color: C.amber }}>
              View all <ChevronRight size={11} />
            </button>
          </div>
          <div className="space-y-2.5">
            {notices.slice(0, 3).map(n => (
              <div key={n.id}
                className="flex items-start gap-3 p-3 rounded-xl"
                style={{
                  background: n.urgent ? `${C.error}06` : `${C.navy}04`,
                  borderLeft: `3px solid ${n.urgent ? C.error : C.amber}`,
                  paddingLeft: "0.875rem",
                }}>
                <Bell size={13} style={{ color: n.urgent ? C.error : C.amber, flexShrink: 0, marginTop: 1 }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold" style={{ color: C.navy }}>{n.title}</span>
                    {n.urgent && (
                      <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                        style={{ background: `${C.error}15`, color: C.error }}>URGENT</span>
                    )}
                  </div>
                  <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>{n.date}</div>
                </div>
              </div>
            ))}
            {notices.length === 0 && (
              <div className="py-6 text-center text-[11px]" style={{ color: C.textMuted }}>
                No notices posted yet
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="rounded-2xl border p-4 sm:p-5" style={{ background: "#fff", borderColor: C.border }}>
        <div className="mb-4">
          <h3 className="text-sm font-black" style={{ color: C.navy }}>Quick Actions</h3>
          <p className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>Jump to a section directly</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Post Notice",     tab: "notices"  as TabKey, color: C.amber,   icon: Bell,          desc: "Write & publish" },
            { label: "Assign Examiner", tab: "assign"   as TabKey, color: "#8B5CF6", icon: GraduationCap, desc: "Manage authority" },
            { label: "View Results",    tab: "results"  as TabKey, color: "#3B82F6", icon: TrendingUp,     desc: "Publish marks" },
            { label: "Fee Dues List",   tab: "students" as TabKey, color: "#EC4899", icon: CreditCard,     desc: "Track payments" },
          ].map(a => {
            const Icon = a.icon;
            return (
              <button key={a.label} onClick={() => onTabChange(a.tab)}
                className="flex flex-col items-start gap-2 p-3 sm:p-4 rounded-xl text-left transition-all hover:scale-[1.03] hover:shadow-sm"
                style={{ background: `${a.color}10`, border: `1px solid ${a.color}20` }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${a.color}20`, color: a.color }}>
                  <Icon size={15} />
                </div>
                <div>
                  <div className="text-[11px] font-black" style={{ color: a.color }}>{a.label}</div>
                  <div className="text-[9px]" style={{ color: C.textMuted }}>{a.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
