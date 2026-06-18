// components/dashboard/vice-principal/VicePrincipalDashboard.tsx
"use client";

import { useState } from "react";
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  UserCheck, BarChart3, Bell, User,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ProfileTab from "@/components/dashboard/ProfileTab";
import OverviewTab   from "@/components/dashboard/principal/OverviewTab";
import StudentsTab   from "@/components/dashboard/principal/StudentsTab";
import ClassesTab    from "@/components/dashboard/principal/ClassesTab";
import TeachersTab   from "@/components/dashboard/principal/TeachersTab";
import AttendanceTab from "@/components/dashboard/principal/AttendanceTab";
import ResultsTab    from "@/components/dashboard/principal/ResultsTab";
import NoticesTab    from "@/components/dashboard/principal/NoticesTab";
import { ClassLevel, SectionLabel } from "@/lib/data/schoolData";
import { buildAdminNotifications } from "@/lib/notifications";
import { useDashboardData } from "@/lib/hooks/useDashboardData";

const ROLE_COLOR = "#6366F1";

const TABS = [
  { key: "overview",   label: "Overview",   icon: <LayoutDashboard size={17} />, desc: "Dashboard summary"  },
  { key: "students",   label: "Students",   icon: <Users size={17} />,           desc: "All students"        },
  { key: "classes",    label: "Classes",    icon: <BookOpen size={17} />,        desc: "Class sections"      },
  { key: "teachers",   label: "Teachers",   icon: <GraduationCap size={17} />,   desc: "Staff & examiners"   },
  { key: "attendance", label: "Attendance", icon: <UserCheck size={17} />,       desc: "30-day records"      },
  { key: "results",    label: "Results",    icon: <BarChart3 size={17} />,       desc: "Marks & publish"     },
  { key: "notices",    label: "Notices",    icon: <Bell size={17} />,            desc: "School notices"      },
  { key: "profile",    label: "Profile",    icon: <User size={17} />,            desc: "My account"          },
];

export default function VicePrincipalDashboard() {
  const {
    students, teachers, notices, staff,
    setStudents, setTeachers, setNotices,
  } = useDashboardData();

  const [studentsClassFilter,   setStudentsClassFilter]   = useState<ClassLevel | "all">("all");
  const [studentsSectionFilter, setStudentsSectionFilter] = useState<SectionLabel | "all">("all");
  const [openStudentId,         setOpenStudentId]         = useState<string | null>(null);

  return (
    <DashboardLayout
      currentRole="vice_principal"
      roleColor={ROLE_COLOR}
      roleLabelEn="Vice-Principal"
      roleLabelBn="সহকারী প্রধান"
      tabs={TABS}
      getNotifications={() => buildAdminNotifications(students, notices)}
      renderTab={(tab, session, onTabChange) => {
        if (tab === "overview")   return <OverviewTab   teachers={teachers} students={students} staff={staff} notices={notices} onTabChange={onTabChange} />;
        if (tab === "students")   return <StudentsTab   students={students} teachers={teachers}
                                           classFilter={studentsClassFilter} sectionFilter={studentsSectionFilter}
                                           openStudentId={openStudentId} />;
        if (tab === "classes")    return <ClassesTab    teachers={teachers} students={students}
                                           onUpdate={setTeachers}
                                           onViewStudents={(cls: ClassLevel, section: SectionLabel) => {
                                             setStudentsClassFilter(cls);
                                             setStudentsSectionFilter(section);
                                             onTabChange("students");
                                           }} />;
        if (tab === "teachers")   return <TeachersTab teachers={teachers} students={students} />;
        if (tab === "attendance") return <AttendanceTab students={students}
                                           onViewStudent={(id) => { setOpenStudentId(id); setStudentsClassFilter("all"); setStudentsSectionFilter("all"); onTabChange("students"); }} />;
        if (tab === "results")    return (
          <ResultsTab students={students} teachers={teachers}
            onUpdate={session.isExaminer ? setStudents : () => {}}
            allowedTerms={["halfYearly", "final"]} />
        );
        if (tab === "notices")    return <NoticesTab notices={notices} onUpdate={setNotices} />;
        if (tab === "profile")    return <ProfileTab session={session} roleColor={ROLE_COLOR} />;
        return null;
      }}
    />
  );
}
