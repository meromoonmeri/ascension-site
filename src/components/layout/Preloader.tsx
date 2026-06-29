'use client';

import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import Image from 'next/image';
import { useNavigation } from '@/store/navigationStore';

interface PreloaderProps {
  onComplete?: () => void;
}

// 6 mystical rune SVG symbols — inspired by Genshin element sigils
const RUNE_SYMBOLS = [
  // Rune 1: Diamond / Element
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <path
        d="M20 4 L36 20 L20 36 L4 20 Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        opacity={filled ? 1 : 0.4}
      />
      <path
        d="M20 10 L30 20 L20 30 L10 20 Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1"
        opacity={filled ? 0.7 : 0.2}
      />
    </svg>
  ),
  // Rune 2: Tri-Eye / Perception
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <path
        d="M20 4 L34 12 L34 28 L20 36 L6 28 L6 12 Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        opacity={filled ? 1 : 0.4}
      />
      <circle cx="20" cy="20" r="4" fill={filled ? color : 'none'} stroke={color} strokeWidth="1" opacity={filled ? 0.8 : 0.2} />
      <line x1="20" y1="4" x2="20" y2="16" stroke={color} strokeWidth="0.8" opacity={filled ? 0.6 : 0.15} />
      <line x1="20" y1="24" x2="20" y2="36" stroke={color} strokeWidth="0.8" opacity={filled ? 0.6 : 0.15} />
    </svg>
  ),
  // Rune 3: Star / Ancestral
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <polygon
        points="20,4 24,16 36,16 26,24 30,36 20,28 10,36 14,24 4,16 16,16"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        opacity={filled ? 1 : 0.4}
      />
      <circle cx="20" cy="20" r="3" fill={filled ? color : 'none'} opacity={filled ? 0.5 : 0.15} />
    </svg>
  ),
  // Rune 4: Crescent / Arcane
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <path
        d="M20 6 A14 14 0 1 1 20 34 A10 10 0 1 0 20 6"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        opacity={filled ? 1 : 0.4}
      />
      {filled && (
        <circle cx="20" cy="20" r="16" stroke={color} strokeWidth="0.5" opacity="0.2" />
      )}
    </svg>
  ),
  // Rune 5: Hex / Runic
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <polygon
        points="20,4 34,12 34,28 20,36 6,28 6,12"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        opacity={filled ? 1 : 0.4}
      />
      <polygon
        points="20,10 28,15 28,25 20,30 12,25 12,15"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1"
        opacity={filled ? 0.6 : 0.2}
      />
      <line x1="20" y1="4" x2="20" y2="10" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
      <line x1="34" y1="12" x2="28" y2="15" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
      <line x1="34" y1="28" x2="28" y2="25" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
      <line x1="20" y1="36" x2="20" y2="30" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
      <line x1="6" y1="28" x2="12" y2="25" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
      <line x1="6" y1="12" x2="12" y2="15" stroke={color} strokeWidth="0.8" opacity={filled ? 0.5 : 0.15} />
    </svg>
  ),
  // Rune 6: Cross / Primordial
  (filled: boolean, color: string) => (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <circle cx="20" cy="20" r="16" fill={filled ? color : 'none'} stroke={color} strokeWidth="1.5" opacity={filled ? 1 : 0.4} />
      <line x1="20" y1="4" x2="20" y2="36" stroke={color} strokeWidth="1.2" opacity={filled ? 0.8 : 0.2} />
      <line x1="4" y1="20" x2="36" y2="20" stroke={color} strokeWidth="1.2" opacity={filled ? 0.8 : 0.2} />
      <line x1="8" y1="8" x2="32" y2="32" stroke={color} strokeWidth="0.8" opacity={filled ? 0.4 : 0.1} />
      <line x1="32" y1="8" x2="8" y2="32" stroke={color} strokeWidth="0.8" opacity={filled ? 0.4 : 0.1} />
      <circle cx="20" cy="20" r="3" fill={filled ? color : 'none'} opacity={filled ? 0.6 : 0.15} />
    </svg>
  ),
];

