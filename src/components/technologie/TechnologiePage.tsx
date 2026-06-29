"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* ═══════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════ */

const CHAPTERS = [
  { id: "imagerie", title: "Imagerie & Archivage", content: "Les Chambres Éthériques sont des salles capturant des images du monde réel et les stockant sous forme d'énergie cristallisée. Utilisées pour la surveillance, l'espionnage et l'archivage des connaissances. Les images capturées peuvent être revisualisées indéfiniment dans des cristaux de mémoire." },
  { id: "ferroviaire", title: "Transports Ferroviaires", content: "Locomotives à mana fonctionnant sur des rails de concentration éthérique. Le réseau ferroviaire relie les principales cités d'Aurelon, permettant un transport rapide de marchandises et de passagers. Les gares sont des nœuds de puissance où le mana est redirigé et redistribué." },
  { id: "aerien", title: "Transports Aériens et Verticaux", content: "Dirigeables à mana et plateformes de transport vertical alimentées par des réacteurs éthériques. Utilisés principalement par les forces militaires et les guildes les plus riches. Leur coût d'entretien les rend inaccessibles au grand public." },
  { id: "armement", title: "Armement Arcano-Industriel", content: "Fusils de Résonance canalisant l'EP de l'utilisateur, Revolvers Alchimiques tirant des projectiles enchantés, Canons à Mana pour la défense des citadelles. Chaque arme est unique, calibrée sur le flux de son propriétaire." },
  { id: "quotidien", title: "Technologies du Quotidien", content: "Éclairage éthérique (lanternes à mana), chauffage par cristaux thermiques, communication à distance via miroirs résonnants, conservation des aliments dans des coffres temporels. La technologie arcano-industrielle touche chaque aspect de la vie quotidienne dans les nations avancées." },
  { id: "industrie", title: "Industrie Lourde", content: "Usines à mana alimentant les grandes villes, forges arcaniques produisant armes et armures enchantées, mines de cristal alimentant le réseau énergétique. L'industrie lourde est le moteur économique des nations les plus puissantes." },
  { id: "interdites", title: "Technologies Interdites", content: "Réacteurs d'Âmes, Moteurs Temporels, Armes Antiques, Noyaux de Singularité — ces technologies sont classées comme les plus dangereuses. Leur utilisation est punie de mort par la Concorde Magique et l'Église Solaris.", isForbidden: true },
  { id: "glossaire", title: "Glossaire Technique", content: "", isGlossary: true },
];

const GLOSSARY = [
  { term: "Chambre Éthérique", definition: "Salle de captation et de stockage d'images éthériques." },
  { term: "Réacteur de Mana", definition: "Dispositif convertissant les magicules ambiantes en énergie utilisable à grande échelle." },
  { term: "Rail de Concentration", definition: "Infrastructure canalisant le flux de mana le long d'une voie ferrée." },
  { term: "Cristal de Mémoire", definition: "Support de stockage pour les images capturées par les Chambres Éthériques." },
  { term: "Fusil de Résonance", definition: "Arme à feu canalisant l'EP de l'utilisateur à travers le projectile." },
  { term: "Miroir Résonnant", definition: "Dispositif de communication à distance utilisant la résonance éthérique entre deux miroirs jumelés." },
  { term: "Coffre Temporel", definition: "Conteneur ralentissant le temps à l'intérieur pour préserver la fraîcheur des aliments." },
  { term: "Noyau de Singularité", definition: "Technologie interdite créant un point de densité infinie. Considéré comme une menace existentielle." },
  { term: "Forge Arcanique", definition: "Installation industrielle de production d'armes et armures enchantées par le mana." },
  { term: "Dirigeable à Mana", definition: "Véhicule aérien utilisant des sacs à mana pour assurer sa flottaison et sa propulsion." },
];

