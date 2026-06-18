// components/dashboard/ProfileTab.tsx
"use client";

import { motion } from "framer-motion";
import { User, Mail, School, Shield, Clock, Lock, CheckCircle, Layers } from "lucide-react";
import { C } from "@/lib/tokens";
import type { Session } from "@/lib/auth/demoCredentials";
import { useLang } from "@/lib/i18n/LanguageContext";

interface Props {
  session: Session;
  roleColor: string;
}

const ROLE_LABELS: Record<string, { en: string; bn: string }> = {
  principal:      { en: "Principal",        bn: "প্রধান শিক্ষক" },
  vice_principal: { en: "Vice-Principal",   bn: "সহকারী প্রধান" },
  class_teacher:  { en: "Class Teacher",    bn: "শ্রেণি শিক্ষক" },
  teacher:        { en: "Teacher",          bn: "শিক্ষক" },
  accountant:     { en: "Accountant",       bn: "হিসাবরক্ষক" },
  student:        { en: "Student",          bn: "শিক্ষার্থী" },
  guardian:       { en: "Guardian",         bn: "অভিভাবক" },
};

export default function ProfileTab({ session, roleColor }: Props) {
  const { lang } = useLang();
  const isBn   = lang === "bn";
  const bnFont = isBn ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};

  const roleLabel = ROLE_LABELS[session.primaryRole] ?? { en: session.primaryRole, bn: session.primaryRole };

  const loginDate = new Date(session.loginAt).toLocaleString(isBn ? "bn-BD" : "en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="max-w-2xl mx-auto space-y-4">

      {/* Header */}
      <div>
        <h2 className="text-xl font-black" style={{ color: C.navy, ...bnFont }}>
          {isBn ? "আমার প্রোফাইল" : "My Profile"}
        </h2>
        <p className="text-[11px] mt-0.5" style={{ color: C.textMuted, ...bnFont }}>
          {isBn ? "আপনার অ্যাকাউন্টের তথ্য দেখুন" : "View your account information"}
        </p>
      </div>

      {/* Profile hero card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${roleColor} 0%, ${C.navy} 100%)` }}>

        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: `radial-gradient(#fff 1.5px, transparent 1.5px)`, backgroundSize: "26px 26px" }} />

        <div className="relative px-6 py-8 flex items-center gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black shrink-0"
            style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "3px solid rgba(255,255,255,0.3)" }}>
            {session.name.charAt(0)}
          </div>

          <div>
            <div className="text-[22px] font-black text-white leading-tight"
              style={{ fontFamily: "'Palatino Linotype', Georgia, serif" }}>
              {session.name}
            </div>
            <div className="text-[12px] mt-1 font-bold opacity-80 text-white" style={bnFont}>
              {isBn ? roleLabel.bn : roleLabel.en}
            </div>
            <div className="text-[11px] mt-0.5 opacity-65 text-white">{session.schoolName}</div>

            {session.isExaminer && ["principal","vice_principal","class_teacher","teacher"].includes(session.primaryRole) && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                style={{ background: `${C.amber}25`, border: `1px solid ${C.amber}50` }}>
                <CheckCircle size={10} style={{ color: C.amber }} />
                <span className="text-[9px] font-black" style={{ color: C.amber, ...bnFont }}>
                  {isBn ? "পরীক্ষক কর্তৃপক্ষ দেওয়া হয়েছে" : "Examiner Authority Granted"}
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Details cards */}
      <div className="grid sm:grid-cols-2 gap-3">

        {/* Email */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <Mail size={16} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase tracking-widest mb-0.5"
              style={{ color: C.textMuted, ...bnFont }}>
              {isBn ? "ইমেইল" : "Email"}
            </div>
            <div className="text-[13px] font-black truncate" style={{ color: C.navy }}>
              {session.email}
            </div>
          </div>
        </motion.div>

        {/* School */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <School size={16} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase tracking-widest mb-0.5"
              style={{ color: C.textMuted, ...bnFont }}>
              {isBn ? "বিদ্যালয়" : "School"}
            </div>
            <div className="text-[13px] font-black truncate" style={{ color: C.navy }}>
              {session.schoolName}
            </div>
          </div>
        </motion.div>

        {/* Role */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <Shield size={16} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase tracking-widest mb-0.5"
              style={{ color: C.textMuted, ...bnFont }}>
              {isBn ? "ভূমিকা" : "Role"}
            </div>
            <div className="text-[13px] font-black" style={{ color: C.navy, ...bnFont }}>
              {isBn ? roleLabel.bn : roleLabel.en}
            </div>
          </div>
        </motion.div>

        {/* Login time */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.20 }}
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${roleColor}12`, color: roleColor }}>
            <Clock size={16} />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-black uppercase tracking-widest mb-0.5"
              style={{ color: C.textMuted, ...bnFont }}>
              {isBn ? "লগইন সময়" : "Logged In At"}
            </div>
            <div className="text-[11px] font-bold leading-snug" style={{ color: C.navy, ...bnFont }}>
              {loginDate}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Panels access */}
      {session.panels.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="rounded-2xl border p-4"
          style={{ background: "#fff", borderColor: C.border }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${roleColor}12`, color: roleColor }}>
              <Layers size={15} />
            </div>
            <div className="text-[11px] font-black" style={{ color: C.navy, ...bnFont }}>
              {isBn ? "প্যানেল অ্যাক্সেস" : "Panel Access"}
              <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: `${roleColor}14`, color: roleColor }}>
                {session.panels.length}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {session.panels.map(p => (
              <div key={p.role}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold"
                style={{
                  background: p.role === session.activePanel ? `${roleColor}18` : `${C.navy}06`,
                  border:     `1px solid ${p.role === session.activePanel ? roleColor + "40" : C.border}`,
                  color:      p.role === session.activePanel ? roleColor : C.textSub,
                  ...bnFont,
                }}>
                {p.role === session.activePanel && (
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: roleColor }} />
                )}
                {isBn ? p.labelBn : p.label}
                {p.role === session.activePanel && (
                  <span className="text-[8px] font-black" style={{ color: roleColor, ...bnFont }}>
                    {isBn ? " (সক্রিয়)" : " (active)"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Password notice */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="rounded-2xl border p-4 flex items-start gap-3"
        style={{ background: `${C.amber}08`, borderColor: `${C.amber}30` }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${C.amber}18`, color: C.amber }}>
          <Lock size={16} />
        </div>
        <div>
          <div className="text-[11px] font-black" style={{ color: C.navy, ...bnFont }}>
            {isBn ? "পাসওয়ার্ড পরিবর্তন" : "Password Change"}
          </div>
          <div className="text-[10px] mt-0.5 leading-relaxed" style={{ color: C.textSub, ...bnFont }}>
            {isBn
              ? "পাসওয়ার্ড পরিবর্তন এখান থেকে করা যাবে না। পরিবর্তন করতে বিদ্যালয়ের প্রধান শিক্ষকের সাথে যোগাযোগ করুন।"
              : "Password cannot be changed from this panel. Please contact the school principal to reset your password."}
          </div>
        </div>
      </motion.div>

    </div>
  );
}
