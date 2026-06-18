// components/dashboard/principal/NoticesTab.tsx
"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, Plus, X, AlertCircle, Trash2,
  Paperclip, FileText, ImageIcon, Download,
} from "lucide-react";
import { C } from "@/lib/tokens";
import type { Notice, NoticeAttachment } from "@/lib/data/schoolData";

interface Props {
  notices:   Notice[];
  onUpdate:  (notices: Notice[]) => void;
  viewOnly?: boolean;
}

const ROLE_OPTIONS = ["students", "guardians", "teachers", "all staff"];

const BN_FONT = { fontFamily: "'Hind Siliguri', sans-serif" } as const;

const T = {
  en: {
    title:          "Title",
    titlePh:        "Notice title…",
    desc:           "Description",
    descPh:         "Brief description of the notice… (optional)",
    attach:         "Attachments",
    attachBtn:      "Click to attach PDF or image",
    attachHint:     "· PDF, PNG, JPG, WEBP",
    target:         "Target Audience",
    priority:       "Priority",
    optional:       "optional",
    normal:         "Normal Priority",
    urgent:         "Marked Urgent",
    post:           "Post Notice",
    cancel:         "Cancel",
    newNotice:      "New Notice",
  },
  bn: {
    title:          "শিরোনাম",
    titlePh:        "নোটিশের শিরোনাম লিখুন…",
    desc:           "বিবরণ",
    descPh:         "সংক্ষিপ্ত বিবরণ লিখুন… (ঐচ্ছিক)",
    attach:         "সংযুক্তি",
    attachBtn:      "পিডিএফ বা ছবি সংযুক্ত করুন",
    attachHint:     "· PDF, PNG, JPG",
    target:         "লক্ষ্য দর্শক",
    priority:       "অগ্রাধিকার",
    optional:       "ঐচ্ছিক",
    normal:         "স্বাভাবিক",
    urgent:         "জরুরি",
    post:           "নোটিশ পোস্ট করুন",
    cancel:         "বাতিল",
    newNotice:      "নতুন নোটিশ",
  },
} as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileToAttachment(f: File): NoticeAttachment {
  const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
  return {
    name: f.name,
    type: isPdf ? "pdf" : "image",
    size: formatBytes(f.size),
  };
}

// ─── Attachment chip (in the form) ──────────────────────────────────────────

function FileChip({ att, onRemove }: { att: NoticeAttachment; onRemove?: () => void }) {
  const isPdf = att.type === "pdf";
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
      style={{
        background: isPdf ? "#EFF6FF" : "#FDF2FF",
        border: `1px solid ${isPdf ? "#BFDBFE" : "#E9D5FF"}`,
      }}>
      {isPdf
        ? <FileText  size={13} className="shrink-0" style={{ color: "#2563EB" }} />
        : <ImageIcon size={13} className="shrink-0" style={{ color: "#7C3AED" }} />}
      <div className="min-w-0">
        <div className="text-[10px] font-bold truncate max-w-36" style={{ color: isPdf ? "#1E40AF" : "#5B21B6" }}>
          {att.name}
        </div>
        <div className="text-[9px]" style={{ color: isPdf ? "#3B82F6" : "#7C3AED" }}>
          {att.size}
        </div>
      </div>
      {onRemove && (
        <button onClick={onRemove}
          className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
          style={{ background: "rgba(0,0,0,0.08)" }}>
          <X size={8} style={{ color: isPdf ? "#1E40AF" : "#5B21B6" }} />
        </button>
      )}
    </div>
  );
}

// ─── Attachment chip (in the notice card — download style) ──────────────────