const FORBIDDEN_ITEMS = [
  { name: "Réacteur d'Âmes", reason: "Alimenté par l'énergie vitale d'êtres vivants. Chaque activation consomme des âmes, ce qui constitue le crime le plus grave selon la Concorde Magique." },
  { name: "Moteur Temporel", reason: "Manipule le flux temporel local. Les paradoxes engendrés peuvent déchirer la réalité elle-même. Seules trois unités existent, toutes scellées." },
  { name: "Armes Antiques", reason: "Armes d'une ère révolue dont la puissance dépasse tout ce que la magie moderne peut reproduire. Leur redoutable efficacité a conduit à leur interdiction unanime." },
  { name: "Noyau de Singularité", reason: "Crée un point de densité infinie capable d'effondrer l'espace-temps dans un rayon de plusieurs lieues. Considéré comme une menace existentielle pour Aurelon tout entier." },
];

/* ═══════════════════════════════════════════════
   SVG COMPONENTS
   ═══════════════════════════════════════════════ */

function GearSVG({
  size = 40,
  color = "var(--sp-copper)",
  className = "",
  teeth = 8,
}: {
  size?: number;
  color?: string;
  className?: string;
  teeth?: number;
}) {
  const r = size / 2;
  const innerR = r * 0.65;
  const outerR = r * 0.85;
  const holeR = r * 0.25;
  const toothAngle = (2 * Math.PI) / teeth;
  const toothWidth = toothAngle * 0.35;

  let pathD = "";
  for (let i = 0; i < teeth; i++) {
    const angle = i * toothAngle;
    const a1 = angle - toothWidth;
    const a2 = angle + toothWidth;
    const a3 = angle + toothAngle / 2 - toothWidth * 0.6;
    const a4 = angle + toothAngle / 2 + toothWidth * 0.6;

    const cmd = i === 0 ? "M" : "L";
    pathD += `${cmd} ${innerR + Math.cos(a1) * (outerR - innerR)} ${r + Math.sin(a1) * (outerR - innerR)} `;
    pathD += `L ${outerR + Math.cos(angle) * (r - outerR)} ${r + Math.sin(angle) * (r - outerR)} `;
    pathD += `L ${innerR + Math.cos(a2) * (outerR - innerR)} ${r + Math.sin(a2) * (outerR - innerR)} `;
    pathD += `L ${innerR + Math.cos(a3) * (outerR - innerR) * 0.4} ${r + Math.sin(a3) * (outerR - innerR) * 0.4} `;
    pathD += `L ${innerR + Math.cos(a4) * (outerR - innerR) * 0.4} ${r + Math.sin(a4) * (outerR - innerR) * 0.4} `;
  }
  pathD += "Z";

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d={pathD} fill={color} opacity="0.7" />
      <circle cx={r} cy={r} r={holeR} fill="var(--bg-primary, #0A0A0F)" />
    </svg>
  );
}

function SmallGearSVG({
  size = 20,
  color = "var(--sp-copper)",
  className = "",
  teeth = 6,
}: {
  size?: number;
  color?: string;
  className?: string;
  teeth?: number;
}) {
  return <GearSVG size={size} color={color} className={className} teeth={teeth} />;
}

/* ═══════════════════════════════════════════════
   RIVET DOT
   ═══════════════════════════════════════════════ */

