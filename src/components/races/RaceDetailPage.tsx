"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useNavigation } from "@/store/navigationStore";
import { useTheme } from "@/components/layout/ThemeProvider";
import { RANKS, getRaceById, type RaceData, type RaceTechnique } from "@/data/races";
import { SKILL_TREES, type SkillTree } from "@/data/skillTrees";
import SkillTreeView from "@/components/skilltree/SkillTreeView";
import {
  RankBadge,
  FourPointStar,
  EngravedText,
} from "@/components/shared/Ornaments";
import {
  FloatingParticles,
  ParallaxCard,
  MagicGlow,
  OrnateFrame,
  RuneCircle,
} from "@/components/vfx";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ─── Rank navigation colors (fixed per rank, independent of race) ───
const RANK_COLORS: Record<string, string> = {
  F: "#78716C",
  E: "#9CA3AF",
  D: "#3B82F6",
  C: "#22C55E",
  B: "#A855F7",
  A: "#EF4444",
  S: "#F59E0B",
  EX: "#E879A8",
};

// ─── Rank sort order for proper sequencing ───
const RANK_ORDER = ["F", "E", "D", "C", "B", "A", "S", "EX"];

// ─── Particle preset per race ───
const RACE_PARTICLE_PRESET: Record<string, "embers" | "fireflies" | "energy" | "magic" | "crystals" | "runes" | "ash"> = {
  vampires: "embers",
  dragons: "fireflies",
  demons: "energy",
  elfes: "magic",
  fees: "crystals",
  titans: "runes",
  "hommes-betes": "ash",
  humains: "magic",
};

