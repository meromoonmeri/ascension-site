"use client";

import { useEffect, useRef, useCallback } from "react";

type Preset = "magic" | "embers" | "runes" | "snow" | "fireflies" | "energy" | "ash" | "crystals";

interface PresetCfg {
  speed: number; size: [number, number]; opacity: [number, number];
  shape: "circle" | "diamond" | "cross" | "square";
  drift: number; gravity: number; fadeEdge: boolean;
}

const PRESETS: Record<Preset, PresetCfg> = {
  magic:     { speed: 0.4, size: [1, 3],     opacity: [0.2, 0.7], shape: "diamond",  drift: 0.3,  gravity: -0.1, fadeEdge: true },
  embers:    { speed: 0.6, size: [1.5, 3],   opacity: [0.3, 0.8], shape: "circle",   drift: 0.5,  gravity: -0.3, fadeEdge: true },
  runes:     { speed: 0.2, size: [2, 4],     opacity: [0.1, 0.4], shape: "cross",    drift: 0.1,  gravity: 0,    fadeEdge: true },
  snow:      { speed: 0.3, size: [1, 2.5],   opacity: [0.3, 0.6], shape: "circle",   drift: 0.2,  gravity: 0.05, fadeEdge: true },
  fireflies: { speed: 0.25,size: [1.5, 3],   opacity: [0.2, 0.8], shape: "circle",   drift: 0.4,  gravity: 0,    fadeEdge: true },
  energy:    { speed: 0.8, size: [1, 2],     opacity: [0.3, 0.9], shape: "diamond",  drift: 0.2,  gravity: 0,    fadeEdge: false },
  ash:       { speed: 0.15,size: [0.5, 1.5], opacity: [0.1, 0.3], shape: "square",   drift: 0.1,  gravity: 0.02, fadeEdge: true },
  crystals:  { speed: 0.1, size: [2, 5],     opacity: [0.15, 0.5],shape: "diamond",  drift: 0.05, gravity: 0.01, fadeEdge: true },
};

interface Props {
  preset?: Preset; color?: string; count?: number; speed?: number;
  size?: number; opacity?: number; className?: string;
}

interface P { x: number; y: number; vx: number; vy: number; s: number; o: number; life: number; max: number; rot: number; rs: number; }

export default function FloatingParticles({ preset = "magic", color = "#D4AF37", count, speed, size: so, opacity: oo, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<P[]>([]);
  const raf = useRef(0);
  const dim = useRef({ w: 0, h: 0 });

  const mk = useCallback((w: number, h: number, scatter: boolean) => {
    const c = PRESETS[preset];
    const n = count ?? (w < 640 ? 18 : w < 1024 ? 30 : 50);
    const arr: P[] = [];
    for (let i = 0; i < n; i++) {
      const spd = (speed ?? c.speed) * 0.5;
      const sMin = so ? so * 0.7 : c.size[0], sMax = so ? so * 1.3 : c.size[1];
      const oMin = oo ? oo * 0.7 : c.opacity[0], oMax = oo ? oo * 1.1 : c.opacity[1];
      arr.push({
        x: Math.random() * w, y: scatter ? Math.random() * h : h + Math.random() * 20,
        vx: (Math.random() - 0.5) * spd * 2, vy: -(Math.random() * spd + spd * 0.3),
        s: sMin + Math.random() * (sMax - sMin), o: oMin + Math.random() * (oMax - oMin),
        life: scatter ? Math.random() * 300 : 0, max: 200 + Math.random() * 300,
        rot: Math.random() * Math.PI * 2, rs: (Math.random() - 0.5) * 0.02,
      });
    }
    return arr;
  }, [preset, count, speed, so, oo]);

  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cfg = PRESETS[preset];
    const dpr = Math.min(devicePixelRatio || 1, 2);

    const resize = () => {
      const r = cv.parentElement!.getBoundingClientRect();
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      cv.style.width = `${r.width}px`; cv.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dim.current = { w: r.width, h: r.height };
      if (!particles.current.length) particles.current = mk(r.width, r.height, true);
    };
    resize();
    const obs = new ResizeObserver(resize); obs.observe(cv.parentElement!);

    const draw = () => {
      const { w, h } = dim.current; if (!w || !h) { raf.current = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      const spd = (speed ?? cfg.speed) * 0.5;
      for (let i = 0; i < particles.current.length; i++) {
        const p = particles.current[i];
        p.life++; p.x += p.vx * spd; p.y += p.vy * spd + cfg.gravity * spd;
        p.rot += p.rs * spd; p.vx += (Math.random() - 0.5) * cfg.drift * 0.02; p.vy += (Math.random() - 0.5) * cfg.drift * 0.02;
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
        let a = p.o;
        if (cfg.fadeEdge) { const r = p.life / p.max; if (r < 0.1) a *= r / 0.1; if (r > 0.8) a *= (1 - r) / 0.2; }
        if (p.life > p.max) { particles.current[i] = mk(w, h, false)[0]; continue; }
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = color;
        const s = p.s;
        if (cfg.shape === "diamond") { ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.6, 0); ctx.closePath(); ctx.fill(); }
        else if (cfg.shape === "cross") { ctx.fillRect(-s * 0.15, -s, s * 0.3, s * 2); ctx.fillRect(-s, -s * 0.15, s * 2, s * 0.3); }
        else if (cfg.shape === "square") { ctx.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8); }
        else { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      raf.current = requestAnimationFrame(draw);
    };
    raf.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf.current); obs.disconnect(); };
  }, [preset, color, speed, so, oo, mk]);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true" />;
}