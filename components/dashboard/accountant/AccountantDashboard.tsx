// components/dashboard/accountant/AccountantDashboard.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, CreditCard, Users, Bell,
  TrendingUp, AlertCircle, CheckCircle, Clock, User,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ProfileTab from "@/components/dashboard/ProfileTab";
import NoticesTab      from "@/components/dashboard/principal/NoticesTab";
import { C } from "@/lib/tokens";
import { Student, Notice, attendancePct } from "@/lib/data/schoolData";
import { useDashboardData } from "@/lib/hooks/useDashboardData";
import type { Session } from "@/lib/auth/demoCredentials";
import { buildAccountantNotifications } from "@/lib/notifications";

const ROLE_COLOR = "#10B981";

const TABS = [
  { key: "overview", label: "Overview",     icon: <LayoutDashboard size={17} />, desc: "Financial summary"  },
  { key: "fees",     label: "Fee Ledger",   icon: <CreditCard size={17} />,      desc: "All fee records"    },
  { key: "students", label: "Students",     icon: <Users size={17} />,           desc: "Student fee status" },
  { key: "notices",  label: "Notices",      icon: <Bell size={17} />,            desc: "School notices"     },
  { key: "profile",  label: "Profile",      icon: <User size={17} />,            desc: "My account"         },
];

