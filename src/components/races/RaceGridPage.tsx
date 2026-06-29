"use client";

import { useEffect, useRef, useMemo, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RACE_DATA } from "@/data/races";
import { useNavigation } from "@/store/navigationStore";
import { FourPointStar, SectionSeparator } from "@/components/shared/Ornaments";
import { DepthBanner, ParallaxCard, RuneCircle, FloatingParticles } from "@/components/vfx";
import { useTheme } from "@/components/layout/ThemeProvider";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

// ─── Rank colors matching RarityBanner tiers ───
const RANK_COLORS: Record<string, string> = {
  F: "#78716C", E: "#9CA3AF", D: "#3B82F6", C: "#22C55E",
  B: "#A855F7", A: "#EF4444", S: "#F59E0B", EX: "#E879A8",
};
const RANK_ORDER = ["F", "E", "D", "C", "B", "A", "S", "EX"];

function truncateLines(text: string, maxLines: number = 2): string {
  const sentences = text.split(/(?<=[.!?])\s+/);
  let result = "", lineCount = 0;
  for (const s of sentences) {
    const c = result ? `${result} ${s}` : s;
    if (c.length > lineCount * 80 && lineCount >= maxLines) break;
    result = c; lineCount = Math.ceil(result.length / 80);
  }
  if (result !== text) return result.endsWith(".") ? result.slice(0, -1) + "…" : result + "…";
  return text;
}

// Derive the highest technique rank for a race
function getHighestRank(techniques: { rank: string }[]): string {
  let best = 0;
  for (const t of techniques) {
    const idx = RANK_ORDER.indexOf(t.rank.toUpperCase());
    if (idx > best) best = idx;
  }
  return RANK_ORDER[best] || "F";
}

// Split array into chunks of N
function chunkArray<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

