"use client";

import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   CrystalStat — Luminous crystal gem stat display
   - Hexagonal or diamond crystal shape
   - Inner glow matching stat color
   - Animated fill on scroll reveal
   - Shimmer sweep animation
   - Pulsing light particles inside crystal
   ═══════════════════════════════════════════════════════════ */

interface CrystalStatProps {
  /** Stat label */
  label: string;
  /** Current value */
  value: number;
  /** Maximum value */
  max: number;
  /** Crystal color */
  color: string;
  /** Delay for scroll animation (default: 0) */
  delay?: number;
  /** Crystal shape: "diamond" | "hexagon" (default: "diamond") */
  shape?: "diamond" | "hexagon";
  /** Size: "sm" | "md" | "lg" (default: "md") */
  size?: "sm" | "md" | "lg";
  /** Show numeric value (default: true) */
  showValue?: boolean;
}

const SIZE_MAP = {
  sm: { crystal: 28, label: "0.55rem", value: "0.55rem", barH: 4 },
  md: { crystal: 36, label: "0.6rem", value: "0.65rem", barH: 5 },
  lg: { crystal: 44, label: "0.65rem", value: "0.7rem", barH: 6 },
};

export default function CrystalStat({
  label,
  value,
  max,
  color,
  delay = 0,
  shape = "diamond",
  size = "md",
  showValue = true,
}: CrystalStatProps) {
  const fillRef = useRef<HTMLDivElement>(null);
  const crystalRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const pct = Math.min((value / max) * 100, 100);
  const dim = SIZE_MAP[size];

  useEffect(() => {
    if (!fillRef.current || !crystalRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (fillRef.current) fillRef.current.style.width = `${pct}%`;
      return;
    }

    const ctx = gsap.context(() => {
      // Animate fill bar
      gsap.fromTo(
        fillRef.current,
        { width: "0%" },
        {
          width: `${pct}%`,
          duration: 1.2,
          delay: delay + 0.3,
          ease: "power3.out",
          scrollTrigger: {
            trigger: crystalRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
            onEnter: () => setRevealed(true),
          },
        }
      );

      // Crystal entrance glow
      gsap.fromTo(
        crystalRef.current,
        { opacity: 0, scale: 0.7, rotation: -15 },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.8,
          delay,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: crystalRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    return () => ctx.revert();
  }, [pct, delay]);

  const clipPath =
    shape === "diamond"
      ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)"
      : "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)";

  return (
    <div ref={crystalRef} className="flex items-center gap-3 group/crystal">
      {/* Crystal gem */}
      <div
        className="relative flex-shrink-0 transition-transform duration-300 group-hover/crystal:scale-110 group-hover/crystal:rotate-3"
        style={{
          width: dim.crystal,
          height: dim.crystal,
          clipPath,
        }}
      >
        {/* Crystal body */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${color}15, ${color}30 40%, ${color}50 60%, ${color}20)`,
            border: `1px solid ${color}40`,
            boxShadow: `
              inset 0 0 ${dim.crystal / 3}px ${color}20,
              0 0 ${revealed ? 15 : 5}px ${color}${revealed ? "40" : "15"},
              0 0 ${revealed ? 30 : 10}px ${color}${revealed ? "15" : "05"}
            `,
            transition: "box-shadow 0.8s ease",
          }}
        />

        {/* Inner light facet */}
        <div
          className="absolute"
          style={{
            top: "15%",
            left: "15%",
            width: "40%",
            height: "40%",
            background: `linear-gradient(135deg, ${color}60, transparent)`,
            clipPath: "polygon(0 0, 100% 0, 0 100%)",
            opacity: 0.6,
          }}
        />

        {/* Shimmer sweep */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(105deg, transparent 35%, ${color}50 50%, transparent 65%)`,
            animation: "crystal-shimmer 3s ease-in-out infinite",
          }}
        />

        {/* Pulsing core light */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ opacity: revealed ? 0.8 : 0.2, transition: "opacity 1s ease" }}
        >
          <div
            className="rounded-full"
            style={{
              width: dim.crystal * 0.3,
              height: dim.crystal * 0.3,
              background: color,
              boxShadow: `0 0 ${dim.crystal / 2}px ${color}80, 0 0 ${dim.crystal}px ${color}40`,
              animation: "crystal-pulse 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      {/* Label + bar + value */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span
            className="font-mono uppercase tracking-wider truncate"
            style={{ fontSize: dim.label, color: "var(--text-tertiary)" }}
          >
            {label}
          </span>
          {showValue && (
            <span
              className="font-mono font-bold tabular-nums"
              style={{ fontSize: dim.value, color, textShadow: `0 0 8px ${color}40` }}
            >
              {value}
              <span className="text-[var(--text-tertiary)] opacity-50">/{max}</span>
            </span>
          )}
        </div>
        {/* Crystal-infused bar */}
        <div
          className="rounded-full overflow-hidden"
          style={{
            height: dim.barH,
            background: "rgba(255,255,255,0.04)",
            border: `0.5px solid ${color}15`,
          }}
        >
          <div
            ref={fillRef}
            className="h-full rounded-full relative"
            style={{
              width: 0,
              background: `linear-gradient(90deg, ${color}60, ${color} 50%, ${color}cc)`,
              boxShadow: `0 0 ${dim.barH * 2}px ${color}60, inset 0 1px 0 rgba(255,255,255,0.2)`,
            }}
          >
            {/* Bar shimmer */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, transparent, ${color}40 50%, transparent)`,
                animation: "crystal-shimmer 2.5s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Keyframes injected once */
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes crystal-shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(200%); }
    }
    @keyframes crystal-pulse {
      0%, 100% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.2); }
    }
  `;
  document.head.appendChild(style);
}