"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import TeacherDashboard from "@/components/dashboard/teacher/TeacherDashboard";
export default function TeacherPage() {
  return <LanguageProvider><TeacherDashboard /></LanguageProvider>;
}
