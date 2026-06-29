"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";

/* ═══════════════════════════════════════════════════════════
   DynamicAura — Animated aura effect behind character portraits
   - Canvas-based particle aura
   - Color-reactive to rank/rarity
   - Multiple aura modes: "radiant", "shadow", "cosmic", "infernal"
   - Reacts to mouse position for interactivity
   - Pulsing energy rings
   ═══════════════════════════════════════════════════════════ */

interface DynamicAuraProps {
  /** Aura color */
  color: string;
  /** Aura mode (default: "radiant") */
  mode?: "radiant" | "shadow" | "cosmic" | "infernal" | "ethereal";
  /** Size in px (default: 300) */
  size?: number;
  /** Intensity 0-1 (default: 0.6) */
  intensity?: number;
  /** Enable mouse reactivity (default: true) */
  interactive?: boolean;
  /** Additional className */
  className?: string;
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  angle: number;
  speed: number;
  orbit: number;
};

const MODE_CONFIG = {
  radiant: {
    baseSpeed: 0.3,
    particleSize: [1, 3],
    glowRadius: 0.4,
    direction: "outward",
  },
  shadow: {
    baseSpeed: 0.2,
    particleSize: [1.5, 4],
    glowRadius: 0.5,
    direction: "inward",
  },
  cosmic: {
    baseSpeed: 0.15,
    particleSize: [0.5, 2],
    glowRadius: 0.3,
    direction: "orbit",
  },
  infernal: {
    baseSpeed: 0.5,
    particleSize: [1, 3.5],
    glowRadius: 0.6,
    direction: "upward",
  },
  ethereal: {
    baseSpeed: 0.1,
    particleSize: [1, 2.5],
    glowRadius: 0.35,
    direction: "float",
  },
};

export default function DynamicAura({
  color,
  mode = "radiant",
  size = 300,
  intensity = 0.6,
  interactive = true,
  className = "",
}: DynamicAuraProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const cv = canvasRef.current;
    const container = containerRef.current;
    if (!cv || !container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const s = Math.max(rect.width, rect.height);
      cv.width = s * dpr;
      cv.height = s * dpr;
      cv.style.width = `${s}px`;
      cv.style.height = `${s}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(container);

    const config = MODE_CONFIG[mode];
    const particleCount = Math.floor(40 * intensity);
    const w = () => cv.width / dpr;
    const h = () => cv.height / dpr;
    const cx = () => w() / 2;
    const cy = () => h() / 2;

    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (size * 0.3);
      return {
        x: cx() + Math.cos(angle) * dist,
        y: cy() + Math.sin(angle) * dist,
        vx: 0,
        vy: 0,
        size: config.particleSize[0] + Math.random() * (config.particleSize[1] - config.particleSize[0]),
        opacity: 0,
        life: Math.random() * 200,
        maxLife: 150 + Math.random() * 200,
        angle,
        speed: config.baseSpeed * (0.5 + Math.random() * 0.5),
        orbit: dist,
      };
    });

    let raf: number;
    let time = 0;

    const draw = () => {
      time++;
      const W = w();
      const H = h();
      const CX = cx();
      const CY = cy();

      // Mouse influence
      const mx = mouseRef.current.x * W;
      const my = mouseRef.current.y * H;

      ctx.clearRect(0, 0, W, H);

      // Central glow
      const glowRadius = Math.max(1, size * config.glowRadius);
      const pulse = Math.sin(time * 0.02) * 0.1 + 0.9;
      const grad = ctx.createRadialGradient(CX, CY, 0, CX, CY, glowRadius * pulse);
      grad.addColorStop(0, `${color}20`);
      grad.addColorStop(0.3, `${color}10`);
      grad.addColorStop(0.7, `${color}05`);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Energy rings
      for (let r = 0; r < 3; r++) {
        const ringRadius = Math.max(1, (size * 0.15 + r * size * 0.12) * (0.9 + Math.sin(time * 0.015 + r) * 0.1));
        ctx.beginPath();
        ctx.arc(CX, CY, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `${color}${10 + r * 5}`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Particles
      for (const p of particles) {
        p.life++;
        p.angle += p.speed * 0.01;

        // Movement based on mode
        switch (config.direction) {
          case "outward":
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            break;
          case "inward":
            p.x -= Math.cos(p.angle) * p.speed * 0.5;
            p.y -= Math.sin(p.angle) * p.speed * 0.5;
            break;
          case "orbit":
            p.orbit += p.speed * 0.05;
            p.x = CX + Math.cos(p.angle + time * 0.003 * p.speed) * p.orbit;
            p.y = CY + Math.sin(p.angle + time * 0.003 * p.speed) * p.orbit;
            break;
          case "upward":
            p.y -= p.speed * 1.5;
            p.x += Math.sin(time * 0.02 + p.angle) * 0.3;
            break;
          case "float":
            p.x += Math.sin(time * 0.01 + p.angle) * p.speed;
            p.y += Math.cos(time * 0.008 + p.angle) * p.speed;
            break;
        }

        // Mouse attraction (if interactive)
        if (interactive) {
          const dx = mx - p.x;
          const dy = my - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100 && dist > 0) {
            p.x += (dx / dist) * 0.3;
            p.y += (dy / dist) * 0.3;
          }
        }

        // Opacity based on lifecycle
        let alpha = p.opacity;
        const lifeRatio = p.life / p.maxLife;
        if (lifeRatio < 0.15) alpha = (lifeRatio / 0.15) * intensity;
        else if (lifeRatio > 0.75) alpha = ((1 - lifeRatio) / 0.25) * intensity;
        else alpha = intensity;

        if (p.life > p.maxLife) {
          p.life = 0;
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * (size * 0.3);
          p.x = CX + Math.cos(angle) * dist;
          p.y = CY + Math.sin(angle) * dist;
          p.angle = angle;
        }

        // Draw particle
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = p.size * 3;
        ctx.beginPath();

        if (mode === "cosmic") {
          // Star shape for cosmic
          const s = p.size;
          for (let i = 0; i < 5; i++) {
            const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
            const r = i % 2 === 0 ? s : s * 0.4;
            if (i === 0) ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
            else ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
          }
          ctx.closePath();
        } else if (mode === "infernal") {
          // Flame-like shape
          ctx.ellipse(p.x, p.y, p.size, p.size * 1.5, Math.sin(time * 0.05 + p.angle) * 0.5, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }

        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    setIsActive(true);
    raf = requestAnimationFrame(draw);

    const handleMouse = (e: MouseEvent) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    if (interactive) container.addEventListener("mousemove", handleMouse);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      if (interactive) container.removeEventListener("mousemove", handleMouse);
    };
  }, [color, mode, size, intensity, interactive]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      style={{ opacity: isActive ? 1 : 0, transition: "opacity 0.5s" }}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  );
}