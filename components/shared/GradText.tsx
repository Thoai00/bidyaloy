// components/shared/GradText.tsx
import { C } from "../../lib/token";

export default function GradText({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <span
      style={{
        background: dark
          ? `linear-gradient(135deg, ${C.amberLight} 0%, #F5C060 60%, ${C.amberLight} 100%)`
          : `linear-gradient(135deg, ${C.amber} 0%, ${C.amberLight} 60%, ${C.amber} 100%)`,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      {children}
    </span>
  );
}