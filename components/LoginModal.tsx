// components/LoginModal.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, AlertCircle, Mail, KeyRound, Eye, EyeOff,
  CheckCircle, ArrowRight, ShieldCheck, Info, Copy, Check,
} from "lucide-react";
import { C } from "@/lib/tokens";
import { useLang } from "@/lib/i18n/LanguageContext";
import { authenticate, createSession, DEMO_USERS } from "@/lib/auth/demoCredentials";

const ROLE_LABEL_EN: Record<string, string> = {
  principal: "Principal",
  vice_principal: "Vice-Principal",
  class_teacher: "Class Teacher",
  teacher: "Teacher",
  accountant: "Accountant",
  student: "Student",
  guardian: "Guardian",
};
const ROLE_LABEL_BN: Record<string, string> = {
  principal: "প্রধান শিক্ষক",
  vice_principal: "সহকারী প্রধান",
  class_teacher: "শ্রেণি শিক্ষক",
  teacher: "শিক্ষক",
  accountant: "হিসাবরক্ষক",
  student: "শিক্ষার্থী",
  guardian: "অভিভাবক",
};
const ROLE_COLOR: Record<string, string> = {
  principal: "#C8771E",
  vice_principal: "#0B1F3A",
  class_teacher: "#3B82F6",
  teacher: "#06B6D4",
  accountant: "#10B981",
  student: "#8B5CF6",
  guardian: "#EC4899",
};

