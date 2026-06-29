"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, Filter, Eye, EyeOff, X, ChevronDown, Check } from "lucide-react";
import { useNavigation } from "@/store/navigationStore";
import { BESTIARY_DATA, BESTIARY_CATEGORIES, BESTIARY_THREAT_RANKS, type BestiaryEntry } from "@/data/bestiary";
import { RACE_DATA } from "@/data/races";
import { FourPointStar, SectionSeparator } from "@/components/shared/Ornaments";
import {
  FloatingParticles,
  DepthBanner,
  RuneCircle,
  RarityBanner,
  MagicGlow,
  AnimatedBorder,
  HolographicHover,
  GlassPanel,
  CrystalStat,
  PremiumBadge,
  DynamicAura,
} from "@/components/vfx";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ── Collection persistence ── */
function useCollection() {
  const [viewed, setViewed] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try { const s = localStorage.getItem("ascension-bestiary-viewed"); if (s) return new Set(JSON.parse(s)); } catch {}
    return new Set();
  });
  const markViewed = useCallback((id: string) => { setViewed(prev => { const n = new Set(prev); n.add(id); try { localStorage.setItem("ascension-bestiary-viewed", JSON.stringify([...n])); } catch {}; return n; }); }, []);
  return { viewed, markViewed };
}

/* ── Color maps ── */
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

function rankToBorderMode(rank: string | null | undefined): "energy" | "rotate" | "breathe" | "pulse" {
  if (!rank) return "pulse";
  if (rank === "EX" || rank === "S+") return "energy";
  if (rank === "S" || rank === "A") return "rotate";
  if (rank === "B" || rank === "C" || rank === "D") return "breathe";
  return "pulse";
}

const CAT_COLORS: Record<string, string> = {
  "Race Jouable": "#D4AF37",
  "Créature": "#22C55E",
  "Entité Cosmique": "#E879A8",
  "Esprit": "#06B6D4",
  "Monstre de Donjon": "#F97316",
  "Légende": "#A855F7",
};

