"use client";

import { useRef, useEffect, useMemo, type ReactNode } from "react";

/* ═══════════════════════════════════════════════
   RarityBanner — 8 tier themes inspired by FFXI/gacha rank borders
   Each tier has unique colors, glow, particle shapes, and decorations
   ═══════════════════════════════════════════════ */

export const RARITY_TIERS = [
  { id: 1, name: "Commun",     from: "#0d4d35", to: "#1a8c5c", particle: "star",   glow: "#1a8c5c", text: "#4ade80" },
  { id: 2, name: "Rare",       from: "#8b7fc4", to: "#c4bdf0", particle: "circle", glow: "#a78bfa", text: "#c4b5fd" },
  { id: 3, name: "Épique",      from: "#4a0e0e", to: "#8b1a1a", particle: "flame",  glow: "#ef4444", text: "#fca5a5" },
  { id: 4, name: "Mythique",    from: "#0e3a4a", to: "#4ab8d4", particle: "bubble", glow: "#22d3ee", text: "#67e8f9" },
  { id: 5, name: "Légendaire",  from: "#7a5a10", to: "#d4af37", particle: "petal",  glow: "#f0c850", text: "#fde68a" },
  { id: 6, name: "Transcendant",from: "#3a3a40", to: "#d8d8e0", particle: "circle", glow: "#e2e8f0", text: "#f8fafc" },
  { id: 7, name: "Cosmique",   from: "#1a0e3a", to: "#5a3a8c", particle: "star",   glow: "#a78bfa", text: "#c4b5fd" },
  { id: 8, name: "Royal",      from: "#8c6a10", to: "#f0c850", particle: "star",   glow: "#f0c850", text: "#fef08a" },
] as const;

type TierId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface Props {
  tier: TierId;
  children?: ReactNode;
  className?: string;
  height?: number;
  showMedallion?: boolean;
  medallionImage?: string;
}

export default function RarityBanner({
  tier, children, className = "", height = 110,
  showMedallion = true, medallionImage,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t = RARITY_TIERS[tier - 1];

  // Particle engine
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const p = cv.parentElement!;
      const r = p.getBoundingClientRect();
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      cv.style.width = `${r.width}px`;
      cv.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    new ResizeObserver(resize).observe(cv.parentElement!);

    const count = 12;
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * 2000, y: Math.random() * 150,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.2 + 0.1),
      s: 2 + Math.random() * 3,
      o: 0.3 + Math.random() * 0.4,
      rot: Math.random() * 6.28,
      rs: (Math.random() - 0.5) * 0.02,
    }));

    let raf: number;
    const draw = () => {
      const w = cv.width / dpr, h = cv.height / dpr;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.rot += p.rs;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.save();
        ctx.globalAlpha = p.o;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = t.glow;

        switch (t.particle) {
          case "star":
            drawStar(ctx, 0, 0, 5, p.s, p.s * 0.4);
            break;
          case "circle":
            ctx.beginPath(); ctx.arc(0, 0, p.s * 0.6, 0, 6.28);
            ctx.shadowColor = t.glow; ctx.shadowBlur = 6;
            ctx.fill();
            break;
          case "flame":
            ctx.beginPath();
            ctx.moveTo(0, -p.s);
            ctx.quadraticCurveTo(p.s * 0.8, -p.s * 0.2, p.s * 0.4, p.s * 0.8);
            ctx.quadraticCurveTo(0, p.s * 0.5, -p.s * 0.4, p.s * 0.8);
            ctx.quadraticCurveTo(-p.s * 0.8, -p.s * 0.2, 0, -p.s);
            ctx.fill();
            break;
          case "bubble":
            ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.28);
            ctx.strokeStyle = t.glow; ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = p.o * 0.3;
            ctx.fill();
            break;
          case "petal":
            ctx.beginPath();
            ctx.ellipse(0, 0, p.s * 0.4, p.s, 0, 0, 6.28);
            ctx.fill();
            break;
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); };
  }, [t]);

  return (
    <div
      className={`relative overflow-hidden rounded-lg ${className}`}
      style={{
        height,
        background: `radial-gradient(ellipse at 50% 50%, ${t.to}40 0%, ${t.from} 70%)`,
      }}
    >
      {/* Top and bottom liseré */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${t.glow}80, ${t.glow}, ${t.glow}80, transparent)` }} />
      <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${t.glow}80, ${t.glow}, ${t.glow}80, transparent)` }} />

      {/* Particles canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />

      {/* Medallion */}
      {showMedallion && (
        <div
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10"
          style={{
            width: 90, height: 90,
            borderRadius: "50%",
            border: `3px solid ${t.glow}80`,
            boxShadow: `0 0 15px ${t.glow}40, 0 0 30px ${t.glow}20, inset 0 0 15px ${t.glow}15`,
            background: "transparent",
            overflow: "hidden",
          }}
        >
          {medallionImage ? (
            <img src={medallionImage} alt="" className="w-full h-full object-cover" />
          ) : null}
        </div>
      )}

      {/* Tier 6: wing silhouettes */}
      {tier === 6 && (
        <svg className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none" width="80" height="60" viewBox="0 0 80 60" fill={t.glow}>
          <path d="M40 30 Q20 5 0 10 Q15 20 25 30 Q15 40 0 50 Q20 55 40 30Z" />
          <path d="M40 30 Q60 5 80 10 Q65 20 55 30 Q65 40 80 50 Q60 55 40 30Z" />
        </svg>
      )}

      {/* Tier 7: crescent moon */}
      {tier === 7 && (
        <svg className="absolute right-6 top-1/2 -translate-y-1/2 opacity-25 pointer-events-none" width="40" height="40" viewBox="0 0 40 40" fill={t.glow}>
          <path d="M20 4 A16 16 0 1 0 20 36 A12 12 0 1 1 20 4Z" />
        </svg>
      )}

      {/* Tier 8: crown + ribbons */}
      {tier === 8 && (
        <svg className="absolute right-4 top-0 opacity-30 pointer-events-none" width="80" height="50" viewBox="0 0 80 50" fill={t.glow}>
          <path d="M15 35 L20 10 L30 22 L40 5 L50 22 L60 10 L65 35 Z" />
          <rect x="13" y="33" width="54" height="5" rx="1" />
          <path d="M5 0 Q0 15 10 50" stroke={t.glow} strokeWidth="2" fill="none" opacity="0.5" />
          <path d="M75 0 Q80 15 70 50" stroke={t.glow} strokeWidth="2" fill="none" opacity="0.5" />
        </svg>
      )}

      {/* Content slot */}
      <div className="relative z-10 h-full flex items-center" style={{ paddingLeft: showMedallion ? 120 : 24 }}>
        {children}
      </div>

      {/* Outer glow */}
      <div className="absolute inset-0 rounded-lg pointer-events-none" style={{
        boxShadow: `inset 0 0 30px ${t.glow}10, 0 0 20px ${t.glow}15`,
      }} />
    </div>
  );
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerR: number, innerR: number) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}
