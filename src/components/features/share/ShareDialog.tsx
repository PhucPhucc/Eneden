"use client";

import { toPng } from "html-to-image";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LinkIcon,
  Loader2Icon,
  Share2Icon,
  SmartphoneIcon,
  XIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DASHED_RULE,
  IconBadge,
  INK_SHADOW,
  JOURNAL_OVERLAY,
  journalHeading,
  paperCard,
  stickerButton,
  stickerIconButton,
} from "@/components/ui/journal";
import { trackFeature } from "@/lib/analytics-client";
import {
  buildShareLink,
  SHARE_CHANNELS,
  shareCaption,
  type SharePayload,
  type ShareSource,
  withShareSource,
} from "@/lib/social-share";
import { cn } from "@/lib/utils";

import { SHARE_CHANNEL_ICONS, SHARE_CHANNEL_TONES } from "./BrandIcons";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload: SharePayload;
  /** Preview card, also exported as a PNG for image-first networks. */
  card?: ReactNode;
  downloadName?: string;
  onShared?: (source: ShareSource) => void;
  /** Defaults to the species wording in `share.title` / `share.hint`. */
  title?: string;
  hint?: string;
}

type Feedback =
  | "linkCopied"
  | "captionCopied"
  | "copyFailed"
  | "downloaded"
  | "downloadFailed";

const actionClass = stickerButton({ shape: "block", raised: false });

export function ShareDialog({
  open,
  onOpenChange,
  payload,
  card,
  downloadName = "eneden",
  onShared,
  title,
  hint,
}: ShareDialogProps) {
  const t = useTranslations("share");
  const cardRef = useRef<HTMLDivElement>(null);
  // Only mounted after a click, so reading `navigator` here cannot mismatch SSR.
  const [canNativeShare] = useState(
    () =>
      typeof navigator !== "undefined" && typeof navigator.share === "function",
  );
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [downloading, setDownloading] = useState(false);
  const failed = feedback === "copyFailed" || feedback === "downloadFailed";
  const reportShared = (source: ShareSource) => {
    trackFeature("share", "share", source);
    onShared?.(source);
  };

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const copy = async (value: string, done: Feedback, source: ShareSource) => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(done);
      reportShared(source);
    } catch {
      setFeedback("copyFailed");
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: withShareSource(payload.url, "native"),
      });
      reportShared("native");
    } catch {
      // Dismissing the system sheet rejects too; nothing to report.
    }
  };

  const download = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `${downloadName}.png`;
      link.href = dataUrl;
      link.click();
      setFeedback("downloaded");
      reportShared("download");
    } catch {
      setFeedback("downloadFailed");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          paperCard(),
          // paperCard is `relative`; keep the dialog pinned to the viewport.
          "fixed max-h-[calc(100dvh-2rem)] max-w-3xl gap-0 overflow-y-auto bg-paper p-0 sm:max-w-3xl",
        )}
        overlayClassName={JOURNAL_OVERLAY}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-4 border-b-2 px-5 py-4 sm:px-6",
            DASHED_RULE,
          )}
        >
          <div className="flex items-center gap-3">
            <IconBadge
              icon={Share2Icon}
              size="sm"
              tilt
              className="rounded-xl"
            />
            <div>
              <DialogTitle className={journalHeading({ size: "card" })}>
                {title ?? t("title")}
              </DialogTitle>
              <DialogDescription className="text-sm text-ink/70">
                {hint ?? t("hint")}
              </DialogDescription>
            </div>
          </div>
          <DialogClose
            aria-label={t("close")}
            className={stickerIconButton({ size: "sm", raised: false })}
          >
            <XIcon className="size-4" aria-hidden />
          </DialogClose>
        </div>

        <div
          className={cn(
            "grid gap-6 p-5 sm:p-6",
            card && "md:grid-cols-[auto_minmax(0,1fr)]",
          )}
        >
          {card ? (
            // Actions first on phones; the card is a preview, not the goal.
            <div className="order-last flex items-start justify-center md:order-none">
              <div ref={cardRef} className="w-[300px] shrink-0">
                {card}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-5">
            <section>
              <h3 className="font-cute mb-2 text-sm font-bold tracking-wide text-ink/70 uppercase">
                {t("networks")}
              </h3>
              <ul className="grid grid-cols-3 gap-2">
                {SHARE_CHANNELS.map((channel) => {
                  const Icon = SHARE_CHANNEL_ICONS[channel];
                  return (
                    <li key={channel}>
                      <a
                        href={buildShareLink(channel, payload)}
                        target={channel === "email" ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        onClick={() => reportShared(channel)}
                        className="group flex flex-col items-center gap-1.5 rounded-2xl border-2 border-transparent p-2 text-xs font-semibold text-ink transition-colors hover:border-paper-edge hover:bg-paper-card"
                      >
                        <span
                          className={cn(
                            "flex size-12 items-center justify-center rounded-full border-2 border-ink transition-transform group-hover:-translate-y-0.5",
                            INK_SHADOW.xs,
                            SHARE_CHANNEL_TONES[channel],
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        {t(`channels.${channel}`)}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex flex-col gap-2">
              {canNativeShare ? (
                <button
                  type="button"
                  onClick={() => void nativeShare()}
                  className={stickerButton({
                    tone: "primary",
                    shape: "block",
                    raised: false,
                  })}
                >
                  <SmartphoneIcon className="size-4 shrink-0" aria-hidden />
                  {t("more")}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  void copy(
                    withShareSource(payload.url, "copy"),
                    "linkCopied",
                    "copy",
                  )
                }
                className={actionClass}
              >
                <LinkIcon className="size-4 shrink-0" aria-hidden />
                {t("copyLink")}
              </button>
              <button
                type="button"
                onClick={() =>
                  void copy(
                    shareCaption({
                      ...payload,
                      url: withShareSource(payload.url, "copy"),
                    }),
                    "captionCopied",
                    "copy",
                  )
                }
                className={actionClass}
              >
                <CopyIcon className="size-4 shrink-0" aria-hidden />
                {t("copyCaption")}
              </button>
              {card ? (
                <button
                  type="button"
                  onClick={() => void download()}
                  disabled={downloading}
                  className={actionClass}
                >
                  {downloading ? (
                    <Loader2Icon
                      className="size-4 shrink-0 animate-spin"
                      aria-hidden
                    />
                  ) : (
                    <DownloadIcon className="size-4 shrink-0" aria-hidden />
                  )}
                  {downloading ? t("downloading") : t("download")}
                </button>
              ) : null}
              {!canNativeShare ? (
                <p className="text-xs leading-relaxed text-ink/60">
                  {t("moreHint")}
                </p>
              ) : null}
            </section>

            <p
              aria-live="polite"
              className={cn(
                "font-cute flex min-h-6 items-center gap-1.5 text-sm font-semibold",
                failed ? "text-stamp" : "text-primary",
              )}
            >
              {feedback ? (
                <>
                  {failed ? (
                    <XIcon className="size-4" aria-hidden />
                  ) : (
                    <CheckIcon className="size-4" aria-hidden />
                  )}
                  {t(feedback)}
                </>
              ) : null}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
