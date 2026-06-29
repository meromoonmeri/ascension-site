"use client";

import { useState } from "react";
import { RACE_DATA } from "@/data/races";
import { SKILL_TREES } from "@/data/skillTrees";
import { useNavigation } from "@/store/navigationStore";
import SkillTreeView from "./SkillTreeView";
import { ArrowLeft } from "lucide-react";

export default function SkillTreePage() {
  const { navigate } = useNavigation();
  const [selectedRaceId, setSelectedRaceId] = useState<string | null>(null);

  const selectedTree = selectedRaceId ? SKILL_TREES.find(t => t.raceId === selectedRaceId) : null;
  const selectedRace = selectedRaceId ? RACE_DATA.find(r => r.id === selectedRaceId) : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="border-b border-bdr-secondary bg-surface-secondary/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => navigate(selectedRaceId ? "races" : "home")}
            className="flex items-center gap-2 text-txt-tertiary hover:text-txt-primary transition-colors mb-4 font-body text-sm"
          >
            <ArrowLeft size={16} />
            <span>Retour</span>
          </button>

          <div className="flex items-center gap-3 mb-1">
            <span className="text-lg">✦</span>
            <h1 className="font-display text-2xl sm:text-3xl tracking-[0.12em] uppercase text-txt-primary">
              Arbres de Compétences
            </h1>
            <span className="text-lg">✦</span>
          </div>
          <p className="font-body text-sm text-txt-tertiary max-w-2xl">
            Explorez la progression de chaque race à travers les rangs F → EX.
            Les branches de variantes se séparent au rang E et convergent au rang B.
          </p>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {!selectedRaceId ? (
          /* ── Race Selector Grid ── */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {RACE_DATA.map((race) => {
              const hasTree = SKILL_TREES.some(t => t.raceId === race.id);
              return (
                <button
                  key={race.id}
                  onClick={() => hasTree && setSelectedRaceId(race.id)}
                  disabled={!hasTree}
                  className={`
                    group relative p-4 rounded-lg border text-left
                    transition-all duration-300
                    ${hasTree
                      ? "border-bdr-secondary hover:border-bdr-accent bg-surface-elevated/50 hover:bg-surface-elevated cursor-pointer"
                      : "border-bdr-secondary/30 bg-surface-secondary/20 opacity-40 cursor-not-allowed"
                    }
                  `}
                >
                  {/* Race color accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-0.5 rounded-t-lg opacity-60 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: race.colors.primary }}
                  />

                  <div className="text-2xl mb-2">{race.icon}</div>
                  <div className="font-display text-xs tracking-[0.12em] uppercase text-txt-primary group-hover:text-silver-bright transition-colors">
                    {race.name}
                  </div>
                  <div className="font-body text-[0.65rem] text-txt-tertiary mt-1 italic">
                    {race.nameJp}
                  </div>
                  {hasTree && (
                    <div className="mt-2 flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: race.colors.primary }} />
                      <span className="font-mono text-[0.55rem] text-txt-tertiary">
                        {SKILL_TREES.find(t => t.raceId === race.id)?.ranks.length || 0} rangs
                      </span>
                    </div>
                  )}
                  {!hasTree && (
                    <div className="mt-2 font-mono text-[0.55rem] text-txt-tertiary/50">
                      Bientôt disponible
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : selectedTree && selectedRace ? (
          /* ── Tree View ── */
          <div key={selectedRaceId}>
            {/* Tree Header */}
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setSelectedRaceId(null)}
                className="p-1.5 rounded border border-bdr-secondary hover:border-bdr-accent text-txt-tertiary hover:text-txt-primary transition-all"
                aria-label="Retour à la sélection"
              >
                <ArrowLeft size={16} />
              </button>
              <div
                className="w-1 h-8 rounded-full"
                style={{ backgroundColor: selectedRace.colors.primary }}
              />
              <div>
                <h2 className="font-display text-xl tracking-[0.1em] uppercase text-txt-primary">
                  {selectedTree.raceName}
                </h2>
                <div className="flex items-center gap-3 text-xs text-txt-tertiary">
                  <span className="font-body italic">{selectedTree.raceNameJp}</span>
                  {selectedTree.variants.length > 0 && (
                    <span className="font-mono">
                      {selectedTree.variants.length} variantes · convergence rang {selectedTree.convergenceRank}
                    </span>
                  )}
                  {selectedTree.variants.length === 0 && (
                    <span className="font-mono">Aucune variante — arbre linéaire</span>
                  )}
                </div>
              </div>
            </div>

            {/* Variant Tabs (if variants exist) */}
            {selectedTree.variants.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => setSelectedRaceId(null)}
                  className="font-display text-[0.6rem] tracking-[0.12em] uppercase px-3 py-1.5 rounded border border-bdr-secondary hover:border-bdr-accent text-txt-tertiary hover:text-txt-primary transition-all"
                >
                  Toutes les branches
                </button>
                {selectedTree.variants.map((v) => (
                  <button
                    key={v.id}
                    className="font-display text-[0.6rem] tracking-[0.12em] uppercase px-3 py-1.5 rounded border transition-all"
                    style={{
                      borderColor: v.accentColor + "60",
                      color: v.accentColor,
                    }}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            )}

            {/* Tree */}
            <div className="border border-bdr-secondary rounded-lg overflow-hidden bg-surface-secondary/30">
              <SkillTreeView
                tree={selectedTree}
                raceColor={selectedRace.colors.primary}
                raceSecondary={selectedRace.colors.secondary}
                raceGlow={selectedRace.colors.glow}
                raceBg={selectedRace.colors.bg}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}