export default function RaceDetailPage() {
  const { pageParams, goBack, navigate } = useNavigation();
  const { isDark } = useTheme();
  const raceId = pageParams.raceId;
  const race: RaceData | undefined = getRaceById(raceId);
  const skillTree: SkillTree | undefined = SKILL_TREES.find(t => t.raceId === race?.id);

  const [activeTab, setActiveTab] = useState<"archives" | "skilltree">("archives");
  const tabBarRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const [activeRank, setActiveRank] = useState<string>(RANK_ORDER[0]);
  const prefersReducedMotion = useRef(false);
  const rankSectionsRef = useRef<Record<string, HTMLElement | null>>({});

  // ─── Detect reduced motion preference ───
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion.current = mq.matches;
    const handler = (e: MediaQueryListEvent) => {
      prefersReducedMotion.current = e.matches;
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // ─── Header entrance animation ───
  useEffect(() => {
    if (!headerRef.current || !race || prefersReducedMotion.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current!.querySelector(".header-icon"),
        { y: 30, opacity: 0, scale: 0.7 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.5)" }
      );
      gsap.fromTo(
        headerRef.current!.querySelector(".header-nameJp"),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, delay: 0.2, ease: "power2.out" }
      );
      gsap.fromTo(
        headerRef.current!.querySelector(".header-name"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay: 0.35, ease: "power3.out" }
      );
      gsap.fromTo(
        headerRef.current!.querySelector(".header-subtitle"),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, delay: 0.55, ease: "power2.out" }
      );
      gsap.fromTo(
        headerRef.current!.querySelector(".header-separator"),
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.8, delay: 0.7, ease: "power2.out" }
      );
    }, headerRef);

    return () => ctx.revert();
  }, [race]);

  // ─── Tab switch animation ───
  useEffect(() => {
    if (prefersReducedMotion.current || !tabContentRef.current) return;

    gsap.fromTo(
      tabContentRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
    );
  }, [activeTab]);

  // ─── GSAP scroll-triggered animations for rank sections ───
  useEffect(() => {
    if (!containerRef.current || !race || prefersReducedMotion.current) return;

    const ctx = gsap.context(() => {
      RANK_ORDER.forEach((rank) => {
        const el = rankSectionsRef.current[rank];
        if (!el) return;

        gsap.fromTo(
          el,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "top 50%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Stagger technique cards within each rank
      RANK_ORDER.forEach((rank) => {
        const el = rankSectionsRef.current[rank];
        if (!el) return;
        const cards = el.querySelectorAll(".technique-card");
        if (cards.length === 0) return;

        gsap.fromTo(
          cards,
          { opacity: 0, y: 24, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [race]);

  // ─── Active rank tracking via IntersectionObserver ───
  useEffect(() => {
    if (!race) return;

    const observers: IntersectionObserver[] = [];

    RANK_ORDER.forEach((rank) => {
      const el = rankSectionsRef.current[rank];
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveRank(rank);
            }
          });
        },
        {
          root: null,
          rootMargin: "-30% 0px -60% 0px",
          threshold: 0,
        }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [race]);

  // ─── Navigate to technique detail ───
  const handleTechniqueClick = useCallback(
    (technique: RaceTechnique) => {
      navigate("race-technique", {
        raceId: race!.id,
        techniqueId: technique.id,
        techniqueName: technique.nameFr,
        raceName: race!.name,
        accentColor: race!.colors.primary,
      });
    },
    [navigate, race]
  );

  // ─── Scroll to a specific rank section ───
  const scrollToRank = useCallback((rank: string) => {
    const el = rankSectionsRef.current[rank];
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  // ─── Not found state ───
  if (!race) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <FourPointStar size={48} className="mx-auto mb-6 opacity-30" />
          <h1 className="font-display text-2xl text-txt-secondary-custom mb-2">
            Race non trouvée
          </h1>
          <p className="font-body text-sm text-txt-tertiary-custom mb-6">
            Cette race n&apos;existe pas dans nos archives.
          </p>
          <button
            onClick={goBack}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--border-accent)] rounded text-sm font-display uppercase tracking-wider text-txt-secondary-custom hover:text-[var(--text-primary)] hover:border-[var(--silver)] transition-colors"
          >
            <ArrowLeft size={16} />
            Retour
          </button>
        </div>
      </div>
    );
  }

  const colors = isDark ? race.colors : race.dayColors;
  const primary = colors.primary;
  const secondary = colors.secondary;
  const glow = colors.glow;
  const bg = colors.bg;
  const particlePreset = RACE_PARTICLE_PRESET[race.id] || "magic";

  // Filter techniques per rank
  const techniquesByRank = (rank: string): RaceTechnique[] =>
    race.techniques.filter((t) => t.rank.toUpperCase() === rank);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen pb-20"
      style={{
        background: `radial-gradient(ellipse at 50% 0%, ${bg} 0%, transparent 50%), var(--bg-primary)`,
      }}
    >
      {/* ─── FLOATING RANK NAV (desktop only) ─── */}
      <nav
        className="hidden lg:flex fixed left-4 xl:left-8 top-1/2 -translate-y-1/2 z-30 flex-col gap-1.5 items-center"
        aria-label="Navigation par rang"
      >
        {RANK_ORDER.map((rank) => {
          const isActive = activeRank === rank;
          const rankColor = RANK_COLORS[rank];
          return (
            <button
              key={rank}
              onClick={() => scrollToRank(rank)}
              className="group relative flex items-center justify-center w-8 h-8 rounded-sm transition-all duration-300 hover:scale-110"
              title={`${rank} — ${RANKS.find((r) => r.rank === rank)?.label}`}
              aria-label={`Rang ${rank}`}
            >
              {/* Active indicator line */}
              <div
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-300"
                style={{
                  background: isActive ? rankColor : "transparent",
                  boxShadow: isActive ? `0 0 8px ${rankColor}60` : "none",
                }}
              />
              <span
                className="font-display text-xs font-semibold tracking-wider transition-all duration-300"
                style={{
                  color: isActive ? rankColor : "var(--text-tertiary)",
                  textShadow: isActive ? `0 0 10px ${rankColor}80` : "none",
                }}
              >
                {rank}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ─── MAIN CONTENT ─── */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 lg:ml-20 xl:ml-24 pt-6">

        {/* ─── HEADER SECTION ─── */}
        <section
          ref={headerRef}
          className="relative mb-10 text-center py-10 sm:py-14 -mx-4 sm:-mx-8 md:-mx-12 px-4 sm:px-8 md:px-12 overflow-hidden"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, ${primary}10 0%, transparent 70%)`,
          }}
        >
          {/* Floating particles overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <FloatingParticles
              preset={particlePreset}
              color={primary}
              count={25}
              opacity={0.5}
            />
          </div>

          {/* Back button top-left */}
          <button
            onClick={goBack}
            className="absolute top-4 left-4 sm:top-6 sm:left-6 md:top-6 md:left-8 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm text-sm font-display uppercase tracking-wider transition-all duration-200 hover:gap-3"
            style={{ color: "var(--text-tertiary)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = primary;
              e.currentTarget.style.textShadow = `0 0 8px ${glow}40`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-tertiary)";
              e.currentTarget.style.textShadow = "none";
            }}
            aria-label="Retour"
          >
            <ArrowLeft size={16} />
            <span>Retour</span>
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Fil d'Ariane" className="relative z-10 font-body text-sm mb-6">
            <ol className="flex items-center justify-center gap-2" style={{ color: "var(--text-tertiary)" }}>
              <li>
                <button
                  onClick={() => navigate("home")}
                  className="hover:text-txt-secondary-custom transition-colors"
                >
                  Accueil
                </button>
              </li>
              <li className="opacity-40" aria-hidden="true">&rsaquo;</li>
              <li>
                <button
                  onClick={() => navigate("races")}
                  className="hover:text-txt-secondary-custom transition-colors"
                >
                  Races
                </button>
              </li>
              <li className="opacity-40" aria-hidden="true">&rsaquo;</li>
              <li style={{ color: primary }} className="text-txt-secondary-custom">
                {race.name}
              </li>
            </ol>
          </nav>

          {/* Race icon with glow */}
          <div className="relative z-10 flex items-center justify-center">
            <MagicGlow color={glow} intensity="medium" size="lg" pulse>
              <div className="header-icon text-6xl sm:text-7xl" aria-hidden="true">
                {race.icon}
              </div>
            </MagicGlow>
          </div>

          {/* Japanese name */}
          <EngravedText
            as="p"
            className="header-nameJp relative z-10 font-display text-sm tracking-[0.4em] uppercase mb-3 mt-5"
          >
            {race.nameJp}
          </EngravedText>

          {/* Race name */}
          <h1
            className="header-name relative z-10 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-wider mb-3 text-engraved"
            style={{ color: primary, textShadow: `0 0 40px ${glow}60` }}
          >
            {race.name}
          </h1>

          {/* Subtitle */}
          <p
            className="header-subtitle relative z-10 font-body text-base sm:text-lg italic"
            style={{ color: secondary, opacity: 0.8 }}
          >
            {race.subtitle}
          </p>

          {/* Decorative separator */}
          <div className="header-separator relative z-10 mt-6 flex items-center justify-center gap-3">
            <div
              className="h-px w-16 sm:w-28"
              style={{ background: `linear-gradient(to right, transparent, ${primary}50)` }}
            />
            <FourPointStar size={14} color={primary} />
            <div
              className="h-px w-16 sm:w-28"
              style={{ background: `linear-gradient(to left, transparent, ${primary}50)` }}
            />
          </div>
        </section>

        {/* ─── TAB BAR ─── */}
        <div
          ref={tabBarRef}
          className="flex items-center gap-0 mb-10 border-b"
          style={{ borderColor: primary + "20" }}
        >
          <button
            onClick={() => {
              setActiveTab("archives");
              tabBarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`
              relative px-6 py-3 font-display text-[0.65rem] tracking-[0.15em] uppercase transition-all duration-300
              ${activeTab === "archives" ? "text-txt-primary" : "text-txt-tertiary hover:text-txt-secondary"}
            `}
          >
            <span className="flex items-center gap-2">
              <span style={{ opacity: activeTab === "archives" ? 1 : 0.5 }}>✦</span>
              Archives
            </span>
            {activeTab === "archives" && (
              <div
                className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, #D4AF37, transparent)`,
                }}
              />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("skilltree");
              tabBarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`
              relative px-6 py-3 font-display text-[0.65rem] tracking-[0.15em] uppercase transition-all duration-300
              ${activeTab === "skilltree" ? "text-txt-primary" : "text-txt-tertiary hover:text-txt-secondary"}
            `}
          >
            <span className="flex items-center gap-2">
              <span style={{ opacity: activeTab === "skilltree" ? 1 : 0.5 }}>✦</span>
              Arbre de Compétences
            </span>
            {activeTab === "skilltree" && (
              <div
                className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, #D4AF37, transparent)`,
                }}
              />
            )}
          </button>
        </div>

        {/* ─── TAB CONTENT ─── */}
        <div ref={tabContentRef}>
          {activeTab === "archives" && (
            <>
              {/* ─── DESCRIPTION / LORE ─── */}
              <section className="mb-12" aria-labelledby="race-lore-heading">
                <OrnateFrame variant="classic" color={primary}>
                  <h2
                    id="race-lore-heading"
                    className="font-display text-xs uppercase tracking-[0.3em] mb-4"
                    style={{ color: primary }}
                  >
                    Archives
                  </h2>
                  <p className="font-body text-base leading-relaxed text-txt-secondary-custom mb-4">
                    {race.description}
                  </p>
                  <p className="font-body text-base leading-relaxed text-txt-tertiary-custom">
                    {race.lore}
                  </p>
                </OrnateFrame>
              </section>

              {/* ─── CHARACTERISTICS ─── */}
              <section className="mb-16" aria-labelledby="race-characteristics-heading">
                <div className="flex items-center gap-3 mb-6">
                  <h2
                    id="race-characteristics-heading"
                    className="font-display text-xs uppercase tracking-[0.3em]"
                    style={{ color: primary }}
                  >
                    Caractéristiques Raciales
                  </h2>
                  <div
                    className="flex-1 h-px"
                    style={{ background: `linear-gradient(to right, ${primary}40, transparent)` }}
                  />
                </div>

                <div
                  className="rounded-sm border overflow-hidden"
                  style={{ borderColor: primary + "20" }}
                >
                  {race.characteristics.map((char, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-4 px-5 py-4 group hover:bg-white/[0.02] transition-colors duration-200"
                      style={{
                        borderBottom:
                          i < race.characteristics.length - 1
                            ? `1px solid ${primary}12`
                            : "none",
                      }}
                    >
                      {/* FourPointStar bullet */}
                      <span className="mt-1 flex-shrink-0 opacity-50 group-hover:opacity-80 transition-opacity">
                        <FourPointStar size={10} color={primary} />
                      </span>

                      {/* Characteristic text */}
                      <span className="font-body text-sm leading-relaxed text-txt-secondary-custom">
                        {char}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* ─── RANK SECTIONS ─── */}
              <section aria-labelledby="race-techniques-heading">
                <div className="flex items-center gap-3 mb-8">
                  <h2
                    id="race-techniques-heading"
                    className="font-display text-xs uppercase tracking-[0.3em]"
                    style={{ color: primary }}
                  >
                    Techniques par Rang
                  </h2>
                  <div
                    className="flex-1 h-px"
                    style={{ background: `linear-gradient(to right, ${primary}40, transparent)` }}
                  />
                </div>

                {/* Mobile rank tabs */}
                <div className="flex lg:hidden gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                  {RANK_ORDER.map((rank) => {
                    const hasTechniques = techniquesByRank(rank).length > 0;
                    const rankInfo = RANKS.find((r) => r.rank === rank);
                    const rankColor = RANK_COLORS[rank];
                    const isActive = activeRank === rank;
                    return (
                      <button
                        key={rank}
                        onClick={() => scrollToRank(rank)}
                        className="flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-sm border transition-all duration-200"
                        style={{
                          borderColor: isActive
                            ? rankColor + "80"
                            : "var(--border-secondary)",
                          background: isActive
                            ? rankColor + "10"
                            : "transparent",
                          boxShadow: isActive ? `0 0 12px ${rankColor}20` : "none",
                        }}
                        aria-label={`Rang ${rank}`}
                      >
                        <span
                          className="font-display text-sm font-bold"
                          style={{
                            color: isActive
                              ? rankColor
                              : "var(--text-tertiary)",
                            textShadow: isActive ? `0 0 8px ${rankColor}60` : "none",
                          }}
                        >
                          {rank}
                        </span>
                        <span className="font-body text-[0.6rem] text-txt-tertiary-custom whitespace-nowrap">
                          {rankInfo?.label}
                          {!hasTechniques && " •"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Rank sections */}
                <div className="space-y-16">
                  {RANK_ORDER.map((rank) => {
                    const rankInfo = RANKS.find((r) => r.rank === rank);
                    const techniques = techniquesByRank(rank);
                    const rankColor = RANK_COLORS[rank];

                    return (
                      <div
                        key={rank}
                        ref={(el) => {
                          rankSectionsRef.current[rank] = el;
                        }}
                        className="rank-section"
                      >
                        {/* Rank header */}
                        <div className="flex items-center gap-4 mb-2">
                          <RankBadge rank={rank} />
                          <div>
                            <h3
                              className="font-display text-xl sm:text-2xl tracking-wider font-semibold"
                              style={{
                                color: rankColor,
                                textShadow: `0 0 20px ${rankColor}30`,
                              }}
                            >
                              Rang {rank}
                              <span className="ml-3 text-sm font-normal tracking-widest opacity-60" style={{ color: "var(--text-tertiary)" }}>
                                {rankInfo?.label}
                              </span>
                            </h3>
                          </div>
                        </div>

                        {/* Rank description */}
                        <p className="font-body text-sm text-txt-tertiary-custom mb-6 ml-0.5 italic">
                          {rankInfo?.description}
                        </p>

                        {/* Decorative line */}
                        <div
                          className="h-px mb-8"
                          style={{
                            background: `linear-gradient(to right, ${rankColor}40, transparent 80%)`,
                          }}
                        />

                        {/* Techniques list using ParallaxCard */}
                        {techniques.length > 0 ? (
                          <div className="grid gap-4 sm:gap-5">
                            {techniques.map((technique, i) => (
                              <ParallaxCard
                                key={technique.id}
                                glowColor={rankColor + "40"}
                                className="technique-card"
                                intensity={0.6}
                                depth={10}
                                onClick={() => handleTechniqueClick(technique)}
                              >
                                <div className="p-4 sm:p-5 flex items-start gap-4">
                                  {/* Rank badge mini */}
                                  <div className="flex-shrink-0 mt-1">
                                    <RankBadge rank={rank} className="text-[0.6rem]" />
                                  </div>

                                  {/* Main content */}
                                  <div className="flex-1 min-w-0">
                                    {/* Technique name (JP) */}
                                    <div
                                      className="font-display text-xs tracking-[0.2em] uppercase mb-1"
                                      style={{ color: primary, opacity: 0.7 }}
                                    >
                                      {technique.nameJp}
                                    </div>

                                    {/* Technique name (FR) */}
                                    <div className="font-display text-base sm:text-lg tracking-wide text-txt-primary-custom mb-1 text-engraved">
                                      {technique.nameFr}
                                    </div>

                                    {/* Subtitle */}
                                    <div className="font-body text-sm italic text-txt-tertiary-custom mb-3">
                                      {technique.subtitle}
                                    </div>

                                    {/* Meta row */}
                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                      <span
                                        className="font-body px-2 py-0.5 rounded-sm border"
                                        style={{
                                          borderColor: primary + "30",
                                          color: primary,
                                        }}
                                      >
                                        {technique.classification}
                                      </span>
                                      <span
                                        className="font-body px-2 py-0.5 rounded-sm border"
                                        style={{
                                          borderColor: "var(--border-secondary)",
                                          color: "var(--text-tertiary)",
                                        }}
                                      >
                                        {technique.nature}
                                      </span>
                                      <span
                                        className="font-body px-2 py-0.5 rounded-sm border"
                                        style={{
                                          borderColor: "var(--border-secondary)",
                                          color: "var(--text-tertiary)",
                                        }}
                                      >
                                        {technique.vecteur}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Arrow indicator */}
                                  <div
                                    className="flex-shrink-0 mt-2 opacity-0 group-hover:opacity-60 transition-opacity"
                                    style={{ color: primary }}
                                    aria-hidden="true"
                                  >
                                    <ChevronRight size={18} />
                                  </div>
                                </div>
                              </ParallaxCard>
                            ))}
                          </div>
                        ) : (
                          /* No techniques message */
                          <div className="py-8 text-center">
                            <FourPointStar
                              size={16}
                              color={primary}
                              className="mx-auto mb-3 opacity-20"
                            />
                            <p className="font-body text-sm italic text-txt-tertiary-custom opacity-60">
                              Aucune technique documentée pour ce rang
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {activeTab === "skilltree" && skillTree ? (
            <section className="mb-16 -mx-4 sm:-mx-8 md:-mx-12 relative" aria-labelledby="skilltree-heading">
              {/* Decorative RuneCircle behind the tree */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                <RuneCircle
                  size={400}
                  color={primary}
                  opacity={0.05}
                  speed={60}
                  className="w-[400px] h-[400px]"
                />
              </div>
              <SkillTreeView
                tree={skillTree}
                raceColor={primary}
                raceSecondary={secondary}
                raceGlow={glow}
                raceBg={bg}
              />
            </section>
          ) : activeTab === "skilltree" && !skillTree ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <FourPointStar size={32} color={primary} className="opacity-30" />
              <p className="font-body text-sm text-txt-tertiary">Arbre de compétences bientôt disponible pour cette race.</p>
            </div>
          ) : null}
        </div>

        {/* ─── BOTTOM ACCENT ─── */}
        <div className="mt-20 flex items-center justify-center gap-3">
          <div
            className="h-px w-16"
            style={{ background: `linear-gradient(to right, transparent, ${primary}40)` }}
          />
          <FourPointStar size={10} color={primary} className="opacity-30" />
          <div
            className="h-px w-16"
            style={{ background: `linear-gradient(to left, transparent, ${primary}40)` }}
          />
        </div>
      </main>
    </div>
  );
}