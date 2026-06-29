"use client";

import { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Shield,
  Skull,
  ChevronRight,
  Zap,
  X,
  Star,
  Eye,
  Sparkles,
} from "lucide-react";
import { useNavigation } from "@/store/navigationStore";
import {
  FourPointStar,
  SectionSeparator,
} from "@/components/shared/Ornaments";
import {
  ParallaxCard,
  OrnateFrame,
  DepthBanner,
  TarotCard,
  RarityBanner,
  FloatingFrames,
  FloatingParticles,
  MagicGlow,
} from "@/components/vfx";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* ═══════════════════════════════════════════════
   EMBEDDED DATA — ALL PRESERVED
   ═══════════════════════════════════════════════ */

const ARTIFACT_TYPES = [
  {
    id: "relique",
    name: "Relique",
    description:
      "Objets anciens impr\u00e9gn\u00e9s d\u2019une puissance l\u00e9gendaire. Leur histoire est aussi importante que leur effet.",
    color: "#D4AF37",
    icon: "\u{1F3DB}",
  },
  {
    id: "organique",
    name: "Organique",
    description:
      "Cr\u00e9\u00e9s \u00e0 partir de mat\u00e9riaux vivants ou d\u2019entit\u00e9s. Ils respirent encore, \u00e0 leur mani\u00e8re.",
    color: "#22C55E",
    icon: "\u{1F331}",
  },
  {
    id: "spirituel",
    name: "Spirituel",
    description:
      "Li\u00e9s aux \u00e2mes, aux esprits ou aux concepts immat\u00e9riels. Leur existence d\u00e9fie la mort.",
    color: "#8B5CF6",
    icon: "\u{1F47B}",
  },
  {
    id: "runique",
    name: "Runique",
    description:
      "Fond\u00e9s sur des sceaux, symboles et inscriptions mystiques. La connaissance est leur pouvoir.",
    color: "#3B82F6",
    icon: "\u{1F52E}",
  },
  {
    id: "anormal",
    name: "Anormal",
    description:
      "Objets d\u00e9fiant les lois naturelles ou magiques. Aucune r\u00e8gle ne s\u2019applique enti\u00e8rement \u00e0 eux.",
    color: "#EF4444",
    icon: "\u26A0",
  },
];

const ARTIFACT_RANKS = [
  {
    rank: "E",
    label: "Commun",
    description:
      "Objet commun l\u00e9g\u00e8rement am\u00e9lior\u00e9. Effets simples et pr\u00e9visibles.",
    color: "#9CA3AF",
  },
  {
    rank: "D",
    label: "Notable",
    description:
      "Objet notable. Effets cibl\u00e9s, usage limit\u00e9 mais fiable.",
    color: "#3B82F6",
  },
  {
    rank: "C",
    label: "Reconnu",
    description: "Artefact reconnu. Effets marquants en combat ou hors combat.",
    color: "#22C55E",
  },
  {
    rank: "B",
    label: "Puissant",
    description:
      "Artefact puissant. Capacit\u00e9s pouvant changer le d\u00e9roulement d\u2019un arc.",
    color: "#A855F7",
  },
  {
    rank: "A",
    label: "Rare",
    description:
      "Artefact rare. Effets proches d\u2019un v\u00e9ritable hax. Conditions d\u2019usage exigeantes.",
    color: "#EF4444",
  },
  {
    rank: "S",
    label: "L\u00e9gendaire",
    description:
      "Artefact l\u00e9gendaire. Impact majeur sur le monde. Unique. Impossible \u00e0 dupliquer.",
    color: "#F59E0B",
  },
];

const CREATION_STEPS = [
  {
    step: 1,
    title: "Concept",
    description:
      "Pr\u00e9sentation du concept de l\u2019artefact et de ses effets envisag\u00e9s.",
  },
  {
    step: 2,
    title: "Mat\u00e9riaux",
    description:
      "V\u00e9rification des mat\u00e9riaux requis et contr\u00f4le de leur provenance.",
  },
  {
    step: 3,
    title: "Coh\u00e9rence",
    description:
      "\u00c9valuation de la coh\u00e9rence narrative et de l\u2019\u00e9quilibrage global.",
  },
  {
    step: 4,
    title: "Validation MJ",
    description:
      "Validation progressive par le MJ, \u00e9tape par \u00e9tape.",
  },
  {
    step: 5,
    title: "Int\u00e9gration",
    description: "Finalisation et int\u00e9gration officielle de l\u2019artefact.",
  },
];

const COUNTERCOUTPS = [
  "\u00c9puisement physique ou mental extr\u00eame",
  "Blessures internes ou externes",
  "Perte temporaire ou permanente de capacit\u00e9s",
  "Corruption du corps ou de l\u2019\u00e2me",
  "Folie, mutations ou instabilit\u00e9 psychique",
  "Destruction partielle ou totale de l\u2019artefact",
  "Mort de l\u2019utilisateur dans les cas les plus extr\u00eames",
];

