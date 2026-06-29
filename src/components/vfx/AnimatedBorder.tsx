"use client";

import React, { useRef, useEffect, useState, type ReactNode } from "react";

/* ═══════════════════════════════════════════════════════════
   AnimatedBorder — Animated magical border wrapper
   - Gradient border that rotates/animates
   - Energy particles traveling along the border
   - Pulsing glow intensity
   - Reacts to rank via color
   - Multiple animation modes: "rotate", "pulse", "breathe", "energy"
   ═══════════════════════════════════════════════════════════ */

interface AnimatedBorderProps {
  children: ReactNode;
  /** Border accent color */
  color: string;
  /** Secondary color for gradient (default: same as color) */
  colorEnd?: string;
  /** Animation mode (default: "rotate") */
  mode?: "rotate" | "pulse" | "breathe" | "energy";
  /** Border width in px (default: 1.5) */
  borderWidth?: number;
  /** Corner radius (default: 12) */
  radius?: number;
  /** Glow intensity 0-1 (default: 0.5) */
  glowIntensity?: number;
  /** Animation speed in seconds (default: 4) */
  speed?: number;
  /** Enable corner decorations (default: true) */
  corners?: boolean;
  /** Additional className */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function AnimatedBorder({
  children,
  color,
  colorEnd,
  mode = "rotate",
  borderWidth = 1.5,
  radius = 12,
  glowIntensity = 0.5,
  speed = 4,
  corners = true,
  className = "",
  onClick,
  style,
}: AnimatedBorderProps) {
  const c2 = colorEnd || color;
  const [isHovered, setIsHovered] = useState(false);
  const energyRef = useRef<HTMLCanvasElement>(null);

  // Energy particle canvas for "energy" mode
  useEffect(() => {
    if (mode !== "energy" || !energyRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cv = energyRef.current;
    const parent = cv.parentElement;
    if (!parent) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      cv.width = rect.width * dpr;
      cv.height = rect.height * dpr;
      cv.style.width = `${rect.width}px`;
      cv.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(parent);

    // Particles traveling along the border perimeter
    const perimeterParticles = 12;
    const particles = Array.from({ length: perimeterParticles }, (_, i) => ({
      progress: i / perimeterParticles, // 0-1 along perimeter
      speed: 0.001 + Math.random() * 0.002,
      size: 1 + Math.random() * 2,
      opacity: 0.5 + Math.random() * 0.5,
    }));

    let raf: number;

    const draw = () => {
      const w = cv.width / dpr;
      const h = cv.height / dpr;
      ctx.clearRect(0, 0, w, h);

      const peri = 2 * (w + h);

      for (const p of particles) {
        p.progress = (p.progress + p.speed) % 1;
        const dist = p.progress * peri;
        let px: number, py: number;

        if (dist < w) {
          // Top edge
          px = dist; py = 0;
        } else if (dist < w + h) {
          // Right edge
          px = w; py = dist - w;
        } else if (dist < 2 * w + h) {
          // Bottom edge
          px = w - (dist - w - h); py = h;
        } else {
          // Left edge
          px = 0; py = h - (dist - 2 * w - h);
        }

        ctx.save();
        ctx.globalAlpha = p.opacity * glowIntensity;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [mode, color, glowIntensity]);

  const getAnimationStyle = (): React.CSSProperties => {
    switch (mode) {
      case "rotate":
        return {
          background: `linear-gradient(${isHovered ? speed * 2 : speed}s linear infinite, ${color}00, ${color}60 25%, ${c2}60 50%, ${color}60 75%, ${color}00)`,
          backgroundSize: "300% 300%",
          animation: `border-rotate ${speed}s linear infinite`,
        };
      case "pulse":
        return {
          borderColor: color,
          boxShadow: `0 0 ${isHovered ? 20 : 10}px ${color}${isHovered ? "40" : "20"}, inset 0 0 ${isHovered ? 15 : 8}px ${color}${isHovered ? "15" : "08"}`,
          animation: `border-pulse-glow ${speed * 0.5}s ease-in-out infinite`,
        };
      case "breathe":
        return {
          borderColor: `${color}${isHovered ? "50" : "30"}`,
          animation: `border-breathe ${speed}s ease-in-out infinite`,
        };
      case "energy":
        return {
          borderColor: `${color}30`,
          boxShadow: `0 0 10px ${color}10`,
        };
      default:
        return {};
    }
  };

  return (
    <div
      className={`relative ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ borderRadius: radius, ...style }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated border layer */}
      {mode === "rotate" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: radius,
            padding: borderWidth,
            background: `linear-gradient(var(--border-angle, 0deg), ${color}, ${c2}, ${color})`,
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: isHovered ? glowIntensity : glowIntensity * 0.6,
            transition: "opacity 0.4s ease",
            animation: `border-rotate-angle ${speed}s linear infinite`,
          }}
        />
      )}

      {/* Static + glow border for non-rotate modes */}
      {mode !== "rotate" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: radius,
            border: `${borderWidth}px solid ${mode === "energy" ? `${color}30` : color}`,
            ...getAnimationStyle(),
            transition: "box-shadow 0.4s ease, border-color 0.4s ease",
          }}
        />
      )}

      {/* Corner decorations */}
      {corners && (
        <>
          {/* Top-left */}
          <div className="absolute top-[-2px] left-[-2px] pointer-events-none z-30">
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M0 12 L0 2 L2 0 L12 0" fill="none" stroke={color} strokeWidth="1" opacity={isHovered ? 0.8 : 0.4} />
              <circle cx="1" cy="1" r="1.5" fill={color} opacity={isHovered ? 0.6 : 0.3} />
            </svg>
          </div>
          {/* Top-right */}
          <div className="absolute top-[-2px] right-[-2px] pointer-events-none z-30" style={{ transform: "scaleX(-1)" }}>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M0 12 L0 2 L2 0 L12 0" fill="none" stroke={color} strokeWidth="1" opacity={isHovered ? 0.8 : 0.4} />
              <circle cx="1" cy="1" r="1.5" fill={color} opacity={isHovered ? 0.6 : 0.3} />
            </svg>
          </div>
          {/* Bottom-left */}
          <div className="absolute bottom-[-2px] left-[-2px] pointer-events-none z-30" style={{ transform: "scaleY(-1)" }}>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M0 12 L0 2 L2 0 L12 0" fill="none" stroke={color} strokeWidth="1" opacity={isHovered ? 0.8 : 0.4} />
              <circle cx="1" cy="1" r="1.5" fill={color} opacity={isHovered ? 0.6 : 0.3} />
            </svg>
          </div>
          {/* Bottom-right */}
          <div className="absolute bottom-[-2px] right-[-2px] pointer-events-none z-30" style={{ transform: "scale(-1)" }}>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M0 12 L0 2 L2 0 L12 0" fill="none" stroke={color} strokeWidth="1" opacity={isHovered ? 0.8 : 0.4} />
              <circle cx="1" cy="1" r="1.5" fill={color} opacity={isHovered ? 0.6 : 0.3} />
            </svg>
          </div>
        </>
      )}

      {/* Energy particle canvas overlay */}
      {mode === "energy" && (
        <canvas
          ref={energyRef}
          className="absolute inset-0 pointer-events-none z-20"
          aria-hidden="true"
        />
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>

      {/* Keyframes */}
      <style>{`
        @keyframes border-rotate-angle {
          0% { --border-angle: 0deg; }
          100% { --border-angle: 360deg; }
        }
        @property --border-angle {
          syntax: "<angle>";
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes border-pulse-glow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes border-breathe {
          0%, 100% { 
            border-color: ${color}30;
            box-shadow: 0 0 8px ${color}08, inset 0 0 8px ${color}05;
          }
          50% { 
            border-color: ${color}50;
            box-shadow: 0 0 20px ${color}20, inset 0 0 15px ${color}10;
          }
        }
      `}</style>
    </div>
  );
}