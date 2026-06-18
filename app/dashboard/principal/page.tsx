// app/dashboard/principal/page.tsx
"use client";

import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import PrincipalDashboard from "@/components/dashboard/principal/PrincipalDashboard";

export default function PrincipalPage() {
  return (
    <LanguageProvider>
      <PrincipalDashboard />
    </LanguageProvider>
  );
}