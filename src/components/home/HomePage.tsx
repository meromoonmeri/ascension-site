"use client";

import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import { useNavigation } from "@/store/navigationStore";
import { RACE_DATA } from "@/data/races";
import { ART_DATA } from "@/data/arts";
import { SectionSeparator, OrnateCard, FourPointStar } from "@/components/shared/Ornaments";

// ==========================================
// VIDEO BACKGROUND COMPONENT
// Replaces particle canvas with cinematic video bg
// ==========================================
function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOpacity, setVideoOpacity] = useState(0.35);
  const rafRef = useRef<number>(0);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const handleScroll = useCallback(() => {
    if (prefersReducedMotion) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight * 0.5;
      const progress = Math.min(scrollY / vh, 1);
      const opacity = 0.35 * (1 - progress);
      setVideoOpacity(opacity);
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [handleScroll]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <video
      ref={videoRef}
      src="/api/video"
      autoPlay
      muted
      loop
      playsInline
      className="absolute inset-0 w-full h-full object-cover"
      style={{
        opacity: videoOpacity,
        transform: `translateZ(0)`,
        willChange: "opacity",
      }}
      aria-hidden="true"
    />
  );
}

// ==========================================
// SCROLL WORD REVEAL COMPONENT
// Large typography that reveals on scroll (EverSwap style)
// ==========================================
function ScrollWord({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion) return;

    let ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: 60, opacity: 0, skewY: 3 },
        {
          y: 0,
          opacity: 1,
          skewY: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 85%",
            end: "top 50%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-[0.05em] text-engraved leading-none text-txt-primary">
        {text}
      </span>
    </div>
  );
}

const prefersReducedMotion =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

