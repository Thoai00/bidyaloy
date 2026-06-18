// components/dashboard/NotificationBell.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, AlertTriangle, AlertCircle, Zap, Info, CheckCircle, X } from "lucide-react";
import { C } from "@/lib/tokens";
import type { NotificationItem, NotifType } from "@/lib/notifications";

interface Props {
  notifications: NotificationItem[];
  roleColor:     string;
}

const TYPE_CFG: Record<NotifType, { color: string; bg: string; icon: React.ReactNode }> = {
  warning: { color: C.amber,    bg: `${C.amber}18`,    icon: <AlertTriangle size={12} /> },
  alert:   { color: "#F97316",  bg: "#F9731618",       icon: <AlertCircle   size={12} /> },
  urgent:  { color: C.error,    bg: `${C.error}18`,    icon: <Zap           size={12} /> },
  info:    { color: "#3B82F6",  bg: "#3B82F618",       icon: <Info          size={12} /> },
  success: { color: C.success,  bg: `${C.success}18`,  icon: <CheckCircle   size={12} /> },
};

export default function NotificationBell({ notifications, roleColor }: Props) {
  const [open,    setOpen]    = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const ref = useRef<HTMLDivElement>(null);

  const unread = notifications.filter(n => !readIds.has(n.id)).length;

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const markAll  = () => setReadIds(new Set(notifications.map(n => n.id)));
  const markOne  = (id: string) => setReadIds(prev => new Set([...prev, id]));

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen(p => !p)}
        className="relative flex items-center justify-center w-8 h-8 rounded-xl transition-all"
        style={{ background: open ? `${roleColor}18` : `${C.navy}08` }}>
        <Bell size={16} style={{ color: open ? roleColor : C.navy }} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full
            flex items-center justify-center text-[8px] font-black text-white leading-none"
            style={{ background: C.error }}>
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={  { opacity: 0, scale: 0.94, y: -6 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute right-0 mt-2 z-50 overflow-hidden rounded-2xl"
            style={{
              width: "min(320px, calc(100vw - 16px))",
              background: "#fff",
              border: `1px solid ${C.border}`,
              boxShadow: "0 20px 56px rgba(11,31,58,0.14), 0 4px 14px rgba(11,31,58,0.08)",
              transformOrigin: "top right",
            }}>

            {/* Header strip */}
            <div className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: C.border, background: `${C.navy}03` }}>
              <div className="flex items-center gap-2">
                <Bell size={12} style={{ color: roleColor }} />
                <span className="text-[12px] font-black" style={{ color: C.navy }}>Notifications</span>
                {unread > 0 && (
                  <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full"
                    style={{ background: `${C.error}14`, color: C.error }}>
                    {unread} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {unread > 0 && (
                  <button onClick={markAll}
                    className="text-[9px] font-bold px-2 py-0.5 rounded-lg transition-colors"
                    style={{ color: roleColor, background: `${roleColor}12` }}>
                    Mark all read
                  </button>
                )}
                <button onClick={() => setOpen(false)}
                  className="w-5 h-5 rounded-lg flex items-center justify-center"
                  style={{ background: `${C.navy}08` }}>
                  <X size={10} style={{ color: C.textMuted }} />
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="overflow-y-auto no-scrollbar" style={{ maxHeight: 320 }}>
              {notifications.length === 0 ? (
                <div className="py-10 text-center">
                  <Bell size={22} className="mx-auto mb-2" style={{ color: C.textDim }} />
                  <div className="text-[11px]" style={{ color: C.textMuted }}>No notifications</div>
                </div>
              ) : notifications.map(n => {
                const cfg  = TYPE_CFG[n.type];
                const read = readIds.has(n.id);
                return (
                  <button key={n.id}
                    onClick={() => markOne(n.id)}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-b last:border-b-0"
                    style={{ borderColor: C.border, background: read ? "transparent" : `${cfg.color}05` }}>
                    <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: cfg.bg, color: cfg.color }}>
                      {cfg.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-black leading-tight"
                          style={{ color: read ? C.textSub : C.navy }}>
                          {n.title}
                        </span>
                        {!read && (
                          <span className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ background: cfg.color }} />
                        )}
                      </div>
                      <p className="text-[10px] mt-0.5 leading-relaxed"
                        style={{
                          color: C.textMuted,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}>
                        {n.body}
                      </p>
                      {n.time && (
                        <div className="text-[9px] mt-1 font-bold" style={{ color: C.textDim }}>
                          {n.time}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
