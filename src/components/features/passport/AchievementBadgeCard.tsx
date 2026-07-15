"use client";

import React from "react";

import type { Locale } from "@/i18n/config";
import type { UnlockNotification } from "@/types/gamification";

interface AchievementBadgeCardProps {
  unlock: UnlockNotification;
  locale: Locale;
  userName?: string;
}

export const AchievementBadgeCard = React.forwardRef<
  HTMLDivElement,
  AchievementBadgeCardProps
>(({ unlock, locale, userName = "Explorer" }, ref) => {
  const isVietnamese = locale === "vi";
  const title = isVietnamese ? unlock.titleVi : unlock.titleEn;
  const description = isVietnamese
    ? unlock.descriptionVi
    : unlock.descriptionEn;

  // Choose emoji/icon based on the unlock ID or type
  let emoji = "🏆";
  let typeLabel = isVietnamese ? "Thành tựu mới" : "New Achievement";

  if (unlock.type === "stamp") {
    typeLabel = isVietnamese ? "Tem khám phá" : "Discovery Stamp";
    if (unlock.id.includes("seu_dau_do")) emoji = "🦩";
    else if (unlock.id.includes("giang_sen") || unlock.id.includes("co_oc"))
      emoji = "🐦";
    else if (unlock.id.includes("rai_ca")) emoji = "🦦";
    else if (unlock.id.includes("tarot") || unlock.id.includes("personality"))
      emoji = "✨";
    else emoji = "☘️";
  } else {
    if (unlock.rarity === "epic") emoji = "👑";
    else if (unlock.rarity === "rare") emoji = "💎";
    else emoji = "🏆";
  }

  const brandingLabel = "ENEDEN PASSPORT";
  const scanLabel = isVietnamese ? "Quét để bảo tồn" : "Scan to conserve";
  const domainText = "eneden.id.vn";
  const logoLetter = "E";

  return (
    <div
      ref={ref}
      className="relative flex aspect-[9/16] w-full max-w-[380px] flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-[#06140b] via-[#020704] to-[#06140b] p-6 text-white shadow-2xl"
      style={{ contentVisibility: "auto" }}
    >
      {/* Background glow effects */}
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Header */}
      <div className="relative z-10 text-center">
        <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-bold tracking-widest text-xs border border-emerald-500/30">
          {logoLetter}
        </div>
        <h2 className="font-display text-xs uppercase tracking-widest text-emerald-400/80 font-bold">
          {brandingLabel}
        </h2>
        <div className="mt-2 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/20 text-[10px] text-emerald-300">
          <span className="font-semibold uppercase tracking-wider">
            {typeLabel}
          </span>
        </div>
      </div>

      {/* Center Badge Illustration */}
      <div className="relative z-10 flex flex-col items-center justify-center py-6 flex-1">
        {/* Main glowing container */}
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-950/15 shadow-2xl">
          {/* Spinning decorative ring */}
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-500/10 animate-[spin_40s_linear_infinite]" />
          <span className="text-6xl">{emoji}</span>
        </div>

        <div className="mt-6 text-center max-w-[260px]">
          <h1 className="font-display text-lg font-bold text-white tracking-tight leading-snug">
            {title}
          </h1>
          <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* User Card */}
      <div className="relative z-10 rounded-xl border border-emerald-500/10 bg-emerald-950/20 px-3 py-2.5 text-center mb-4">
        <p className="text-[10px] text-zinc-500">
          {isVietnamese
            ? "Đạt được bởi Nhà bảo tồn"
            : "Earned by Conservationist"}
        </p>
        <p className="font-display text-sm font-bold text-emerald-300 mt-0.5">
          {userName}
        </p>
      </div>

      {/* Footer with branding and a mock QR-code style design */}
      <div className="relative z-10 border-t border-emerald-500/10 pt-4 flex items-center justify-between">
        <div className="text-left">
          <p className="text-[9px] uppercase tracking-wider text-emerald-400/80">
            {isVietnamese ? "Bảo tồn ĐBSCL" : "Mekong Conservation"}
          </p>
          <p className="text-xs font-bold font-display text-zinc-300">
            {domainText}
          </p>
          <p className="text-[8px] text-zinc-500 mt-0.5">{scanLabel}</p>
        </div>

        {/* Simple CSS-based QR code replica */}
        <div className="flex h-10 w-10 items-center justify-center rounded bg-white p-1">
          <svg
            viewBox="0 0 29 29"
            className="h-full w-full text-black"
            shapeRendering="crispEdges"
          >
            <path
              fill="currentColor"
              d="M0 0h9v9H0zm1 1h7v7H1zm1 1h5v5H2zm8-2h1v1h-1zm1 1h1v1h-1zm-1 1h1v1h-1zm2-3h9v9h-9zm1 1h7v7h-7zm1 1h5v5h-5zm-11 9h1v1H2zm1 1h1v1H3zm-2 1h1v1H1zm2 1h1v1H3zm-2 1h1v1H1zm3-3v1h1v-1zm1 2h1v1H5zm6-2h1v1h-1zm1 1h1v1h-1zm-1 1h1v1h-1zm2-3h1v1h-1zm1 2h1v1h-1zm1-2h1v1h-1zm1 1h1v1h-1zm2-2h1v1h-1zm-2 3h1v1h-1zm1 1h1v1h-1zm1 1h2v1h-2zm-9 4h9v9h-9zm1 1h7v7h-7zm1 1h5v5h-5zm-3-1v1h1v-1zm1 2h1v1H9zm1-1v1h1v-1zm1 1h1v1h-1zm2-2h1v1h-1zm1 1h1v1h-1zm1 1h1v1h-1zm1-2h1v1h-1zm1 1h1v1h-1zm-10 4h1v1h-1zm1 1h1v1h-1zm2-2h1v1h-1zm1 1h1v1h-1zm1 1h1v1h-1zm1-2h1v1h-1zm1 1h1v1h-1z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
});

AchievementBadgeCard.displayName = "AchievementBadgeCard";
