"use client";

import { type ReactNode } from "react";

interface Props { children: ReactNode; color?: string; variant?: "classic" | "royal" | "arcane"; glow?: boolean; className?: string; }

export default function OrnateFrame({ children, color = "var(--ornament-color)", variant = "classic", glow = true, className = "" }: Props) {
  return (
    <div className={`relative p-4 sm:p-6 ${className}`}>
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {glow && <filter id={`of-glow-${variant}`}><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>}
        </defs>
        {variant === "classic" && <>
          <path d={`M8,0 L${100 - 8},0`} stroke={color} strokeWidth="1" fill="none" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d={`M100,8 L100,${100 - 8}`} stroke={color} strokeWidth="1" fill="none" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d={`${8},100 L${100 - 8},100`} stroke={color} strokeWidth="1" fill="none" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d={`M0,${8} L0,${100 - 8}`} stroke={color} strokeWidth="1" fill="none" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <circle cx="8" cy="8" r="3" fill={color} opacity="0.6" filter={glow ? `url(#of-glow-${variant})` : undefined} />
          <circle cx={92} cy="8" r="3" fill={color} opacity="0.6" filter={glow ? `url(#of-glow-${variant})` : undefined} />
          <circle cx="8" cy={92} r="3" fill={color} opacity="0.6" filter={glow ? `url(#of-glow-${variant})` : undefined} />
          <circle cx={92} cy={92} r="3" fill={color} opacity="0.6" filter={glow ? `url(#of-glow-${variant})` : undefined} />
        </>}
        {variant === "royal" && <>
          <rect x="4" y="4" width={92} height={92} rx="2" stroke={color} strokeWidth="1.5" fill="none" opacity="0.4" vectorEffect="non-scaling-stroke" />
          <rect x="8" y="8" width={84} height={84} rx="1" stroke={color} strokeWidth="0.5" fill="none" opacity="0.2" vectorEffect="non-scaling-stroke" />
          {[20, 50, 80].map(y => <path key={`t${y}`} d={`M${20},${y} L${80},${y}`} stroke={color} strokeWidth="0.5" fill="none" opacity="0.15" vectorEffect="non-scaling-stroke" />)}
          {[20, 50, 80].map(x => <path key={`v${x}`} d={`${x},20 L${x},80`} stroke={color} strokeWidth="0.5" fill="none" opacity="0.15" vectorEffect="non-scaling-stroke" />)}
          <circle cx="50" cy="4" r="2.5" fill={color} opacity="0.8" filter={glow ? `url(#of-glow-${variant})` : undefined} />
          <circle cx="50" cy={96} r="2.5" fill={color} opacity="0.8" filter={glow ? `url(#of-glow-${variant})` : undefined} />
        </>}
        {variant === "arcane" && <>
          <rect x="6" y="6" width={88} height={88} stroke={color} strokeWidth="1" fill="none" opacity="0.3" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const r1 = 45, r2 = 48;
            return <line key={i} x1={50 + Math.cos(angle) * r1} y1={50 + Math.sin(angle) * r1} x2={50 + Math.cos(angle) * r2} y2={50 + Math.sin(angle) * r2} stroke={color} strokeWidth="1.5" opacity="0.4" vectorEffect="non-scaling-stroke" />;
          })}
        </>}
      </svg>
      <div className="relative z-20">{children}</div>
    </div>
  );
}