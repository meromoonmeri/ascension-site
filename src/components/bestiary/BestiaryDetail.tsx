"use client";

import { useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, MapPin, Shield, Swords, Star, ChevronLeft } from "lucide-react";
import { useNavigation } from "@/store/navigationStore";
import { BESTIARY_DATA } from "@/data/bestiary";
import { RACE_DATA } from "@/data/races";
import { FourPointStar, SectionSeparator } from "@/components/shared/Ornaments";
import {
  OrnateFrame,
  RuneCircle,
  FloatingParticles,
  DepthBanner,
  MagicGlow,
  AnimatedBorder,
  HolographicHover,
  GlassPanel,
  CrystalStat,
  PremiumBadge,
  DynamicAura,
} from "@/components/vfx";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const RANK_COLORS: Record<string, string> = {
  F: "#78716C", E: "#9CA3AF", D: "#3B82F6", C: "#22C55E",
  B: "#A855F7", A: "#EF4444", S: "#F59E0B", "S+": "#D4AF37", EX: "#E879A8",
};

const RARITY_PALETTE: Record<number, string> = {
  1: "#CD7F32", 2: "#C0C0C0", 3: "#FFD700", 4: "#00BCD4", 5: "#E879F9", 6: "#7C3AED",
};

function rankToRarity(rank: string | null | undefined): number {
  if (!rank) return 1;
  if (rank === "F" || rank === "E") return 1;
  if (rank === "D" || rank === "C") return 2;
  if (rank === "B") return 3;
  if (rank === "A") return 4;
  if (rank === "S") return 5;
  return 6;
}

function rankToAuraMode(rank: string | null | undefined): "cosmic" | "radiant" | "infernal" | "ethereal" {
  if (!rank) return "radiant";
  if (rank === "EX") return "cosmic";
  if (rank === "S" || rank === "S+") return "radiant";
  if (rank === "A") return "infernal";
  if (rank === "B") return "ethereal";
  return "radiant";
}

