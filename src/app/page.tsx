"use client";

import { useEffect, useRef, useCallback, lazy, Suspense } from "react";
import gsap from "gsap";
import { useNavigation } from "@/store/navigationStore";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useAudioNavigation } from "@/hooks/useAudioNavigation";
import { playThemeToggle } from "@/lib/audioEngine";

// Layout — always loaded (small, shared)
import Preloader from "@/components/layout/Preloader";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SearchOverlay from "@/components/layout/SearchOverlay";
import AudioControls from "@/components/layout/AudioControls";

// Core pages — loaded immediately (small, first-paint critical)
import HomePage from "@/components/home/HomePage";

// ─── Lazy-loaded pages (loaded on demand) ───────────────────
const RaceGridPage = lazy(() => import("@/components/races/RaceGridPage"));
const RaceDetailPage = lazy(() => import("@/components/races/RaceDetailPage"));
const ArtGridPage = lazy(() => import("@/components/arts/ArtPages").then(m => ({ default: m.ArtGridPage })));
const ArtDetailPage = lazy(() => import("@/components/arts/ArtPages").then(m => ({ default: m.ArtDetailPage })));
const CosmologyPage = lazy(() => import("@/components/cosmology/CosmologyPage"));
const CosmologyDetailPage = lazy(() => import("@/components/cosmology/DetailPage"));
const TechniqueDisplayPage = lazy(() => import("@/components/technique/TechniqueDisplayPage"));
const SkillTreePage = lazy(() => import("@/components/skilltree/SkillTreePage"));
const AdminPage = lazy(() => import("@/components/admin/AdminPage"));
const WorldMapPage = lazy(() => import("@/components/geography/WorldMapPage"));
const BestiaryPage = lazy(() => import("@/components/bestiary/BestiaryPage"));
const BestiaryDetail = lazy(() => import("@/components/bestiary/BestiaryDetail"));
const FactionsPage = lazy(() => import("@/components/factions/FactionsPage"));
const FactionDetailPage = lazy(() => import("@/components/factions/FactionDetailPage"));
const GrimoirePage = lazy(() => import("@/components/grimoire/GrimoirePage"));
const ArtefactsPage = lazy(() => import("@/components/artefacts/ArtefactsPage"));
const TechnologiePage = lazy(() => import("@/components/technologie/TechnologiePage"));
const ScalingPage = lazy(() => import("@/components/scaling/ScalingPage"));
const ProfilePage = lazy(() => import("@/components/profile/ProfilePage"));

// ─── Minimal page loader ────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }}
        />
        <span className="font-display text-xs tracking-[0.2em] text-txt-tertiary uppercase">Chargement…</span>
      </div>
    </div>
  );
}