function Rivet({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full bg-[var(--sp-rivet)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_1px_2px_rgba(0,0,0,0.4)] ${className}`}
      aria-hidden="true"
    />
  );
}

/* ═══════════════════════════════════════════════
   LOCK OVERLAY
   ═══════════════════════════════════════════════ */

function LockOverlay({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const mainGearRef = useRef<HTMLDivElement>(null);
  const clickTextRef = useRef<HTMLDivElement>(null);
  const statusTextRef = useRef<HTMLDivElement>(null);
  const smallGearsRef = useRef<HTMLDivElement[]>([]);
  const [showClick, setShowClick] = useState(false);
  const handleClickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      // Skip animation, show content directly
      sessionStorage.setItem("techno-unlocked", "1");
      onComplete();
      return;
    }

    // Check if already unlocked this session
    if (sessionStorage.getItem("techno-unlocked")) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
      });

      // Phase 1: Small gears start spinning, main gear visible
      tl.set(clickTextRef.current, { opacity: 0 })
        .set(statusTextRef.current, { opacity: 0.8 })
        .fromTo(
          mainGearRef.current,
          { scale: 0.5, opacity: 0, rotation: 0 },
          { scale: 1, opacity: 1, duration: 1.2, rotation: 90 }
        )
        .fromTo(
          smallGearsRef.current,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 0.6, stagger: 0.15, duration: 0.6 },
          "-=0.8"
        );

      // Phase 2: Gears spin faster and align
      tl.to(
        mainGearRef.current,
        {
          rotation: "+=360",
          duration: 1.5,
          ease: "power3.in",
        },
        "+=0.3"
      )
        .to(
          smallGearsRef.current,
          {
            rotation: (i) => `+=${180 + i * 90}`,
            duration: 1.5,
            ease: "power3.in",
            stagger: { each: 0.05, from: "center" },
          },
          "<"
        )
        .to(
          statusTextRef.current,
          { opacity: 0, duration: 0.3 },
          "-=0.3"
        );

      // Phase 3: Show "CLICK" text
      tl.to(clickTextRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: "back.out(2)",
        onStart: () => setShowClick(true),
      });
    });

    return () => ctx.revert();
  }, [onComplete]);

  const handleDoorOpen = useCallback(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });

      // Hide click text
      tl.to(clickTextRef.current, { opacity: 0, scale: 0.8, duration: 0.2 });

      // Spin gears one more burst
      tl.to(
        mainGearRef.current,
        { rotation: "+=180", duration: 0.6, ease: "power4.in" },
        0
      ).to(
        smallGearsRef.current,
        { rotation: "+=90", duration: 0.6, ease: "power4.in" },
        0
      );

      // Fade out the entire overlay
      tl.to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: () => {
            sessionStorage.setItem("techno-unlocked", "1");
            onComplete();
          },
        },
        0.1
      );
    });

    return () => ctx.revert();
  }, [onComplete]);

  // Keep a ref so we can call from the click handler
  useEffect(() => {
    handleClickRef.current = handleDoorOpen;
  }, [handleDoorOpen]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9000] flex items-center justify-center"
      style={{
        background:
          "radial-gradient(ellipse at center, #1A1410 0%, #0D0A07 60%, #050403 100%)",
      }}
    >
      {/* Metal texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px), repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.02) 2px, rgba(255,255,255,0.02) 4px)",
        }}
      />

      {/* Door frame border */}
      <div className="absolute inset-8 sm:inset-16 md:inset-24 border-2 border-[var(--sp-copper)]/20 rounded-sm">
        <div className="absolute top-2 left-2 right-2 bottom-2 border border-[var(--sp-copper)]/10 rounded-sm" />
        {/* Corner rivets */}
        <Rivet className="absolute -top-1 -left-1" />
        <Rivet className="absolute -top-1 -right-1" />
        <Rivet className="absolute -bottom-1 -left-1" />
        <Rivet className="absolute -bottom-1 -right-1" />
      </div>

      {/* Main gear */}
      <div className="relative flex flex-col items-center justify-center gap-6">
        <div
          ref={mainGearRef}
          className="sp-gear-spin-slow"
          style={{ opacity: 0 }}
        >
          <GearSVG size={120} color="var(--sp-copper)" teeth={12} />
        </div>

        {/* Small decorative gears */}
        <div className="absolute -top-4 -left-8 sm:-top-8 sm:-left-16">
          <div
            ref={(el) => { if (el) smallGearsRef.current[0] = el; }}
            className="sp-gear-spin-reverse"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={30} color="var(--sp-brass)" teeth={6} />
          </div>
        </div>
        <div className="absolute -top-2 -right-6 sm:-top-6 sm:-right-14">
          <div
            ref={(el) => { if (el) smallGearsRef.current[1] = el; }}
            className="sp-gear-spin-fast"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={24} color="var(--sp-brass)" teeth={5} />
          </div>
        </div>
        <div className="absolute -bottom-4 -left-10 sm:-bottom-8 sm:-left-20">
          <div
            ref={(el) => { if (el) smallGearsRef.current[2] = el; }}
            className="sp-gear-spin-fast"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={28} color="var(--sp-rivet)" teeth={7} />
          </div>
        </div>
        <div className="absolute -bottom-2 -right-8 sm:-bottom-6 sm:-right-16">
          <div
            ref={(el) => { if (el) smallGearsRef.current[3] = el; }}
            className="sp-gear-spin-reverse"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={22} color="var(--sp-rivet)" teeth={8} />
          </div>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 -left-14 sm:-left-28">
          <div
            ref={(el) => { if (el) smallGearsRef.current[4] = el; }}
            className="sp-gear-spin-slow"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={20} color="var(--sp-brass)" teeth={5} />
          </div>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-14 sm:-right-28">
          <div
            ref={(el) => { if (el) smallGearsRef.current[5] = el; }}
            className="sp-gear-spin-medium"
            style={{ opacity: 0 }}
          >
            <SmallGearSVG size={26} color="var(--sp-copper)" teeth={6} />
          </div>
        </div>

        {/* Title */}
        <div className="mt-2 text-center">
          <h2
            className="font-display text-xl sm:text-2xl md:text-3xl tracking-[0.15em] uppercase"
            style={{
              color: "var(--sp-copper)",
              textShadow:
                "0 0 20px rgba(184,115,51,0.3), 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            Encyclopédie Arcano-Technique
          </h2>
        </div>

        {/* Status text */}
        <p
          ref={statusTextRef}
          className="font-body text-sm tracking-wider"
          style={{ color: "var(--sp-brass)", opacity: 0 }}
        >
          Déverrouillage en cours...
        </p>

        {/* Click to open */}
        {showClick && (
          <button
            ref={clickTextRef as React.RefObject<HTMLButtonElement>}
            onClick={() => handleClickRef.current?.()}
            className="font-display text-lg sm:text-xl tracking-[0.2em] uppercase cursor-pointer
              transition-colors duration-200 hover:text-[var(--sp-copper)]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sp-copper)]/50 rounded px-4 py-2"
            style={{
              color: "var(--sp-copper)",
              textShadow: "0 0 12px rgba(184,115,51,0.5)",
              opacity: 0,
            }}
            aria-label="Cliquer pour déverrouiller l'encyclopédie"
          >
            — CLIQUER POUR OUVRIR —
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   TABLE OF CONTENTS
   ═══════════════════════════════════════════════ */

function TableOfContents({
  activeId,
  onSelect,
  isOpen,
  onToggle,
}: {
  activeId: string;
  onSelect: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <nav aria-label="Table des matières" className="relative">
      {/* Mobile toggle */}
      <button
        onClick={onToggle}
        className="lg:hidden flex items-center gap-3 w-full px-4 py-3
          border border-[var(--sp-copper)]/30 rounded-sm bg-[var(--sp-copper)]/5
          text-[var(--sp-copper)] font-display text-sm tracking-[0.1em] uppercase
          transition-colors duration-200 hover:bg-[var(--sp-copper)]/10
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sp-copper)]/50"
        aria-expanded={isOpen}
        aria-controls="techno-toc-list"
      >
        <SmallGearSVG size={18} color="var(--sp-copper)" />
        <span className="flex-1 text-left">Chapitres</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {/* TOC list — desktop always visible, mobile collapsible */}
      <div
        id="techno-toc-list"
        ref={scrollRef}
        className={`
          lg:block lg:opacity-100 lg:max-h-none
          ${isOpen ? "block max-h-[60vh]" : "hidden"}
          mt-2 lg:mt-0 overflow-y-auto sp-scrollbar-copper
        `}
      >
        {/* Dial decoration at top (desktop) */}
        <div className="hidden lg:block text-center mb-4 pb-3 border-b border-[var(--sp-copper)]/15">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase font-display" style={{ color: "var(--sp-brass)" }}>
            <Rivet />
            <span>Index Technique</span>
            <Rivet />
          </div>
        </div>

        <ul className="space-y-0.5" role="list">
          {CHAPTERS.map((ch) => {
            const isActive = activeId === ch.id;
            return (
              <li key={ch.id} role="listitem">
                <button
                  onClick={() => onSelect(ch.id)}
                  className={`
                    w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-sm
                    transition-all duration-200 text-sm font-body tracking-wide
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sp-copper)]/50
                    ${isActive
                      ? "bg-[var(--sp-copper)]/10 border-l-2 border-[var(--sp-copper)]"
                      : "border-l-2 border-transparent hover:bg-[var(--sp-copper)]/5"
                    }
                  `}
                  style={{
                    color: isActive ? "var(--sp-copper)" : "var(--text-secondary)",
                  }}
                  aria-current={isActive ? "true" : undefined}
                >
                  <SmallGearSVG
                    size={16}
                    color={isActive ? "var(--sp-copper)" : "var(--sp-rivet)"}
                    className={`flex-shrink-0 transition-transform duration-300 ${isActive ? "sp-gear-spin-active" : ""}`}
                    teeth={isActive ? 8 : 6}
                  />
                  <span className={`${isActive ? "font-semibold" : ""}`}>
                    {ch.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Dial decoration at bottom (desktop) */}
        <div className="hidden lg:block mt-4 pt-3 border-t border-[var(--sp-copper)]/15 text-center">
          <div className="flex justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    i === 2
                      ? "var(--sp-copper)"
                      : "var(--sp-rivet)",
                  opacity: i === 2 ? 0.8 : 0.3,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════
   RIVETED SECTION HEADER
   ═══════════════════════════════════════════════ */

function RivetedHeader({ children, isForbidden = false }: { children: React.ReactNode; isForbidden?: boolean }) {
  if (isForbidden) {
    return (
      <div className="relative border-y-2 border-red-800/60 py-3 px-4 mb-6" style={{
        background: "linear-gradient(90deg, transparent 0%, rgba(127,29,29,0.15) 50%, transparent 100%)",
      }}>
        <div className="flex items-center justify-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <h2 className="font-display text-lg sm:text-xl tracking-[0.12em] uppercase text-red-400">
            {children}
          </h2>
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative border-b border-[var(--sp-copper)]/20 pb-3 pt-2 mb-6"
    >
      {/* Riveted metal plate look */}
      <div className="flex items-center gap-3">
        <Rivet />
        <h2
          className="font-display text-base sm:text-lg tracking-[0.12em] uppercase flex-1"
          style={{
            color: "var(--sp-copper)",
            textShadow: "0 0 12px rgba(184,115,51,0.2), 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {children}
        </h2>
        <Rivet />
      </div>
      {/* Decorative line below with dots */}
      <div className="flex items-center gap-1 mt-2">
        <span className="flex-1 h-px bg-gradient-to-r from-[var(--sp-copper)]/20 to-transparent" />
        <span className="flex-1 h-px bg-gradient-to-l from-[var(--sp-copper)]/20 to-transparent" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   GLOSSARY SECTION
   ═══════════════════════════════════════════════ */

function GlossarySection() {
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return GLOSSARY;
    const q = search.toLowerCase();
    return GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div>
      {/* Search input styled as steampunk dial */}
      <div className="relative mb-6">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <Search size={16} style={{ color: "var(--sp-copper)" }} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un terme..."
          className="w-full pl-10 pr-4 py-2.5 text-sm font-body tracking-wide
            bg-[var(--bg-card)] border border-[var(--sp-copper)]/25 rounded-sm
            text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]
            focus:outline-none focus:border-[var(--sp-copper)]/50
            focus:shadow-[0_0_8px_rgba(184,115,51,0.15)]
            transition-all duration-200"
          aria-label="Rechercher dans le glossaire"
        />
      </div>

      {/* Glossary cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {GLOSSARY.map((g) => {
          const visible = filtered.includes(g);
          return (
            <div
              key={g.term}
              className="p-4 border border-[var(--sp-copper)]/20 rounded-sm bg-[var(--bg-card)]/80
                transition-all duration-300"
              style={{
                opacity: visible ? 1 : 0.15,
                transform: visible ? "none" : "scale(0.98)",
              }}
            >
              <h3
                className="font-display text-xs tracking-[0.1em] uppercase mb-2"
                style={{ color: "var(--sp-copper)" }}
              >
                {g.term}
              </h3>
              <p className="text-sm font-body leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {g.definition}
              </p>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8">
          <GearSVG size={40} color="var(--sp-rivet)" className="mx-auto mb-3 opacity-40" teeth={6} />
          <p className="text-sm font-body" style={{ color: "var(--text-tertiary)" }}>
            Aucun terme ne correspond à votre recherche.
          </p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */

export default function TechnologiePage() {
  const [unlocked, setUnlocked] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!sessionStorage.getItem("techno-unlocked");
    }
    return false;
  });
  const [activeSection, setActiveSection] = useState("imagerie");
  const [tocOpen, setTocOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
  }, []);

  // Scroll tracking for active section
  useEffect(() => {
    if (!unlocked || typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.1 }
    );

    // Observe all sections after a tick
    const timer = setTimeout(() => {
      sectionsRef.current.forEach((el) => observer.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [unlocked]);

  // GSAP section reveal animations
  useEffect(() => {
    if (!unlocked) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-sp-section]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [unlocked]);

  const handleTocSelect = useCallback((id: string) => {
    setActiveSection(id);
    setTocOpen(false);
    const el = sectionsRef.current.get(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="relative min-h-screen" style={{ "--sp-copper": "#B87333", "--sp-brass": "#C5A55A", "--sp-rivet": "#8B7355", "--sp-steam": "rgba(255,255,255,0.1)" } as React.CSSProperties}>
      {/* Lock overlay */}
      {!unlocked && <LockOverlay onComplete={handleUnlock} />}

      {/* Main content */}
      <div
        ref={mainRef}
        className={`
          transition-opacity duration-500
          ${unlocked ? "opacity-100" : "opacity-0 pointer-events-none"}
        `}
      >
        {/* ─── Background gear decorations (CSS-only) ─── */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
          <div className="sp-bg-gear sp-bg-gear-1">
            <GearSVG size={200} color="var(--sp-copper)" teeth={10} />
          </div>
          <div className="sp-bg-gear sp-bg-gear-2">
            <GearSVG size={140} color="var(--sp-brass)" teeth={8} />
          </div>
          <div className="sp-bg-gear sp-bg-gear-3">
            <GearSVG size={100} color="var(--sp-rivet)" teeth={6} />
          </div>
          <div className="sp-bg-gear sp-bg-gear-4">
            <GearSVG size={160} color="var(--sp-copper)" teeth={12} />
          </div>
          <div className="sp-bg-gear sp-bg-gear-5">
            <GearSVG size={90} color="var(--sp-brass)" teeth={7} />
          </div>
          {/* Steam wisps */}
          <div className="sp-steam-wisp sp-steam-1" />
          <div className="sp-steam-wisp sp-steam-2" />
          <div className="sp-steam-wisp sp-steam-3" />
        </div>

        {/* ─── Page header ─── */}
        <header className="relative z-10 pt-16 pb-8 sm:pt-20 sm:pb-10 px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Rivet />
            <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--sp-copper)]/40" />
            <SmallGearSVG size={22} color="var(--sp-copper)" className="sp-gear-spin-slow" teeth={8} />
            <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--sp-copper)]/40" />
            <Rivet />
          </div>
          <h1
            className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.15em] uppercase"
            style={{
              color: "var(--sp-copper)",
              textShadow:
                "0 0 30px rgba(184,115,51,0.25), 0 2px 0 rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            Arcano-Technologie
          </h1>
          <p
            className="mt-3 text-sm sm:text-base font-body tracking-wide max-w-xl mx-auto"
            style={{ color: "var(--sp-brass)", opacity: 0.7 }}
          >
            Les merveilles et les dangers de la convergence entre magie et industrie
          </p>
        </header>

        {/* ─── Two-column layout ─── */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 pb-20 lg:grid lg:grid-cols-[240px_1fr] lg:gap-8">
          {/* Left: Table of Contents */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <TableOfContents
              activeId={activeSection}
              onSelect={handleTocSelect}
              isOpen={tocOpen}
              onToggle={() => setTocOpen(!tocOpen)}
            />
          </aside>

          {/* Right: Content sections */}
          <article className="mt-6 lg:mt-0 space-y-12">
            {CHAPTERS.map((chapter) => {
              if (chapter.isGlossary) {
                return (
                  <section
                    key={chapter.id}
                    id={chapter.id}
                    ref={(el) => { if (el) sectionsRef.current.set(chapter.id, el); }}
                    data-sp-section
                    className="scroll-mt-24"
                  >
                    <RivetedHeader>{chapter.title}</RivetedHeader>
                    <GlossarySection />
                  </section>
                );
              }

              if (chapter.isForbidden) {
                return (
                  <section
                    key={chapter.id}
                    id={chapter.id}
                    ref={(el) => { if (el) sectionsRef.current.set(chapter.id, el); }}
                    data-sp-section
                    className="scroll-mt-24"
                  >
                    <div
                      className="relative rounded-sm overflow-hidden p-5 sm:p-6"
                      style={{
                        background: "radial-gradient(ellipse at top, rgba(127,29,29,0.12) 0%, transparent 60%), var(--bg-card)",
                        border: "1px solid rgba(220,38,38,0.25)",
                      }}
                    >
                      <RivetedHeader isForbidden>{chapter.title}</RivetedHeader>
                      <p className="font-body text-sm sm:text-base leading-relaxed mb-6" style={{ color: "var(--text-secondary)" }}>
                        {chapter.content}
                      </p>

                      {/* Forbidden items list */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        {FORBIDDEN_ITEMS.map((item) => (
                          <div
                            key={item.name}
                            className="p-4 border border-red-800/40 rounded-sm"
                            style={{
                              background: "linear-gradient(135deg, rgba(127,29,29,0.08) 0%, transparent 100%)",
                            }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
                              <h3 className="font-display text-xs tracking-[0.1em] uppercase text-red-400">
                                {item.name}
                              </h3>
                            </div>
                            <p className="text-sm font-body leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                              {item.reason}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Warning footer */}
                      <div className="mt-6 pt-4 border-t border-red-800/30 text-center">
                        <p
                          className="text-xs font-display tracking-[0.15em] uppercase text-red-500/80"
                          style={{ textShadow: "0 0 10px rgba(239,68,68,0.3)" }}
                        >
                          ⚠ Utilisation punie de mort par la Concorde Magique et l'Église Solaris ⚠
                        </p>
                      </div>
                    </div>
                  </section>
                );
              }

              // Normal content section
              return (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  ref={(el) => { if (el) sectionsRef.current.set(chapter.id, el); }}
                  data-sp-section
                  className="scroll-mt-24"
                >
                  <RivetedHeader>{chapter.title}</RivetedHeader>

                  {/* Content with steampunk card styling */}
                  <div
                    className="p-5 sm:p-6 border border-[var(--sp-copper)]/15 rounded-sm relative"
                    style={{
                      background: "linear-gradient(135deg, var(--bg-card) 0%, var(--bg-card)/80 100%)",
                    }}
                  >
                    {/* Subtle corner accents */}
                    <div className="absolute top-1 left-1 w-3 h-3 border-t border-l border-[var(--sp-copper)]/25 rounded-tl-sm" />
                    <div className="absolute top-1 right-1 w-3 h-3 border-t border-r border-[var(--sp-copper)]/25 rounded-tr-sm" />
                    <div className="absolute bottom-1 left-1 w-3 h-3 border-b border-l border-[var(--sp-copper)]/25 rounded-bl-sm" />
                    <div className="absolute bottom-1 right-1 w-3 h-3 border-b border-r border-[var(--sp-copper)]/25 rounded-br-sm" />

                    <p className="text-sm sm:text-base font-body leading-relaxed relative z-10" style={{ color: "var(--text-secondary)" }}>
                      {chapter.content}
                    </p>
                  </div>
                </section>
              );
            })}
          </article>
        </div>

        {/* ─── Bottom decorative footer ─── */}
        <footer className="relative z-10 py-10 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-[var(--sp-copper)]/30" />
            <SmallGearSVG size={18} color="var(--sp-copper)" className="sp-gear-spin-medium" teeth={6} />
            <div className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-[var(--sp-copper)]/30" />
          </div>
          <p className="mt-3 text-xs font-body tracking-wider" style={{ color: "var(--sp-rivet)", opacity: 0.5 }}>
            Fin de l'Encyclopédie Arcano-Technique
          </p>
        </footer>
      </div>
    </div>
  );
}