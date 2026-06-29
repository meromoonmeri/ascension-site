import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ user: null });

  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString());
    if (payload.exp < Date.now()) return NextResponse.json({ user: null });

    const user = await db.user.findUnique({
      where: { discordId: payload.discordId },
      include: {
        stats: true, techniques: true, artifacts: true, summons: true,
        companions: true, achievements: true, discoveries: true,
        questProgress: true, dungeonClears: true, bossKills: true,
        badges: true, titles: true,
      },
    });
    if (!user) return NextResponse.json({ user: null });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}