function AttachmentBadge({ att }: { att: NoticeAttachment }) {
  const isPdf = att.type === "pdf";
  return (
    <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg cursor-default"
      style={{
        background: isPdf ? "#EFF6FF" : "#FDF2FF",
        border: `1px solid ${isPdf ? "#BFDBFE" : "#E9D5FF"}`,
      }}>
      {isPdf
        ? <FileText  size={11} style={{ color: "#2563EB" }} />
        : <ImageIcon size={11} style={{ color: "#7C3AED" }} />}
      <span className="text-[9px] font-bold truncate max-w-28"
        style={{ color: isPdf ? "#1E40AF" : "#5B21B6" }}>
        {att.name}
      </span>
      <span className="text-[8px]" style={{ color: isPdf ? "#93C5FD" : "#C4B5FD" }}>
        {att.size}
      </span>
      <Download size={9} style={{ color: isPdf ? "#93C5FD" : "#C4B5FD" }} />
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function NoticesTab({ notices, onUpdate, viewOnly = false }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showForm,    setShowForm]    = useState(false);
  const [medium,      setMedium]      = useState<"bn" | "en-v" | "en-m">("bn");
  const [title,       setTitle]       = useState("");
  const [content,     setContent]     = useState("");
  const [urgent,      setUrgent]      = useState(false);
  const [targetRoles, setTargetRoles] = useState<string[]>(["students", "guardians"]);
  const [files,       setFiles]       = useState<NoticeAttachment[]>([]);
  const [error,       setError]       = useState("");

  const isBn    = medium === "bn";
  const tx      = isBn ? T.bn : T.en;
  const bnStyle = isBn ? BN_FONT : {};

  const toggleRole = (role: string) =>
    setTargetRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role],
    );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    setFiles(prev => [...prev, ...picked.map(fileToAttachment)]);
    e.target.value = "";
  };

  const removeFile = (idx: number) =>
    setFiles(prev => prev.filter((_, i) => i !== idx));

  const resetForm = () => {
    setTitle(""); setContent(""); setUrgent(false);
    setTargetRoles(["students", "guardians"]);
    setFiles([]); setError("");
  };

  const handleSubmit = () => {
    if (!title.trim())       { setError("Title is required.");                return; }
    if (!targetRoles.length) { setError("Select at least one target group."); return; }

    const mediumLabel =
      medium === "bn"   ? "বাংলা" :
      medium === "en-v" ? "English Version" : "English Medium";

    const newNotice: Notice = {
      id:          `N${Date.now()}`,
      title:       title.trim(),
      content:     content.trim(),
      date:        new Date().toISOString().slice(0, 10),
      targetRoles,
      urgent,
      attachments: files.length ? files : undefined,
      medium:      mediumLabel,
    };
    onUpdate([newNotice, ...notices]);
    resetForm();
    setShowForm(false);
  };

  const urgentCount = notices.filter(n => n.urgent).length;
  const normalCount = notices.filter(n => !n.urgent).length;

  const card = {
    background: "#fff",
    borderRadius: 16,
    border: `1px solid ${C.border}`,
  } as const;

  const inputStyle = {
    background: `${C.navy}05`,
    border: `1.5px solid ${C.border}`,
    color: C.navy,
  } as const;

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black" style={{ color: C.navy }}>Notices</h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.textMuted }}>
            {notices.length} total · {urgentCount} urgent · {normalCount} normal
          </p>
        </div>
        {!viewOnly && (
          <button
            onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-black transition-all"
            style={{
              background: showForm ? `${C.error}12` : C.amber,
              color: showForm ? C.error : "#fff",
            }}>
            {showForm ? <><X size={13} /> Cancel</> : <><Plus size={13} /> Post Notice</>}
          </button>
        )}
      </div>

      {/* ── Notice form ── */}
      <AnimatePresence>
        {!viewOnly && showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }}
            className="overflow-hidden">
            <div className="rounded-2xl border p-4 sm:p-5 space-y-4"
              style={{ ...card, borderColor: C.amber, boxShadow: `0 0 0 2px ${C.amber}15` }}>

              {/* Form header */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${C.amber}20`, color: C.amber }}>
                  <Bell size={15} />
                </div>
                <h3 className="text-[13px] font-black flex-1" style={{ color: C.navy, ...bnStyle }}>
                  {tx.newNotice}
                </h3>
                {/* Medium / version selector */}
                <div className="flex rounded-xl overflow-hidden shrink-0"
                  style={{ border: `1.5px solid ${C.border}` }}>
                  {([
                    { key: "bn",   label: "বাংলা",          font: "'Hind Siliguri', sans-serif" },
                    { key: "en-v", label: "English Version", font: undefined },
                    { key: "en-m", label: "English Medium",  font: undefined },
                  ] as const).map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => setMedium(opt.key)}
                      className="px-2.5 py-1.5 text-[10px] font-black transition-colors whitespace-nowrap"
                      style={{
                        background: medium === opt.key ? C.navy : "#fff",
                        color:      medium === opt.key ? "#fff" : C.textMuted,
                        fontFamily: opt.font,
                        borderRight: opt.key !== "en-m" ? `1px solid ${C.border}` : undefined,
                      }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold"
                  style={{ background: `${C.error}10`, color: C.error }}>
                  <AlertCircle size={13} /> {error}
                </div>
              )}

              <div className="space-y-3">

                {/* Title (required) */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted, ...bnStyle }}>
                    {tx.title} <span style={{ color: C.error }}>*</span>
                  </label>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder={tx.titlePh}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium outline-none"
                    style={{ ...inputStyle, ...bnStyle }}
                  />
                </div>

                {/* Description (optional) */}
                <div className="space-y-1">
                  <label className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted, ...bnStyle }}>
                    {tx.desc}
                    <span className="normal-case tracking-normal font-semibold text-[9px] px-1.5 py-0.5 rounded-full"
                      style={{ background: `${C.navy}08`, color: C.textDim, ...bnStyle }}>
                      {tx.optional}
                    </span>
                  </label>
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder={tx.descPh}
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium outline-none resize-none"
                    style={{ ...inputStyle, ...bnStyle }}
                  />
                </div>

                {/* File attachment */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest"
                    style={{ color: C.textMuted, ...bnStyle }}>
                    <Paperclip size={10} />
                    {tx.attach}
                    <span className="normal-case tracking-normal font-semibold text-[9px] px-1.5 py-0.5 rounded-full"
                      style={{ background: `${C.navy}08`, color: C.textDim, ...bnStyle }}>
                      {tx.optional}
                    </span>
                  </label>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.gif,.webp"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {/* Attach button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold transition-all"
                    style={{
                      background: `${C.navy}05`,
                      border: `1.5px dashed ${C.border}`,
                      color: C.textMuted,
                      ...bnStyle,
                    }}>
                    <Paperclip size={13} />
                    {tx.attachBtn}
                    <span className="text-[9px]" style={{ color: C.textDim }}>{tx.attachHint}</span>
                  </button>

                  {/* Attached files list */}
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {files.map((f, i) => (
                        <FileChip key={i} att={f} onRemove={() => removeFile(i)} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Target + Priority row */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <div className="text-[9px] font-black uppercase tracking-widest"
                      style={{ color: C.textMuted, ...bnStyle }}>
                      {tx.target} <span style={{ color: C.error }}>*</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_OPTIONS.map(role => (
                        <button key={role} onClick={() => toggleRole(role)}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all capitalize"
                          style={{
                            background: targetRoles.includes(role) ? `${C.navy}15` : `${C.navy}06`,
                            color:      targetRoles.includes(role) ? C.navy : C.textMuted,
                            border:     `1px solid ${targetRoles.includes(role) ? C.navy + "30" : "transparent"}`,
                          }}>
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[9px] font-black uppercase tracking-widest"
                      style={{ color: C.textMuted, ...bnStyle }}>
                      {tx.priority}
                    </div>
                    <button onClick={() => setUrgent(!urgent)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition-all"
                      style={{
                        background: urgent ? `${C.error}12` : `${C.navy}06`,
                        color:      urgent ? C.error : C.textMuted,
                        border:     `1px solid ${urgent ? C.error + "30" : "transparent"}`,
                        ...bnStyle,
                      }}>
                      <AlertCircle size={13} />
                      {urgent ? tx.urgent : tx.normal}
                    </button>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => { setShowForm(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl text-[12px] font-bold"
                  style={{ background: `${C.navy}08`, color: C.textMuted, ...bnStyle }}>
                  {tx.cancel}
                </button>
                <button onClick={handleSubmit}
                  className="px-5 py-2 rounded-xl text-[12px] font-black"
                  style={{ background: C.amber, color: "#fff", ...bnStyle }}>
                  {tx.post}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Notice list ── */}
      <div className="space-y-3">
        <AnimatePresence>
          {notices.map(n => (
            <motion.div key={n.id} layout
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 40, scale: 0.97 }} transition={{ duration: 0.22 }}
              className="rounded-2xl border overflow-hidden"
              style={{
                background:      "#fff",
                borderColor:     n.urgent ? `${C.error}40` : C.border,
                borderLeftWidth: 4,
                borderLeftColor: n.urgent ? C.error : C.amber,
              }}>
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: n.urgent ? `${C.error}12` : `${C.amber}12` }}>
                    <Bell size={15} style={{ color: n.urgent ? C.error : C.amber }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Title + badges + delete */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-black"
                          style={{ color: C.navy, fontFamily: n.medium === "বাংলা" ? "'Hind Siliguri', sans-serif" : undefined }}>
                          {n.title}
                        </span>
                        {n.urgent && (
                          <span className="text-[8px] font-black px-1.5 py-0.5 rounded"
                            style={{ background: `${C.error}15`, color: C.error }}>
                            URGENT
                          </span>
                        )}
                        {n.medium && (
                          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: `${C.navy}08`, color: C.textMuted,
                              fontFamily: n.medium === "বাংলা" ? "'Hind Siliguri', sans-serif" : undefined }}>
                            {n.medium}
                          </span>
                        )}
                      </div>
                      {!viewOnly && (
                        <button
                          onClick={() => onUpdate(notices.filter(x => x.id !== n.id))}
                          className="p-1.5 rounded-lg shrink-0 transition-colors hover:bg-red-50"
                          style={{ color: C.error }}>
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                    {/* Description (optional) */}
                    {n.content && (
                      <p className="text-[11px] mt-1.5 leading-relaxed"
                        style={{ color: C.textSub,
                          fontFamily: n.medium === "বাংলা" ? "'Hind Siliguri', sans-serif" : undefined }}>
                        {n.content}
                      </p>
                    )}

                    {/* Attachments */}
                    {n.attachments && n.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {n.attachments.map((att, i) => (
                          <AttachmentBadge key={i} att={att} />
                        ))}
                      </div>
                    )}

                    {/* Date + roles */}
                    <div className="flex items-center gap-3 mt-2.5 flex-wrap">
                      <span className="text-[10px] font-bold" style={{ color: C.textMuted }}>
                        {n.date}
                      </span>
                      <div className="flex gap-1 flex-wrap">
                        {n.targetRoles.map(r => (
                          <span key={r}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded capitalize"
                            style={{ background: `${C.navy}08`, color: C.textSub }}>
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {notices.length === 0 && (
          <div className="py-16 text-center rounded-2xl border"
            style={{ background: "#fff", borderColor: C.border }}>
            <Bell size={28} className="mx-auto mb-3" style={{ color: C.textDim }} />
            <div className="text-[13px] font-bold" style={{ color: C.textMuted }}>
              No notices posted yet
            </div>
            <div className="text-[11px] mt-1" style={{ color: C.textDim }}>
              Click "Post Notice" to create your first notice
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
