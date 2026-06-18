"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import ClassTeacherDashboard from "@/components/dashboard/class-teacher/ClassTeacherDashboard";
export default function ClassTeacherPage() {
  return <LanguageProvider><ClassTeacherDashboard /></LanguageProvider>;
}
