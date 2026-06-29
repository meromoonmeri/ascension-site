"use client";

import { useRef, useEffect } from "react";

interface Props { size?: number; color?: string; speed?: number; opacity?: number; className?: string; }

export default function RuneCircle({ size = 120, color = "var(--gold)", speed = 20, opacity = 0.4, className = "" }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current; if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rings = svg.querySelectorAll<SVGElement>(".rune-ring");
    const anim = () => {
      const t = Date.now() / 1000;
      rings.forEach((r, i) => {
        const dir = i === 0 ? 1 : -1;
        r.style.transform = `rotate(${(t * 360 / speed) * dir}deg)`;
      });
      requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  }, [speed]);

  const runes = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38 };
  });
  const runes2 = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    return { x: 50 + Math.cos(a) * 28, y: 50 + Math.sin(a) * 28 };
  });

  return (
    <svg ref={svgRef} className={className} width={size} height={size} viewBox="0 0 100 100" style={{ opacity }} aria-hidden="true">
      {/* Outer ring */}
      <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="0.5" opacity="0.3" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeWidth="0.3" opacity="0.2" />
      {/* Inner ring */}
      <circle cx="50" cy="50" r="30" fill="none" stroke={color} strokeWidth="0.5" opacity="0.3" />
      <circle cx="50" cy="50" r="26" fill="none" stroke={color} strokeWidth="0.3" opacity="0.2" />

      {/* Rotating rune marks - outer */}
      <g className="rune-ring" style={{ transformOrigin: "50px 50px", transition: "none" }}>
        {runes.map((r, i) => <circle key={i} cx={r.x} cy={r.y} r="1.5" fill={color} opacity="0.6" />)}
        {runes.map((r, i) => { const a = (i * 30 * Math.PI) / 180; return <line key={`l${i}`} x1={50 + Math.cos(a) * 36} y1={50 + Math.sin(a) * 36} x2={50 + Math.cos(a) * 40} y2={50 + Math.sin(a) * 40} stroke={color} strokeWidth="0.5" opacity="0.4" />; })}
      </g>

      {/* Rotating rune marks - inner (counter) */}
      <g className="rune-ring" style={{ transformOrigin: "50px 50px", transition: "none" }}>
        {runes2.map((r, i) => <rect key={i} x={r.x - 0.8} y={r.y - 0.8} width="1.6" height="1.6" fill={color} opacity="0.5" transform={`rotate(${i * 45} ${r.x} ${r.y})`} />)}
      </g>

      {/* Center diamond */}
      <path d="M50,44 L56,50 L50,56 L44,50 Z" fill="none" stroke={color} strokeWidth="0.5" opacity="0.5" />
      <circle cx="50" cy="50" r="2" fill={color} opacity="0.3" />
    </svg>
  );
}