export default function RaceGridPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { navigate } = useNavigation();
  const { isDark } = useTheme();
  const prefers = useMemo(() => typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false, []);

  // ─── Card accent line animation refs ───
  const accentLineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // ─── Thematic particle presets per race ───
  const RACE_PRESETS: Record<string, string> = {
    vampires: "embers",
    dragons: "fireflies",
    demons: "energy",
    titans: "ash",
    elfes: "magic",
    humains: "snow",
    "hommes-betes": "runes",
    fees: "crystals",
  };

  // ─── GSAP entrance animations ───
  useEffect(() => {
    if (prefers || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".race-title-el", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".race-title-el", start: "top 88%", toggleActions: "play none none reverse" } });
      gsap.fromTo(".race-card-item", { y: 50, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".race-card-grid", start: "top 85%", toggleActions: "play none none reverse" } });

      // Animate accent lines on scroll
      accentLineRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(el,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);
    return () => ctx.revert();
  }, [prefers]);

  const setAccentRef = useCallback((el: HTMLDivElement | null, idx: number) => {
    accentLineRefs.current[idx] = el;
  }, []);

  // Chunk races into rows of 4 for dividers
  const raceRows = chunkArray(RACE_DATA, 4);

  return (
    <div ref={containerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 relative">
      {/* ─── Strategic RuneCircle decorations ─── */}
      <RuneCircle size={200} color="#A855F7" opacity={0.04} className="absolute top-10 right-10 pointer-events-none" speed={35} />
      <RuneCircle size={120} color="#D4AF37" opacity={0.03} className="absolute top-40 left-0 pointer-events-none" speed={50} />
      <RuneCircle size={100} color="#A855F7" opacity={0.03} className="absolute bottom-40 left-5 pointer-events-none" speed={50} />
      <RuneCircle size={80} color="#D4AF37" opacity={0.025} className="absolute bottom-60 right-12 pointer-events-none" speed={40} />
      <RuneCircle size={160} color="#A855F7" opacity={0.02} className="absolute top-1/2 left-1/2 -translate-x-1/2 pointer-events-none" speed={60} />

      {/* ─── HERO BANNER (energy preset, purple-to-gold gradient) ─── */}
      <DepthBanner
        gradient="linear-gradient(135deg, #0A0A0F 0%, #1A0E28 25%, #2D1B3D 50%, #3D2A1B 75%, #1A1008 100%)"
        particlePreset="energy"
        particleColor="#D4AF37"
        height="280px"
      >
        <div className="text-center z-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--ornament-color)]" />
            <FourPointStar size={16} />
            <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--ornament-color)]" />
          </div>
          <h1 className="race-title-el font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.12em] text-engraved text-[var(--text-primary)]">LES HUIT RACES</h1>
          <p className="font-body text-sm sm:text-base text-[var(--text-tertiary)] mt-3 max-w-2xl mx-auto leading-relaxed">Huit peuples façonnés par les Dragons Primordiaux, chacun porteur d&apos;un héritage énergétique unique.</p>
        </div>
      </DepthBanner>

      <SectionSeparator />

      {/* ─── RACE CARD GRID (split into rows with dividers) ─── */}
      <div className="mt-12">
        {raceRows.map((row, rowIdx) => {
          const isLastRow = rowIdx === raceRows.length - 1;
          const flatOffset = rowIdx * 4;

          return (
            <div key={rowIdx}>
              <div className="race-card-grid grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {row.map((race, i) => {
                  const globalIdx = flatOffset + i;
                  const colors = isDark ? race.colors : race.dayColors;
                  const excerpt = truncateLines(race.description, 2);
                  const preset = RACE_PRESETS[race.id] || "magic";
                  const highestRank = getHighestRank(race.techniques);
                  const rankColor = RANK_COLORS[highestRank] || "#78716C";

                  return (
                    <ParallaxCard
                      key={race.id}
                      glowColor={race.colors.primary}
                      className="race-card-item"
                      depth={15}
                      intensity={0.7}
                      onClick={() => navigate("race-detail", { raceId: race.id, name: race.name })}
                    >
                      {/* Animated border glow pulse */}
                      <div
                        className="absolute inset-0 rounded pointer-events-none animate-[pulse-border_3s_ease-in-out_infinite]"
                        style={{
                          boxShadow: `inset 0 0 1px ${race.colors.primary}60, 0 0 12px ${race.colors.primary}15, 0 0 24px ${race.colors.primary}08`,
                        }}
                      />

                      <div className="p-4 sm:p-6 flex flex-col h-full relative overflow-hidden">
                        {/* Subtle bg glow */}
                        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-[0.06] pointer-events-none" style={{ background: `radial-gradient(circle, ${race.colors.primary}, transparent 70%)`, filter: "blur(20px)" }} />

                        {/* Canvas particle overlay matching race element */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
                          <FloatingParticles
                            preset={preset as "magic" | "embers" | "runes" | "snow" | "energy" | "fireflies" | "ash" | "crystals"}
                            color={race.colors.primary}
                            count={8}
                            opacity={0.3}
                          />
                        </div>

                        {/* Glowing threat rank badge (top-right corner) */}
                        <div className="absolute top-3 right-3 z-20">
                          <div
                            className="px-2 py-0.5 rounded-sm font-display text-[0.6rem] font-bold tracking-widest"
                            style={{
                              color: rankColor,
                              border: `1px solid ${rankColor}50`,
                              background: `${rankColor}10`,
                              boxShadow: `0 0 8px ${rankColor}30, inset 0 0 6px ${rankColor}10`,
                              textShadow: `0 0 6px ${rankColor}60`,
                              backdropFilter: "blur(4px)",
                            }}
                          >
                            {highestRank}
                          </div>
                        </div>

                        {/* Decorative rune circle behind the race icon */}
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none opacity-[0.07]">
                          <RuneCircle size={60} color={race.colors.primary} opacity={1} speed={30} className="w-[60px] h-[60px]" />
                        </div>

                        {/* Race icon */}
                        <div className="text-3xl sm:text-4xl mb-3 transition-transform duration-300 group-hover:scale-110 relative z-10" role="img" aria-label={race.name}>{race.icon}</div>

                        {/* Name */}
                        <h2 className="font-display text-sm sm:text-base tracking-[0.08em] text-engraved leading-tight relative z-10" style={{ color: colors.text }}>{race.name.toUpperCase()}</h2>
                        <p className="font-body text-xs mt-1 opacity-50 relative z-10" style={{ color: colors.text }}>{race.nameJp}</p>
                        <p className="font-body text-xs sm:text-sm mt-2 italic opacity-70 relative z-10" style={{ color: colors.text }}>{race.subtitle}</p>
                        <p className="font-body text-xs sm:text-sm text-[var(--text-tertiary)] mt-3 leading-relaxed line-clamp-2 relative z-10">{excerpt}</p>

                        {/* Bottom accent line — animated on scroll via GSAP */}
                        <div className="mt-auto pt-4">
                          <div
                            ref={(el) => setAccentRef(el, globalIdx)}
                            className="h-px w-8 origin-left"
                            style={{ background: `linear-gradient(90deg, ${race.colors.primary}80, ${race.colors.primary}20, transparent)` }}
                          />
                        </div>
                      </div>
                    </ParallaxCard>
                  );
                })}
              </div>

              {/* Ornamental row divider between rows */}
              {!isLastRow && (
                <div className="my-8 flex items-center gap-3 px-4">
                  <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, transparent, var(--ornament-color)15, transparent)" }} />
                  <FourPointStar size={10} className="opacity-20" />
                  <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, transparent, var(--ornament-color)15, transparent)" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom ornament */}
      <div className="mt-16 flex items-center justify-center gap-3">
        <div className="h-px w-16 sm:w-24" style={{ background: "linear-gradient(to right, transparent, var(--ornament-color)30)" }} />
        <FourPointStar size={12} className="opacity-30" />
        <div className="h-px w-16 sm:w-24" style={{ background: "linear-gradient(to left, transparent, var(--ornament-color)30)" }} />
      </div>

      <div className="h-16" />

      {/* Keyframe for pulsing border glow */}
      <style>{`
        @keyframes pulse-border {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}