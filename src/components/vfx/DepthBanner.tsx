"use client";

import { useRef, useEffect, useCallback } from "react";

interface Props {
  gradient?: string; particlePreset?: "magic" | "embers" | "runes" | "energy" | "fireflies";
  particleColor?: string; height?: string; className?: string; children?: React.ReactNode;
}

export default function DepthBanner({
  gradient = "linear-gradient(135deg, #0A0A0F 0%, #1A1028 40%, #0F0A18 100%)",
  particlePreset = "magic", particleColor = "#D4AF37", height = "320px", className = "", children,
}: Props) {
  const bannerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!bannerRef.current) return;
    const rect = bannerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const layers = bannerRef.current.querySelectorAll<HTMLElement>("[data-depth]");
    layers.forEach((el) => {
      const d = parseFloat(el.dataset.depth || "0");
      el.style.transform = `translate(${x * d * 20}px, ${y * d * 20}px)`;
    });
  }, []);

  return (
    <div ref={bannerRef} onMouseMove={handleMouseMove}
      className={`relative overflow-hidden ${className}`}
      style={{ minHeight: height, background: gradient }}>
      {/* Depth layers */}
      <div data-depth="0.3" className="absolute inset-0 transition-transform duration-200 ease-out">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-[0.06]"
          style={{ background: `radial-gradient(circle, ${particleColor}, transparent 70%)`, filter: "blur(40px)" }} />
      </div>
      <div data-depth="0.6" className="absolute inset-0 transition-transform duration-200 ease-out">
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-[0.08]"
          style={{ background: `radial-gradient(circle, ${particleColor}, transparent 70%)`, filter: "blur(30px)" }} />
      </div>
      <div data-depth="0.9" className="absolute inset-0 transition-transform duration-200 ease-out">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full opacity-[0.1]"
          style={{ background: `radial-gradient(circle, ${particleColor}, transparent 70%)`, filter: "blur(20px)" }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0">
        <FloatingParticlesInner preset={particlePreset} color={particleColor} count={30} />
      </div>

      {/* Light sweep line */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px animate-[light-sweep_6s_ease-in-out_infinite]"
          style={{ background: `linear-gradient(90deg, transparent, ${particleColor}40, transparent)` }} />
      </div>

      {/* Noise texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: "inset 0 0 100px 40px rgba(0,0,0,0.5)" }} />

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
        style={{ background: `linear-gradient(to top, var(--bg-primary), transparent)` }} />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

/* Inline particle engine for the banner (lightweight) */
function FloatingParticlesInner({ preset, color, count }: { preset: string; color: string; count: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const p = cv.parentElement!; const r = p.getBoundingClientRect();
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      cv.style.width = `${r.width}px`; cv.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); new ResizeObserver(resize).observe(cv.parentElement!);
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * 2000, y: Math.random() * 400,
      vx: (Math.random() - 0.5) * 0.3, vy: -(Math.random() * 0.3 + 0.1),
      s: 1 + Math.random() * 2, o: 0.2 + Math.random() * 0.5,
      rot: Math.random() * 6.28, rs: (Math.random() - 0.5) * 0.01,
    }));
    let raf: number;
    const draw = () => {
      const w = cv.width / dpr, h = cv.height / dpr;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.rot += p.rs;
        if (p.y < -10) p.y = h + 10; if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = color;
        if (preset === "runes") { ctx.fillRect(-p.s * 0.15, -p.s, p.s * 0.3, p.s * 2); ctx.fillRect(-p.s, -p.s * 0.15, p.s * 2, p.s * 0.3); }
        else if (preset === "energy") { ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * 0.6, 0); ctx.lineTo(0, p.s); ctx.lineTo(-p.s * 0.6, 0); ctx.closePath(); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.28); ctx.fill(); }
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); };
  }, [preset, color, count]);
  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true" />;
}