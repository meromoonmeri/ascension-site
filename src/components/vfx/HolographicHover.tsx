"use client";

import React, { useRef, useState, type ReactNode, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════
   HolographicHover — Prismatic rainbow/holographic hover effect
   - Follows mouse position for realistic light refraction
   - Rainbow prismatic gradient on hover
   - 3D tilt effect (subtle)
   - Light reflection spot
   - Scanline overlay for holographic feel
   ═══════════════════════════════════════════════════════════ */

interface HolographicHoverProps {
  children: ReactNode;
  /** Base color for the holographic effect (default: uses rainbow) */
  accentColor?: string;
  /** Enable 3D tilt on hover (default: true) */
  tilt?: boolean;
  /** Max tilt in degrees (default: 8) */
  tiltStrength?: number;
  /** Holographic intensity 0-1 (default: 0.7) */
  intensity?: number;
  /** Border radius (default: 12) */
  radius?: number;
  /** Enable scanlines overlay (default: false) */
  scanlines?: boolean;
  /** Additional className */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function HolographicHover({
  children,
  accentColor,
  tilt = true,
  tiltStrength = 8,
  intensity = 0.7,
  radius = 12,
  scanlines = false,
  className = "",
  onClick,
  style,
}: HolographicHoverProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setLightPos({ x, y });

      if (tilt) {
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * tiltStrength;
        const rotateX = -((e.clientY - centerY) / (rect.height / 2)) * tiltStrength;
        setTiltStyle({
          transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
        });
      }
    },
    [tilt, tiltStrength]
  );

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setTiltStyle({});
    setLightPos({ x: 50, y: 50 });
  }, []);

  const holoGradient = accentColor
    ? `linear-gradient(${lightPos.x * 3.6}deg, ${accentColor}15, transparent 20%, ${accentColor}10 40%, transparent 60%, ${accentColor}15 80%)`
    : `linear-gradient(${lightPos.x * 3.6}deg, 
        #ff000010, #ff880010 20%, #ffff0010 30%, #00ff0010 45%, 
        #0088ff10 60%, #8800ff10 75%, #ff008810 90%, #ff000010)`;

  return (
    <div
      ref={cardRef}
      className={`relative ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{
        borderRadius: radius,
        transition: isHovered ? "none" : "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.4s ease",
        transform: isHovered ? tiltStyle.transform : "perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)",
        transformStyle: "preserve-3d",
        ...style,
      }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Holographic prismatic overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-300"
        style={{
          opacity: isHovered ? intensity : 0,
          borderRadius: radius,
          background: holoGradient,
          mixBlendMode: "overlay",
        }}
      />

      {/* Light reflection spot */}
      <div
        className="absolute pointer-events-none z-20 transition-opacity duration-300"
        style={{
          opacity: isHovered ? 0.15 : 0,
          left: `${lightPos.x}%`,
          top: `${lightPos.y}%`,
          width: 200,
          height: 200,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.3), transparent 60%)",
          filter: "blur(10px)",
        }}
      />

      {/* Edge light refraction */}
      <div
        className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-500"
        style={{
          opacity: isHovered ? 0.4 : 0,
          borderRadius: radius,
          padding: 1,
          background: accentColor
            ? `linear-gradient(${lightPos.x * 2}deg, ${accentColor}60, transparent 30%, transparent 70%, ${accentColor}40)`
            : `linear-gradient(${lightPos.x * 2}deg, #ff006040, transparent 20%, transparent 40%, #00ff6040 60%, transparent 80%, #6000ff40)`,
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Scanlines overlay */}
      {scanlines && isHovered && (
        <div
          className="absolute inset-0 pointer-events-none z-20 opacity-[0.03]"
          style={{
            borderRadius: radius,
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.5) 1px, rgba(255,255,255,0.5) 2px)",
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}