export default function AscensionWiki() {
  const {
    currentPage,
    preloaderComplete,
    isTransitioning,
    setPreloaderComplete,
  } = useNavigation();
  const { isDark, toggleTheme } = useTheme();
  const contentRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<HTMLDivElement>(null);

  // ─── OAuth token capture (must be at root, not in individual pages) ─────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      localStorage.setItem("ascension-session-token", token);
      window.history.replaceState({}, "", "/");
    }
  }, []);

  // Audio system — hooks into navigation, search, menu, scroll
  useAudioNavigation();

  // GSAP Theme Transition — Eclipse/Dawn effect
  const themeTransition = useCallback(
    (e: React.MouseEvent) => {
      if (isTransitioning || !transitionRef.current) return;
      playThemeToggle();

      const x = e.clientX;
      const y = e.clientY;

      const overlay = document.createElement("div");
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9500;
        pointer-events: none;
        border-radius: 50%;
        transform: scale(0);
        transform-origin: ${x}px ${y}px;
      `;
      overlay.style.background = isDark
        ? "radial-gradient(circle, rgba(245,240,232,1) 0%, rgba(245,240,232,0.95) 50%, rgba(245,240,232,0.8) 100%)"
        : "radial-gradient(circle, rgba(10,10,15,1) 0%, rgba(10,10,15,0.95) 50%, rgba(10,10,15,0.8) 100%)";

      document.body.appendChild(overlay);

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        gsap.to(overlay, {
          opacity: 0.7,
          duration: 0.3,
          onComplete: () => {
            toggleTheme(e);
            gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: () => overlay.remove() });
          },
        });
      } else {
        const tl = gsap.timeline();
        tl.to(overlay, {
          scale: 5,
          duration: 0.5,
          ease: "power2.in",
          onComplete: () => toggleTheme(e),
        })
          .to(
            overlay,
            {
              scale: 8,
              opacity: 0,
              duration: 0.4,
              ease: "power2.out",
              onComplete: () => overlay.remove(),
            },
            "+=0.05"
          );
      }
    },
    [isDark, toggleTheme, isTransitioning]
  );

  // Page transition animation
  useEffect(() => {
    if (!preloaderComplete || !contentRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    if (isTransitioning) {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    }
  }, [currentPage, isTransitioning, preloaderComplete]);

  // Scroll to top on page change
  useEffect(() => {
    if (preloaderComplete) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [currentPage, preloaderComplete]);

  // Hero entrance animations (after preloader)
  useEffect(() => {
    if (!preloaderComplete || currentPage !== "home") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      document.querySelectorAll(".hero-logo, .hero-subtitle, .hero-scroll-indicator").forEach((el) => {
        (el as HTMLElement).style.opacity = "1";
      });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      tl.fromTo(
        ".hero-logo",
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 0.9, y: 0, scale: 1, duration: 1, ease: "power3.out" }
      )
        .fromTo(
          ".hero-subtitle",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
          "-=0.5"
        )
        .fromTo(
          ".hero-scroll-indicator",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          "-=0.3"
        );
    });

    return () => ctx.revert();
  }, [preloaderComplete, currentPage]);

  // Pass themeTransition to window for header access
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__ascensionThemeTransition = themeTransition;
    return () => {
      delete (window as unknown as Record<string, unknown>).__ascensionThemeTransition;
    };
  }, [themeTransition]);

  // Render the current page
  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage />;
      case "cosmology":
        return <Suspense fallback={<PageLoader />}><CosmologyPage /></Suspense>;
      case "cosmology-detail":
        return <Suspense fallback={<PageLoader />}><CosmologyDetailPage /></Suspense>;
      case "geography":
        return <Suspense fallback={<PageLoader />}><WorldMapPage /></Suspense>;
      case "geography-detail":
        return <Suspense fallback={<PageLoader />}><CosmologyDetailPage /></Suspense>;
      case "arts":
        return <Suspense fallback={<PageLoader />}><ArtGridPage /></Suspense>;
      case "art-detail":
        return <Suspense fallback={<PageLoader />}><ArtDetailPage /></Suspense>;
      case "races":
        return <Suspense fallback={<PageLoader />}><RaceGridPage /></Suspense>;
      case "race-detail":
        return <Suspense fallback={<PageLoader />}><RaceDetailPage /></Suspense>;
      case "race-technique":
        return <Suspense fallback={<PageLoader />}><TechniqueDisplayPage /></Suspense>;
      case "bestiary":
        return <Suspense fallback={<PageLoader />}><BestiaryPage /></Suspense>;
      case "bestiary-detail":
        return <Suspense fallback={<PageLoader />}><BestiaryDetail /></Suspense>;
      case "skilltree":
        return <Suspense fallback={<PageLoader />}><SkillTreePage /></Suspense>;
      case "factions":
        return <Suspense fallback={<PageLoader />}><FactionsPage /></Suspense>;
      case "faction-detail":
        return <Suspense fallback={<PageLoader />}><FactionDetailPage /></Suspense>;
      case "grimoire":
        return <Suspense fallback={<PageLoader />}><GrimoirePage /></Suspense>;
      case "admin":
        return <Suspense fallback={<PageLoader />}><AdminPage /></Suspense>;
      case "artefacts":
        return <Suspense fallback={<PageLoader />}><ArtefactsPage /></Suspense>;
      case "technologie":
        return <Suspense fallback={<PageLoader />}><TechnologiePage /></Suspense>;
      case "scaling":
        return <Suspense fallback={<PageLoader />}><ScalingPage /></Suspense>;
      case "profile":
        return <Suspense fallback={<PageLoader />}><ProfilePage /></Suspense>;
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {/* Preloader */}
      {!preloaderComplete && <Preloader onComplete={() => setPreloaderComplete(true)} />}

      {/* Theme transition overlay container */}
      <div ref={transitionRef} />

      {/* Main layout */}
      <div className="min-h-screen flex flex-col">
        {/* Header — full on home, compact elsewhere */}
        <Header
          mode={currentPage === "home" ? "full" : "compact"}
          onThemeToggle={themeTransition}
        />

        {/* Content */}
        <main ref={contentRef} className="flex-1" key={currentPage}>
          {preloaderComplete && renderPage()}
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Search overlay */}
      <SearchOverlay />

      {/* Audio controls — floating widget */}
      <AudioControls />
    </>
  );
}