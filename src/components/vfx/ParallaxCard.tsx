"use client";

import { useRef, useState, useCallback, type ReactNode, type MouseEvent } from "react";

interface Props {
  children: ReactNode; className?: string; glowColor?: string;
  intensity?: number; glare?: boolean; depth?: number; borderGlow?: boolean; onClick?: () => void;
}

export default function ParallaxCard({
  children, className = "", glowColor = "var(--gold)", intensity = 1,
  glare = true, depth = 20, borderGlow = true, onClick,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ rx: 0, ry: 0, tz: 0 });
  const [gp, setGp] = useState({ x: 50, y: 50, o: 0 });
  const [hov, setHov] = useState(false);

  const onMove = useCallback((e: MouseEvent) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    setT({ rx: (0.5 - y) * 12 * intensity, ry: (x - 0.5) * 12 * intensity, tz: depth });
    setGp({ x: x * 100, y: y * 100, o: 0.12 * intensity });
  }, [intensity, depth]);

  const onEnter = useCallback(() => setHov(true), []);
  const onLeave = useCallback(() => { setHov(false); setT({ rx: 0, ry: 0, tz: 0 }); setGp({ x: 50, y: 50, o: 0 }); }, []);

  return (
    <div className="relative" style={{ perspective: "800px" }}>
      <div ref={ref} onClick={onClick} onMouseMove={onMove} onMouseEnter={onEnter} onMouseLeave={onLeave}
        className={`relative overflow-hidden transition-[box-shadow] duration-500 ${onClick ? "cursor-pointer" : ""} ${className}`}
        style={{
          transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg) translateZ(${t.tz}px)`,
          transformStyle: "preserve-3d", willChange: "transform",
          border: `1px solid ${hov ? glowColor + "60" : "var(--border-primary)"}`,
          borderRadius: "4px", background: "var(--bg-card)",
          boxShadow: hov && borderGlow ? `0 0 20px ${glowColor}30, 0 0 40px ${glowColor}15, 0 8px 32px rgba(0,0,0,0.4)` : "var(--shadow-sm)",
        }}>
        {/* Corner ornaments */}
        {[["top-0 left-0","",0],["top-0 right-0","scale(-1,1)",90],["bottom-0 left-0","scale(1,-1)",270],["bottom-0 right-0","scale(-1,-1)",180]].map(([pos,scl,rot],i) => (
          <svg key={i} className={`absolute w-5 h-5 pointer-events-none z-30 transition-opacity duration-500 ${pos}`}
            style={{ opacity: hov ? 0.6 : 0.2, transform: `rotate(${rot}deg)` }} width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M0 0L18 0L18 2L2 2L2 18L0 18Z" fill={glowColor} />
            <path d="M0 0L7 0L0 7Z" fill={glowColor} opacity="0.5" />
          </svg>
        ))}
        {/* Glare */}
        {glare && <div className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-300"
          style={{ background: `radial-gradient(circle at ${gp.x}% ${gp.y}%, rgba(255,255,255,${gp.o}) 0%, transparent 60%)`, opacity: gp.o > 0 ? 1 : 0 }} />}
        {/* Bottom glow */}
        <div className="absolute bottom-0 left-0 right-0 h-1/3 pointer-events-none z-10"
          style={{ background: `linear-gradient(to top, ${glowColor}08, transparent)`, opacity: hov ? 1 : 0, transition: "opacity 0.5s" }} />
        <div style={{ transform: "translateZ(1px)" }}>{children}</div>
      </div>
    </div>
  );
}