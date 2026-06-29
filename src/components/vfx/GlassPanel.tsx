"use client";

import React, { useRef, useEffect, useState, type ReactNode } from "react";

/* ═══════════════════════════════════════════════════════════
   GlassPanel — Cinematic glassmorphism container
   - Frosted glass backdrop blur
   - Engraved metal inner border with animated gradient
   - Optional animated magical border that pulses
   - Holographic shimmer on hover
   ═══════════════════════════════════════════════════════════ */

interface GlassPanelProps {
  children: ReactNode;
  /** Accent color for border glow and shimmer (default: gold) */
  accentColor?: string;
  /** Border width in px (default: 1) */
  borderWidth?: number;
  /** Backdrop blur strength in px (default: 16) */
  blur?: number;
  /** Corner radius (default: 12) */
  radius?: number;
  /** Enable holographic hover effect (default: true) */
  holographic?: boolean;
  /** Enable animated magical border pulse (default: false) */
  animatedBorder?: boolean;
  /** Enable engraved metal texture overlay (default: true) */
  engraved?: boolean;
  /** Inner glow intensity 0-1 (default: 0.03) */
  innerGlow?: number;
  /** Additional className */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function GlassPanel({
  children,
  accentColor = "#D4AF37",
  borderWidth = 1,
  blur = 16,
  radius = 12,
  holographic = true,
  animatedBorder = false,
  engraved = true,
  innerGlow = 0.03,
  className = "",
  onClick,
  style,
}: GlassPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div
      ref={panelRef}
      className={`relative ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ borderRadius: radius, ...style }}
      onClick={onClick}
      onMouseMove={holographic ? handleMouseMove : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated magical border (outer glow ring) */}
      {animatedBorder && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: radius,
            padding: 2,
            background: `linear-gradient(135deg, ${accentColor}00, ${accentColor}60 25%, ${accentColor}20 50%, ${accentColor}60 75%, ${accentColor}00)`,
            WebkitMask: `linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)`,
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            animation: "glass-border-rotate 4s linear infinite",
            opacity: isHovered ? 1 : 0.6,
            transition: "opacity 0.4s ease",
          }}
        />
      )}

      {/* Main glass panel */}
      <div
        className="relative overflow-hidden h-full"
        style={{
          borderRadius: radius,
          border: `${borderWidth}px solid ${accentColor}${isHovered ? "40" : "20"}`,
          background: `linear-gradient(135deg, 
            rgba(255,255,255,${innerGlow}) 0%, 
            rgba(255,255,255,${innerGlow * 0.3}) 50%, 
            rgba(0,0,0,0.1) 100%)`,
          backdropFilter: `blur(${blur}px) saturate(1.2)`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(1.2)`,
          boxShadow: `
            inset 0 1px 0 rgba(255,255,255,0.08),
            inset 0 -1px 0 rgba(0,0,0,0.1),
            0 0 ${isHovered ? 30 : 15}px ${accentColor}${isHovered ? "20" : "08"},
            0 0 ${isHovered ? 60 : 30}px ${accentColor}${isHovered ? "10" : "04"},
            0 8px 32px rgba(0,0,0,0.4)
          `,
          transition: "border-color 0.4s ease, box-shadow 0.4s ease",
        }}
      >
        {/* Engraved metal texture overlay */}
        {engraved && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent 2px,
                  rgba(255,255,255,0.008) 2px,
                  rgba(255,255,255,0.008) 3px
                )
              `,
              borderRadius: radius,
            }}
          />
        )}

        {/* Holographic shimmer effect on hover */}
        {holographic && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-500"
            style={{
              opacity: isHovered ? 1 : 0,
              borderRadius: radius,
              background: `
                radial-gradient(
                  600px circle at ${mousePos.x}% ${mousePos.y}%,
                  rgba(255,255,255,0.06),
                  transparent 40%
                ),
                linear-gradient(
                  ${mousePos.x * 3.6}deg,
                  ${accentColor}08,
                  transparent 30%,
                  rgba(255,255,255,0.03) 50%,
                  transparent 70%,
                  ${accentColor}08
                )
              `,
              mixBlendMode: "overlay",
            }}
          />
        )}

        {/* Corner fleurons (engraved metal) */}
        <svg
          className="absolute top-0 left-0 pointer-events-none"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{ opacity: isHovered ? 0.5 : 0.25, transition: "opacity 0.4s" }}
        >
          <path
            d="M2 18 L2 8 L8 2 L18 2"
            fill="none"
            stroke={accentColor}
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <circle cx="2" cy="18" r="1" fill={accentColor} opacity="0.6" />
        </svg>
        <svg
          className="absolute top-0 right-0 pointer-events-none"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{
            opacity: isHovered ? 0.5 : 0.25,
            transition: "opacity 0.4s",
            transform: "scaleX(-1)",
          }}
        >
          <path
            d="M2 18 L2 8 L8 2 L18 2"
            fill="none"
            stroke={accentColor}
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <circle cx="2" cy="18" r="1" fill={accentColor} opacity="0.6" />
        </svg>
        <svg
          className="absolute bottom-0 left-0 pointer-events-none"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{
            opacity: isHovered ? 0.5 : 0.25,
            transition: "opacity 0.4s",
            transform: "scaleY(-1)",
          }}
        >
          <path
            d="M2 18 L2 8 L8 2 L18 2"
            fill="none"
            stroke={accentColor}
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <circle cx="2" cy="18" r="1" fill={accentColor} opacity="0.6" />
        </svg>
        <svg
          className="absolute bottom-0 right-0 pointer-events-none"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{
            opacity: isHovered ? 0.5 : 0.25,
            transition: "opacity 0.4s",
            transform: "scale(-1)",
          }}
        >
          <path
            d="M2 18 L2 8 L8 2 L18 2"
            fill="none"
            stroke={accentColor}
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <circle cx="2" cy="18" r="1" fill={accentColor} opacity="0.6" />
        </svg>

        {/* Content */}
        <div className="relative z-10">{children}</div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes glass-border-rotate {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
      `}</style>
    </div>
  );
}