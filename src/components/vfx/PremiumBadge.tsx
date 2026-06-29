"use client";

import React from "react";

/* ═══════════════════════════════════════════════════════════
   PremiumBadge — Animated premium/Rank badge
   - Crown icon with glow
   - Metallic gradient text
   - Shimmer sweep animation
   - Pulsing border
   - Orbital particles
   ═══════════════════════════════════════════════════════════ */

interface PremiumBadgeProps {
  /** Badge text (e.g. "S RANK", "MYTHIQUE", "PREMIUM") */
  text: string;
  /** Primary badge color */
  color: string;
  /** Secondary gradient color */
  colorEnd?: string;
  /** Show crown icon (default: true) */
  showCrown?: boolean;
  /** Size: "sm" | "md" | "lg" (default: "md") */
  size?: "sm" | "md" | "lg";
  /** Additional className */
  className?: string;
}

const SIZE_CONFIG = {
  sm: { px: 2, py: 0.5, text: "0.5rem", crown: 10, gap: 1 },
  md: { px: 3, py: 1, text: "0.65rem", crown: 14, gap: 1.5 },
  lg: { px: 4, py: 1.5, text: "0.8rem", crown: 18, gap: 2 },
};

export default function PremiumBadge({
  text,
  color,
  colorEnd,
  showCrown = true,
  size = "md",
  className = "",
}: PremiumBadgeProps) {
  const c2 = colorEnd || color;
  const dim = SIZE_CONFIG[size];

  return (
    <div className={`inline-flex items-center relative ${className}`}>
      {/* Animated outer glow */}
      <div
        className="absolute inset-[-3px] rounded-sm pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${color}00, ${color}40 50%, ${color}00)`,
          animation: "badge-glow 2.5s ease-in-out infinite",
          filter: "blur(4px)",
        }}
      />

      {/* Pulsing border */}
      <div
        className="absolute inset-0 rounded-sm pointer-events-none"
        style={{
          border: `1px solid ${color}60`,
          animation: "badge-pulse 2s ease-in-out infinite",
        }}
      />

      {/* Main badge body */}
      <div
        className="relative overflow-hidden flex items-center rounded-sm font-display tracking-[0.15em] uppercase font-bold"
        style={{
          padding: `${dim.py * 4}px ${dim.px * 4}px`,
          fontSize: dim.text,
          background: `linear-gradient(135deg, rgba(0,0,0,0.7) 0%, ${color}15 50%, rgba(0,0,0,0.7) 100%)`,
          border: `1.5px solid ${color}50`,
          color: "transparent",
          backgroundClip: "padding-box, text",
          WebkitBackgroundClip: "padding-box, text",
          textFillColor: "transparent",
          backdropFilter: "blur(8px)",
          gap: `${dim.gap * 4}px`,
        }}
      >
        {/* Metallic text layer */}
        <span
          className="relative z-10 whitespace-nowrap"
          style={{
            backgroundImage: `linear-gradient(135deg, ${color}, ${c2}, #fff, ${c2}, ${color})`,
            backgroundSize: "200% 100%",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "badge-text-shimmer 3s linear infinite",
            filter: `drop-shadow(0 0 6px ${color}60)`,
          }}
        >
          {text}
        </span>

        {/* Shimmer sweep overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            background: `linear-gradient(105deg, transparent 30%, ${color}25 48%, rgba(255,255,255,0.1) 50%, ${color}25 52%, transparent 70%)`,
            animation: "badge-sweep 3.5s ease-in-out infinite",
          }}
        />

        {/* Crown icon (positioned absolutely) */}
        {showCrown && (
          <span
            className="relative z-10 flex-shrink-0"
            style={{
              color,
              fontSize: dim.crown,
              filter: `drop-shadow(0 0 4px ${color}80)`,
              animation: "badge-crown-float 3s ease-in-out infinite",
            }}
          >
            {/* Crown SVG */}
            <svg width={dim.crown} height={dim.crown} viewBox="0 0 24 24" fill={color}>
              <path d="M2 18 L5 8 L9 13 L12 4 L15 13 L19 8 L22 18 Z" />
              <rect x="1" y="18" width="22" height="3" rx="1" fill={color} opacity="0.7" />
              <circle cx="5" cy="7" r="1.2" fill={c2} />
              <circle cx="12" cy="3" r="1.5" fill={c2} />
              <circle cx="19" cy="7" r="1.2" fill={c2} />
            </svg>
          </span>
        )}

        {/* Orbital dots */}
        <div
          className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
          style={{ borderRadius: "inherit" }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 3,
                height: 3,
                background: color,
                boxShadow: `0 0 4px ${color}`,
                top: "50%",
                left: `${25 + i * 25}%`,
                animation: `badge-orbit-${i} ${2.5 + i * 0.3}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes badge-glow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        @keyframes badge-pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.02); }
        }
        @keyframes badge-sweep {
          0% { transform: translateX(-150%); }
          100% { transform: translateX(250%); }
        }
        @keyframes badge-text-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes badge-crown-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1px); }
        }
        @keyframes badge-orbit-0 {
          0%, 100% { transform: translateY(-3px); opacity: 0.3; }
          50% { transform: translateY(3px); opacity: 0.8; }
        }
        @keyframes badge-orbit-1 {
          0%, 100% { transform: translateY(2px); opacity: 0.5; }
          50% { transform: translateY(-4px); opacity: 0.3; }
        }
        @keyframes badge-orbit-2 {
          0%, 100% { transform: translateY(-1px); opacity: 0.4; }
          50% { transform: translateY(2px); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}