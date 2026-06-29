"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Menu, X, Search, Sun, Moon, MessageCircle, User, ChevronDown, ChevronRight, Map, Users, BookOpen, Wand2, Gem, Cpu } from "lucide-react";
import { useNavigation, type PageType } from "@/store/navigationStore";
import { useTheme } from "@/components/layout/ThemeProvider";

interface HeaderProps { mode: "full" | "compact"; onThemeToggle?: (e: React.MouseEvent) => void; }

interface NavChild { label: string; page: PageType; icon?: React.ReactNode; }
interface NavItem { label: string; page?: PageType; children?: NavChild[]; }

const NAV_ITEMS: NavItem[] = [
  { label: "ACCUEIL", page: "home" },
  { label: "COSMOLOGIE", page: "cosmology" },
  { label: "GÉOGRAPHIE", page: "geography", children: [
    { label: "Carte du Monde", page: "geography", icon: <Map size={14} /> },
    { label: "Royaumes d'Aurelon", page: "geography", icon: <Map size={14} /> },
  ]},
  { label: "ARTS", page: "arts" },
  { label: "UNIVERS", children: [
    { label: "Races", page: "races", icon: <Users size={14} /> },
    { label: "Bestiaire", page: "bestiary", icon: <Wand2 size={14} /> },
    { label: "Grimoire", page: "grimoire", icon: <BookOpen size={14} /> },
    { label: "Artefacts", page: "artefacts", icon: <Gem size={14} /> },
    { label: "Technologie", page: "technologie", icon: <Cpu size={14} /> },
  ]},
  { label: "FACTIONS", page: "factions" },
  { label: "SCALING", page: "scaling" },
];

const DISCORD_URL = "https://discord.gg/svAvDbBx36";

function isItemActive(item: NavItem, currentPage: PageType): boolean {
  if (item.page && currentPage === item.page) return true;
  if (item.children) return item.children.some(c => currentPage === c.page || currentPage === `${c.page}-detail`);
  return false;
}

function isChildOfLabel(label: string, currentPage: PageType): boolean {
  const item = NAV_ITEMS.find(i => i.label === label);
  return item?.children?.some(c => c.page === currentPage || currentPage === `${c.page}-detail`) ?? false;
}

