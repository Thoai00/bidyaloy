"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import AccountantDashboard from "@/components/dashboard/accountant/AccountantDashboard";
export default function AccountantPage() {
  return <LanguageProvider><AccountantDashboard /></LanguageProvider>;
}