export default function LoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { t, lang } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailFocus, setEmailFocus] = useState(false);
  const [pwdFocus, setPwdFocus] = useState(false);
  const [showCreds, setShowCreds] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setEmail(""); setPassword(""); setShowPwd(false);
      setError(""); setLoading(false); setShowCreds(false);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError(t.login.errBoth); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(t.login.errEmail); return; }
    if (password.length < 6) { setError(t.login.errPwd); return; }

    setLoading(true);
    setTimeout(() => {
      const user = authenticate(email, password);
      if (!user) {
        setError(lang === "bn" ? "ভুল ইমেইল বা পাসওয়ার্ড।" : "Invalid email or password.");
        setLoading(false);
        return;
      }
      // Create session (this is the login)
      const session = createSession(user);
      onClose();
      // Redirect to primary panel
      const primaryPanel = session.panels.find(p => p.role === session.primaryRole);
      router.push(primaryPanel?.path || "/");
    }, 900);
  };

  const fillCreds = (e: string, p: string) => {
    setEmail(e); setPassword(p); setError("");
  };

  const copy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1200);
  };

  const bnFont = lang === "bn" ? { fontFamily: "'Hind Siliguri', sans-serif" } : {};
  const isBn = lang === "bn";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          style={{ background: "rgba(11,31,58,0.55)", backdropFilter: "blur(8px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[460px] rounded-3xl overflow-hidden my-auto"
            style={{ background: C.cream, boxShadow: `0 40px 120px rgba(11,31,58,0.5)` }}
            onClick={e => e.stopPropagation()}
          >
            <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${C.navy} 0%, ${C.amber} 50%, ${C.navy} 100%)` }} />

            <button onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 z-10"
              style={{ background: `${C.navy}10`, color: C.navy }}>
              <X size={16} />
            </button>

            <div className="px-6 sm:px-8 pt-8 pb-6">
              <div className="flex flex-col items-center mb-6">
                <div className="relative mb-3" style={{ width: 72, height: 72 }}>
                  <Image src="/logo.png" alt="Bidyaloy" fill sizes="72px" className="object-contain" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-center mb-1"
                  style={{ fontFamily: isBn ? "'Hind Siliguri', sans-serif" : "'Palatino Linotype', Palatino, Georgia, serif", color: C.navy }}>
                  {t.login.welcome}
                </h2>
                <p className="text-xs sm:text-sm text-center" style={{ color: C.textMuted, ...bnFont }}>
                  {t.login.subtitle}
                </p>
              </div>

              {/* ── CREDENTIALS PANEL ─────────────────────────── */}
              <div className="mb-5">
                <button type="button" onClick={() => setShowCreds(!showCreds)}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[11px] font-bold transition-all duration-200"
                  style={{
                    background: showCreds ? `${C.amber}15` : `${C.amber}08`,
                    border: `1.5px solid ${showCreds ? C.amber : `${C.amber}30`}`,
                    color: C.amber, ...bnFont,
                  }}>
                  <span className="flex items-center gap-1.5">
                    <Info size={13} />
                    {isBn ? "ডেমো লগইন তথ্য দেখুন" : "View All Login Credentials"}
                  </span>
                  <motion.span animate={{ rotate: showCreds ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </motion.span>
                </button>

                <AnimatePresence>
                  {showCreds && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="overflow-hidden">
                      <div className="mt-2 p-3 rounded-xl space-y-1.5"
                        style={{ background: C.white, border: `1px solid ${C.border}` }}>
                        <div className="flex items-center justify-between px-1 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.textMuted, ...bnFont }}>
                            {isBn ? "অ্যাকাউন্ট তালিকা" : "Account List"}
                          </span>
                          <span className="text-[9px] font-bold" style={{ color: C.textDim, ...bnFont }}>
                            {isBn ? "ক্লিক করে ফিল করুন" : "Click to auto-fill"}
                          </span>
                        </div>
                        {DEMO_USERS.map((u) => {
                          const roleColor = ROLE_COLOR[u.primaryRole];
                          const roleLabel = isBn ? ROLE_LABEL_BN[u.primaryRole] : ROLE_LABEL_EN[u.primaryRole];
                          return (
                            <button key={u.email} type="button"
                              onClick={() => fillCreds(u.email, u.password)}
                              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-all duration-150"
                              style={{
                                background: email === u.email ? `${roleColor}15` : "transparent",
                                border: `1px solid ${email === u.email ? roleColor : "transparent"}`,
                              }}
                              onMouseEnter={e => { if (email !== u.email) (e.currentTarget as HTMLElement).style.background = `${C.navy}06`; }}
                              onMouseLeave={e => { if (email !== u.email) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                              <div className="min-w-0 flex-1 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: roleColor }} />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-bold" style={{ color: C.navy, ...bnFont }}>
                                      {roleLabel}
                                    </span>
                                    {u.isExaminer && (
                                      <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                                        style={{ background: `${C.amber}20`, color: C.amber, ...bnFont }}>
                                        {isBn ? "+পরীক্ষক" : "+EXAMINER"}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] font-mono truncate" style={{ color: C.textMuted }}>{u.email}</div>
                                </div>
                              </div>
                              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex-shrink-0 ml-2"
                                style={{ background: `${roleColor}15`, color: roleColor, ...bnFont }}>
                                {isBn ? "ব্যবহার" : "USE"}
                              </span>
                            </button>
                          );
                        })}
                        <div className="mt-2 pt-2 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: C.border }}>
                          <div className="min-w-0 flex-1">
                            <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: C.textMuted, ...bnFont }}>
                              {isBn ? "সকল পাসওয়ার্ড" : "All Passwords"}
                            </div>
                            <div className="text-[11px] font-mono font-bold" style={{ color: C.navy }}>bidyaloy123</div>
                          </div>
                          <button type="button" onClick={() => copy("bidyaloy123", "pwd")}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-bold transition-colors flex-shrink-0"
                            style={{ background: `${C.navy}10`, color: C.navy, ...bnFont }}>
                            {copiedField === "pwd" ? <Check size={10} /> : <Copy size={10} />}
                            {copiedField === "pwd" ? (isBn ? "কপি হয়েছে" : "COPIED") : (isBn ? "কপি" : "COPY")}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="mb-4 px-3 py-2.5 rounded-lg flex items-start gap-2 text-xs"
                    style={{ background: `${C.error}10`, color: C.error, border: `1px solid ${C.error}25` }}>
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span className="font-medium" style={bnFont}>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.14em] mb-2"
                    style={{ color: C.textSub, ...bnFont }}>{t.login.emailLabel}</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: emailFocus ? C.amber : C.textMuted }}>
                      <Mail size={16} />
                    </div>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      onFocus={() => setEmailFocus(true)} onBlur={() => setEmailFocus(false)}
                      placeholder={t.login.emailPlaceholder}
                      className="w-full pl-11 pr-3 py-3 rounded-xl text-sm font-medium outline-none transition-all duration-200"
                      style={{
                        background: C.white,
                        border: `1.5px solid ${emailFocus ? C.amber : C.border}`,
                        color: C.textPrimary,
                        boxShadow: emailFocus ? `0 0 0 4px ${C.amber}15` : "none",
                      }}
                      autoComplete="email" />
                  </div>
                  <p className="mt-1.5 text-[10px]" style={{ color: C.textDim, ...bnFont }}>{t.login.emailHint}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: C.textSub, ...bnFont }}>{t.login.passwordLabel}</label>
                    <a href="#" className="text-[11px] font-bold transition-opacity hover:opacity-70"
                      style={{ color: C.amber, ...bnFont }}>{t.login.forgot}</a>
                  </div>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: pwdFocus ? C.amber : C.textMuted }}>
                      <KeyRound size={16} />
                    </div>
                    <input type={showPwd ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                      onFocus={() => setPwdFocus(true)} onBlur={() => setPwdFocus(false)}
                      placeholder={t.login.passwordPlaceholder}
                      className="w-full pl-11 pr-12 py-3 rounded-xl text-sm font-medium outline-none transition-all duration-200"
                      style={{
                        background: C.white,
                        border: `1.5px solid ${pwdFocus ? C.amber : C.border}`,
                        color: C.textPrimary,
                        boxShadow: pwdFocus ? `0 0 0 4px ${C.amber}15` : "none",
                      }}
                      autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors"
                      style={{ color: C.textMuted }}>
                      {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <div className="relative flex-shrink-0">
                    <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="sr-only" />
                    <div className="w-4 h-4 rounded flex items-center justify-center transition-all duration-200"
                      style={{ background: remember ? C.navy : C.white, border: `1.5px solid ${remember ? C.navy : C.border}` }}>
                      {remember && <CheckCircle size={11} color={C.cream} strokeWidth={3} />}
                    </div>
                  </div>
                  <span className="text-xs font-medium" style={{ color: C.textSub, ...bnFont }}>{t.login.remember}</span>
                </label>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black uppercase tracking-[0.12em] transition-all duration-200 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ background: C.navy, color: C.cream, boxShadow: `0 4px 16px ${C.shadow}`, ...bnFont }}>
                  {loading ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 rounded-full border-2 border-t-transparent"
                        style={{ borderColor: `${C.cream} transparent ${C.cream} ${C.cream}` }} />
                      {t.login.signingIn}
                    </>
                  ) : (
                    <>{t.login.signIn} <ArrowRight size={14} /></>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t" style={{ borderColor: C.border }}>
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg" style={{ background: `${C.navy}06` }}>
                  <ShieldCheck size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.success }} />
                  <p className="text-[11px] leading-relaxed" style={{ color: C.textMuted, ...bnFont }}>{t.login.autoDetect}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}