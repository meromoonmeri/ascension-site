"use server";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");

  if (!code) {
    // No code means someone visited the route directly — redirect to home
    const base = process.env.NEXT_PUBLIC_BASE_URL || "";
    return NextResponse.redirect(`${base}/`);
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = process.env.DISCORD_REDIRECT_URI || `${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/auth/discord`;

  if (!clientId || !clientSecret) {
    const base = process.env.NEXT_PUBLIC_BASE_URL || "";
    return NextResponse.redirect(`${base}/?auth_error=not_configured`);
  }

  try {
    // Exchange code for token
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text().catch(() => "unknown");
      console.error("[Discord OAuth] Token exchange failed:", tokenRes.status, errBody);
      const base = process.env.NEXT_PUBLIC_BASE_URL || "";
      return NextResponse.redirect(`${base}/?auth_error=token_exchange`);
    }

    const tokens = await tokenRes.json();

    // Get user info
    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userRes.ok) {
      console.error("[Discord OAuth] Failed to fetch user:", userRes.status);
      const base = process.env.NEXT_PUBLIC_BASE_URL || "";
      return NextResponse.redirect(`${base}/?auth_error=user_fetch`);
    }

    const discordUser = await userRes.json();

    // Upsert user in DB
    const userData = {
      username: discordUser.username,
      displayName: discordUser.global_name || discordUser.username,
      avatar: discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png?size=512`
        : null,
      banner: discordUser.banner
        ? `https://cdn.discordapp.com/banners/${discordUser.id}/${discordUser.banner}.png?size=1536`
        : null,
      accentColor: discordUser.accent_color
        ? `#${discordUser.accent_color.toString(16).padStart(6, "0")}`
        : null,
      discriminator: discordUser.discriminator || "0",
    };

    const existing = await db.user.findUnique({ where: { discordId: discordUser.id } });

    if (existing) {
      await db.user.update({ where: { discordId: discordUser.id }, data: userData });
    } else {
      await db.user.create({ data: { discordId: discordUser.id, ...userData } });
    }

    // Upsert account
    const dbUser = await db.user.findUnique({ where: { discordId: discordUser.id } });
    if (!dbUser) throw new Error("User not found after upsert");

    const existingAccount = await db.account.findUnique({
      where: { provider_providerId: { provider: "discord", providerId: discordUser.id } },
    });

    const accountData = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null,
    };

    if (!existingAccount) {
      await db.account.create({
        data: { userId: dbUser.id, provider: "discord", providerId: discordUser.id, ...accountData },
      });
    } else {
      await db.account.update({
        where: { provider_providerId: { provider: "discord", providerId: discordUser.id } },
        data: accountData,
      });
    }

    // Create session token (7 days expiry)
    const sessionToken = Buffer.from(
      JSON.stringify({ discordId: discordUser.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
    ).toString("base64url");

    // Redirect to frontend with token — user will land on / and token is captured by page.tsx
    const frontendUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
    return NextResponse.redirect(`${frontendUrl}/?token=${sessionToken}`);
  } catch (error) {
    console.error("[Discord OAuth] Unexpected error:", error);
    const base = process.env.NEXT_PUBLIC_BASE_URL || "";
    return NextResponse.redirect(`${base}/?auth_error=server_error`);
  }
}