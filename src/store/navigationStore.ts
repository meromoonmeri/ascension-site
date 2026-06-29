import { create } from "zustand";

// Navigation types for the SPA router
export type PageType =
  | "home"
  | "cosmology"
  | "cosmology-detail"
  | "geography"
  | "geography-detail"
  | "arts"
  | "art-detail"
  | "technique"
  | "races"
  | "race-detail"
  | "race-technique"
  | "admin"
  | "bestiary"
  | "bestiary-detail"
  | "skilltree"
  | "factions"
  | "faction-detail"
  | "grimoire"
  | "artefacts"
  | "technologie"
  | "scaling"
  | "search"
  | "profile";

interface NavigationState {
  currentPage: PageType;
  pageParams: Record<string, string>;
  previousPage: PageType | null;
  isTransitioning: boolean;
  // History for back navigation
  history: { page: PageType; params: Record<string, string> }[];
  navigate: (page: PageType, params?: Record<string, string>) => void;
  goBack: () => void;
  setTransitioning: (val: boolean) => void;
  // Search
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  // Mobile menu
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  // Preloader
  preloaderComplete: boolean;
  setPreloaderComplete: (complete: boolean) => void;
}

export const useNavigation = create<NavigationState>((set, get) => ({
  currentPage: "home",
  pageParams: {},
  previousPage: null,
  isTransitioning: false,
  history: [],
  searchOpen: false,
  mobileMenuOpen: false,
  preloaderComplete: false,

  navigate: (page, params = {}) => {
    const state = get();
    // Don't navigate if already on the same page with same params
    if (state.currentPage === page && JSON.stringify(state.pageParams) === JSON.stringify(params)) return;

    set({
      previousPage: state.currentPage,
      currentPage: page,
      pageParams: params,
      isTransitioning: true,
      history: [...state.history, { page: state.currentPage, params: state.pageParams }],
      mobileMenuOpen: false,
      searchOpen: false,
    });

    // Reset transitioning after animation completes (handled by GSAP)
    setTimeout(() => {
      set({ isTransitioning: false });
    }, 800);
  },

  goBack: () => {
    const state = get();
    if (state.history.length === 0) return;
    const prev = state.history[state.history.length - 1];
    const newHistory = state.history.slice(0, -1);
    set({
      currentPage: prev.page,
      pageParams: prev.params,
      previousPage: state.currentPage,
      isTransitioning: true,
      history: newHistory,
      mobileMenuOpen: false,
    });
    setTimeout(() => {
      set({ isTransitioning: false });
    }, 800);
  },

  setTransitioning: (val) => set({ isTransitioning: val }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setPreloaderComplete: (complete) => set({ preloaderComplete: complete }),
}));

// Breadcrumb helper
export function getBreadcrumbs(state: NavigationState): { label: string; page: PageType; params?: Record<string, string> }[] {
  const crumbs: { label: string; page: PageType; params?: Record<string, string> }[] = [
    { label: "Accueil", page: "home" },
  ];

  const { currentPage, pageParams } = state;

  switch (currentPage) {
    case "cosmology":
      crumbs.push({ label: "Cosmologie", page: "cosmology" });
      break;
    case "cosmology-detail":
      crumbs.push({ label: "Cosmologie", page: "cosmology" });
      crumbs.push({ label: pageParams.title || "Détail", page: currentPage, params: pageParams });
      break;
    case "geography":
      crumbs.push({ label: "Géographie & Factions", page: "geography" });
      break;
    case "geography-detail":
      crumbs.push({ label: "Géographie & Factions", page: "geography" });
      crumbs.push({ label: pageParams.title || "Détail", page: currentPage, params: pageParams });
      break;
    case "arts":
      crumbs.push({ label: "Arts", page: "arts" });
      break;
    case "art-detail":
      crumbs.push({ label: "Arts", page: "arts" });
      crumbs.push({ label: pageParams.name || "Art", page: currentPage, params: pageParams });
      break;
    case "races":
      crumbs.push({ label: "Races", page: "races" });
      break;
    case "race-detail":
      crumbs.push({ label: "Races", page: "races" });
      crumbs.push({ label: pageParams.name || "Race", page: currentPage, params: pageParams });
      break;
    case "race-technique":
    case "technique":
      crumbs.push({ label: "Technique", page: currentPage, params: pageParams });
      break;
    case "bestiary":
      crumbs.push({ label: "Bestiaire", page: "bestiary" });
      break;
    case "bestiary-detail":
      crumbs.push({ label: "Bestiaire", page: "bestiary" });
      crumbs.push({ label: pageParams.name || "Créature", page: currentPage, params: pageParams });
      break;
    case "skilltree":
      crumbs.push({ label: "Arbres de Compétences", page: "skilltree" });
      break;
    case "factions":
      crumbs.push({ label: "Factions", page: "factions" });
      break;
    case "faction-detail":
      crumbs.push({ label: "Factions", page: "factions" });
      crumbs.push({ label: pageParams.name || "Faction", page: currentPage, params: pageParams });
      break;
    case "grimoire":
      crumbs.push({ label: "Grimoire", page: "grimoire" });
      break;
    case "artefacts":
      crumbs.push({ label: "Donjons & Artefacts", page: "artefacts" });
      break;
    case "technologie":
      crumbs.push({ label: "Technologie", page: "technologie" });
      break;
    case "scaling":
      crumbs.push({ label: "Calculateur de Scaling", page: "scaling" });
      break;
    case "profile":
      crumbs.push({ label: "Profil", page: "profile" });
      break;
    case "admin":
      crumbs.push({ label: "Administration", page: "admin" });
      break;
  }

  return crumbs;
}