"use client";

import { CheckCircle2Icon, LockIcon } from "lucide-react";
import React from "react";

import type { Locale } from "@/i18n/config";

interface PassportCardProps {
  stamps: string[];
  locale: Locale;
  userName?: string;
  rankTitle: string;
}

export const PassportCard = React.forwardRef<HTMLDivElement, PassportCardProps>(
  ({ stamps, locale, userName = "Explorer", rankTitle }, ref) => {
    const logoLetter = "E";
    const headerTitle = "ENEDEN MEKONG DELTA";
    const websiteDomain = "eneden.id.vn";

    // Check which achievements are unlocked
    const hasTarot = stamps.includes("tarot_done");
    const hasSarusCrane =
      stamps.includes("quiz_seu_dau_do") ||
      stamps.some((s) => s.includes("seu_dau_do"));
    const hasAnyWetland = stamps.some(
      (s) =>
        s.includes("giang_sen") ||
        s.includes("co_oc") ||
        s.includes("seu_dau_do"),
    );
    const totalStampsCount = stamps.length;

    const badges = [
      {
        id: "wild_spirit",
        titleVi: "Hồn Hoang ĐBSCL",
        titleEn: "Mekong Wild Spirit",
        descVi: "Hoàn thành Quiz Tính cách",
        descEn: "Complete Personality Quiz",
        unlocked: hasTarot,
        emoji: "✨",
        color:
          "from-purple-500/20 to-indigo-500/20 text-purple-400 border-purple-500/30",
      },
      {
        id: "crane_guardian",
        titleVi: "Hộ Vệ Sếu Đầu Đỏ",
        titleEn: "Sarus Crane Guardian",
        descVi: "Vượt qua thử thách Sếu Đầu Đỏ",
        descEn: "Pass the Sarus Crane Quiz",
        unlocked: hasSarusCrane,
        emoji: "🦩",
        color:
          "from-rose-500/20 to-red-500/20 text-rose-400 border-rose-500/30",
      },
      {
        id: "aquatic_ally",
        titleVi: "Bạn Đường Sông Nước",
        titleEn: "Aquatic Companion",
        descVi: "Tìm hiểu ít nhất 2 loài ĐBSCL",
        descEn: "Learn at least 2 Mekong species",
        unlocked: totalStampsCount >= 2 || hasAnyWetland,
        emoji: "🐟",
        color:
          "from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30",
      },
      {
        id: "wetland_protector",
        titleVi: "Hộ Vệ Đất Ngập Nước",
        titleEn: "Wetland Protector",
        descVi: "Kiếm được 3 tem khám phá",
        descEn: "Earn 3 discovery stamps",
        unlocked: totalStampsCount >= 3,
        emoji: "🌳",
        color:
          "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30",
      },
      {
        id: "eneden_ambassador",
        titleVi: "Đại Sứ Eneden",
        titleEn: "Eneden Ambassador",
        descVi: "Hoàn tất Sổ tay Khám phá (5+ tem)",
        descEn: "Complete Explorer Passport (5+ stamps)",
        unlocked: totalStampsCount >= 5,
        emoji: "👑",
        color:
          "from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30",
      },
    ];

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
          <h2 className="font-display text-xs uppercase tracking-widest text-emerald-400 font-bold">
            {headerTitle}
          </h2>
          <h1 className="font-display text-xl font-bold tracking-tight text-white mt-1">
            {locale === "vi" ? "SỔ TAY KHÁM PHÁ" : "EXPLORER PASSPORT"}
          </h1>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-3 py-0.5 border border-emerald-500/20 text-[10px] text-emerald-300">
            <span>{locale === "vi" ? "Cấp bậc:" : "Rank:"}</span>
            <span className="font-bold uppercase tracking-wider">
              {rankTitle}
            </span>
          </div>
        </div>

        {/* User Stats Card */}
        <div className="relative z-10 rounded-2xl border border-emerald-500/10 bg-emerald-950/20 p-3 text-center">
          <p className="text-[11px] text-zinc-400">
            {locale === "vi" ? "Nhà thám hiểm" : "Explorer"}
          </p>
          <p className="font-display text-base font-bold text-emerald-100">
            {userName}
          </p>
          <div className="mt-2 flex items-center justify-center gap-4 text-xs">
            <div>
              <span className="text-zinc-400">
                {locale === "vi" ? "Đã mở khóa: " : "Unlocked: "}
              </span>
              <span className="font-bold text-emerald-400">
                {badges.filter((b) => b.unlocked).length} / {badges.length}
              </span>
            </div>
            <div className="h-3 w-px bg-zinc-800" />
            <div>
              <span className="text-zinc-400">
                {locale === "vi" ? "Tổng tem: " : "Stamps: "}
              </span>
              <span className="font-bold text-cyan-400">
                {totalStampsCount}
              </span>
            </div>
          </div>
        </div>

        {/* Badges Stack */}
        <div className="relative z-10 flex flex-col gap-2 flex-1 justify-center py-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex items-center justify-between rounded-xl border p-2.5 transition-all ${
                badge.unlocked
                  ? `bg-gradient-to-r ${badge.color}`
                  : "border-zinc-800/40 bg-zinc-950/40 text-zinc-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`text-xl ${badge.unlocked ? "opacity-100" : "opacity-30 filter grayscale"}`}
                >
                  {badge.emoji}
                </span>
                <div>
                  <h4 className="text-xs font-semibold">
                    {locale === "vi" ? badge.titleVi : badge.titleEn}
                  </h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    {locale === "vi" ? badge.descVi : badge.descEn}
                  </p>
                </div>
              </div>
              <div>
                {badge.unlocked ? (
                  <CheckCircle2Icon className="size-4 text-emerald-400" />
                ) : (
                  <LockIcon className="size-3 text-zinc-600" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer with branding and a mock QR-code style design */}
        <div className="relative z-10 border-t border-emerald-500/10 pt-4 flex items-center justify-between">
          <div className="text-left">
            <p className="text-[9px] uppercase tracking-wider text-emerald-400/80">
              {locale === "vi" ? "Bảo tồn thiên nhiên" : "Nature Conservation"}
            </p>
            <p className="text-xs font-bold font-display text-zinc-300">
              {websiteDomain}
            </p>
            <p className="text-[8px] text-zinc-500 mt-0.5">
              {locale === "vi"
                ? "Quét để cùng hành động"
                : "Scan to take action"}
            </p>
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
  },
);

PassportCard.displayName = "PassportCard";