export default function Preloader({ onComplete }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const ringGlowRef = useRef<SVGCircleElement>(null);
  const runeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glowRingRef = useRef<HTMLDivElement>(null);
  const logoGlowRef = useRef<HTMLDivElement>(null);

  const setPreloaderComplete = useNavigation((s) => s.setPreloaderComplete);
  const [visible, setVisible] = useState(true);
  const [filledRunes, setFilledRunes] = useState<boolean[]>(new Array(6).fill(false));

  // Ring geometry
  const RING_RADIUS = 110;
  const RING_STROKE = 2;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  useEffect(() => {
    const overlay = overlayRef.current;
    const logo = logoRef.current;
    const counter = counterRef.current;
    const ring = ringRef.current;
    const ringGlow = ringGlowRef.current;
    const glowRing = glowRingRef.current;
    const logoGlow = logoGlowRef.current;
    if (!overlay || !logo || !counter || !ring) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Master timeline ──────────────────────────────────────────
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        setPreloaderComplete(true);
        onComplete?.();
        setTimeout(() => setVisible(false), 100);
      },
    });

    // Phase 1 — Background fades in with subtle glow (0.3s)
    tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);

    // Phase 2 — Outer decorative ring appears (0.6s)
    if (glowRing) {
      tl.fromTo(
        glowRing,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' },
        0.2,
      );
    }

    // Phase 3 — Logo reveals from darkness (0.8s)
    tl.fromTo(
      logo,
      { opacity: 0, scale: 0.8, filter: 'brightness(0) blur(10px)' },
      {
        opacity: 1,
        scale: 1,
        filter: 'brightness(1) blur(0px)',
        duration: 1,
        ease: 'power3.out',
      },
      0.3,
    );

    // Logo glow
    if (logoGlow) {
      tl.fromTo(
        logoGlow,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' },
        0.5,
      );
    }

    // Phase 4 — Counter + ring progress (2.2s, starts at 0.8s)
    const counterObj = { value: 0 };
    const progressObj = { value: 0 };

    tl.to(
      [counterObj, progressObj],
      {
        value: 100,
        duration: prefersReduced ? 0.8 : 2.2,
        ease: 'power1.inOut',
        onUpdate: () => {
          const v = Math.round(counterObj.value);
          counter.textContent = v < 10 ? `00${v}` : v < 100 ? `0${v}` : `${v}`;

          // Update SVG ring stroke-dashoffset
          const offset = RING_CIRCUMFERENCE - (progressObj.value / 100) * RING_CIRCUMFERENCE;
          ring.style.strokeDashoffset = `${offset}`;
          if (ringGlow) ringGlow.style.strokeDashoffset = `${offset}`;

          // Update filled runes based on progress
          const filledCount = Math.floor((progressObj.value / 100) * 6);
          setFilledRunes((prev) =>
            prev.map((_, i) => i < filledCount),
          );
        },
      },
      0.8,
    );

    // Phase 5 — Individual rune pulse animations when they fill
    if (!prefersReduced) {
      // Rune 1 fills at ~17%
      const runeTimings = [0.95, 1.2, 1.45, 1.7, 1.95, 2.2];
      runeRefs.current.forEach((runeEl, i) => {
        if (!runeEl) return;
        tl.fromTo(
          runeEl,
          { scale: 0.6, opacity: 0, filter: 'brightness(2) blur(4px)' },
          {
            scale: 1,
            opacity: 1,
            filter: 'brightness(1) blur(0px)',
            duration: 0.5,
            ease: 'back.out(1.4)',
          },
          runeTimings[i],
        );
        // Glow pulse
        tl.to(
          runeEl,
          {
            filter: 'brightness(1.8) drop-shadow(0 0 12px rgba(212,175,55,0.6))',
            duration: 0.3,
            ease: 'power2.out',
            yoyo: true,
            repeat: 1,
          },
          runeTimings[i] + 0.3,
        );
      });
    }

    // Phase 6 — Final burst: logo scales up, glow intensifies (0.3s)
    tl.to(
      logo,
      {
        scale: 1.1,
        filter: 'brightness(1.5)',
        duration: 0.4,
        ease: 'power2.in',
      },
      '+=0.1',
    );

    if (logoGlow) {
      tl.to(
        logoGlow,
        { opacity: 0, scale: 1.5, duration: 0.4, ease: 'power2.in' },
        '<',
      );
    }

    // Phase 7 — Counter fades, overlay slides up
    tl.to(
      counter,
      { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' },
      '<',
    );

    tl.to(
      overlay,
      { yPercent: -100, duration: 0.7, ease: 'power4.inOut' },
      '-=0.1',
    );

    return () => {
      tl.kill();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06060A] overflow-hidden"
      style={{ opacity: 0 }}
    >
      {/* Background radial atmosphere */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[600px] h-[600px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.04) 0%, rgba(192,192,192,0.02) 40%, transparent 70%)',
          }}
        />
      </div>

      {/* Main container — logo + ring + runes */}
      <div className="relative flex items-center justify-center" style={{ width: 300, height: 300 }}>
        {/* Outer decorative glow ring */}
        <div
          ref={glowRingRef}
          className="absolute inset-0 rounded-full opacity-0"
          style={{
            border: '1px solid rgba(212,175,55,0.15)',
            boxShadow: '0 0 40px rgba(212,175,55,0.05), inset 0 0 40px rgba(212,175,55,0.03)',
          }}
        />

        {/* SVG Progress Ring */}
        <svg
          className="absolute"
          style={{ width: 280, height: 280, transform: 'rotate(-90deg)' }}
          viewBox="0 0 240 240"
        >
          {/* Background ring track */}
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(192,192,192,0.08)"
            strokeWidth={RING_STROKE}
          />
          {/* Progress ring */}
          <circle
            ref={ringRef}
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            stroke="url(#ringGradient)"
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE}
            style={{ transition: 'none' }}
          />
          {/* Subtle glow duplicate */}
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            stroke="url(#ringGradient)"
            strokeWidth={RING_STROKE + 3}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE}
            opacity="0.15"
            filter="blur(3px)"
            ref={ringGlowRef}
            className="progress-ring-glow"
            style={{ transition: 'none' }}
          />
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4AF37" />
              <stop offset="50%" stopColor="#C0C0C0" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
          </defs>
        </svg>

        {/* 6 Rune symbols positioned in a circle around the logo */}
        {RUNE_SYMBOLS.map((RuneSvg, i) => {
          const angle = (i * 60 - 90) * (Math.PI / 180); // -90 to start from top
          const radius = 132;
          const x = 150 + Math.cos(angle) * radius - 14; // center = 150, half rune = 14
          const y = 150 + Math.sin(angle) * radius - 14;
          return (
            <div
              key={i}
              ref={(el) => { runeRefs.current[i] = el; }}
              className="absolute opacity-0"
              style={{
                left: x,
                top: y,
                width: 28,
                height: 28,
              }}
            >
              <RuneSvg filled={filledRunes[i]} color={filledRunes[i] ? '#D4AF37' : 'rgba(192,192,192,0.5)'} />
            </div>
          );
        })}

        {/* Logo glow backdrop */}
        <div
          ref={logoGlowRef}
          className="absolute opacity-0"
          style={{
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212,175,55,0.12) 0%, rgba(212,175,55,0.04) 40%, transparent 70%)',
            filter: 'blur(8px)',
          }}
        />

        {/* Logo */}
        <div ref={logoRef} className="relative opacity-0 z-10" style={{ width: 150, height: 150 }}>
          <Image
            src="/logo.png"
            alt="ASCENSION ノミステリ RP"
            width={150}
            height={150}
            priority
            className="select-none"
            style={{ objectFit: 'contain' }}
          />
        </div>
      </div>

      {/* Percentage counter */}
      <span
        ref={counterRef}
        className="font-display relative mt-8 text-[0.75rem] tracking-[0.45em] uppercase select-none"
        style={{ color: '#D4AF37' }}
      >
        000
      </span>

      {/* Subtle tagline */}
      <p
        className="font-body absolute bottom-12 text-[0.65rem] tracking-[0.2em] uppercase select-none"
        style={{ color: 'rgba(192,192,192,0.25)' }}
      >
        Chargement de l&apos;univers
      </p>
    </div>
  );
}