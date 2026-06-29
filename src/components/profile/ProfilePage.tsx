"use client";

import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { User, LogOut, Swords, Shield, Zap, Crown, Star, Skull, Trophy, Gem, Lock, ChevronRight, ArrowLeft } from "lucide-react";
import { useNavigation } from "@/store/navigationStore";
import { FourPointStar, SectionSeparator } from "@/components/shared/Ornaments";
import { ParallaxCard, OrnateFrame, RuneCircle, MagicGlow, DepthBanner, RarityBanner, TarotCard, FloatingParticles } from "@/components/vfx";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ── Mock data ── */
const MOCK = {
  id: "demo", discordId: "demo", username: "ShadowMonarch", displayName: "Sung Jin-Woo",
  avatar: null, banner: null, accentColor: "#A855F7",
  rpName: "Le Monarque de l'Ombre", level: 97, xp: 84750, xpMax: 100000, balance: 125000,
  faction: "Guilde des Ombres", race: "Démons", className: "Chasseur d'Ombres",
  rank: "S", tier: "Héros", title: "Monarque de l'Ombre", element: "Ténèbres",
  description: "L'unique chasseur à posséder le pouvoir du Souverain des Morts. Sa présence modifie l'équilibre du monde. Chaque pas qu'il fait résonne dans les plans inférieurs.",
  stats: [{ key: "Puissance", value: 9942 }, { key: "Vitesse", value: 8731 }, { key: "Défense", value: 7205 }, { key: "Énergie", value: 9100 }, { key: "Chance", value: 6500 }, { key: "Charisme", value: 5800 }],
  techniques: [{ name: "Extraction d'Ombre", rank: "S", id: "t1" }, { name: "Domaine de l'Ombre", rank: "EX", id: "t2" }, { name: "Résurrection", rank: "S+", id: "t3" }, { name: "Pas de l'Ombre", rank: "A", id: "t4" }],
  artifacts: [{ name: "Épée du Roi Démon", rarity: "Légendaire", id: "a1" }, { name: "Anneau de l'Ombre", rarity: "Épique", id: "a2" }, { name: "Armure d'Antarès", rarity: "Mythique", id: "a3" }],
  badges: [{ id: "b1", name: "Premier Sang", icon: "⚔️" }, { id: "b2", name: "Explorateur", icon: "🗺️" }, { id: "b3", name: "Légende Vivante", icon: "👑" }, { id: "b4", name: "Tueur de Boss", icon: "💀" }],
  discoveries: 24, totalCreatures: 42,
  achievements: [{ id: "ac1", name: "Tueur de Boss", description: "Vaincu 10 boss", unlocked: true }, { id: "ac2", name: "Collectionneur", description: "50 créatures", unlocked: false }, { id: "ac3", name: "Millionnaire", description: "100K+ de balance", unlocked: true }, { id: "ac4", name: "Transcendant", description: "Atteindre le rang EX", unlocked: false }],
  companions: [{ id: "c1", name: "Igris", species: "Chevalier Ombre", level: 92 }, { id: "c2", name: "Beru", species: "Fourmi Soldat", level: 88 }],
};

const RANK_COLORS: Record<string, string> = { F: "#78716C", E: "#9CA3AF", D: "#3B82F6", C: "#22C55E", B: "#A855F7", A: "#EF4444", S: "#F59E0B", "S+": "#D4AF37", EX: "#E879A8" };
const RARITY_COLORS: Record<string, string> = { Commun: "#9CA3AF", Rare: "#3B82F6", Épique: "#A855F7", Légendaire: "#F59E0B", Mythique: "#E879A8" };
const RARITY_TO_TIER: Record<string, number> = { Commun: 1, Rare: 2, Épique: 3, Mythique: 4, Légendaire: 5, Transcendant: 6, Cosmique: 7, Royal: 8 };
const RANK_TO_TIER: Record<string, number> = { F: 1, E: 2, D: 3, C: 4, B: 5, A: 6, S: 7, "S+": 7, EX: 8 };