// ── Overview ──────────────────────────────────────────────────────────────────
function AccountOverview({ students, onTabChange }: {
  students: Student[]; onTabChange: (t: string) => void;
}) {
  const totalDue     = students.filter(s => s.feeStatus !== "paid").length;
  const totalPaid    = students.filter(s => s.feeStatus === "paid").length;
  const totalPartial = students.filter(s => s.feeStatus === "partial").length;
  const totalOverdue = students.filter(s => s.feeStatus === "due").length;
  const totalAmount  = students.reduce((a, s) => a + s.feeDue, 0);
  const collPct      = Math.round((totalPaid / students.length) * 100);

  const statCards = [
    { label: "Total Collected",   value: `${collPct}%`, sub: `${totalPaid} of ${students.length} paid`, color: ROLE_COLOR,  icon: <TrendingUp size={18} /> },
    { label: "Outstanding Dues",  value: `৳${totalAmount.toLocaleString()}`, sub: `${totalDue} students`, color: C.error,    icon: <AlertCircle size={18} /> },
    { label: "Partial Payments",  value: totalPartial, sub: "need follow-up",  color: C.amber,             icon: <Clock size={18} /> },
    { label: "Overdue",           value: totalOverdue, sub: "missed deadline",  color: "#EF4444",           icon: <AlertCircle size={18} /> },
  ];

  const classSummary = ["6","7","8","9","10"].map(cls => {
    const cStudents = students.filter(s => s.cls === cls as "6");
    const cPaid     = cStudents.filter(s => s.feeStatus === "paid").length;
    const cDue      = cStudents.reduce((a, s) => a + s.feeDue, 0);
    return { cls, total: cStudents.length, paid: cPaid, due: cDue };
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Accounts Overview</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
          Fee collection status · {students.length} students total
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((s, i) => (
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

      {/* Progress bar */}
      <div className="rounded-2xl border p-4 sm:p-5" style={{ background: "#fff", borderColor: C.border }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[12px] font-black" style={{ color: C.navy }}>Overall Collection Rate</div>
          <div className="text-[14px] font-black" style={{ color: ROLE_COLOR }}>{collPct}%</div>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: `${C.navy}08` }}>
          <motion.div className="h-full rounded-full"
            initial={{ width: 0 }} animate={{ width: `${collPct}%` }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            style={{ background: `linear-gradient(90deg, ${ROLE_COLOR}, #34D399)` }} />
        </div>
        <div className="flex justify-between text-[9px] mt-2" style={{ color: C.textDim }}>
          <span>{totalPaid} paid</span>
          <span>{totalPartial} partial</span>
          <span>{totalOverdue} overdue</span>
        </div>
      </div>

      {/* Class-wise breakdown */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
        <div className="px-5 py-3 border-b" style={{ borderColor: C.border, background: `${ROLE_COLOR}06` }}>
          <div className="text-[12px] font-black" style={{ color: C.navy }}>Class-wise Collection</div>
        </div>
        <div className="p-3 grid grid-cols-5 gap-2">
          {classSummary.map(c => {
            const pct = c.total ? Math.round((c.paid / c.total) * 100) : 0;
            return (
              <div key={c.cls} className="flex flex-col items-center gap-1.5 p-3 rounded-xl"
                style={{ background: `${ROLE_COLOR}06` }}>
                <div className="text-[11px] font-black" style={{ color: C.navy }}>Cl.{c.cls}</div>
                <div className="relative w-10 h-10">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="15" fill="none" strokeWidth="3" style={{ stroke: `${C.navy}10` }} />
                    <circle cx="18" cy="18" r="15" fill="none" strokeWidth="3"
                      style={{ stroke: ROLE_COLOR, strokeLinecap: "round",
                        strokeDasharray: `${pct * 0.942} 94.2` }} />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black" style={{ color: C.navy }}>{pct}%</span>
                </div>
                {c.due > 0 && <div className="text-[8px] font-bold" style={{ color: C.error }}>৳{c.due}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button onClick={() => onTabChange("fees")}
          className="flex items-center gap-3 p-4 rounded-2xl border text-left transition-all"
          style={{ background: "#fff", borderColor: C.border }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = ROLE_COLOR}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = C.border}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${ROLE_COLOR}14`, color: ROLE_COLOR }}><CreditCard size={15} /></div>
          <div>
            <div className="text-[12px] font-black" style={{ color: C.navy }}>Fee Ledger</div>
            <div className="text-[10px]" style={{ color: C.textMuted }}>View all payment records</div>
          </div>
        </button>
        <button onClick={() => onTabChange("students")}
          className="flex items-center gap-3 p-4 rounded-2xl border text-left transition-all"
          style={{ background: "#fff", borderColor: C.border }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = C.amber}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = C.border}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${C.amber}14`, color: C.amber }}><Users size={15} /></div>
          <div>
            <div className="text-[12px] font-black" style={{ color: C.navy }}>Students</div>
            <div className="text-[10px]" style={{ color: C.textMuted }}>View fee status per student</div>
          </div>
        </button>
      </div>
    </div>
  );
}

// ── Fee Ledger Tab ────────────────────────────────────────────────────────────
function FeeLedgerTab({ students }: { students: Student[] }) {
  const [filter, setFilter] = useState<"all" | "paid" | "partial" | "due">("all");

  const filtered = filter === "all" ? students : students.filter(s => s.feeStatus === filter);
  const FEE_COLORS = { paid: C.success, partial: C.amber, due: C.error };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Fee Ledger</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            {filtered.length} records · Total outstanding ৳{filtered.reduce((a,s)=>a+s.feeDue,0).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-1.5">
          {(["all","paid","partial","due"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-xl text-[10px] font-bold capitalize transition-all"
              style={{
                background: filter === f ? (f === "all" ? ROLE_COLOR : FEE_COLORS[f as keyof typeof FEE_COLORS] ?? ROLE_COLOR) + "18" : `${C.navy}06`,
                color:      filter === f ? (f === "all" ? ROLE_COLOR : FEE_COLORS[f as keyof typeof FEE_COLORS] ?? ROLE_COLOR) : C.textMuted,
                border:     `1px solid ${filter === f ? (f === "all" ? ROLE_COLOR : FEE_COLORS[f as keyof typeof FEE_COLORS] ?? ROLE_COLOR) + "40" : "transparent"}`,
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ background: "#fff", borderColor: C.border }}>
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-0 border-b px-4 py-2"
          style={{ borderColor: C.border, background: `${C.navy}04` }}>
          {["Student", "Class", "Status", "Due"].map(h => (
            <div key={h} className="text-[9px] font-black uppercase tracking-wider py-1" style={{ color: C.textMuted }}>{h}</div>
          ))}
        </div>
        <div className="divide-y" style={{ borderColor: C.border }}>
          {filtered.map((s, i) => (
            <motion.div key={s.id}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: Math.min(i, 12) * 0.02 }}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-0 items-center px-4 py-3">
              <div>
                <div className="text-[11px] font-bold" style={{ color: C.navy }}>{s.name}</div>
                <div className="text-[9px]" style={{ color: C.textDim }}>Roll {s.roll} · {s.guardianName}</div>
              </div>
              <div className="text-[10px] font-bold px-3" style={{ color: C.textSub }}>
                {s.cls}-{s.section}
              </div>
              <div className="px-3">
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-lg capitalize"
                  style={{
                    background: `${FEE_COLORS[s.feeStatus]}12`,
                    color:      FEE_COLORS[s.feeStatus],
                  }}>
                  {s.feeStatus}
                </span>
              </div>
              <div className="text-[11px] font-black" style={{ color: s.feeDue > 0 ? C.error : ROLE_COLOR }}>
                {s.feeDue > 0 ? `৳${s.feeDue}` : "—"}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Students with fee status ──────────────────────────────────────────────────
function FeeStudentsTab({ students }: { students: Student[] }) {
  const FEE_COLORS = { paid: C.success, partial: C.amber, due: C.error };
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy }}>Students — Fee Status</h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>{students.length} students · card view</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {students.map((s, i) => (
          <motion.div key={s.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i, 9) * 0.03 }}
            className="rounded-2xl border p-4"
            style={{
              background: "#fff",
              borderColor: C.border,
              borderLeftWidth: 4,
              borderLeftColor: FEE_COLORS[s.feeStatus],
            }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                style={{ background: `${FEE_COLORS[s.feeStatus]}14`, color: FEE_COLORS[s.feeStatus] }}>
                {s.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-black truncate" style={{ color: C.navy }}>{s.name}</div>
                <div className="text-[9px]" style={{ color: C.textMuted }}>
                  Roll {s.roll} · Class {s.cls}-{s.section} · {s.guardianPhone}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[12px] font-black" style={{ color: s.feeDue > 0 ? C.error : ROLE_COLOR }}>
                  {s.feeDue > 0 ? `৳${s.feeDue}` : "Paid"}
                </div>
                <span className="text-[9px] font-bold capitalize" style={{ color: FEE_COLORS[s.feeStatus] }}>
                  {s.feeStatus}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export default function AccountantDashboard() {
  const { students, notices, setStudents, setNotices } = useDashboardData();

  return (
    <DashboardLayout
      currentRole="accountant"
      roleColor={ROLE_COLOR}
      roleLabelEn="Accountant"
      roleLabelBn="হিসাবরক্ষক"
      tabs={TABS}
      getNotifications={() => buildAccountantNotifications(students)}
      renderTab={(tab, session, onTabChange) => {
        if (tab === "overview") return <AccountOverview students={students} onTabChange={onTabChange} />;
        if (tab === "fees")     return <FeeLedgerTab students={students} />;
        if (tab === "students") return <FeeStudentsTab students={students} />;
        if (tab === "notices")  return <NoticesTab notices={notices} onUpdate={setNotices} />;
        if (tab === "profile")  return <ProfileTab session={session} roleColor={ROLE_COLOR} />;
        return null;
      }}
    />
  );
}
