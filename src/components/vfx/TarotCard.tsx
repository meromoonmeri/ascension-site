"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";

/* ═══════════════════════════════════════════════
   TarotCard — ornate collectible card with reveal animation
   Inspired by glow card design: double gold border, fleurons, glow halo
   ═══════════════════════════════════════════════ */

interface Props {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  glowColor?: string;
  width?: number;
  height?: number;
  className?: string;
  onClick?: () => void;
  revealed?: boolean;
  rank?: string;
}

const RANK_GLOW: Record<string, string> = {
  F: "#78716C", E: "#9CA3AF", D: "#3B82F6", C: "#22C55E",
  B: "#A855F7", A: "#EF4444", S: "#F59E0B", "S+": "#D4AF37", EX: "#E879A8",
};

export default function TarotCard({
  children, title, subtitle, imageUrl, glowColor,
  width = 400, height = 600, className = "", onClick, revealed = true, rank,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [glowIntensity, setGlowIntensity] = useState(0);
  const color = glowColor || (rank ? RANK_GLOW[rank] : "#D4AF37");

  // Reveal animation
  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => {
      setIsVisible(true);
      // Glow pulse during reveal
      let start: number;
      const pulse = (ts: number) => {
        if (!start) start = ts;
        const elapsed = ts - start;
        if (elapsed < 800) {
          // Ramp up then stabilize
          const progress = elapsed / 800;
          setGlowIntensity(Math.sin(progress * Math.PI) * 0.8 + 0.2);
          requestAnimationFrame(pulse);
        } else {
          setGlowIntensity(0.15);
        }
      };
      requestAnimationFrame(pulse);
    }, 100);
    return () => clearTimeout(t);
  }, [revealed]);

  // Fleuron SVG path (ornamental corner decoration)
  const fleuron = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 2 L14 8 L20 6 L16 10 L22 12 L16 14 L20 18 L14 16 L12 22 L10 16 L4 18 L8 14 L2 12 L8 10 L4 6 L10 8 Z"
        fill={color} opacity="0.7" />
      <circle cx="12" cy="12" r="3" fill={color} opacity="0.5" />
    </svg>
  );

  // Corner positions with rotation
  const corners = [
    { pos: "top-2 left-2", rot: 0 },
    { pos: "top-2 right-2", rot: 90 },
    { pos: "bottom-2 left-2", rot: -90 },
    { pos: "bottom-2 right-2", rot: 180 },
  ];

  const prefersReduced = typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  return (
    <div
      className="relative flex-shrink-0"
      style={{
        perspective: "1000px",
        width,
        height,
      }}
    >
      <div
        ref={cardRef}
        onClick={onClick}
        className="relative overflow-hidden cursor-pointer"
        style={{
          width: "100%",
          height: "100%",
          transform: isVisible ? "scale(1)" : "scale(0.8)",
          opacity: isVisible ? 1 : 0,
          transition: prefersReduced ? "none" : "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease-out",
          background: "var(--bg-card)",
          borderRadius: "6px",
        }}
      >
        {/* Outer glow halo */}
        <div
          className="absolute inset-[-2px] rounded-[8px] pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${color}30, transparent 40%, transparent 60%, ${color}30)`,
            opacity: glowIntensity,
            transition: "opacity 0.3s",
          }}
        />

        {/* Double gold border - outer */}
        <div
          className="absolute rounded-[6px] pointer-events-none"
          style={{
            inset: 4,
            border: "3px solid transparent",
            borderImage: `linear-gradient(135deg, ${color}60, ${color}20, ${color}60) 1`,
          }}
        />

        {/* Double gold border - inner */}
        <div
          className="absolute rounded-[4px] pointer-events-none"
          style={{
            inset: 10,
            border: "1px solid transparent",
            borderImage: `linear-gradient(135deg, ${color}40, ${color}10, ${color}40) 1`,
          }}
        />

        {/* Corner fleurons */}
        {corners.map((c, i) => (
          <div
            key={i}
            className={`absolute ${c.pos} pointer-events-none z-20`}
            style={{ transform: `rotate(${c.rot}deg)` }}
          >
            {fleuron}
          </div>
        ))}

        {/* Rank badge (top center) */}
        {rank && (
          <div
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded font-display text-[0.6rem] font-bold tracking-widest"
            style={{
              color: RANK_GLOW[rank] || color,
              border: `1px solid ${RANK_GLOW[rank] || color}40`,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
          >
            {rank}
          </div>
        )}

        {/* Title band (top) */}
        {title && (
          <div
            className="absolute top-0 left-0 right-0 z-10 py-3 text-center pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
            }}
          >
            <span
              className="font-display text-base tracking-[0.15em] uppercase"
              style={{ color }}
            >
              {title}
            </span>
          </div>
        )}

        {/* Illustration area */}
        <div className="absolute inset-0 flex items-center justify-center">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title || ""}
              className="w-full h-full object-cover"
              style={{ padding: 28 }}
            />
          ) : (
            children || (
              <div
                className="w-[85%] h-[80%] rounded flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${color}08, var(--bg-secondary), ${color}08)`,
                }}
              >
                <span style={{ color: `${color}30`, fontSize: 48 }}>?</span>
              </div>
            )
          )}
        </div>

        {/* Subtitle band (bottom) */}
        {subtitle && (
          <div
            className="absolute bottom-0 left-0 right-0 z-10 py-2.5 text-center pointer-events-none"
            style={{
              background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
            }}
          >
            <span
              className="font-body text-xs tracking-[0.2em] uppercase"
              style={{ color: `${color}cc` }}
            >
              {subtitle}
            </span>
          </div>
        )}

        {/* Discrete background stars */}
        {[
          { x: "15%", y: "12%" }, { x: "82%", y: "18%" },
          { x: "8%", y: "88%" }, { x: "88%", y: "85%" },
          { x: "50%", y: "6%" }, { x: "25%", y: "50%" },
          { x: "75%", y: "45%" }, { x: "12%", y: "60%" },
          { x: "90%", y: "55%" }, { x: "40%", y: "92%" },
        ].map((pos, i) => (
          <div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: pos.x, top: pos.y,
              width: 2, height: 2,
              background: color,
              opacity: 0.15,
            }}
          />
        ))}

        {/* Hover glow effect */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 hover:opacity-100"
          style={{
            boxShadow: `inset 0 0 60px ${color}10, 0 0 40px ${color}20`,
            borderRadius: "6px",
          }}
        />
      </div>
    </div>
  );
}