// ==========================================
// MAIN HOMEPAGE COMPONENT
// ==========================================
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { navigate } = useNavigation();

  // Register ScrollTrigger and set up scroll-based animations
  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    let ctx = gsap.context(() => {
      // Fade in sections on scroll
      gsap.utils.toArray<HTMLElement>(".scroll-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Staggered card reveals
      gsap.utils.toArray<HTMLElement>(".stagger-reveal").forEach((el) => {
        const cards = el.querySelectorAll(".stagger-item");
        gsap.fromTo(
          cards,
          { y: 30, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Video Background */}
        <VideoBackground />

        {/* Radial gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-radial pointer-events-none z-[1]"
          style={{
            background: "radial-gradient(ellipse at center, transparent 20%, var(--bg-primary) 70%)",
          }}
        />

        {/* Hero Content */}
        <div className="relative z-[2] text-center px-4">
          {/* Logo — large, prominent, with glow halo */}
          <div className="hero-logo mb-6 relative">
            {/* Glow halo behind logo for dark bg contrast */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl opacity-20"
                style={{ background: "radial-gradient(circle, rgba(192,192,192,0.6) 0%, transparent 70%)" }}
              />
            </div>
            <div className="relative inline-block rounded-lg overflow-hidden shadow-2xl"
              style={{
                boxShadow: "0 0 60px rgba(192,192,192,0.15), 0 0 120px rgba(192,192,192,0.05)",
              }}
            >
              <img
                src="/logo.png"
                alt="ASCENSION ノミステリ RP"
                width={450}
                height={260}
                className="w-[280px] sm:w-[380px] md:w-[450px] h-auto object-contain"
                style={{ filter: "brightness(1.1) contrast(1.05)" }}
              />
            </div>
          </div>

          {/* Subtitle */}
          <p className="font-body text-lg sm:text-xl text-txt-secondary max-w-2xl mx-auto leading-relaxed opacity-0 hero-subtitle">
            Explorez l&apos;univers d&apos;Ascension — ses races, ses arts, ses techniques.
            Un wiki officiel pour les aventuriers de tous rangs.
          </p>

          {/* Scroll indicator */}
          <div className="mt-16 hero-scroll-indicator opacity-0">
            <button
              onClick={() => {
                document.getElementById("home-content")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex flex-col items-center gap-2 text-txt-tertiary hover:text-silver transition-colors group"
            >
              <span className="font-display text-[0.65rem] tracking-[0.3em] uppercase">Découvrir</span>
              <div className="w-px h-8 bg-gradient-to-b from-txt-tertiary to-transparent group-hover:from-silver transition-colors" />
            </button>
          </div>
        </div>
      </section>

      {/* ===== SCROLL CONTENT ===== */}
      <div id="home-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Large Word Reveals */}
        <section className="py-24 sm:py-32">
          <ScrollWord text="POUVOIR" className="mb-4 sm:mb-6" />
          <ScrollWord text="DESTIN" className="mb-4 sm:mb-6" />
          <ScrollWord text="ASCENSION" />
        </section>

        <SectionSeparator />

        {/* ===== WHAT IS ASCENSION ===== */}
        <section className="py-20 scroll-reveal">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-2xl sm:text-3xl text-txt-accent mb-6 tracking-[0.12em] text-engraved">
              UN MONDE DE POUVOIR INFINI
            </h2>
            <p className="font-body text-lg text-txt-secondary leading-relaxed mb-6">
              Ascension est un univers de rôle-play narratif où huit races, huit arts de magie
              et plus de 1 750 techniques s&apos;entrecroisent dans un monde façonné par des
              Dragons Primordiaux. De la gestion de l&apos;Éther aux profondeurs des Donjons,
              chaque choix forge votre destin.
            </p>
            <p className="font-body text-base text-txt-tertiary leading-relaxed">
              Ce wiki est votre grimoire officiel — consultez les fiches de techniques,
              explorez la cosmologie, et maîtrisez les mécaniques qui définissent le monde
              d&apos;Ascension.
            </p>
          </div>
        </section>

        <SectionSeparator />

        {/* ===== FEATURED RACES ===== */}
        <section className="py-20">
          <div className="scroll-reveal mb-12">
            <h2 className="font-display text-xl sm:text-2xl text-txt-accent tracking-[0.12em] text-engraved text-center">
              LES HUIT RACES
            </h2>
            <p className="font-body text-txt-tertiary text-center mt-3 text-sm">
              Chaque race possède son arbre de progression, ses capacités uniques et sa palette chromatique
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-reveal">
            {RACE_DATA.map((race) => (
              <OrnateCard
                key={race.id}
                glowColor={race.colors.glow}
                className="stagger-item"
                onClick={() => navigate("race-detail", { raceId: race.id, name: race.name })}
              >
                <div className="p-4 sm:p-6 text-center">
                  <div className="text-3xl mb-3">{race.icon}</div>
                  <h3
                    className="font-display text-sm sm:text-base tracking-[0.08em] text-engraved"
                    style={{ color: race.colors.text }}
                  >
                    {race.name.toUpperCase()}
                  </h3>
                  <p
                    className="font-body text-xs mt-1 opacity-60"
                    style={{ color: race.colors.text }}
                  >
                    {race.nameJp}
                  </p>
                </div>
              </OrnateCard>
            ))}
          </div>
          <div className="text-center mt-8 scroll-reveal">
            <button
              onClick={() => navigate("races")}
              className="font-display text-xs tracking-[0.2em] uppercase text-txt-tertiary hover:text-silver transition-colors border border-bdr-secondary hover:border-silver px-6 py-2.5 rounded"
            >
              Voir toutes les races
            </button>
          </div>
        </section>

        <SectionSeparator />

        {/* ===== FEATURED ARTS ===== */}
        <section className="py-20">
          <div className="scroll-reveal mb-12">
            <h2 className="font-display text-xl sm:text-2xl text-txt-accent tracking-[0.12em] text-engraved text-center">
              LES HUIT ARTS
            </h2>
            <p className="font-body text-txt-tertiary text-center mt-3 text-sm">
              Huit arts de magie couvrant l&apos;ensemble des pratiques d&apos;Ascension
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-reveal">
            {ART_DATA.map((art) => (
              <OrnateCard
                key={art.id}
                glowColor={art.colors.glow}
                className="stagger-item"
                onClick={() => navigate("art-detail", { artId: art.id, name: art.name })}
              >
                <div className="p-4 sm:p-6 text-center">
                  <div className="text-3xl mb-3">{art.icon}</div>
                  <h3
                    className="font-display text-xs sm:text-sm tracking-[0.08em] text-engraved"
                    style={{ color: art.colors.text }}
                  >
                    {art.name.toUpperCase()}
                  </h3>
                  <p
                    className="font-body text-[0.65rem] mt-1 opacity-60"
                    style={{ color: art.colors.text }}
                  >
                    {art.subtitle}
                  </p>
                </div>
              </OrnateCard>
            ))}
          </div>
          <div className="text-center mt-8 scroll-reveal">
            <button
              onClick={() => navigate("arts")}
              className="font-display text-xs tracking-[0.2em] uppercase text-txt-tertiary hover:text-silver transition-colors border border-bdr-secondary hover:border-silver px-6 py-2.5 rounded"
            >
              Voir tous les arts
            </button>
          </div>
        </section>

        <SectionSeparator />

        {/* ===== COSMOLOGY TEASER ===== */}
        <section className="py-20 scroll-reveal">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-xl sm:text-2xl text-txt-accent tracking-[0.12em] text-engraved mb-6">
              COSMOLOGIE & GÉOGRAPHIE
            </h2>
            <p className="font-body text-base text-txt-secondary leading-relaxed mb-8">
              Des Dragons Primordiaux qui façonnèrent la réalité aux Donjons nés de l&apos;énergie
              brute — explorez les fondements du monde d&apos;Ascension.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate("cosmology")}
                className="font-display text-xs tracking-[0.15em] uppercase border border-bdr-accent text-txt-accent hover:border-gold hover:text-gold px-6 py-3 rounded transition-all duration-300"
              >
                Cosmologie
              </button>
              <button
                onClick={() => navigate("geography")}
                className="font-display text-xs tracking-[0.15em] uppercase border border-bdr-accent text-txt-accent hover:border-gold hover:text-gold px-6 py-3 rounded transition-all duration-300"
              >
                Géographie & Factions
              </button>
            </div>
          </div>
        </section>

        {/* Bottom spacer */}
        <div className="h-20" />
      </div>
    </div>
  );
}