"use client";

import { toPng } from "html-to-image";
import { CopyIcon, DownloadIcon, Share2Icon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import type { UnlockNotification } from "@/types/gamification";

import { AchievementBadgeCard } from "./AchievementBadgeCard";

interface ShareAchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlock: UnlockNotification | null;
  locale: Locale;
  userName?: string;
}

export const ShareAchievementModal: React.FC<ShareAchievementModalProps> = ({
  isOpen,
  onClose,
  unlock,
  locale,
  userName,
}) => {
  const t = useTranslations("passport");
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isCaptionCopied, setIsCaptionCopied] = useState(false);
  const facebookName = "Facebook";
  const twitterName = "Twitter/X";

  if (!isOpen || !unlock) return null;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        style: {
          transform: "scale(1)",
          borderRadius: "24px",
        },
      });
      const link = document.createElement("a");
      const title = locale === "vi" ? unlock.titleVi : unlock.titleEn;
      link.download = `eneden-badge-${title.toLowerCase().replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "https://eneden.id.vn";
  };

  const title = locale === "vi" ? unlock.titleVi : unlock.titleEn;
  const shareText =
    locale === "vi"
      ? `Tôi vừa đạt huy hiệu "${title}" trên ENEDEN! Hãy cùng tôi chung tay bảo tồn thiên nhiên ĐBSCL nhé. 💚`
      : `I just earned the "${title}" badge on ENEDEN! Join me in conserving the Mekong Delta nature. 💚`;
  const shareUrl = getShareUrl();

  const handleWebShare = async () => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: `ENEDEN Badge - ${title}`,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.error("Web share failed:", err);
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(shareText);
    setIsCaptionCopied(true);
    setTimeout(() => setIsCaptionCopied(false), 2000);
  };

  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  const copiedCaptionText =
    locale === "vi" ? "Đã sao chép caption!" : "Caption copied!";
  const copyCaptionText =
    locale === "vi" ? "Sao chép Lời nhắn (Caption)" : "Copy Share Caption";

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-[#0c140e]/95 text-white shadow-2xl md:flex-row"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 rounded-full bg-zinc-900/60 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          aria-label="Close"
        >
          <XIcon className="size-5" />
        </button>

        {/* Left column: Preview */}
        <div className="flex flex-col items-center justify-center bg-black/30 p-6 md:p-10 border-b border-zinc-800 md:border-b-0 md:border-r border-zinc-850">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            {locale === "vi" ? "Bản xem trước hình ảnh" : "Image Preview"}
          </p>
          <div className="w-full max-w-[280px] sm:max-w-[320px] shadow-2xl">
            <AchievementBadgeCard
              ref={cardRef}
              unlock={unlock}
              locale={locale}
              userName={userName}
            />
          </div>
        </div>

        {/* Right column: Share Actions */}
        <div className="flex flex-1 flex-col justify-between p-6 md:p-10">
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-2">
              {t("shareModal.title")}
            </h3>
            <p className="text-sm text-zinc-400 mb-6">
              {locale === "vi"
                ? "Tải xuống hoặc chia sẻ huy hiệu của bạn để lan tỏa hành trình bảo tồn ĐBSCL của bạn!"
                : "Download or share your badge to spread your Mekong Delta conservation journey!"}
            </p>

            <div className="grid gap-3">
              {/* Download PNG Button */}
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-950/20"
              >
                <DownloadIcon className="size-4" />
                {isDownloading
                  ? locale === "vi"
                    ? "Đang xuất ảnh..."
                    : "Exporting..."
                  : t("shareModal.download")}
              </button>

              {/* Web Share (if supported) */}
              {typeof navigator !== "undefined" &&
                typeof navigator.share === "function" && (
                  <button
                    type="button"
                    onClick={handleWebShare}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
                  >
                    <Share2Icon className="size-4 text-emerald-400" />
                    {t("shareModal.webShare")}
                  </button>
                )}

              {/* Copy Link Button */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <CopyIcon className="size-4 text-cyan-400" />
                {isCopied ? t("shareModal.copied") : t("shareModal.copyLink")}
              </button>

              {/* Copy Caption Button */}
              <button
                type="button"
                onClick={handleCopyCaption}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <CopyIcon className="size-4 text-amber-400" />
                {isCaptionCopied ? copiedCaptionText : copyCaptionText}
              </button>
            </div>
          </div>

          {/* Social Share Grid */}
          <div className="mt-8 border-t border-zinc-850 pt-6">
            <p className="text-xs text-zinc-500 mb-3 uppercase tracking-wider font-semibold">
              {locale === "vi" ? "Chia sẻ qua mạng xã hội" : "Share on socials"}
            </p>
            <div className="flex gap-3">
              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/20 py-2.5 text-xs font-semibold text-[#1877F2] hover:bg-[#1877F2]/20 transition-all"
              >
                <svg className="size-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z" />
                </svg>
                {facebookName}
              </a>
              <a
                href={twitterShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1DA1F2]/10 border border-[#1DA1F2]/20 py-2.5 text-xs font-semibold text-[#1DA1F2] hover:bg-[#1DA1F2]/20 transition-all"
              >
                <svg className="size-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                {twitterName}
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
