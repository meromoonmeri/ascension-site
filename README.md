# Ascension RPG — Site & Wiki

Site Next.js pour l'univers **Ascension**, un RPG de fantasy/dark fantasy.

## Stack

- **Next.js 16** + TypeScript
- **Tailwind CSS v4** + shadcn/ui
- **Prisma** + SQLite
- **Framer Motion** + GSAP
- **Zustand** + next-auth

## Pages

| Route | Description |
|-------|-------------|
| `/` | Accueil immersif |
| `/races` | Races jouables |
| `/bestiary` | Bestiaire |
| `/factions` | Factions |
| `/artefacts` | Artefacts légendaires |
| `/grimoire` | Grimoire des arts & magies |
| `/technologie` | Technologie steampunk |
| `/scaling` | Calculateur de puissance (AP) |
| `/cosmology` | Cosmologie |
| `/geography` | Géographie & cartes |
| `/profile` | Profil joueur |

## Démarrage rapide

```bash
bun install
bun run db:push
bun run dev
```

## Variables d'environnement

Copier `.env.example` → `.env` et remplir les valeurs.