export default function ProfilePage() {
  const { navigate } = useNavigation();
  const [user, setUser] = useState<typeof MOCK | null>(null);
  const [loading, setLoading] = useState(true);
  const pageRef = useRef<HTMLDivElement>(null);

  // Session handling
  useEffect(() => {
    const stored = localStorage.getItem("ascension-session-token");
    if (stored) {
      fetch("/api/auth/session", { headers: { Authorization: `Bearer ${stored}` } })
        .then(r => r.json()).then(d => { if (d.user) setUser(d.user); })
        .catch(() => {}).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const data = user || MOCK;
  const color = data.accentColor || "#D4AF37";
  const isLoggedIn = !!user;
  const rankTier = RANK_TO_TIER[data.rank] || 1;

  // GSAP animations
  useEffect(() => {
    if (!pageRef.current || loading) return;
    const prefers = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefers) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".prof-section", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: pageRef.current, start: "top 80%", toggleActions: "play none none reverse" } });
      gsap.fromTo(".stat-bar-fill", { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: ".stats-grid", start: "top 85%" }, transformOrigin: "left center" });
      document.querySelectorAll<HTMLElement>(".counter-val").forEach(el => {
        const target = parseInt(el.dataset.target || "0");
        gsap.fromTo(el, { textContent: "0" }, { textContent: target, duration: 1.5, ease: "power2.out", snap: { textContent: 1 }, scrollTrigger: { trigger: el, start: "top 90%" } });
      });
    }, pageRef);
    return () => ctx.revert();
  }, [loading]);

  const handleLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;
    if (!clientId) { window.open("https://discord.gg/svAvDbBx36", "_blank"); return; }
    window.location.href = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(`${window.location.origin}/api/auth/discord`)}&response_type=code&scope=identify`;
  };
  const handleLogout = () => { localStorage.removeItem("ascension-session-token"); setUser(null); };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: color, borderTopColor: "transparent" }} /></div>;

  const bannerGradient = data.banner
    ? `url(${data.banner}) center/cover`
    : `linear-gradient(135deg, #0A0A0F 0%, ${color}20 30%, ${color}10 60%, #0A0A0F 100%)`;

  return (
    <div ref={pageRef} className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* ── CINEMATIC HERO BANNER (DepthBanner) ── */}
      <DepthBanner
        gradient={bannerGradient}
        particlePreset="energy"
        particleColor={color}
        height="340px"
      >
        <div className="text-center z-10 pt-16">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent" style={{ backgroundImage: `linear-gradient(to right, transparent, ${color})` }} />
            <FourPointStar size={14} color={color} />
            <div className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent" style={{ backgroundImage: `linear-gradient(to left, transparent, ${color})` }} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.12em] text-engraved" style={{ color }}>
            {data.displayName || data.username}
          </h1>
          {data.tier && (
            <span className="inline-block mt-2 px-3 py-1 rounded text-[0.6rem] font-display tracking-[0.2em] uppercase border" style={{ borderColor: `${color}60`, color, background: `${color}10` }}>
              {data.tier} — Rang {data.rank}
            </span>
          )}
        </div>
      </DepthBanner>

      {/* ── RANK BANNER (RarityBanner) ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-20">
        <RarityBanner tier={rankTier as 1|2|3|4|5|6|7|8} height={70} showMedallion={false}>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-display text-sm tracking-[0.15em] uppercase" style={{ color: RANK_COLORS[data.rank] || color }}>
              {data.rpName || data.title || `Rang ${data.rank}`}
            </span>
            <span className="font-body text-xs italic" style={{ color: "var(--text-tertiary)" }}>
              {data.race && `${data.race}`}{data.race && data.className && " • "}{data.className}{data.element && ` • ${data.element}`}
            </span>
          </div>
        </RarityBanner>
      </div>

      {/* ── AVATAR + IDENTITY ── */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" style={{ marginTop: "-36px" }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
          {/* Avatar with ornate frame */}
          <div className="relative z-10 flex-shrink-0">
            <MagicGlow intensity="high" size="lg" color={color}>
              <div className="relative w-[100px] h-[100px] rounded-full overflow-hidden animate-aura-breathe" style={{ border: `3px solid ${color}`, ["--aura-color" as string]: color }}>
                {data.avatar ? (
                  <img src={data.avatar} alt={data.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ background: `radial-gradient(circle, ${color}30, ${color}10)` }}>
                    <User size={38} style={{ color }} />
                  </div>
                )}
              </div>
            </MagicGlow>
            {/* SVG corner ornaments on avatar */}
            {[
              { pos: "top-0 left-0", rot: 0 }, { pos: "top-0 right-0", rot: 90 },
              { pos: "bottom-0 left-0", rot: -90 }, { pos: "bottom-0 right-0", rot: 180 },
            ].map((c, i) => (
              <svg key={i} className={`absolute w-4 h-4 pointer-events-none ${c.pos}`} style={{ transform: `rotate(${c.rot}deg)` }} viewBox="0 0 16 16" fill="none">
                <path d="M0 0L14 0L14 2L2 2L2 14L0 14Z" fill={color} opacity="0.7" />
              </svg>
            ))}
            {/* Rank badge */}
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center font-display text-[0.65rem] font-bold border-2 z-20" style={{ borderColor: color, color: RANK_COLORS[data.rank] || "#D4AF37", background: "var(--bg-card)", boxShadow: `0 0 10px ${RANK_COLORS[data.rank] || color}60` }}>
              {data.rank}
            </div>
          </div>
          {/* Name + info */}
          <div className="pb-2">
            <p className="font-body text-sm" style={{ color: "var(--text-tertiary)" }}>@{data.username}</p>
            {data.title && <p className="font-body text-sm italic mt-0.5" style={{ color: "var(--text-secondary)" }}>"{data.title}"</p>}
            {/* Badges */}
            <div className="flex gap-1.5 mt-2">
              {data.badges.map(b => (
                <div key={b.id} className="w-8 h-8 rounded flex items-center justify-center text-sm border transition-all duration-300 hover:scale-110 cursor-default" style={{ borderColor: `${color}40`, background: `${color}10`, boxShadow: `0 0 8px ${color}20` }} title={b.name}>
                  {b.icon}
                </div>
              ))}
            </div>
          </div>
          {/* Login/Logout */}
          <div className="sm:ml-auto pb-2 flex items-center gap-2">
            <button onClick={() => navigate("home")} className="p-2 rounded border border-[var(--border-primary)] text-[var(--text-tertiary)] hover:text-[var(--silver-bright)] hover:border-[var(--border-accent)] transition-colors" aria-label="Retour">
              <ArrowLeft size={14} />
            </button>
            {isLoggedIn ? (
              <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-1.5 rounded border border-[var(--border-primary)] font-body text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors">
                <LogOut size={14} /> Déconnexion
              </button>
            ) : (
              <button onClick={handleLogin} className="flex items-center gap-2 px-4 py-2 rounded font-display text-xs tracking-wider uppercase border transition-all duration-300 hover:scale-105" style={{ borderColor: "#5865F2", color: "#5865F2", boxShadow: "0 0 12px rgba(88,101,242,0.2)" }}>
                <svg width="20" height="15" viewBox="0 0 20 15" fill="currentColor"><path d="M16.9 0H3.1A3.1 3.1 0 0 0 0 3.1V11.9A3.1 3.1 0 0 0 3.1 15h3.6V9.3H4.9V7.1h1.8V5.3c0-1.8 1.1-2.8 2.7-2.8.8 0 1.6.1 1.6.1v1.8h-.9c-.9 0-1.2.5-1.2 1.1V7.1h2.1l-.3 2.2h-1.8V15h3.6A3.1 3.1 0 0 0 20 11.9V3.1A3.1 3.1 0 0 0 16.9 0z"/></svg>
                Connexion Discord
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── STATS BAR ── */}
      <div className="prof-section max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 rounded border bg-[var(--bg-card)]" style={{ borderColor: `${color}20` }}>
          <div className="flex items-center gap-2">
            <Crown size={14} style={{ color: "var(--gold)" }} />
            <span className="font-mono text-[0.65rem] text-[var(--text-tertiary)] uppercase tracking-wider">Niv.</span>
            <span className="font-display text-lg tracking-wider counter-val" data-target={data.level} style={{ color }}>0</span>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-[120px]">
            <span className="font-mono text-[0.6rem] text-[var(--text-tertiary)] uppercase">XP</span>
            <div className="flex-1 h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden relative">
              <div className="h-full rounded-full transition-all duration-1000 stat-bar-fill" style={{ width: `${(data.xp / data.xpMax) * 100}%`, background: `linear-gradient(90deg, ${color}80, var(--gold))` }} />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_3s_ease-in-out_infinite]" />
            </div>
            <span className="font-mono text-[0.6rem] text-[var(--text-tertiary)]">{data.xp}/{data.xpMax}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gem size={13} style={{ color: "var(--gold)" }} />
            <span className="font-mono text-sm counter-val" data-target={data.balance} style={{ color: "var(--gold)" }}>0</span>
          </div>
          {data.faction && <div className="flex items-center gap-1.5"><Shield size={13} style={{ color }} /><span className="font-body text-xs" style={{ color: "var(--text-tertiary)" }}>{data.faction}</span></div>}
        </div>
      </div>

      <SectionSeparator />

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* LEFT COLUMN (3/5) */}
          <div className="lg:col-span-3 space-y-8">
            {/* Description */}
            <div className="prof-section">
              <OrnateFrame variant="arcane" color={color}>
                <h2 className="font-display text-xs tracking-[0.15em] uppercase mb-3" style={{ color }}>Chronique</h2>
                <p className="font-body text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{data.description}</p>
                <div className="flex items-center gap-4 mt-4 flex-wrap">
                  {data.race && <span className="flex items-center gap-1.5 text-xs font-body px-2 py-1 rounded border" style={{ borderColor: `${color}30`, color: "var(--text-secondary)" }}><Skull size={12} /> {data.race}</span>}
                  {data.className && <span className="flex items-center gap-1.5 text-xs font-body px-2 py-1 rounded border" style={{ borderColor: `${color}30`, color: "var(--text-secondary)" }}><Swords size={12} /> {data.className}</span>}
                  {data.element && <span className="flex items-center gap-1.5 text-xs font-body px-2 py-1 rounded border" style={{ borderColor: `${color}30`, color: "var(--text-secondary)" }}><Zap size={12} /> {data.element}</span>}
                </div>
              </OrnateFrame>
            </div>

            {/* Techniques — TarotCard grid */}
            <div className="prof-section">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Techniques</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {data.techniques.map(t => (
                  <TarotCard
                    key={t.id}
                    title={t.name}
                    subtitle={`Rang ${t.rank}`}
                    glowColor={RANK_COLORS[t.rank] || color}
                    rank={t.rank}
                    width={180}
                    height={260}
                    revealed
                  />
                ))}
              </div>
            </div>

            {/* Artefacts */}
            <div className="prof-section">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Artefacts</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {data.artifacts.map(a => {
                  const artColor = RARITY_COLORS[a.rarity] || "#D4AF37";
                  const artTier = (RARITY_TO_TIER[a.rarity] || 1) as 1|2|3|4|5|6|7|8;
                  return (
                    <ParallaxCard key={a.id} glowColor={artColor} className="overflow-hidden" depth={10} intensity={0.5}>
                      <RarityBanner tier={artTier} height={36} showMedallion={false}>
                        <span className="font-display text-[0.55rem] tracking-wider" style={{ color: artColor }}>{a.rarity}</span>
                      </RarityBanner>
                      <div className="p-4 text-center">
                        <div className="text-2xl mb-2 animate-card-float" style={{ animationDelay: `${Math.random() * 2}s`, filter: `drop-shadow(0 0 8px ${artColor}60)` }}>💎</div>
                        <h3 className="font-display text-[0.65rem] tracking-wider" style={{ color: artColor }}>{a.name}</h3>
                      </div>
                    </ParallaxCard>
                  );
                })}
              </div>
            </div>

            {/* Bestiaire with RarityBanner */}
            <div className="prof-section">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Bestiaire</h2>
              </div>
              {(() => {
                const pct = data.totalCreatures > 0 ? data.discoveries / data.totalCreatures : 0;
                const bestiaryTier = Math.max(1, Math.min(8, Math.ceil(pct * 8))) as 1|2|3|4|5|6|7|8;
                return (
                  <RarityBanner tier={bestiaryTier} height={60} showMedallion={false}>
                    <div className="flex items-center gap-4 w-full">
                      <span className="font-body text-sm" style={{ color: "var(--text-secondary)" }}>Créatures découvertes</span>
                      <div className="flex-1 h-2 rounded-full bg-black/30 overflow-hidden">
                        <div className="h-full rounded-full stat-bar-fill transition-all duration-1000" style={{ width: `${pct * 100}%`, background: "var(--gold)" }} />
                      </div>
                      <span className="font-display text-lg tracking-wider" style={{ color: "var(--gold)" }}>{data.discoveries}<span className="text-sm opacity-50">/{data.totalCreatures}</span></span>
                    </div>
                  </RarityBanner>
                );
              })()}
            </div>
          </div>

          {/* RIGHT COLUMN (2/5) */}
          <div className="lg:col-span-2 space-y-8 relative">
            <RuneCircle size={180} color={color} opacity={0.04} className="absolute -top-16 -right-16 pointer-events-none" speed={25} />
            <FloatingParticles preset="magic" color={color} count={15} className="absolute inset-0 pointer-events-none" />

            {/* Stats */}
            <div className="prof-section stats-grid">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Statistiques</h2>
              </div>
              <div className="space-y-3">
                {data.stats.map(s => {
                  const max = 10000;
                  const pct = Math.min((s.value / max) * 100, 100);
                  return (
                    <div key={s.key} className="group">
                      <div className="flex justify-between mb-1">
                        <span className="font-body text-xs" style={{ color: "var(--text-tertiary)" }}>{s.key}</span>
                        <span className="font-mono text-xs counter-val" data-target={s.value} style={{ color }}>{s.value}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden relative">
                        <div className="h-full rounded-full stat-bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}60, ${color})` }} />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Achievements */}
            <div className="prof-section">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Succès</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {data.achievements.map(a => (
                  <div
                    key={a.id}
                    className={`relative p-3 rounded border flex items-start gap-2.5 transition-all duration-300 ${a.unlocked ? "" : "opacity-40 grayscale"}`}
                    style={a.unlocked ? {
                      borderColor: "var(--gold)40",
                      background: "var(--bg-card)",
                      boxShadow: "0 0 15px rgba(212,175,55,0.08)",
                    } : {
                      borderColor: "var(--border-primary)",
                      background: "var(--bg-secondary)",
                    }}
                  >
                    <div className="relative flex-shrink-0">
                      <Trophy size={16} style={{ color: a.unlocked ? "var(--gold)" : "var(--text-tertiary)", marginTop: "1px" }} />
                      {!a.unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Lock size={8} style={{ color: "var(--text-tertiary)" }} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-body text-xs truncate" style={{ color: a.unlocked ? "var(--text-primary)" : "var(--text-tertiary)" }}>{a.name}</p>
                      <p className="font-body text-[0.6rem] text-[var(--text-tertiary)] mt-0.5 truncate">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Companions */}
            <div className="prof-section">
              <div className="flex items-center gap-3 mb-4">
                <FourPointStar size={12} color={color} />
                <h2 className="font-display text-xs tracking-[0.15em] uppercase text-engraved" style={{ color }}>Compagnons</h2>
              </div>
              <div className="space-y-3">
                {data.companions.map(c => (
                  <ParallaxCard key={c.id} glowColor={color} depth={6} intensity={0.3} className="overflow-hidden">
                    <div className="flex items-center gap-3 p-3">
                      <div className="relative w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0" style={{ background: `radial-gradient(circle, ${color}25, transparent)`, border: `1.5px solid ${color}40` }}>
                        ⚔️
                        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[0.45rem] font-bold" style={{ background: "var(--bg-card)", border: `1px solid ${color}40`, color }}>{c.level}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-xs tracking-wider truncate" style={{ color }}>{c.name}</p>
                        <p className="font-body text-[0.6rem] text-[var(--text-tertiary)] truncate">{c.species}</p>
                      </div>
                      <ChevronRight size={14} style={{ color: `${color}60` }} />
                    </div>
                  </ParallaxCard>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-16" />
    </div>
  );
}