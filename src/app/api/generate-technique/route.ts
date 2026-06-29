import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { ART_DATA, type ArtTechnique } from "@/data/arts";

const SYSTEM_PROMPT = `Tu es le Gardien des Archives d'Ascension, un scribe cosmique chargé de documenter les techniques de l'Énergie Potentielle.

UNIVERS : Ascension ノミステリ RP — un monde de rôle-play narratif avec 8 races (Célestes, Elfes Sylvestres, Humains, Bêtes-Démons, Vampires, Démons, Chimères, Néants) et 8 Arts de magie.

FORMAT DE RÉPONSE : Tu DOIS répondre UNIQUEMENT avec un JSON valide (pas de markdown, pas de backticks, pas de texte avant ou après). Le JSON doit correspondre exactement à cette interface TypeScript :

interface GeneratedTechnique {
  nameJp: string;
  nameFr: string;
  subtitle: string;
  rank: string;
  style: "Spécialiste" | "Hybride" | "Secondaire Hybride" | "Polyvalent";
  classification: string;
  nature: string;
  vecteur: string;
  portee: string;
  techniqueParente: string;
  techniqueDerivee: string;
  vueEnsemble: string;
  effets: string[];
  fonctionnement: string[];
  faiblesses: string[];
}

RÈGLES :
- Le nameJp doit être authentique (kanji/hiragana réels)
- Le contenu doit être COHÉRENT avec l'Art spécifié et sa thématique
- Les descriptions doivent être VIVANTES et IMMERSIVES, style fantasy épique
- Les faiblesses doivent être RÉALISTES et ÉQUILIBRÉES
- Le rang doit être varié (ne pas toujours SSS)
- Les vecteurs doivent correspondre à la philosophie de l'Art
- Ajoute des détails de lore quand c'est pertinent`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { artId, customPrompt } = body;

    if (!artId) {
      return NextResponse.json({ error: "artId requis" }, { status: 400 });
    }

    const art = ART_DATA.find((a) => a.id === artId);
    if (!art) {
      return NextResponse.json({ error: "Art non trouvé" }, { status: 404 });
    }

    const zai = await ZAI.create();

    const branchInfo = art.subBranches
      .filter((b) => !b.isForbidden)
      .map((b) => b.name + " — " + b.description)
      .join("; ");

    const userMessage = customPrompt
      ? `Génère une technique pour l'Art "${art.name}" en tenant compte de cette demande spécifique : ${customPrompt}\n\nDescription de l'Art : ${art.description}\nBranches disponibles : ${branchInfo}\nSous-titre : ${art.subtitle}`
      : `Génère une technique aléatoire pour l'Art "${art.name}".\n\nDescription de l'Art : ${art.description}\nBranches disponibles : ${branchInfo}\nSous-titre : ${art.subtitle}\n\nChoisis une branche au hasard parmi celles disponibles et un rang varié (E à SSS). Sois créatif et immersif.`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      thinking: { type: "disabled" },
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json({ error: "Réponse vide du modèle" }, { status: 500 });
    }

    // Parse JSON — handle potential markdown code blocks
    let jsonStr = rawContent.trim();
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith("```")) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    const technique: ArtTechnique = JSON.parse(jsonStr);

    // Validate required fields exist
    const required: (keyof ArtTechnique)[] = [
      "nameJp", "nameFr", "subtitle", "rank", "style",
      "classification", "nature", "vecteur", "portee",
      "techniqueParente", "techniqueDerivee", "vueEnsemble",
      "effets", "fonctionnement", "faiblesses",
    ];
    for (const field of required) {
      if (!technique[field]) {
        return NextResponse.json(
          { error: `Champ manquant: ${field}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, technique });
  } catch (error) {
    console.error("Generate technique error:", error);
    const message = error instanceof Error ? error.message : "Erreur interne";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}