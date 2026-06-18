"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import StudentDashboard from "@/components/dashboard/student/StudentDashboard";
export default function StudentPage() {
  return <LanguageProvider><StudentDashboard /></LanguageProvider>;
}
