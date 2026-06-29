"use client";

import { useRef, useEffect, type ReactNode } from "react";

/* ═══════════════════════════════════════════════
   FloatingFrames — mood board with suspended frames
   Inspired by artefact page: varied shapes, suspension lines, drops, oscillation
   ═══════════════════════════════════════════════ */

type Shape = "circle" | "diamond" | "rect" | "arch";

interface Frame {
  id: string;
  x: number; y: number;
  w: number; h: number;
  shape: Shape;
  color: string;
  imageUrl?: string;
  delay: number;
  duration: number;
  label?: string;
  isFocal?: boolean;
}

interface Props {
  frames?: Frame[];
  canvasWidth?: number;
  canvasHeight?: number;
  glowColor?: string;
  className?: string;
  children?: ReactNode;
}

const DEFAULT_FRAMES: Frame[] = [
  { id: "f1", x: 80, y: 120, w: 80, h: 80, shape: "circle", color: "#f472b6", delay: 0, duration: 3.2 },
  { id: "f2", x: 250, y: 90, w: 70, h: 100, shape: "diamond", color: "#a78bfa", delay: 0.4, duration: 3.8 },
  { id: "f3", x: 420, y: 100, w: 90, h: 70, shape: "rect", color: "#fbbf24", delay: 0.8, duration: 4.1 },
  { id: "f4", x: 580, y: 130, w: 75, h: 75, shape: "circle", color: "#34d399", delay: 1.2, duration: 3.5 },
  { id: "f5", x: 130, y: 280, w: 85, h: 65, shape: "rect", color: "#fb923c", delay: 0.2, duration: 4.4 },
  { id: "f6", x: 330, y: 260, w: 140, h: 180, shape: "arch", color: "#f0c850", delay: 0.6, duration: 3.0, isFocal: true },
  { id: "f7", x: 530, y: 290, w: 70, h: 90, shape: "diamond", color: "#60a5fa", delay: 1.0, duration: 3.9 },
  { id: "f8", x: 700, y: 110, w: 65, h: 65, shape: "circle", color: "#f87171", delay: 1.4, duration: 4.2 },
  { id: "f9", x: 680, y: 300, w: 80, h: 60, shape: "rect", color: "#c084fc", delay: 0.3, duration: 3.6 },
  { id: "f10", x: 50, y: 400, w: 75, h: 100, shape: "arch", color: "#38bdf8", delay: 0.9, duration: 4.0 },
];

const CLIP_PATHS: Record<Shape, string> = {
  circle: "ellipse(50% 50% at 50% 50%)",
  diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
  rect: "none",
  arch: "polygon(0% 100%, 0% 35%, 5% 18%, 15% 8%, 30% 2%, 50% 0%, 70% 2%, 85% 8%, 95% 18%, 100% 35%, 100% 100%)",
};

export default function FloatingFrames({
  frames = DEFAULT_FRAMES,
  canvasWidth = 800,
  canvasHeight = 500,
  glowColor = "#D4AF37",
  className = "",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{
        width: canvasWidth,
        height: canvasHeight,
        maxWidth: "100%",
        margin: "0 auto",
        background: "linear-gradient(135deg, #1a0e3a 0%, #0a1128 50%, #3a1a3a 100%)",
        borderRadius: 8,
      }}
    >
      {/* Suspension anchor line at top */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${glowColor}30, transparent)` }} />

      {frames.map((f) => (
        <div
          key={f.id}
          className="absolute group cursor-pointer"
          style={{
            left: f.x,
            top: f.y,
            width: f.w,
            height: f.h,
            animation: `frame-float-${f.id} ${f.duration}s ease-in-out ${f.delay}s infinite alternate`,
          }}
        >
          {/* Inline keyframes for this frame */}
          <style>{`
            @keyframes frame-float-${f.id} {
              0% { transform: translateY(0px); }
              100% { transform: translateY(-8px); }
            }
          `}</style>

          {/* Suspension line to top */}
          <svg className="absolute -top-full left-1/2 -translate-x-1/2 pointer-events-none" width="1" style={{ height: f.y }} viewBox={`0 0 1 ${f.y}`} preserveAspectRatio="none">
            <line x1="0.5" y1="0" x2="0.5" y2={f.y} stroke="white" strokeOpacity="0.15" strokeWidth="1" />
          </svg>

          {/* Drop under frame */}
          <div
            className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
            style={{
              bottom: -10,
              width: 0, height: 0,
              borderLeft: "4px solid transparent",
              borderRight: "4px solid transparent",
              borderTop: `8px solid ${glowColor}80`,
            }}
          />

          {/* Frame */}
          <div
            className="relative w-full h-full transition-shadow duration-500 group-hover:shadow-lg"
            style={{
              clipPath: CLIP_PATHS[f.shape] === "none" ? undefined : CLIP_PATHS[f.shape],
              borderRadius: CLIP_PATHS[f.shape] === "none" ? 4 : 0,
              border: f.isFocal ? `3px solid ${f.color}` : `2px solid ${f.color}80`,
              boxShadow: `0 0 ${f.isFocal ? 20 : 10}px ${f.color}30`,
              background: f.imageUrl ? "transparent" : `linear-gradient(135deg, ${f.color}20, ${f.color}05)`,
              overflow: "hidden",
            }}
          >
            {f.imageUrl ? (
              <img src={f.imageUrl} alt={f.label || ""} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span style={{ color: `${f.color}40`, fontSize: f.isFocal ? 32 : 18 }}>✦</span>
              </div>
            )}
          </div>

          {/* Label */}
          {f.label && (
            <div
              className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-body text-[0.55rem] tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ color: f.color }}
            >
              {f.label}
            </div>
          )}
        </div>
      ))}

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none rounded-lg"
        style={{ boxShadow: "inset 0 0 80px 30px rgba(0,0,0,0.4)" }}
      />
    </div>
  );
}