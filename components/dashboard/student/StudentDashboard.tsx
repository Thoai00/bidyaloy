// components/dashboard/student/StudentDashboard.tsx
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
import { buildStudentNotifications } from "@/lib/notifications";

const ROLE_COLOR = "#8B5CF6";

const TABS = [
  { key: "overview",    label: "Overview",    icon: <LayoutDashboard size={17} />, desc: "My summary"        },
  { key: "attendance",  label: "Attendance",  icon: <UserCheck size={17} />,       desc: "Month-wise record"  },
  { key: "subjects",    label: "Subjects",    icon: <BookOpen size={17} />,        desc: "Teachers & routine" },
  { key: "assignments", label: "Assignments", icon: <ClipboardList size={17} />,   desc: "Tasks & status"     },
  { key: "results",     label: "Results",     icon: <BarChart3 size={17} />,       desc: "Exam marks"         },
  { key: "fees",        label: "Fees",        icon: <CreditCard size={17} />,      desc: "Paid & due"         },
  { key: "notices",     label: "Notices",     icon: <Bell size={17} />,            desc: "School notices"     },
  { key: "profile",     label: "Profile",     icon: <User size={17} />,            desc: "My account"         },
];

export default function StudentDashboard() {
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
      currentRole="student"
      roleColor={ROLE_COLOR}
      roleLabelEn="Student"
      roleLabelBn="শিক্ষার্থী"
      tabs={TABS}
      getNotifications={(session) => {
        const me = students.find(s => s.name === session.name)
          ?? students.find(s => s.cls === "10")
          ?? students[0];
        if (!me) return [];
        return buildStudentNotifications(me, notices);
      }}
      renderTab={(tab, session, onTabChange) => {
        if (tab === "profile") return <ProfileTab session={session} roleColor={ROLE_COLOR} />;
        if (tab === "notices") return (
          <SharedNotices notices={notices} roleFilter="students" roleColor={ROLE_COLOR} />
        );

        if (loading || !students.length) return spinner;

        const me = students.find(s => s.name === session.name)
          ?? students.find(s => s.cls === "10")
          ?? students[0];

        if (tab === "overview")    return (
          <SharedOverview student={me} teachers={teachers} notices={notices}
            roleColor={ROLE_COLOR} onTabChange={onTabChange} />
        );
        if (tab === "attendance")  return <SharedAttendance  student={me} roleColor={ROLE_COLOR} />;
        if (tab === "subjects")    return <SharedSubjects    student={me} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "assignments") return <SharedAssignments student={me} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "results")     return <SharedResults     student={me} teachers={teachers} roleColor={ROLE_COLOR} />;
        if (tab === "fees")        return <SharedFees        student={me} roleColor={ROLE_COLOR} />;
        return null;
      }}
    />
  );
}
