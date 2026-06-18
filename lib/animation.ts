// lib/animation.ts
// ─── Framer Motion animation variants used across all components ─────────────

export const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.08,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
