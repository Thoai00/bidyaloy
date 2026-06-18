"use client";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import VicePrincipalDashboard from "@/components/dashboard/vice-principal/VicePrincipalDashboard";
export default function VicePrincipalPage() {
  return <LanguageProvider><VicePrincipalDashboard /></LanguageProvider>;
}
