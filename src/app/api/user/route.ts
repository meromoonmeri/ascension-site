import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/user?discordId=xxx — public profile
export async function GET(req: NextRequest) {
  const discordId = new URL(req.url).searchParams.get("discordId");
  if (!discordId) return NextResponse.json({ error: "Missing discordId" }, { status: 400 });

  const user = await db.user.findUnique({
    where: { discordId },
    include: {
      stats: true, techniques: true, artifacts: true, summons: true,
      companions: true, achievements: true, discoveries: true,
      questProgress: true, dungeonClears: true, bossKills: true,
      badges: true, titles: true,
    },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ user });
}