const EXAMPLES = [
  {
    name: "Miroir de l\u2019\u00c9cho Perdu",
    rank: "B",
    type: "Spirituel",
    effect:
      "Permet \u00e0 l\u2019utilisateur de reproduire une fois la derni\u00e8re capacit\u00e9 adverse utilis\u00e9e contre lui. Usage unique par combat.",
    materials:
      "Fragments d\u2019\u00e2me d\u2019un spectre de rang B, cristal d\u2019\u00e9cho, essence de m\u00e9moire.",
    counterpart:
      "L\u2019utilisateur perd temporairement le souvenir de la capacit\u00e9 qu\u2019il a copi\u00e9e.",
  },
  {
    name: "Lame du Serment Rompu",
    rank: "A",
    type: "Relique",
    effect:
      "Ignore toute forme de d\u00e9fense passive lors d\u2019une frappe si l\u2019utilisateur a pr\u00e9alablement prononc\u00e9 un serment contre sa cible.",
    materials:
      "\u00c2me d\u2019un parjure de rang A, acier des Profondeurs, larme de pacte.",
    counterpart:
      "Chaque usage prolonge d\u2019un rang la dur\u00e9e de r\u00e9cup\u00e9ration du porteur.",
  },
  {
    name: "Sceau de l\u2019Inexistant",
    rank: "S",
    type: "Anormal",
    effect:
      "Efface temporairement l\u2019existence d\u2019une cible de toutes les perceptions pendant 10 secondes. Absolu dans les conditions d\u00e9finies.",
    materials:
      "Core d\u2019un \u00eatre de rang S, concept de n\u00e9ant, fragment de r\u00e9alit\u00e9 alt\u00e9r\u00e9e.",
    counterpart:
      "L\u2019utilisateur cesse d\u2019exister lui-m\u00eame pendant 10 secondes apr\u00e8s usage. Mort d\u00e9finitive si aucun ancrage n\u2019est pr\u00e9par\u00e9.",
  },
];

/* ═══════════════════════════════════════════════
   ENHANCED HELPERS
   ═══════════════════════════════════════════════ */

const RANK_GLOW_MAP: Record<string, string> = {
  E: "#9CA3AF",
  D: "#3B82F6",
  C: "#22C55E",
  B: "#A855F7",
  A: "#EF4444",
  S: "#F59E0B",
};

/** Map artifact rank to TarotCard rank string */
function artifactRankToTarotRank(rank: string): string {
  const map: Record<string, string> = {
    E: "F", D: "D", C: "C", B: "B", A: "A", S: "S",
  };
  return map[rank] || rank;
}

/** Map artifact rank to RarityBanner tier number */
function artifactRankToTier(rank: string): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 {
  const map: Record<string, 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8> = {
    E: 1, D: 2, C: 2, B: 3, A: 4, S: 5,
  };
  return map[rank] || 1;
}

/** Rank numeric power level (0-100) for animated bars */
function rankPowerLevel(rank: string): number {
  const map: Record<string, number> = {
    E: 18, D: 33, C: 50, B: 65, A: 82, S: 97,
  };
  return map[rank] || 10;
}

function getRankColor(rank: string): string {
  return RANK_GLOW_MAP[rank] || "#9CA3AF";
}

function getTypeColor(typeName: string): string {
  const found = ARTIFACT_TYPES.find(
    (t) => t.name.toLowerCase() === typeName.toLowerCase()
  );
  return found?.color || "#D4AF37";
}

function getTypeIcon(typeName: string): string {
  const found = ARTIFACT_TYPES.find(
    (t) => t.name.toLowerCase() === typeName.toLowerCase()
  );
  return found?.icon || "\u2726";
}

function getRankLabel(rank: string): string {
  const found = ARTIFACT_RANKS.find((r) => r.rank === rank);
  return found?.label || rank;
}

/** Generate pseudo-random star dot positions for CSS background */
const STAR_DOTS = Array.from({ length: 60 }, (_, i) => {
  const x = ((i * 37 + 13) % 100);
  const y = ((i * 53 + 7) % 100);
  const size = (i % 3) + 1;
  const opacity = 0.08 + ((i * 17) % 20) / 100;
  return `${x}% ${y}% ${size}px rgba(255,255,255,${opacity})`;
}).join(",");

/** FloatingFrames configuration for artifact types */
const ARTIFACT_TYPE_FRAMES = ARTIFACT_TYPES.map((t, i) => {
  const shapes: ("circle" | "diamond" | "rect" | "arch")[] = [
    "circle", "diamond", "rect", "arch", "diamond",
  ];
  const cols = 5;
  const gap = 140;
  const startX = 40;
  const startY = 80;
  const row = Math.floor(i / cols);
  const col = i % cols;
  return {
    id: `atf-${t.id}`,
    x: startX + col * gap,
    y: startY + row * 160,
    w: 70 + (i % 3) * 15,
    h: 70 + ((i + 1) % 3) * 15,
    shape: shapes[i % shapes.length] as "circle" | "diamond" | "rect" | "arch",
    color: t.color,
    delay: i * 0.25,
    duration: 3 + (i % 4) * 0.5,
    label: t.name,
    isFocal: i === 2,
  };
});

/** Stat bars data for detail view */
const STAT_BARS = [
  { label: "Puissance", key: "power" as const },
  { label: "Raret\u00e9", key: "rarity" as const },
  { label: "Danger", key: "danger" as const },
];

/* ═══════════════════════════════════════════════
   ANIMATED STAT BAR SUB-COMPONENT
   ═══════════════════════════════════════════════ */

