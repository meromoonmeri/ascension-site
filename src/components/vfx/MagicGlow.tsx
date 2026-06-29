"use client";

import { type ReactNode } from "react";

interface Props {
  children: ReactNode; color?: string; intensity?: "low" | "medium" | "high";
  size?: "sm" | "md" | "lg" | "xl"; pulse?: boolean; className?: string;
}

const SIZES = { sm: { sp: 30, bl: 10 }, md: { sp: 50, bl: 20 }, lg: { sp: 80, bl: 35 }, xl: { sp: 120, bl: 50 } };
const INT = { low: 0.15, medium: 0.3, high: 0.5 };

export default function MagicGlow({ children, color = "var(--gold)", intensity = "medium", size = "md", pulse = true, className = "" }: Props) {
  const s = SIZES[size], a = INT[intensity];
  const hex = Math.round(a * 255).toString(16).padStart(2, "0");
  return (
    <div className={`relative inline-block ${className}`}>
      <div className={`absolute inset-0 pointer-events-none ${pulse ? "animate-[magic-glow-pulse_3s_ease-in-out_infinite]" : ""}`}
        style={{ background: `radial-gradient(ellipse at center, ${color}${hex} 0%, transparent ${s.sp}%)`, filter: `blur(${s.bl}px)`, transform: "scale(1.1)" }} aria-hidden="true" />
      <div className="absolute inset-2 pointer-events-none rounded-sm"
        style={{ boxShadow: `inset 0 0 ${s.bl * 0.5}px ${s.sp * 0.7}px ${color}${hex}` }} aria-hidden="true" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}