/* ── Completion tier mapping ── */
function getCompletionTier(pct: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 {
  if (pct >= 90) return 8;
  if (pct >= 70) return 7;
  if (pct >= 55) return 6;
  if (pct >= 40) return 5;
  if (pct >= 25) return 4;
  if (pct >= 15) return 3;
  if (pct >= 5) return 2;
  return 1;
}

const COMPLETION_TIER_NAMES: Record<number, string> = {
  1: "Novice", 2: "Explorateur", 3: "Chasseur", 4: "Expert",
  5: "Maître", 6: "Grand Maître", 7: "Légende", 8: "Mythe Vivant",
};

const COMPLETION_TIER_COLORS: Record<number, string> = {
  1: "#78716C", 2: "#9CA3AF", 3: "#3B82F6", 4: "#22C55E",
  5: "#A855F7", 6: "#EF4444", 7: "#F59E0B", 8: "#E879A8",
};

/* ── Mini canvas particle overlay for creature cards (rank-reactive) ── */
function CardParticleOverlay({ rank }: { rank: string | null | undefined }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rarity = rankToRarity(rank);
  const color = RARITY_PALETTE[rarity];

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const r = cv.parentElement!.getBoundingClientRect();
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      cv.style.width = `${r.width}px`;
      cv.style.height = `${r.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(cv.parentElement!);

    const count = rarity >= 5 ? 10 : rarity >= 3 ? 6 : 4;
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * 400, y: Math.random() * 500,
      vx: (Math.random() - 0.5) * 0.15, vy: -(Math.random() * 0.15 + 0.05),
      s: 1 + Math.random() * 1.5, o: 0.15 + Math.random() * 0.3,
      life: Math.random() * 200, max: 150 + Math.random() * 200,
    }));

    let raf: number;
    const draw = () => {
      const w = cv.width / dpr, h = cv.height / dpr;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.life++;
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;
        let a = p.o;
        const r = p.life / p.max;
        if (r < 0.15) a *= r / 0.15;
        if (r > 0.75) a *= (1 - r) / 0.25;
        if (p.life > p.max) { p.life = 0; p.y = h + 5; p.x = Math.random() * w; }
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, 6.28);
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); };
  }, [color, rarity]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-20" aria-hidden="true" />;
}

/* ── Main Component ── */
export default function BestiaryPage() {
  const { navigate } = useNavigation();
  const { viewed, markViewed } = useCollection();
  const gridRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [rankFilter, setRankFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [showViewed, setShowViewed] = useState(false);

  const filtered = useMemo(() => {
    return BESTIARY_DATA.filter(e => {
      if (catFilter !== "all" && e.category !== catFilter) return false;
      if (rankFilter !== "all" && e.threatRank !== rankFilter) return false;
      if (showViewed && !viewed.has(e.id)) return false;
      if (search) { const q = search.toLowerCase(); return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q); }
      return true;
    });
  }, [catFilter, rankFilter, search, showViewed, viewed]);

  const viewedCount = viewed.size, totalCount = BESTIARY_DATA.length;
  const completionPct = totalCount > 0 ? (viewedCount / totalCount) * 100 : 0;
  const compTier = getCompletionTier(completionPct);

  /* GSAP entrance */
  useEffect(() => {
    if (!gridRef.current) return;
    const prefers = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefers) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".beast-card", { y: 40, opacity: 0, scale: 0.95 }, {
        y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.06, ease: "power2.out",
        scrollTrigger: { trigger: ".beast-grid", start: "top 85%", toggleActions: "play none none reverse" },
      });
      gsap.fromTo(".progress-section", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: 0.3 });
      gsap.fromTo(".filter-section", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", delay: 0.5 });
    }, gridRef);
    return () => ctx.revert();
  }, [filtered.length]);

  const handleClick = (e: BestiaryEntry) => { markViewed(e.id); navigate("bestiary-detail", { id: e.id, name: e.name }); };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Hero Banner with DynamicAura ── */}
      <div className="relative">
        <DynamicAura mode="infernal" color="#8B1A1A" intensity={0.5} size={400} className="z-0" />
        <DepthBanner
          gradient="linear-gradient(135deg, #050508 0%, #1A0505 30%, #2A0A0A 55%, #0D0303 80%, #050508 100%)"
          particlePreset="runes"
          particleColor="#8B1A1A"
          height="300px"
        >
          <div className="text-center z-10">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--ornament-color)]" />
              <MagicGlow color="#8B1A1A" intensity="low" size="sm" pulse>
                <FourPointStar size={18} color="#E879A8" />
              </MagicGlow>
              <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--ornament-color)]" />
            </div>
            <h1
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] text-engraved"
              style={{ color: "var(--text-primary)" }}
            >
              BESTIAIRE
            </h1>
            <p className="font-body text-sm text-[var(--text-tertiary)] mt-2 max-w-xl mx-auto leading-relaxed">
              Encyclopédie des créatures et entités d&apos;Ascension
            </p>
            <div className="mt-3 flex items-center justify-center gap-4">
              <span className="font-mono text-[0.6rem] tracking-widest uppercase" style={{ color: "#8B1A1A" }}>
                {totalCount} entrées répertoriées
              </span>
            </div>
          </div>
        </DepthBanner>
      </div>

      {/* ── Collection Progress Bar wrapped in GlassPanel + PremiumBadge ── */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-6 relative z-10 progress-section">
        <GlassPanel
          accentColor={COMPLETION_TIER_COLORS[compTier] || "#D4AF37"}
          blur={12}
          engraved={true}
          holographic={false}
          radius={8}
        >
          <RarityBanner tier={getCompletionTier(completionPct)} height={64} showMedallion={false}>
            <div className="w-full pr-6 py-2">
              <div className="flex items-center gap-3">
                <Eye size={14} style={{ color: "var(--gold)" }} className="flex-shrink-0" />
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.5)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{
                      width: `${completionPct}%`,
                      background: `linear-gradient(90deg, var(--gold) 0%, ${completionPct > 50 ? "#F59E0B" : "var(--gold)"} 100%)`,
                      boxShadow: "0 0 8px rgba(212, 175, 55, 0.4)",
                    }}
                  />
                </div>
                <span className="font-mono text-xs whitespace-nowrap" style={{ color: "var(--silver-bright)" }}>
                  {viewedCount}<span className="text-[var(--text-tertiary)]">/{totalCount}</span>
                </span>
                <span className="font-mono text-[0.6rem] uppercase tracking-wider hidden sm:inline" style={{ color: "var(--text-tertiary)" }}>
                  {completionPct.toFixed(0)}%
                </span>
                <PremiumBadge
                  text={COMPLETION_TIER_NAMES[compTier] || "Novice"}
                  color={COMPLETION_TIER_COLORS[compTier] || "#78716C"}
                  showCrown={compTier >= 6}
                  size="sm"
                />
              </div>
            </div>
          </RarityBanner>
        </GlassPanel>
      </div>

      {/* ── Search + Filters wrapped in GlassPanel ── */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 filter-section">
        <GlassPanel
          accentColor="#8B1A1A"
          blur={10}
          engraved={true}
          holographic={false}
          radius={10}
        >
          <div className="p-3 sm:p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une créature..."
                  className="w-full pl-9 pr-8 py-2 rounded border border-[var(--border-primary)] bg-[var(--bg-card)] text-sm font-body text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]/50 focus:outline-none focus:border-[var(--gold)] transition-colors"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 py-2 rounded font-display text-[0.65rem] tracking-wider uppercase transition-all"
                style={{
                  border: showFilters ? "1px solid var(--gold)" : "1px solid var(--border-primary)",
                  color: showFilters ? "var(--gold)" : "var(--text-tertiary)",
                  background: showFilters ? "rgba(212,175,55,0.08)" : "transparent",
                }}
              >
                <Filter size={14} />Filtres
              </button>
              <button
                onClick={() => setShowViewed(!showViewed)}
                className="flex items-center gap-2 px-3 py-2 rounded font-display text-[0.65rem] tracking-wider uppercase transition-all"
                style={{
                  border: showViewed ? "1px solid var(--gold)" : "1px solid var(--border-primary)",
                  color: showViewed ? "var(--gold)" : "var(--text-tertiary)",
                  background: showViewed ? "rgba(212,175,55,0.08)" : "transparent",
                }}
              >
                {showViewed ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            </div>

            {/* Expanded filters */}
            {showFilters && (
              <div className="mt-3 flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[0.55rem] text-[var(--text-tertiary)] uppercase">Catégorie</span>
                  <div className="relative">
                    <select
                      value={catFilter} onChange={e => setCatFilter(e.target.value)}
                      className="appearance-none pl-2 pr-7 py-1.5 rounded border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-body text-[var(--text-primary)] cursor-pointer focus:outline-none focus:border-[var(--gold)] transition-colors"
                    >
                      <option value="all">Toutes</option>
                      {BESTIARY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[0.55rem] text-[var(--text-tertiary)] uppercase">Rang</span>
                  <div className="relative">
                    <select
                      value={rankFilter} onChange={e => setRankFilter(e.target.value)}
                      className="appearance-none pl-2 pr-7 py-1.5 rounded border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-body text-[var(--text-primary)] cursor-pointer focus:outline-none focus:border-[var(--gold)] transition-colors"
                    >
                      <option value="all">Tous</option>
                      {BESTIARY_THREAT_RANKS.map(r => <option key={r} value={r}>Rang {r}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
                  </div>
                </div>

                {/* Quick rank filter buttons with AnimatedBorder for active */}
                <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                  {BESTIARY_THREAT_RANKS.map(r => {
                    const isActive = rankFilter === r;
                    const rc = RANK_COLORS[r];
                    return isActive ? (
                      <AnimatedBorder
                        key={r}
                        mode="pulse"
                        color={rc}
                        glowIntensity={0.6}
                        speed={2}
                        radius={6}
                        borderWidth={1.5}
                        corners={false}
                        className="cursor-pointer"
                        onClick={() => setRankFilter("all")}
                      >
                        <button
                          className="w-7 h-7 rounded-[5px] font-display text-[0.55rem] font-bold flex items-center justify-center transition-all duration-300"
                          style={{
                            color: rc,
                            background: `${rc}20`,
                            textShadow: `0 0 6px ${rc}`,
                          }}
                        >
                          {r}
                        </button>
                      </AnimatedBorder>
                    ) : (
                      <button
                        key={r}
                        onClick={() => setRankFilter(r)}
                        className="w-7 h-7 rounded font-display text-[0.55rem] font-bold flex items-center justify-center transition-all duration-300 hover:scale-110"
                        style={{
                          border: "1px solid var(--border-primary)",
                          color: "var(--text-tertiary)",
                          background: "transparent",
                        }}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </GlassPanel>
      </div>

      {/* ── Creature Grid ── */}
      <div ref={gridRef} className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1" style={{ background: "var(--border-primary)" }} />
          <span className="font-mono text-xs text-[var(--text-tertiary)] uppercase tracking-wider">
            {filtered.length} résultat{filtered.length !== 1 ? "s" : ""}
          </span>
          <div className="h-px flex-1" style={{ background: "var(--border-primary)" }} />
        </div>

        {filtered.length === 0 ? (
          /* ── Dramatic empty state with GlassPanel backdrop ── */
          <div className="flex flex-col items-center py-24 gap-6">
            <GlassPanel accentColor="#8B1A1A" blur={8} engraved={true} holographic={false} radius={80}>
              <div className="p-8">
                <MagicGlow color="#8B1A1A" intensity="medium" size="lg" pulse>
                  <RuneCircle size={120} color="#8B1A1A" opacity={0.5} speed={30} />
                </MagicGlow>
              </div>
            </GlassPanel>
            <div className="text-center space-y-2">
              <p className="font-display text-sm tracking-[0.15em] uppercase" style={{ color: "#8B1A1A" }}>
                Aucune créature trouvée
              </p>
              <p className="font-body text-xs text-[var(--text-tertiary)] max-w-xs">
                Modifiez vos filtres ou votre recherche pour révéler les entrées cachées du bestiaire.
              </p>
            </div>
          </div>
        ) : (
          <div className="beast-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map(entry => {
              const race = entry.raceId ? RACE_DATA.find(r => r.id === entry.raceId) : null;
              const gc = race?.colors?.primary || RANK_COLORS[entry.threatRank || "F"] || "var(--gold)";
              const isViewed = viewed.has(entry.id);
              const rankColor = entry.threatRank ? RANK_COLORS[entry.threatRank] : "var(--ornament-color)";
              const borderMode = rankToBorderMode(entry.threatRank);
              const isEX = entry.threatRank === "EX";

              return (
                <AnimatedBorder
                  key={entry.id}
                  mode={borderMode}
                  color={rankColor}
                  glowIntensity={isEX ? 0.8 : 0.5}
                  speed={isEX ? 2 : 4}
                  radius={8}
                  borderWidth={isEX ? 2 : 1.5}
                  className="beast-card group"
                  onClick={() => handleClick(entry)}
                >
                  <HolographicHover
                    tilt={true}
                    tiltStrength={6}
                    holographic={true}
                    scanlines={rankToRarity(entry.threatRank) >= 5}
                    radius={8}
                    className="group"
                  >
                    <GlassPanel
                      accentColor={rankColor}
                      blur={6}
                      engraved={false}
                      holographic={false}
                      radius={8}
                      innerGlow={0.01}
                    >
                      <div className="relative aspect-[3/4] bg-[var(--bg-secondary)] overflow-hidden">
                        {/* Canvas particle overlay with RARITY_PALETTE colors */}
                        <CardParticleOverlay rank={entry.threatRank} />

                        {entry.portraitUrl ? (
                          <Image
                            src={entry.portraitUrl} alt={entry.name} fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                            <FourPointStar size={24} color={`${gc}60`} />
                            <span className="font-mono text-[0.5rem] text-[var(--text-tertiary)]/40 uppercase">?</span>
                          </div>
                        )}

                        {/* Category badge in GlassPanel (tiny) */}
                        <div className="absolute top-2 left-2 z-30">
                          <GlassPanel
                            accentColor={CAT_COLORS[entry.category] || "#78716C"}
                            blur={4}
                            engraved={false}
                            holographic={false}
                            radius={4}
                            innerGlow={0}
                          >
                            <span
                              className="px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-wider block"
                              style={{ color: CAT_COLORS[entry.category] || "#78716C" }}
                            >
                              {entry.category === "Race Jouable" ? "Race" : entry.category}
                            </span>
                          </GlassPanel>
                        </div>

                        {/* Threat rank badge */}
                        {entry.threatRank && (
                          <div className="absolute top-2 right-2 z-30">
                            <div
                              className="relative w-7 h-7 rounded flex items-center justify-center font-display text-xs font-bold border overflow-hidden"
                              style={{
                                borderColor: rankColor,
                                color: rankColor,
                                background: "rgba(0,0,0,0.6)",
                                backdropFilter: "blur(4px)",
                              }}
                            >
                              <span className="relative z-10">{entry.threatRank}</span>
                            </div>
                          </div>
                        )}

                        {/* EX-rank PremiumBadge */}
                        {isEX && (
                          <div className="absolute bottom-2 left-2 z-30">
                            <PremiumBadge
                              text="EX RANG"
                              color="#7C3AED"
                              showCrown={true}
                              size="sm"
                            />
                          </div>
                        )}

                        {/* Discovered checkmark */}
                        {isViewed && !isEX && (
                          <div className="absolute bottom-2 right-2 z-30">
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center"
                              style={{
                                background: "rgba(212,175,55,0.15)",
                                border: "1px solid rgba(212,175,55,0.5)",
                                boxShadow: "0 0 10px rgba(212,175,55,0.3), 0 0 20px rgba(212,175,55,0.1)",
                              }}
                            >
                              <Check size={12} style={{ color: "#D4AF37" }} />
                            </div>
                          </div>
                        )}

                        {/* Hover gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                      </div>

                      <div className="p-2.5">
                        <h3 className="font-display text-[0.65rem] tracking-wider text-[var(--text-primary)] truncate group-hover:text-[var(--silver-bright)] transition-colors">
                          {entry.name}
                        </h3>
                        <p className="font-body text-[0.55rem] text-[var(--text-tertiary)] mt-0.5 truncate">{entry.classification}</p>
                      </div>
                    </GlassPanel>
                  </HolographicHover>
                </AnimatedBorder>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
