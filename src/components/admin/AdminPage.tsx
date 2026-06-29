"use client";

import { useState } from "react";
import { useNavigation } from "@/store/navigationStore";
import { SectionSeparator } from "@/components/shared/Ornaments";
import { Lock, Eye, Palette, Image, Music, ArrowLeft, Save, RotateCcw } from "lucide-react";

export default function AdminPage() {
  const { goBack } = useNavigation();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"content" | "appearance" | "media">("content");
  const [error, setError] = useState("");

  const handleLogin = () => {
    // Simple password protection — in production this would use KV/Cloudflare Functions
    if (password === "ascension-admin") {
      setAuthenticated(true);
      setError("");
    } else {
      setError("Mot de passe incorrect");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="card-ornate p-8 sm:p-12 max-w-md w-full text-center">
          <Lock className="w-8 h-8 text-gold mx-auto mb-6" />
          <h1 className="font-display text-xl tracking-[0.12em] text-engraved text-txt-accent mb-2">
            ADMINISTRATION
          </h1>
          <p className="font-body text-sm text-txt-tertiary mb-6">
            Accès réservé aux administrateurs du wiki
          </p>
          <div className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="Mot de passe"
              className="w-full bg-surface-tertiary border border-bdr-primary rounded px-4 py-2.5 font-mono text-sm text-txt-primary placeholder:text-txt-tertiary outline-none focus:border-gold transition-colors"
            />
            {error && <p className="text-red-400 text-xs font-body">{error}</p>}
            <button
              onClick={handleLogin}
              className="w-full font-display text-xs tracking-[0.15em] uppercase border border-gold text-gold hover:bg-gold hover:text-surface-primary px-6 py-2.5 rounded transition-all duration-300"
            >
              Connexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={goBack}
          className="text-txt-tertiary hover:text-silver transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-xl tracking-[0.12em] text-engraved text-txt-accent">
            PANNEAU D&apos;ADMINISTRATION
          </h1>
          <p className="font-body text-xs text-txt-tertiary mt-0.5">
            Gestion du contenu, de l&apos;apparence et des médias
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-bdr-secondary mb-8">
        {[
          { id: "content" as const, label: "Contenu", icon: Eye },
          { id: "appearance" as const, label: "Apparence", icon: Palette },
          { id: "media" as const, label: "Médias", icon: Image },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 font-display text-xs tracking-[0.1em] uppercase transition-colors border-b-2 -mb-px ${
              activeTab === id
                ? "border-gold text-gold"
                : "border-transparent text-txt-tertiary hover:text-txt-secondary"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Content Tab */}
      {activeTab === "content" && (
        <div className="space-y-6">
          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              ÉDITION DES FICHES TECHNIQUES
            </h2>
            <p className="font-body text-sm text-txt-secondary mb-4">
              Sélectionnez une race, puis une technique pour modifier son contenu.
              Les modifications sont sauvegardées dans Cloudflare KV et sont immédiatement visibles.
            </p>
            <div className="bg-surface-tertiary rounded p-4 border border-bdr-secondary">
              <p className="font-body text-xs text-txt-tertiary text-center">
                L&apos;éditeur de fiches techniques sera disponible une fois le backend Cloudflare Functions déployé.
              </p>
            </div>
          </div>

          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              EXPORT DOCX
            </h2>
            <p className="font-body text-sm text-txt-secondary mb-4">
              Chaque fiche technique peut être téléchargée au format .docx fidèle au modèle FlashStep.
            </p>
            <div className="bg-surface-tertiary rounded p-4 border border-bdr-secondary">
              <p className="font-body text-xs text-txt-tertiary text-center">
                L&apos;export DOCX sera disponible avec l&apos;intégration de la bibliothèque docx côté client.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Appearance Tab */}
      {activeTab === "appearance" && (
        <div className="space-y-6">
          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              COULEURS D&apos;ACCENT PAR RACE
            </h2>
            <p className="font-body text-sm text-txt-secondary mb-4">
              Personnalisez les couleurs de chaque race et de chaque Art. Les modifications sont
              déclinées automatiquement pour les modes jour et nuit.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: "Vampires", color: "#8B0000" },
                { name: "Dragons", color: "#CC5500" },
                { name: "Démons", color: "#7B2FBE" },
                { name: "Titans", color: "#C19A6B" },
                { name: "Elfes", color: "#2E8B57" },
                { name: "Humains", color: "#4682B4" },
                { name: "Hommes-Bêtes", color: "#D2691E" },
                { name: "Fées", color: "#E879A8" },
              ].map((race) => (
                <div
                  key={race.name}
                  className="flex items-center gap-2 p-2 rounded border border-bdr-secondary bg-surface-tertiary"
                >
                  <div
                    className="w-4 h-4 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: race.color }}
                  />
                  <span className="font-body text-xs text-txt-secondary truncate">
                    {race.name}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 bg-surface-tertiary rounded p-4 border border-bdr-secondary">
              <p className="font-body text-xs text-txt-tertiary text-center">
                L&apos;éditeur de couleurs sera disponible avec le backend Cloudflare KV.
              </p>
            </div>
          </div>

          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              RÉGLAGES GLOBAUX
            </h2>
            <div className="space-y-4">
              <div>
                <label className="font-display text-xs tracking-[0.1em] text-txt-secondary block mb-2">
                  VITESSE DES ANIMATIONS
                </label>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-txt-tertiary">Lent</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    defaultValue="1"
                    className="flex-1 accent-gold"
                  />
                  <span className="font-mono text-xs text-txt-tertiary">Rapide</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-2 font-display text-xs tracking-[0.1em] uppercase border border-gold text-gold hover:bg-gold hover:text-surface-primary px-4 py-2.5 rounded transition-all duration-300">
              <Save className="w-3.5 h-3.5" />
              Publier
            </button>
            <button className="flex items-center gap-2 font-display text-xs tracking-[0.1em] uppercase border border-bdr-accent text-txt-tertiary hover:border-red-500 hover:text-red-400 px-4 py-2.5 rounded transition-all duration-300">
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>
        </div>
      )}

      {/* Media Tab */}
      {activeTab === "media" && (
        <div className="space-y-6">
          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              MUSIQUE DE FOND
            </h2>
            <p className="font-body text-sm text-txt-secondary mb-4">
              Uploadez des pistes musicales via R2 pour la musique de fond du wiki.
              Piste possible par section ou globale.
            </p>
            <div className="flex items-center gap-3">
              <Music className="w-4 h-4 text-txt-tertiary" />
              <div className="flex-1 bg-surface-tertiary border border-dashed border-bdr-accent rounded p-4 text-center">
                <p className="font-body text-xs text-txt-tertiary">
                  Upload via R2 — disponible avec le déploiement Cloudflare
                </p>
              </div>
            </div>
          </div>

          <div className="card-ornate p-6">
            <h2 className="font-display text-sm tracking-[0.1em] text-txt-accent mb-4">
              IMAGES DE FOND PAR SECTION
            </h2>
            <p className="font-body text-sm text-txt-secondary mb-4">
              Uploadez des images de fond pour chaque section du wiki.
              Un overlay automatique assure la lisibilité du texte.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {["Accueil", "Cosmologie", "Géographie", "Races", "Arts"].map((section) => (
                <div
                  key={section}
                  className="flex items-center justify-between p-3 rounded border border-bdr-secondary bg-surface-tertiary"
                >
                  <span className="font-body text-sm text-txt-secondary">{section}</span>
                  <span className="font-mono text-[0.6rem] text-txt-tertiary">Aucune image</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}