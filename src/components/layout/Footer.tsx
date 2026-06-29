"use client";

import { MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-bdr-secondary bg-surface-secondary safe-bottom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        {/* Left — Brand */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-txt-tertiary opacity-30">✦</span>
          <div className="font-display text-xs tracking-[0.15em] uppercase text-txt-tertiary">
            ASCENSION{" "}
            <span className="opacity-60">ノミステリ RP</span>
          </div>
        </div>

        {/* Center — Star ornament */}
        <div className="hidden sm:flex items-center text-txt-tertiary opacity-30">
          <span className="text-lg">✦</span>
        </div>

        {/* Right — Discord + Year */}
        <div className="flex items-center gap-4">
          <a
            href="https://discord.gg/svAvDbBx36"
            target="_blank"
            rel="noopener noreferrer"
            className="discord-btn text-[0.65rem] py-1.5 px-3"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Discord</span>
          </a>
          <span className="text-[0.65rem] font-mono text-txt-tertiary opacity-40">
            © {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}