/* ── Main Component ── */
export default function BestiaryDetail() {
  const { pageParams, goBack, navigate } = useNavigation();
  const entryId = pageParams.id;
  const entry = BESTIARY_DATA.find(e => e.id === entryId);
  const race = entry?.raceId ? RACE_DATA.find(r => r.id === entry.raceId) : null;
  const containerRef = useRef<HTMLDivElement>(null);
  const accent = race?.colors?.primary || RANK_COLORS[entry?.threatRank || "F"] || "var(--gold)";

  /* Derived stats from threat rank */
  const rankStats = useMemo(() => {
    if (!entry?.threatRank) return null;
    const rankIndex = ["F", "E", "D", "C", "B", "A", "S", "S+", "EX"].indexOf(entry.threatRank);
    const base = (rankIndex + 1) * 10;
    return {
      puissance: Math.min(base + Math.floor(Math.random() * 5) * 2, 100),
      résistance: Math.min(base - 5 + Math.floor(Math.random() * 4) * 2, 100),
      vitesse: Math.min(base - 8 + Math.floor(Math.random() * 6) * 2, 100),
      énergie: Math.min(base + Math.floor(Math.random() * 3) * 2, 100),
      dangerosité: Math.min(base + 10 + Math.floor(Math.random() * 4) * 2, 100),
    };
  }, [entry?.threatRank]);

  /* Related creatures */
  const related = useMemo(() => {
    if (!entry) return [];
    return BESTIARY_DATA.filter(e => {
      if (e.id === entry.id) return false;
      if (entry.regionId && e.regionId === entry.regionId) return true;
      if (entry.threatRank && e.threatRank === entry.threatRank && e.category === entry.category) return true;
      return false;
    }).slice(0, 4);
  }, [entry]);

  /* GSAP entrance */
  useEffect(() => {
    if (!containerRef.current) return;
    const prefers = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefers) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
      gsap.fromTo(".detail-section", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: "power2.out", delay: 0.2 });
    }, containerRef);
    return () => ctx.revert();
  }, [entryId]);

  if (!entry) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <RuneCircle size={80} color="var(--ornament-color)" opacity={0.3} />
      <p className="font-body text-[var(--text-tertiary)]">Créature introuvable.</p>
      <button onClick={() => navigate("bestiary")} className="font-display text-sm tracking-wider text-[var(--silver-bright)] hover:text-white transition-colors">← Retour</button>
    </div>
  );

  const stars = "★".repeat(
    entry.threatRank === "S+" || entry.threatRank === "EX" ? 5
    : ["S", "A"].includes(entry.threatRank || "") ? 5
    : entry.threatRank === "B" ? 4
    : entry.threatRank === "C" ? 3
    : entry.threatRank === "D" ? 2 : 1
  );

  const rankColor = entry.threatRank ? RANK_COLORS[entry.threatRank] : accent;
  const auraMode = rankToAuraMode(entry.threatRank);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col relative">
      <RuneCircle size={200} color={accent} opacity={0.04} className="absolute top-20 right-0 pointer-events-none" speed={40} />

      {/* ── Hero Section ── */}
      <DepthBanner
        gradient={`linear-gradient(135deg, var(--bg-primary) 0%, ${rankColor}12 35%, ${rankColor}08 65%, var(--bg-primary) 100%)`}
        particlePreset="runes"
        particleColor={rankColor}
        height="160px"
      >
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10">
          {/* Back button */}
          <button
            onClick={() => goBack()}
            className="group flex items-center gap-2 font-display text-[0.7rem] tracking-[0.1em] uppercase transition-all duration-300 hover:gap-3"
            style={{ color: "var(--text-tertiary)" }}
          >
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300"
              style={{
                borderColor: `${rankColor}40`,
                background: `${rankColor}10`,
                color: rankColor,
              }}
            >
              <ChevronLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            </span>
            <span className="group-hover:text-[var(--silver-bright)] transition-colors">Retour au Bestiaire</span>
          </button>

          {/* PremiumBadge for classification type near hero */}
          <div className="mt-3">
            <PremiumBadge
              text={entry.category.toUpperCase()}
              color={accent}
              showCrown={false}
              size="sm"
            />
          </div>
        </div>
      </DepthBanner>

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-4 relative z-10 pb-12">
        {/* ── Portrait with AnimatedBorder + DynamicAura (overflowing) ── */}
        <div className="detail-section mb-8">
          <div className="relative">
            {/* DynamicAura behind portrait */}
            <div className="absolute -inset-8 overflow-visible pointer-events-none z-0">
              <DynamicAura
                mode={auraMode}
                color={rankColor}
                intensity={0.7}
                size={500}
              />
            </div>

            <AnimatedBorder
              mode="rotate"
              color={rankColor}
              glowIntensity={0.6}
              speed={4}
              radius={12}
              borderWidth={2}
            >
              <div
                className="relative w-full overflow-visible"
                style={{ borderRadius: 10 }}
              >
                {/* Portrait container - slightly larger for overflow effect */}
                <div
                  className="relative w-full aspect-[4/3] max-h-[500px] rounded-lg overflow-hidden"
                  style={{
                    margin: "-8px",
                    boxShadow: `0 0 40px ${rankColor}15, 0 0 80px ${rankColor}08, 0 8px 32px rgba(0,0,0,0.5)`,
                  }}
                >
                  {entry.portraitUrl ? (
                    <Image src={entry.portraitUrl} alt={entry.name} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                      <MagicGlow color={accent} intensity="medium" size="lg" pulse>
                        <FourPointStar size={48} color={accent} />
                      </MagicGlow>
                      <span className="font-mono text-xs text-[var(--text-tertiary)] uppercase tracking-wider">Portrait non disponible</span>
                    </div>
                  )}

                  {/* Floating particles on portrait */}
                  <FloatingParticles preset="magic" color={rankColor} count={12} className="opacity-30" />

                  {/* Bottom gradient */}
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[var(--bg-primary)] to-transparent pointer-events-none z-20" />
                </div>
              </div>
            </AnimatedBorder>

            {/* Category & Rank badges overlaid on portrait */}
            <div className="absolute top-0 left-0 flex flex-col gap-2 z-30 pl-4 pt-4">
              <span
                className="px-2.5 py-1 rounded border font-display text-[0.65rem] tracking-[0.12em] uppercase backdrop-blur-sm"
                style={{ borderColor: accent, color: accent, background: `${accent}20` }}
              >
                {entry.category}
              </span>
            </div>

            {/* PremiumBadge for threat rank - prominent position */}
            <div className="absolute top-0 right-0 z-30 pr-4 pt-4">
              {entry.threatRank && (
                <PremiumBadge
                  text={`RANG ${entry.threatRank}`}
                  color={rankColor}
                  showCrown={rankToRarity(entry.threatRank) >= 6}
                  size={rankToRarity(entry.threatRank) >= 5 ? "lg" : "md"}
                />
              )}
            </div>
          </div>
        </div>

        {/* ── Header ── */}
        <div className="detail-section mb-8">
          <div className="flex items-center gap-3 mb-1">
            <MagicGlow color={accent} intensity="low" size="sm" pulse={false}>
              <h1
                className="font-display text-3xl sm:text-4xl tracking-[0.08em] text-engraved"
                style={{ color: accent }}
              >
                {entry.name}
              </h1>
            </MagicGlow>
          </div>
          {entry.nameJp && (
            <span className="font-body text-lg text-[var(--text-tertiary)] italic block mb-3">{entry.nameJp}</span>
          )}
          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-body">
              <Shield size={14} style={{ color: accent }} />{entry.classification}
            </span>
            {entry.regionId && (
              <span className="flex items-center gap-1.5 text-[var(--text-tertiary)] font-body">
                <MapPin size={14} />{entry.regionId}
              </span>
            )}
            {entry.threatRank && (
              <span className="flex items-center gap-1.5 font-body" style={{ color: rankColor }}>
                <Star size={14} />{stars}
              </span>
            )}
          </div>
        </div>

        {/* ── Separator with GlassPanel accent ── */}
        <div className="detail-section mb-8">
          <GlassPanel accentColor={accent} blur={4} engraved={false} holographic={false} radius={2} innerGlow={0}>
            <div className="h-px" />
          </GlassPanel>
        </div>

        {/* ── Stats Display with CrystalStat in GlassPanel ── */}
        {rankStats && (
          <div className="detail-section mb-8">
            <h2 className="font-display text-xs tracking-[0.15em] uppercase mb-4" style={{ color: accent }}>
              Caractéristiques
            </h2>
            <GlassPanel
              accentColor={rankColor}
              blur={8}
              engraved={true}
              holographic={false}
              radius={12}
            >
              <div className="p-4 sm:p-6 space-y-4">
                <CrystalStat
                  shape="diamond"
                  size="md"
                  label="Puissance"
                  value={rankStats.puissance}
                  max={100}
                  color={rankColor}
                  delay={0}
                />
                <CrystalStat
                  shape="diamond"
                  size="md"
                  label="Résistance"
                  value={rankStats.résistance}
                  max={100}
                  color={rankColor}
                  delay={0.1}
                />
                <CrystalStat
                  shape="diamond"
                  size="md"
                  label="Vitesse"
                  value={rankStats.vitesse}
                  max={100}
                  color={rankColor}
                  delay={0.2}
                />
                <CrystalStat
                  shape="diamond"
                  size="md"
                  label="Énergie"
                  value={rankStats.énergie}
                  max={100}
                  color={rankColor}
                  delay={0.3}
                />
                <CrystalStat
                  shape="diamond"
                  size="md"
                  label="Dangerosité"
                  value={rankStats.dangerosité}
                  max={100}
                  color={rankColor}
                  delay={0.4}
                />
              </div>
            </GlassPanel>
          </div>
        )}

        {/* ── Description in OrnateFrame wrapped in GlassPanel ── */}
        <div className="detail-section mb-8">
          <GlassPanel
            accentColor={accent}
            blur={6}
            engraved={true}
            holographic={false}
            radius={12}
          >
            <div className="p-2">
              <OrnateFrame variant="arcane" color={accent}>
                <h2 className="font-display text-xs tracking-[0.15em] uppercase mb-3" style={{ color: accent }}>
                  Description
                </h2>
                <p className="font-body text-sm text-[var(--text-secondary)] leading-relaxed">{entry.description}</p>
              </OrnateFrame>
            </div>
          </GlassPanel>
        </div>

        {/* ── Abilities with GlassPanel + AnimatedBorder 'breathe' ── */}
        {entry.abilities.length > 0 && (
          <div className="detail-section mb-8">
            <h2 className="font-display text-xs tracking-[0.15em] uppercase mb-4" style={{ color: accent }}>
              Capacités Notables
            </h2>
            <div className="space-y-3">
              {entry.abilities.map((a, i) => (
                <AnimatedBorder
                  key={i}
                  mode="breathe"
                  color={rankColor}
                  glowIntensity={0.3}
                  speed={5}
                  radius={10}
                  borderWidth={1}
                >
                  <GlassPanel
                    accentColor={rankColor}
                    blur={4}
                    engraved={false}
                    holographic={true}
                    radius={8}
                    innerGlow={0.01}
                  >
                    <div className="p-4 flex items-start gap-3">
                      <div
                        className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center mt-0.5"
                        style={{ background: `${rankColor}15`, border: `1px solid ${rankColor}30` }}
                      >
                        <FourPointStar size={10} color={rankColor} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-display text-[0.7rem] tracking-wider text-[var(--text-primary)] block mb-0.5">
                          {a}
                        </span>
                        <span className="font-body text-[0.6rem] text-[var(--text-tertiary)]">
                          Capacité {i + 1} de {entry.abilities.length}
                        </span>
                      </div>
                      <div className="flex-shrink-0 w-2 h-2 rounded-full animate-pulse" style={{ background: rankColor, boxShadow: `0 0 6px ${rankColor}60` }} />
                    </div>
                  </GlassPanel>
                </AnimatedBorder>
              ))}
            </div>
          </div>
        )}

        {/* ── Separator ── */}
        <div className="detail-section mb-8">
          <GlassPanel accentColor={accent} blur={4} engraved={false} holographic={false} radius={2} innerGlow={0}>
            <div className="h-px" />
          </GlassPanel>
        </div>

        {/* ── Race link with AnimatedBorder 'energy' + HolographicHover ── */}
        {race && (
          <div className="detail-section mb-8">
            <AnimatedBorder
              mode="energy"
              color={race.colors.primary}
              glowIntensity={0.5}
              speed={3}
              radius={12}
              borderWidth={1.5}
            >
              <HolographicHover
                tilt={true}
                tiltStrength={5}
                holographic={true}
                scanlines={false}
                radius={10}
              >
                <GlassPanel
                  accentColor={race.colors.primary}
                  blur={6}
                  engraved={true}
                  holographic={false}
                  radius={10}
                >
                  <button
                    onClick={() => navigate("race-detail", { raceId: race.id, name: race.name })}
                    className="flex items-center gap-3 p-4 w-full text-left group"
                  >
                    <div
                      className="w-12 h-12 rounded flex items-center justify-center text-xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                      style={{ background: `${race.colors.primary}15`, border: `1px solid ${race.colors.primary}30`, color: race.colors.primary }}
                    >
                      {race.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-display text-xs tracking-wider block" style={{ color: race.colors.primary }}>
                        {race.name}
                      </span>
                      <p className="font-body text-[0.65rem] text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors">
                        Voir la fiche de race
                      </p>
                    </div>
                    <Swords size={16} className="text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors flex-shrink-0" />
                  </button>
                </GlassPanel>
              </HolographicHover>
            </AnimatedBorder>
          </div>
        )}

        {/* ── Related Creatures with AnimatedBorder + HolographicHover ── */}
        {related.length > 0 && (
          <div className="detail-section">
            <div className="flex items-center gap-3 mb-4">
              <GlassPanel accentColor={accent} blur={4} engraved={false} holographic={false} radius={2} innerGlow={0}>
                <div className="h-px w-12 sm:w-20" />
              </GlassPanel>
              <h2 className="font-display text-xs tracking-[0.15em] uppercase" style={{ color: accent }}>
                Créatures Liées
              </h2>
              <GlassPanel accentColor={accent} blur={4} engraved={false} holographic={false} radius={2} innerGlow={0}>
                <div className="h-px w-12 sm:w-20" />
              </GlassPanel>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {related.map(rel => {
                const relRace = rel.raceId ? RACE_DATA.find(r => r.id === rel.raceId) : null;
                const relColor = relRace?.colors?.primary || RANK_COLORS[rel.threatRank || "F"] || "var(--gold)";
                const relBorderMode = rel.threatRank === "EX" || rel.threatRank === "S+" ? "energy" as const
                  : rel.threatRank === "S" || rel.threatRank === "A" ? "rotate" as const
                  : "breathe" as const;

                return (
                  <AnimatedBorder
                    key={rel.id}
                    mode={relBorderMode}
                    color={relColor}
                    glowIntensity={0.4}
                    speed={4}
                    radius={10}
                    borderWidth={1}
                    className="cursor-pointer"
                    onClick={() => navigate("bestiary-detail", { id: rel.id, name: rel.name })}
                  >
                    <HolographicHover
                      tilt={true}
                      tiltStrength={8}
                      holographic={true}
                      scanlines={rankToRarity(rel.threatRank) >= 5}
                      radius={8}
                    >
                      <GlassPanel
                        accentColor={relColor}
                        blur={4}
                        engraved={false}
                        holographic={false}
                        radius={8}
                        innerGlow={0.01}
                      >
                        <div className="relative w-full aspect-[3/4] overflow-hidden group/rel">
                          {rel.portraitUrl ? (
                            <Image
                              src={rel.portraitUrl}
                              alt={rel.name}
                              fill
                              className="object-cover transition-transform duration-500 group-hover/rel:scale-110"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FourPointStar size={20} color={`${relColor}60`} />
                            </div>
                          )}
                          {/* Hover gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover/rel:opacity-100 transition-opacity duration-300 z-10" />
                          {/* Info overlay */}
                          <div className="absolute bottom-0 left-0 right-0 p-2 z-20">
                            <p className="font-display text-[0.6rem] tracking-wider truncate" style={{ color: relColor }}>
                              {rel.name}
                            </p>
                            <p className="font-mono text-[0.5rem] text-[var(--text-tertiary)] truncate">
                              {rel.classification}
                            </p>
                            {rel.threatRank && (
                              <span
                                className="font-display text-[0.5rem] font-bold"
                                style={{ color: RANK_COLORS[rel.threatRank] || relColor }}
                              >
                                RANG {rel.threatRank}
                              </span>
                            )}
                          </div>
                        </div>
                      </GlassPanel>
                    </HolographicHover>
                  </AnimatedBorder>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