export default function Header({ mode, onThemeToggle }: HeaderProps) {
  const { currentPage, navigate, setSearchOpen, mobileMenuOpen, setMobileMenuOpen } = useNavigation();
  const { isDark, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "full") return;
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const isFull = mode === "full";

  const handleDiscordLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;
    const redirect = typeof window !== "undefined" ? `${window.location.origin}/api/auth/discord` : "";
    if (!clientId) { window.open(DISCORD_URL, "_blank"); return; }
    window.location.href = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirect)}&response_type=code&scope=identify%20guilds`;
  };

  const handleNav = useCallback((page: PageType) => { navigate(page); setOpenDropdown(null); }, [navigate]);

  const toggleMobile = useCallback((label: string) => {
    setMobileExpanded(prev => prev === label ? null : label);
  }, []);

  const isMobileExpanded = (label: string) => {
    if (mobileExpanded !== null) return mobileExpanded === label;
    return isChildOfLabel(label, currentPage);
  };

  return (
    <>
      <header className={`sticky top-0 z-40 w-full transition-all duration-500 ease-out border-b ${isFull ? scrolled ? "bg-[var(--bg-primary)]/80 backdrop-blur-md border-b-[var(--border-secondary)]" : "bg-transparent border-b-transparent" : "bg-[var(--bg-primary)] border-b-[var(--border-secondary)]"}`} style={{ height: isFull ? "72px" : "56px" }}>
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate("home")} className="flex items-center gap-2 shrink-0 group" aria-label="Accueil">
            <Image src="/logo.png" alt="Ascension Wiki" width={isFull ? 140 : 100} height={isFull ? 40 : 30} className={`max-h-[${isFull ? 40 : 30}px] w-auto object-contain transition-opacity duration-300 group-hover:opacity-80`} priority />
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item, currentPage);
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = openDropdown === item.label;
              const itemKey = item.page || item.label;
              return (
                <div key={itemKey} className="relative" onMouseEnter={() => hasChildren && setOpenDropdown(item.label)} onMouseLeave={() => setOpenDropdown(null)}>
                  <button onClick={() => hasChildren ? null : handleNav(item.page!)} className={`font-display text-xs tracking-[0.14em] uppercase px-3 py-2 rounded-sm transition-all duration-300 relative flex items-center gap-1.5 ${active ? "text-[var(--silver-bright)]" : "text-[var(--text-secondary)] hover:text-[var(--silver-bright)]"}`}>
                    {item.label}
                    {hasChildren && <ChevronDown size={10} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />}
                    <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-px bg-[var(--silver-bright)] transition-all duration-300 ${active ? "w-4 opacity-100" : "w-0 opacity-0"}`} />
                    <span className="absolute inset-0 rounded-sm opacity-0 hover:opacity-100 transition-opacity duration-300 bg-[var(--silver-bright)]/[0.04]" />
                  </button>
                  {hasChildren && isOpen && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50">
                      <div className="relative py-2 min-w-[220px] bg-[var(--bg-card)] border border-[var(--border-primary)] rounded-lg shadow-2xl shadow-black/40 overflow-hidden">
                        <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-[var(--gold)]/40 to-transparent" />
                        {item.children!.map((child) => {
                          const childActive = currentPage === child.page || currentPage === `${child.page}-detail`;
                          return (
                            <button key={child.label} onClick={() => handleNav(child.page)} className={`w-full text-left px-4 py-2.5 font-body text-sm transition-all duration-200 flex items-center gap-3 group/child ${childActive ? "text-[var(--silver-bright)] bg-[var(--silver-bright)]/[0.06]" : "text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--bg-elevated)]"}`}>
                              <span className={`transition-colors duration-200 ${childActive ? "text-[var(--gold)]" : "text-[var(--text-tertiary)] group-hover/child:text-[var(--gold)]"}`}>{child.icon}</span>
                              {child.label}
                              {childActive && <span className="ml-auto w-1 h-1 rounded-full bg-[var(--gold)]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <button onClick={() => setSearchOpen(true)} className="p-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--silver-bright)]/[0.06] transition-all duration-300" aria-label="Rechercher"><Search size={18} strokeWidth={1.5} /></button>
            <button onClick={(e) => (onThemeToggle ? onThemeToggle(e) : toggleTheme(e))} className="p-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--silver-bright)]/[0.06] transition-all duration-300" aria-label={isDark ? "Thème clair" : "Thème sombre"}>{isDark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}</button>
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="p-2 rounded-sm text-[var(--text-secondary)] hover:text-[#5865F2] hover:bg-[#5865F2]/[0.08] transition-all duration-300" aria-label="Discord"><MessageCircle size={18} strokeWidth={1.5} /></a>
            <button onClick={() => navigate("profile")} className={`p-2 rounded-sm transition-all duration-300 ${currentPage === "profile" ? "text-[var(--silver-bright)] bg-[var(--silver-bright)]/[0.06]" : "text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--silver-bright)]/[0.06]"}`} aria-label="Profil"><User size={18} strokeWidth={1.5} /></button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-sm text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--silver-bright)]/[0.06] transition-all duration-300" aria-label={mobileMenuOpen ? "Fermer" : "Menu"}>{mobileMenuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}</button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur-lg transition-all duration-500 ease-out ${mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-5 pt-5">
            <span className="font-display text-xs tracking-[0.14em] uppercase text-[var(--text-tertiary)]">Navigation</span>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-[var(--text-secondary)] hover:text-[var(--silver-bright)] transition-colors duration-300" aria-label="Fermer"><X size={24} strokeWidth={1.5} /></button>
          </div>
          <nav className="flex-1 flex flex-col overflow-y-auto px-5 pt-8">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item, currentPage);
              const hasChildren = item.children && item.children.length > 0;
              const expanded = isMobileExpanded(item.label);
              const itemKey = item.page || item.label;
              return (
                <div key={itemKey} className="mb-1">
                  <button onClick={() => hasChildren ? toggleMobile(item.label) : (() => { handleNav(item.page!); setMobileMenuOpen(false); })()} className={`w-full text-left flex items-center justify-between py-3 border-b border-[var(--border-primary)]/40 transition-all duration-300 ${active ? "text-[var(--silver-bright)]" : "text-[var(--text-tertiary)] hover:text-[var(--silver-bright)]"}`}>
                    <span className="font-display text-xl tracking-[0.18em] uppercase">{item.label}</span>
                    {hasChildren && <ChevronRight size={16} className={`transition-transform duration-300 ${expanded ? "rotate-90 text-[var(--gold)]" : ""}`} />}
                  </button>
                  {hasChildren && (
                    <div className={`overflow-hidden transition-all duration-400 ease-out ${expanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
                      <div className="pl-4 py-2 space-y-1">
                        {item.children!.map((child) => {
                          const childActive = currentPage === child.page || currentPage === `${child.page}-detail`;
                          return (
                            <button key={child.label} onClick={() => { handleNav(child.page); setMobileMenuOpen(false); }} className={`w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all duration-200 ${childActive ? "text-[var(--silver-bright)] bg-[var(--silver-bright)]/[0.06]" : "text-[var(--text-secondary)] hover:text-[var(--silver-bright)] hover:bg-[var(--bg-elevated)]"}`}>
                              <span className={childActive ? "text-[var(--gold)]" : "text-[var(--text-tertiary)]"}>{child.icon}</span>
                              <span className="font-body text-base">{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <button onClick={() => { navigate("profile"); setMobileMenuOpen(false); }} className={`w-full text-left py-3 border-b border-[var(--border-primary)]/40 font-display text-xl tracking-[0.18em] uppercase transition-all duration-300 mt-1 ${currentPage === "profile" ? "text-[var(--silver-bright)]" : "text-[var(--text-tertiary)] hover:text-[var(--silver-bright)]"}`}>PROFIL</button>
          </nav>
          <div className="flex items-center justify-center gap-4 px-5 pb-8">
            <button onClick={() => { handleDiscordLogin(); setMobileMenuOpen(false); }} className="p-3 rounded-sm text-[var(--text-secondary)] hover:text-[#5865F2] border border-[var(--border-primary)] transition-all duration-300 flex items-center gap-2 font-display text-xs tracking-wider uppercase"><MessageCircle size={18} strokeWidth={1.5} /> Connexion</button>
            <button onClick={() => { setSearchOpen(true); setMobileMenuOpen(false); }} className="p-3 rounded-sm text-[var(--text-secondary)] hover:text-[var(--silver-bright)] border border-[var(--border-primary)] transition-all duration-300" aria-label="Rechercher"><Search size={20} strokeWidth={1.5} /></button>
            <button onClick={(e) => (onThemeToggle ? onThemeToggle(e) : toggleTheme(e))} className="p-3 rounded-sm text-[var(--text-secondary)] hover:text-[var(--silver-bright)] border border-[var(--border-primary)] transition-all duration-300" aria-label="Thème">{isDark ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}</button>
          </div>
        </div>
      </div>
    </>
  );
}