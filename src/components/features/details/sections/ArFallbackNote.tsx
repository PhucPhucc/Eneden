"use client";

import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  ScanSearchIcon,
  XIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import {
  PaperCard,
  StickerButton,
  stickerButton,
  StickerIconButton,
} from "@/components/ui/journal";
import type { ArFallback } from "@/lib/ar-launch";

interface ArFallbackNoteProps {
  fallback: ArFallback;
  onDismiss: () => void;
  /** Desktop alternative: scroll to the 3D model instead. */
  onScrollToModel: () => void;
}

/**
 * Shown under the hero actions when "View in AR" cannot open the camera in
 * this browser: a Scene Viewer App Link and an "open in Chrome" intent on
 * Android, a Safari hint on iOS, the 3D model on desktop, and the page link
 * to copy everywhere.
 */
export function ArFallbackNote({
  fallback,
  onDismiss,
  onScrollToModel,
}: ArFallbackNoteProps) {
  const t = useTranslations("details");
  const [copied, setCopied] = useState<"done" | "failed" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fallback.pageUrl);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  };

  const message =
    fallback.kind === "android"
      ? t("ar.unsupportedAndroid")
      : fallback.kind === "ios"
        ? t("ar.unsupportedIos")
        : t("ar.unsupportedDesktop");

  return (
    <PaperCard
      variant="dashed"
      radius="2xl"
      role="status"
      className="flex flex-col gap-3 p-4 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-6 text-ink">{message}</p>
        <StickerIconButton
          type="button"
          size="sm"
          raised={false}
          aria-label={t("ar.close")}
          onClick={onDismiss}
        >
          <XIcon className="size-4" aria-hidden />
        </StickerIconButton>
      </div>
      <div className="flex flex-wrap gap-2">
        {fallback.sceneViewerUrl ? (
          <a
            href={fallback.sceneViewerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={stickerButton({ tone: "primary", size: "sm" })}
          >
            <ExternalLinkIcon className="size-4" aria-hidden />
            {t("ar.openSceneViewer")}
          </a>
        ) : null}
        {fallback.chromeUrl ? (
          <a
            href={fallback.chromeUrl}
            className={stickerButton({ tone: "accent", size: "sm" })}
          >
            <ExternalLinkIcon className="size-4" aria-hidden />
            {t("ar.openChrome")}
          </a>
        ) : null}
        {fallback.kind === "desktop" ? (
          <StickerButton type="button" size="sm" onClick={onScrollToModel}>
            <ScanSearchIcon className="size-4" aria-hidden />
            {t("ar.scrollToModel")}
          </StickerButton>
        ) : null}
        <StickerButton type="button" size="sm" onClick={copyLink}>
          {copied === "done" ? (
            <CheckIcon className="size-4" aria-hidden />
          ) : (
            <CopyIcon className="size-4" aria-hidden />
          )}
          {copied === "done"
            ? t("ar.copied")
            : copied === "failed"
              ? t("ar.copyFailed")
              : t("ar.copyLink")}
        </StickerButton>
      </div>
    </PaperCard>
  );
}
