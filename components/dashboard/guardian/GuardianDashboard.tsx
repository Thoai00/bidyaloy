// components/dashboard/guardian/GuardianDashboard.tsx
"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard, UserCheck, BookOpen, ClipboardList,
  BarChart3, Bell, User, CreditCard,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ProfileTab from "@/components/dashboard/ProfileTab";
import {
  SharedOverview, SharedAttendance, SharedSubjects,
  SharedAssignments, SharedResults, SharedFees, SharedNotices,
} from "@/components/dashboard/shared/StudentPanelTabs";
import { useDashboardData } from "@/lib/hooks/useDashboardData";
import { buildGuardianNotifications } from "@/lib/notifications";
import type { Student } from "@/lib/data/schoolData";
import type { Session } from "@/lib/auth/demoCredentials";

const ROLE_COLOR = "#EC4899";

const TABS = [
  { key: "overview",    label: "Overview",    icon: <LayoutDashboard size={17} />, desc: "Ward summary"       },
  { key: "attendance",  label: "Attendance",  icon: <UserCheck size={17} />,       desc: "Month-wise record"  },
  { key: "subjects",    label: "Subjects",    icon: <BookOpen size={17} />,        desc: "Teachers & routine" },
  { key: "assignments", label: "Assignments", icon: <ClipboardList size={17} />,   desc: "Tasks & status"     },
  { key: "results",     label: "Results",     icon: <BarChart3 size={17} />,       desc: "Exam marks"         },
  { key: "fees",        label: "Fees",        icon: <CreditCard size={17} />,      desc: "Paid & due"         },
  { key: "notices",     label: "Notices",     icon: <Bell size={17} />,            desc: "School notices"     },
  { key: "profile",     label: "Profile",     icon: <User size={17} />,            desc: "My account"         },
];

function findWard(students: Student[], session: Session): Student {
  return (
    students.find(s =>
      s.guardianName.toLowerCase().includes(session.name.split(" ")[0].toLowerCase()),
    ) ??
    students.find(s => s.cls === "10") ??
    students[0]
  );
}

export default function GuardianDashboard() {
  const { students, teachers, notices, loading } = useDashboardData();

  const spinner = (
    <div className="flex items-center justify-center py-24">
      <motion.div animate={{ rotate: 360 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: `${ROLE_COLOR} transparent ${ROLE_COLOR} ${ROLE_COLOR}` }} />
    </div>
  );

  return (
    <DashboardLayout
      currentRole="guardian"
      roleColor={ROLE_COLOR}
      roleLabelEn="Guardian"
      roleLabelBn="অভিভাবক"
      tabs={TABS}
      getNotifications={(session) => {
        if (!students.length) return [];
        return buildGuardianNotifications(findWard(students, session), notices);
      }}
      renderTab={(tab, session, onTabChange) => {
        if (tab === "profile") return <ProfileTab session={session} roleColor={ROLE_COLOR} />;
        if (tab === "notices") return (
          <SharedNotices notices={notices} roleFilter="guardians" roleColor={ROLE_COLOR} />
        );

        if (loading || !students.length) return spinner;

        const ward = findWard(students, session);

        if (tab === "overview")    return (
          <SharedOverview student={ward} teachers={teachers} notices={notices}
            roleColor={ROLE_COLOR} isGuardian onTabChange={onTabChange} />
        );
        if (tab === "attendance")  return <SharedAttendance  student={ward} roleColor={ROLE_COLOR} />;
        if (tab === "subjects")    return <SharedSubjects    student={ward} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "assignments") return <SharedAssignments student={ward} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "results")     return <SharedResults     student={ward} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "fees")        return <SharedFees        student={ward} roleColor={ROLE_COLOR} />;
        return null;
      }}
    />
  );
}
