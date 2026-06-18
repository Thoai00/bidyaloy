// components/shared/Counter.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

export default function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let current = 0;
    const increment = to / 55;
    const timer = setInterval(() => {
      current += increment;
      if (current >= to) {
        setVal(to);
        clearInterval(timer);
      } else {
        setVal(Math.floor(current));
      }
    }, 22);
    return () => clearInterval(timer);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}