function AnimatedStatBar({
  label,
  value,
  color,
  delay = 0,
}: {
  label: string;
  value: number;
  color: string;
  delay?: number;
}) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!barRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      barRef.current.style.width = `${value}%`;
      return;
    }
    gsap.fromTo(
      barRef.current,
      { width: "0%" },
      { width: `${value}%`, duration: 0.8, ease: "power2.out", delay }
    );
  }, [value, delay]);

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[0.5rem] tracking-[0.15em] uppercase text-[var(--text-tertiary)] w-20 text-right flex-shrink-0">
        {label}
      </span>
      <div className="flex-1 h-2 rounded-full overflow-hidden bg-white/5">
        <div
          ref={barRef}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color}60, ${color})`,
            boxShadow: `0 0 8px ${color}40`,
          }}
        />
      </div>
      <span
        className="font-mono text-[0.5rem] w-8 text-right flex-shrink-0"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════ */

export default function ArtefactsPage() {
  const { navigate } = useNavigation();
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const legendRef = useRef<HTMLDivElement>(null);

  const [activeType, setActiveType] = useState<string | null>(null);
  const [activeRarity, setActiveRarity] = useState<string | null>(null);
  const [selectedArtifact, setSelectedArtifact] =
    useState<(typeof EXAMPLES)[number] | null>(null);
  /* ── Reduced motion check (useSyncExternalStore avoids setState-in-effect) ── */
  const reducedMotion = useSyncExternalStore(
    (callback) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    () =>
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false,
    () => false
  );

  /* ── Filtered artifacts ── */
  const filteredArtifacts = useMemo(() => {
    let result = EXAMPLES;
    if (activeType) {
      result = result.filter(
        (ex) => ex.type.toLowerCase() === activeType
      );
    }
    if (activeRarity) {
      result = result.filter(
        (ex) => ex.rank === activeRarity
      );
    }
    return result;
  }, [activeType, activeRarity]);

  /* ── Rarity counts for legend ── */
  const rarityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ARTIFACT_RANKS.forEach((r) => {
      counts[r.rank] = 0;
    });
    EXAMPLES.forEach((ex) => {
      if (counts[ex.rank] !== undefined) counts[ex.rank]++;
    });
    return counts;
  }, []);

  /* ── Derived rarity tier for RarityBanner ── */
  const activeRarityTier = useMemo(() => {
    if (!activeRarity) return null;
    return artifactRankToTier(activeRarity);
  }, [activeRarity]);

  /* ── Related artifacts (same type, different from selected) ── */
  const relatedArtifacts = useMemo(() => {
    if (!selectedArtifact) return [];
    return EXAMPLES.filter(
      (ex) =>
        ex.name !== selectedArtifact.name &&
        ex.type === selectedArtifact.type
    );
  }, [selectedArtifact]);

  /* ── GSAP: Title + Filter bar + Legend (once) ── */
  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      // Title reveal
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { y: 40, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.2,
          }
        );
      }

      // Filter buttons stagger
      if (filterBarRef.current) {
        const buttons =
          filterBarRef.current.querySelectorAll("[data-filter-btn]");
        gsap.fromTo(
          buttons,
          { y: 24, opacity: 0, scale: 0.92 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.07,
            ease: "power2.out",
            scrollTrigger: {
              trigger: filterBarRef.current,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // Legend stagger
      if (legendRef.current) {
        const items =
          legendRef.current.querySelectorAll("[data-legend-item]");
        gsap.fromTo(
          items,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: legendRef.current,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, containerRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  /* ── GSAP: Card grid stagger (re-runs on filter change) ── */
  useEffect(() => {
    if (!gridRef.current || reducedMotion) return;
    const cards = gridRef.current.querySelectorAll("[data-artifact-card]");
    if (cards.length === 0) return;
    gsap.fromTo(
      cards,
      { y: 40, opacity: 0, scale: 0.94 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
      }
    );
  }, [filteredArtifacts, reducedMotion]);

  /* ── GSAP: Detail panel open animation ── */
  useEffect(() => {
    const el = detailRef.current;
    if (!el || !selectedArtifact) return;

    if (reducedMotion) {
      el.style.height = "auto";
      el.style.opacity = "1";
      el.style.overflow = "visible";
      return;
    }

    el.style.overflow = "hidden";
    el.style.display = "block";
    // Measure target height
    el.style.height = "auto";
    const targetH = el.scrollHeight;
    gsap.fromTo(
      el,
      { height: 0, opacity: 0 },
      {
        height: targetH,
        opacity: 1,
        duration: 0.55,
        ease: "power2.out",
        onComplete: () => {
          if (el) {
            el.style.height = "auto";
            el.style.overflow = "visible";
          }
        },
      }
    );
  }, [selectedArtifact, reducedMotion]);

  /* ── Close detail with animation ── */
  const closeDetail = useCallback(() => {
    const el = detailRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.height = "0";
      el.style.opacity = "0";
      el.style.overflow = "hidden";
      return;
    }

    const h = el.scrollHeight;
    el.style.overflow = "hidden";
    gsap.to(el, {
      height: 0,
      opacity: 0,
      duration: 0.35,
      ease: "power2.in",
    });
  }, [reducedMotion]);

  /* ── Card click handler ── */
  const handleCardClick = useCallback(
    (artifact: (typeof EXAMPLES)[number]) => {
      if (selectedArtifact?.name === artifact.name) {
        // Deselect
        closeDetail();
        setSelectedArtifact(null);
      } else if (selectedArtifact) {
        // Switch: animate close, then open new
        const el = detailRef.current;
        if (el) {
          el.style.overflow = "hidden";
          gsap.to(el, {
            height: 0,
            opacity: 0,
            duration: 0.25,
            ease: "power2.in",
            onComplete: () => setSelectedArtifact(artifact),
          });
        } else {
          setSelectedArtifact(artifact);
        }
      } else {
        // Open
        setSelectedArtifact(artifact);
      }
    },
    [selectedArtifact, closeDetail]
  );

  /* ── Derived: selected artifact colors ── */
  const selRankColor = selectedArtifact
    ? getRankColor(selectedArtifact.rank)
    : "#D4AF37";
  const selTypeColor = selectedArtifact
    ? getTypeColor(selectedArtifact.type)
    : "#D4AF37";
  const selRankLabel = selectedArtifact
    ? getRankLabel(selectedArtifact.rank)
    : "";

  return (
    <div ref={containerRef} className="relative">
      {/* ═══════════════════════════════════════════
          NOISE TEXTURE OVERLAY
          ═══════════════════════════════════════════ */}
      <div
        className="fixed inset-0 pointer-events-none z-50"
        style={{
          opacity: 0.025,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "128px",
        }}
        aria-hidden="true"
      />

      {/* ═══════════════════════════════════════════
          STAR DOTS BACKGROUND
          ═══════════════════════════════════════════ */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)`,
          backgroundSize: STAR_DOTS.split(",").map(() => "auto").join(", "),
          backgroundPosition: STAR_DOTS,
          opacity: 0.6,
        }}
        aria-hidden="true"
      />

      {/* ═══════════════════════════════════════════
          1. DEPTH BANNER — HERO (cosmic purple)
          ═══════════════════════════════════════════ */}
      <DepthBanner
        gradient="linear-gradient(135deg, #0A0A0F 0%, #1a0e3a 50%, #0a1128 100%)"
        particlePreset="magic"
        particleColor="#a78bfa"
        height="320px"
      >
        <div ref={titleRef} className="text-center px-6 max-w-3xl">
          <div className="flex items-center justify-center gap-5 mb-5">
            <FourPointStar size={14} color="#a78bfa" />
            <span className="font-mono text-[0.6rem] tracking-[0.35em] uppercase text-purple-300/60">
              Syst&egrave;me de Cr&eacute;ation
            </span>
            <FourPointStar size={14} color="#a78bfa" />
          </div>

          <MagicGlow color="#a78bfa" intensity="high" size="lg">
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-[0.12em] text-engraved text-white mb-5">
              ARTEFACTS &amp; RELIQUES
            </h1>
          </MagicGlow>

          <p className="font-body text-sm sm:text-base text-white/50 leading-relaxed max-w-2xl mx-auto">
            Les donjons rec&egrave;lent des mat&eacute;riaux d&apos;exception
            qui, forg&eacute;s par des mains expertes, deviennent des artefacts
            l&eacute;gendaires. Chaque objet porte en lui le poids de son
            cr&eacute;ation &mdash; et le prix de sa puissance.
          </p>

          <div className="flex items-center justify-center gap-3 sm:gap-4 mt-8">
            <span className="font-display text-[0.6rem] sm:text-xs tracking-[0.12em] uppercase text-white/40 border border-white/10 rounded-sm px-3 py-1.5 bg-white/5">
              Donjons
            </span>
            <ChevronRight size={14} className="text-purple-400/40 flex-shrink-0" />
            <button
              onClick={() => navigate("bestiary")}
              className="font-display text-[0.6rem] sm:text-xs tracking-[0.12em] uppercase text-purple-300 border border-purple-400/30 rounded-sm px-3 py-1.5 bg-purple-400/10 hover:bg-purple-400/20 transition-colors"
            >
              Bestiaire
            </button>
            <ChevronRight size={14} className="text-purple-400/40 flex-shrink-0" />
            <span className="font-display text-[0.6rem] sm:text-xs tracking-[0.12em] uppercase text-white/40 border border-white/10 rounded-sm px-3 py-1.5 bg-white/5">
              Artefacts
            </span>
          </div>
        </div>
      </DepthBanner>

      {/* ═══════════════════════════════════════════
          1.5 FLOATING FRAMES SECTION
          ═══════════════════════════════════════════ */}
      <section className="relative z-10 -mt-4 mb-8 sm:mb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <FloatingFrames
            frames={ARTIFACT_TYPE_FRAMES}
            canvasWidth={800}
            canvasHeight={320}
            glowColor="#a78bfa"
            className="w-full"
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2. TYPE FILTER BAR (enhanced with glowing borders)
          ═══════════════════════════════════════════ */}
      <section className="relative z-10 mb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={filterBarRef}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"
          >
            {/* Type filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none flex-1" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
              {/* "Tous" button */}
              <button
                data-filter-btn
                onClick={() => { setActiveType(null); setActiveRarity(null); }}
                className={`flex-shrink-0 flex items-center gap-2 font-display text-[0.6rem] sm:text-xs tracking-[0.12em] uppercase px-4 py-2.5 rounded-sm border transition-all duration-300 ${
                  activeType === null && activeRarity === null
                    ? "border-purple-400/50 text-purple-300 bg-purple-400/10 shadow-[0_0_20px_rgba(167,139,250,0.25)]"
                    : "border-[var(--border-secondary)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-purple-500/30"
                }`}
              >
                <Sparkles size={13} />
                Tous
              </button>

              {/* Type buttons — each with its own glowing border color */}
              {ARTIFACT_TYPES.map((t) => {
                const isActive = activeType === t.id;
                return (
                  <button
                    key={t.id}
                    data-filter-btn
                    onClick={() => {
                      setActiveType(isActive ? null : t.id);
                      setActiveRarity(null);
                    }}
                    className={`flex-shrink-0 flex items-center gap-2 font-display text-[0.6rem] sm:text-xs tracking-[0.12em] uppercase px-4 py-2.5 rounded-sm border transition-all duration-300 ${
                      isActive
                        ? ""
                        : "border-[var(--border-secondary)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-accent)]"
                    }`}
                    style={isActive ? {
                      borderColor: t.color + "70",
                      color: t.color,
                      backgroundColor: t.color + "12",
                      boxShadow: `0 0 16px ${t.color}30, 0 0 32px ${t.color}15, inset 0 0 12px ${t.color}08`,
                    } : undefined}
                  >
                    <span className="text-base">{t.icon}</span>
                    {t.name}
                  </button>
                );
              })}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px h-8 bg-[var(--border-secondary)] flex-shrink-0" />

            {/* Rarity filter chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
              {ARTIFACT_RANKS.map((r) => {
                const isActive = activeRarity === r.rank;
                return (
                  <button
                    key={r.rank}
                    data-filter-btn
                    onClick={() => {
                      setActiveRarity(isActive ? null : r.rank);
                    }}
                    className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-display text-xs font-bold transition-all duration-300 ${
                      isActive ? "scale-110" : "hover:scale-105"
                    }`}
                    style={isActive ? {
                      borderColor: r.color,
                      backgroundColor: r.color + "20",
                      color: r.color,
                      boxShadow: `0 0 14px ${r.color}50, 0 0 28px ${r.color}25`,
                    } : {
                      borderColor: r.color + "30",
                      color: r.color + "70",
                      backgroundColor: "transparent",
                    }}
                    title={r.label}
                  >
                    {r.rank}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2.5 RARITY BANNER (shown when rarity is filtered)
          ═══════════════════════════════════════════ */}
      {activeRarityTier && (
        <section className="relative z-10 mb-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <RarityBanner tier={activeRarityTier} height={80} showMedallion={false}>
              <div className="flex items-center gap-3">
                <span
                  className="font-display text-sm sm:text-base tracking-[0.12em] uppercase"
                  style={{ color: getRankColor(activeRarity) }}
                >
                  Rang {activeRarity} &mdash; {getRankLabel(activeRarity)}
                </span>
                <button
                  onClick={() => setActiveRarity(null)}
                  className="ml-2 p-1 rounded-sm border border-white/10 text-white/40 hover:text-white/70 hover:border-white/30 transition-colors"
                  aria-label="Retirer le filtre de raret\u00e9"
                >
                  <X size={12} />
                </button>
              </div>
            </RarityBanner>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          3. ARTIFACT GRID (TarotCard cards)
          ═══════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 relative">
        {/* Rarity-specific particle overlay for legendary/mythic artifacts in view */}
        {filteredArtifacts.some((a) => a.rank === "S") && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
            <FloatingParticles
              preset="embers"
              color="#F59E0B"
              count={15}
              className="opacity-60"
            />
          </div>
        )}

        {filteredArtifacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <FourPointStar size={32} color="var(--gold-dim)" />
            <p className="font-body text-sm text-[var(--text-tertiary)]">
              Aucun artefact de ce type dans les exemples.
            </p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="flex flex-wrap justify-center gap-5 sm:gap-6"
          >
            {filteredArtifacts.map((artifact, idx) => {
              const glowCol = getRankColor(artifact.rank);
              const tarotRank = artifactRankToTarotRank(artifact.rank);
              const typeCol = getTypeColor(artifact.type);
              const typeIcn = getTypeIcon(artifact.type);
              const isSelected =
                selectedArtifact?.name === artifact.name;

              return (
                <div
                  key={artifact.name}
                  data-artifact-card
                  className="relative"
                  style={{ animationDelay: `${idx * 0.15}s` }}
                >
                  {/* Rarity particle aura for S-rank */}
                  {artifact.rank === "S" && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg" style={{ zIndex: 5 }}>
                      <FloatingParticles
                        preset="embers"
                        color="#F59E0B"
                        count={8}
                      />
                    </div>
                  )}

                  <TarotCard
                    title={artifact.name}
                    subtitle={`${artifact.type} \u2014 ${getRankLabel(artifact.rank)}`}
                    glowColor={glowCol}
                    rank={tarotRank}
                    width={280}
                    height={400}
                    revealed={true}
                    onClick={() => handleCardClick(artifact)}
                  >
                    {/* Inner card content: icon + effect excerpt */}
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6">
                      {/* Glowing core icon */}
                      <div
                        className="relative w-20 h-20 flex items-center justify-center rounded-full"
                        style={{
                          background: `radial-gradient(circle, ${glowCol}25, ${glowCol}08 50%, transparent 70%)`,
                          boxShadow: `0 0 30px ${glowCol}30, 0 0 60px ${glowCol}15`,
                        }}
                      >
                        <span className="text-4xl select-none">
                          {typeIcn}
                        </span>
                        {/* Rotating ring for S rank */}
                        {artifact.rank === "S" && (
                          <div
                            className="absolute inset-[-4px] rounded-full border border-amber-400/20 animate-[spin_12s_linear_infinite]"
                          />
                        )}
                      </div>

                      {/* Effect excerpt */}
                      <p className="font-body text-xs text-center leading-relaxed line-clamp-3 px-2" style={{ color: `${glowCol}aa` }}>
                        {artifact.effect}
                      </p>

                      {/* Type badge */}
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className="font-display text-[0.5rem] tracking-[0.12em] uppercase px-2 py-0.5 rounded-sm border"
                          style={{
                            borderColor: typeCol + "50",
                            color: typeCol + "cc",
                            backgroundColor: typeCol + "0a",
                          }}
                        >
                          {artifact.type}
                        </span>
                      </div>

                      {/* View hint */}
                      <div className="flex items-center gap-1.5 mt-2 opacity-40">
                        <Eye size={10} style={{ color: glowCol }} />
                        <span
                          className="font-mono text-[0.45rem] tracking-[0.15em] uppercase"
                          style={{ color: glowCol }}
                        >
                          {isSelected ? "S\u00e9lectionn\u00e9" : "D\u00e9tails"}
                        </span>
                      </div>
                    </div>
                  </TarotCard>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════
          4. SELECTED ARTIFACT DETAIL (enhanced with animated bars + related)
          ═══════════════════════════════════════════ */}
      <div
        ref={detailRef}
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-12"
        style={{ height: 0, opacity: 0, overflow: "hidden" }}
      >
        {selectedArtifact && (
          <OrnateFrame
            variant="royal"
            color={selRankColor}
            glow
            className="relative"
          >
            {/* Subtle glow backdrop */}
            <div
              className="absolute inset-0 rounded-sm pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at 50% 20%, ${selRankColor}08, transparent 65%)`,
              }}
            />

            {/* Rarity particle aura for S-rank detail */}
            {selectedArtifact.rank === "S" && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-sm" style={{ zIndex: 5 }}>
                <FloatingParticles
                  preset="embers"
                  color="#F59E0B"
                  count={12}
                />
              </div>
            )}

            <div className="relative z-10">
              {/* Close button */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Star size={14} style={{ color: selRankColor }} />
                  <span
                    className="font-mono text-[0.55rem] tracking-[0.2em] uppercase"
                    style={{ color: selRankColor }}
                  >
                    Fiche d&apos;Artefact
                  </span>
                </div>
                <button
                  onClick={() => {
                    closeDetail();
                    setSelectedArtifact(null);
                  }}
                  className="p-1.5 rounded-sm border border-[var(--border-secondary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors"
                  aria-label="Fermer les d\u00e9tails"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Header: Icon + Name + Badges */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
                <div
                  className="flex-shrink-0 w-14 h-14 flex items-center justify-center rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${selTypeColor}20, transparent 70%)`,
                    boxShadow: `0 0 20px ${selRankColor}20`,
                  }}
                >
                  <span className="text-2xl select-none">
                    {getTypeIcon(selectedArtifact.type)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-xl sm:text-2xl tracking-[0.08em] text-engraved text-[var(--text-primary)] mb-2">
                    {selectedArtifact.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 font-display text-[0.6rem] tracking-[0.12em] uppercase px-2.5 py-1 rounded-sm border"
                      style={{
                        borderColor: selRankColor + "70",
                        color: selRankColor,
                        backgroundColor: selRankColor + "12",
                        boxShadow: `0 0 8px ${selRankColor}15`,
                      }}
                    >
                      {selectedArtifact.rank === "S" && (
                        <Zap size={10} />
                      )}
                      Rang {selectedArtifact.rank} &mdash; {selRankLabel}
                    </span>
                    <span
                      className="font-display text-[0.6rem] tracking-[0.12em] uppercase px-2.5 py-1 rounded-sm border"
                      style={{
                        borderColor: selTypeColor + "60",
                        color: selTypeColor,
                        backgroundColor: selTypeColor + "10",
                      }}
                    >
                      {selectedArtifact.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Animated Stat Bars ── */}
              <div
                className="rounded-sm border p-4 mb-6"
                style={{
                  borderColor: selRankColor + "20",
                  background: `linear-gradient(135deg, ${selRankColor}06, transparent)`,
                }}
              >
                <div className="flex flex-col gap-3">
                  <AnimatedStatBar
                    label="Puissance"
                    value={rankPowerLevel(selectedArtifact.rank)}
                    color={selRankColor}
                    delay={0.1}
                  />
                  <AnimatedStatBar
                    label="Raret\u00e9"
                    value={rankPowerLevel(selectedArtifact.rank) + 5}
                    color={selTypeColor}
                    delay={0.25}
                  />
                  <AnimatedStatBar
                    label="Danger"
                    value={Math.min(100, rankPowerLevel(selectedArtifact.rank) + 12)}
                    color="#EF4444"
                    delay={0.4}
                  />
                </div>
              </div>

              {/* Divider */}
              <div
                className="h-px w-full mb-6"
                style={{
                  background: `linear-gradient(90deg, transparent, ${selRankColor}40, transparent)`,
                }}
              />

              {/* Info rows */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-6">
                {/* Effect */}
                <div
                  className="rounded-sm border overflow-hidden"
                  style={{ borderColor: selRankColor + "25" }}
                >
                  <div
                    className="px-3.5 py-2"
                    style={{
                      background: `linear-gradient(135deg, ${selRankColor}12, transparent)`,
                    }}
                  >
                    <span className="font-mono text-[0.55rem] tracking-[0.15em] uppercase text-[var(--text-tertiary)]">
                      Effet
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <p className="font-body text-sm text-[var(--text-secondary)] leading-relaxed">
                      {selectedArtifact.effect}
                    </p>
                  </div>
                </div>

                {/* Materials */}
                <div className="rounded-sm border overflow-hidden border-[var(--border-secondary)]">
                  <div className="px-3.5 py-2 bg-[var(--surface-secondary)]/60">
                    <span className="font-mono text-[0.55rem] tracking-[0.15em] uppercase text-[var(--text-tertiary)]">
                      Mat&eacute;riaux
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <p className="font-body text-sm text-[var(--text-tertiary)] leading-relaxed">
                      {selectedArtifact.materials}
                    </p>
                  </div>
                </div>

                {/* Counterpart (danger) */}
                <div
                  className="rounded-sm border overflow-hidden"
                  style={{ borderColor: "#EF444430" }}
                >
                  <div className="px-3.5 py-2 bg-red-950/40">
                    <span className="font-mono text-[0.55rem] tracking-[0.15em] uppercase text-red-400/80">
                      <Skull
                        size={10}
                        className="inline mr-1 -mt-0.5"
                      />
                      Contrecoup
                    </span>
                  </div>
                  <div className="px-3.5 py-3 bg-red-950/10">
                    <p className="font-body text-sm text-red-300/70 leading-relaxed">
                      {selectedArtifact.counterpart}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rank description */}
              <div
                className="rounded-sm border p-4 mb-6"
                style={{
                  borderColor: selRankColor + "20",
                  background: `linear-gradient(135deg, ${selRankColor}08, transparent)`,
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={14} style={{ color: selRankColor }} />
                  <span
                    className="font-display text-[0.6rem] tracking-[0.12em] uppercase"
                    style={{ color: selRankColor }}
                  >
                    Rang {selectedArtifact.rank} &mdash; {selRankLabel}
                  </span>
                </div>
                <p className="font-body text-sm text-[var(--text-secondary)] leading-relaxed">
                  {ARTIFACT_RANKS.find(
                    (r) => r.rank === selectedArtifact.rank
                  )?.description || ""}
                </p>
              </div>

              {/* ── Related Artifacts (small ParallaxCards) ── */}
              {relatedArtifacts.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FourPointStar size={10} color={selTypeColor} />
                    <span
                      className="font-mono text-[0.55rem] tracking-[0.15em] uppercase"
                      style={{ color: selTypeColor }}
                    >
                      Artefacts li&eacute;s
                    </span>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                    {relatedArtifacts.map((rel) => {
                      const relGlow = getRankColor(rel.rank);
                      return (
                        <div
                          key={rel.name}
                          className="flex-shrink-0 cursor-pointer"
                          onClick={() => handleCardClick(rel)}
                        >
                          <ParallaxCard
                            glowColor={relGlow}
                            intensity={0.8}
                            depth={10}
                            className="w-52"
                          >
                            <div className="p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-base">{getTypeIcon(rel.type)}</span>
                                <span
                                  className="font-display text-[0.55rem] tracking-[0.06em] text-[var(--text-primary)] truncate"
                                >
                                  {rel.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="font-display text-[0.45rem] tracking-[0.1em] uppercase px-1.5 py-0.5 rounded-sm border"
                                  style={{
                                    borderColor: relGlow + "50",
                                    color: relGlow,
                                    backgroundColor: relGlow + "0a",
                                  }}
                                >
                                  {rel.rank}
                                </span>
                                <span
                                  className="font-display text-[0.45rem] tracking-[0.1em] uppercase px-1.5 py-0.5 rounded-sm border"
                                  style={{
                                    borderColor: selTypeColor + "40",
                                    color: selTypeColor + "aa",
                                  }}
                                >
                                  {rel.type}
                                </span>
                              </div>
                            </div>
                          </ParallaxCard>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </OrnateFrame>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          5. RARITY LEGEND
          ═══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <SectionSeparator />
        <div className="pt-8 sm:pt-12">
          <div className="text-center mb-6">
            <h2 className="font-display text-lg sm:text-xl tracking-[0.1em] text-engraved text-[var(--text-primary)] mb-2">
              &Eacute;chelle de Raret&eacute;
            </h2>
            <p className="font-body text-sm text-[var(--text-tertiary)]">
              Du commun au l&eacute;gendaire, chaque rang d&eacute;termine la
              port&eacute;e et les risques li&eacute;s &agrave; un artefact.
            </p>
          </div>

          <div
            ref={legendRef}
            className="flex flex-wrap items-stretch justify-center gap-3 sm:gap-4"
          >
            {ARTIFACT_RANKS.map((r) => (
              <div
                key={r.rank}
                data-legend-item
                className="flex items-center gap-2.5 px-4 py-3 rounded-sm border transition-all duration-300 hover:scale-[1.03] min-w-[140px] cursor-pointer"
                style={{
                  borderColor: r.color + "35",
                  background: `linear-gradient(135deg, ${r.color}08, transparent)`,
                  boxShadow: `0 0 12px ${r.color}10`,
                }}
                onClick={() => {
                  setActiveRarity(activeRarity === r.rank ? null : r.rank);
                  setActiveType(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {/* Rank circle */}
                <div
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2"
                  style={{
                    borderColor: r.color,
                    backgroundColor: r.color + "15",
                    boxShadow:
                      r.rank === "S"
                        ? `0 0 12px ${r.color}40, 0 0 24px ${r.color}20`
                        : `0 0 6px ${r.color}15`,
                  }}
                >
                  <span
                    className="font-display text-xs font-bold"
                    style={{ color: r.color }}
                  >
                    {r.rank}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span
                    className="font-display text-[0.6rem] tracking-[0.1em] uppercase leading-tight"
                    style={{ color: r.color }}
                  >
                    {r.label}
                  </span>
                  <span className="font-mono text-[0.5rem] text-[var(--text-tertiary)] mt-0.5">
                    {rarityCounts[r.rank] || 0} artefact
                    {(rarityCounts[r.rank] || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          BONUS: ARTEFACTS ABSOLUS (dramatic section)
          ═══════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <SectionSeparator />
        <div className="pt-8 sm:pt-12">
          <div className="relative border border-red-900/50 rounded-sm overflow-hidden">
            {/* Red glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 0%, rgba(220,38,38,0.08) 0%, transparent 60%)",
              }}
            />
            <div
              className="h-px w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(220,38,38,0.5), transparent)",
              }}
            />

            <div className="relative z-10 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-2">
                <Skull size={20} className="text-red-400" />
                <h2 className="font-display text-xl sm:text-2xl tracking-[0.1em] uppercase text-red-400 text-engraved">
                  Artefacts Absolus
                </h2>
              </div>
              <p className="font-body text-sm text-red-300/60 leading-relaxed mb-6">
                Certains artefacts poss&egrave;dent des effets qualifi&eacute;s
                d&apos;{" "}
                <span className="text-red-400 font-semibold">absolus</span>{" "}
                &mdash; des capacit&eacute;s qui ne laissent aucune place &agrave;
                l&apos;esquive, &agrave; la r&eacute;sistance ou &agrave; la
                n&eacute;gociation.
              </p>

              {/* Principle box */}
              <div className="border border-red-800/40 bg-red-950/30 rounded-sm p-4 mb-6">
                <p className="font-display text-[0.7rem] tracking-[0.1em] uppercase text-red-300/80 mb-2">
                  Principe Fondamental
                </p>
                <p className="font-body text-base sm:text-lg text-red-200/90 leading-relaxed italic">
                  &laquo; Plus un pouvoir est absolu, plus sa contrepartie sera
                  cruelle et significative. &raquo;
                </p>
              </div>

              {/* Two columns: effects & counterparts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="font-display text-[0.65rem] tracking-[0.12em] uppercase text-red-400/70 mb-3">
                    Exemples d&apos;Effets Absolus
                  </p>
                  <div className="space-y-2">
                    {[
                      "Suppression temporaire de l\u2019existence d\u2019une cible",
                      "Copie absolue d\u2019une capacit\u00e9 utilis\u00e9e",
                      "Ignorance totale de toute d\u00e9fense passive",
                      "Alt\u00e9ration irr\u00e9versible du concept d\u2019une entit\u00e9",
                    ].map((e, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 text-sm font-body text-red-300/60"
                      >
                        <span className="text-red-500/60 text-xs mt-1">
                          &#x25C8;
                        </span>
                        {e}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-display text-[0.65rem] tracking-[0.12em] uppercase text-red-400/70 mb-3">
                    Contreparties Possibles
                  </p>
                  <div className="space-y-2">
                    {[
                      "Perte permanente de souvenirs ou d\u2019identit\u00e9",
                      "Mort d\u00e9finitive de l\u2019utilisateur sans r\u00e9surrection",
                      "Corruption irr\u00e9versible de l\u2019\u00e2me",
                      "Effacement de l\u2019utilisateur de la r\u00e9alit\u00e9",
                    ].map((c, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 border border-red-800/30 bg-red-950/20 rounded-sm p-2.5"
                      >
                        <span className="text-red-500 text-xs mt-0.5 flex-shrink-0">
                          &#x2716;
                        </span>
                        <span className="font-body text-sm text-red-300/70">
                          {c}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div
              className="h-px w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(220,38,38,0.5), transparent)",
              }}
            />
          </div>
        </div>
      </section>

      {/* Bottom spacer */}
      <div className="h-8" />
    </div>
  );
}