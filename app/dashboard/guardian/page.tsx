"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import GuardianDashboard from "@/components/dashboard/guardian/GuardianDashboard";
export default function GuardianPage() {
  return <LanguageProvider><GuardianDashboard /></LanguageProvider>;
}
