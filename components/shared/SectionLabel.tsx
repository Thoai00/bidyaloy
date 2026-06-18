// components/shared/SectionLabel.tsx
"use client";

import { motion } from "framer-motion";
import { fadeUp } from "../../lib/animation";
import { C } from "../../lib/token";

export default function SectionLabel({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <motion.div variants={fadeUp} className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
      <span className="w-6 sm:w-10 h-px" style={{ background: dark ? C.amberLight : C.amber }} />
      <span
        className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.25em] sm:tracking-[0.3em]"
        style={{ color: dark ? C.amberLight : C.amber }}
      >
        {children}
      </span>
      <span className="w-6 sm:w-10 h-px" style={{ background: dark ? C.amberLight : C.amber }} />
    </motion.div>
  );
}