"use client";

import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { toPng } from "html-to-image";
import {
  CheckIcon,
  ClipboardIcon,
  DownloadIcon,
  HeartIcon,
  Loader2Icon,
  ShareIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import type { Animal } from "@/types/animal";

import { AmountButton } from "./sponsorship/AmountButton";
import { CertificateCard } from "./sponsorship/CertificateCard";
import { QrPlaceholder } from "./sponsorship/QrPlaceholder";
import { StepIndicator } from "./sponsorship/StepIndicator";
import {
  AMOUNTS,
  buildVietQrUrl,
  formatSponsorshipAmount,
  getVietQrConfig,
  isVietQrConfigured,
} from "./sponsorship/utils";

interface SponsorshipModalProps {
  animal: Animal;
  locale: Locale;
  open: boolean;
  onClose: () => void;
  onSponsored?: (animalSlug: string) => void;
}

export function SponsorshipModal({
  animal,
  locale,
  open,
  onClose,
  onSponsored,
}: SponsorshipModalProps) {
  const t = useTranslations("sponsorship");
  const certRef = useRef<HTMLDivElement>(null!);
  const sponsorshipRecorded = useRef(false);

  const [amount, setAmount] = useState(5000);
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "qr" | "cert">("form");
  const [certificateCode, setCertificateCode] = useState("");
  const [docId, setDocId] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedTransferCode, setCopiedTransferCode] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [creatingPending, setCreatingPending] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [listenerError, setListenerError] = useState<string | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);
  const [devConfirming, setDevConfirming] = useState(false);

  const isDev = process.env.NODE_ENV === "development";

  const animalName = locale === "vi" ? animal.nameVi : animal.nameEn;
  const { account, name: accountName } = getVietQrConfig();
  const formattedAmount = formatSponsorshipAmount(amount, locale, t);
  const displayName = userName.trim() || t("anonymous");

  const recordSponsorship = useCallback(() => {
    if (sponsorshipRecorded.current) return;
    sponsorshipRecorded.current = true;
    onSponsored?.(animal.slug);
  }, [animal.slug, onSponsored]);

  const markPaidIfReady = useCallback(
    (status: unknown) => {
      if (status === "paid") {
        recordSponsorship();
        setStep("cert");
        setPendingNotice(null);
        return true;
      }
      return false;
    },
    [recordSponsorship],
  );

  const checkPaymentStatus = useCallback(async () => {
    if (!docId) return false;
    const db = getDb();
    if (!db) return false;

    const docSnap = await getDoc(doc(db, "sponsorships", docId));
    if (!docSnap.exists()) return false;
    return markPaidIfReady(docSnap.data().status);
  }, [docId, markPaidIfReady]);

  // Realtime listener + polling dự phòng (webhook chạy server-side, không hiện trong DevTools)
  useEffect(() => {
    if (!open || !docId || step !== "qr") return;
    const db = getDb();
    if (!db) return;

    const unsub = onSnapshot(
      doc(db, "sponsorships", docId),
      (docSnap) => {
        if (docSnap.exists()) {
          markPaidIfReady(docSnap.data().status);
        }
      },
      (error) => {
        console.error("Sponsorship listener error:", error);
        setListenerError(t("listenerError"));
      },
    );

    const poll = setInterval(() => {
      void checkPaymentStatus();
    }, 4000);

    return () => {
      unsub();
      clearInterval(poll);
    };
  }, [open, docId, step, markPaidIfReady, checkPaymentStatus, t]);

  useEffect(() => {
    if (step === "cert") {
      recordSponsorship();
    }
  }, [step, recordSponsorship]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleGoToQr = async () => {
    setSetupError(null);
    setListenerError(null);
    setCreatingPending(true);

    try {
      const response = await fetch("/api/sponsorship/pending", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: userName.trim(),
          animalSlug: animal.slug,
          amount,
          message: message.trim() || null,
        }),
      });

      const payload = (await response.json()) as {
        id?: string;
        certificateCode?: string;
        error?: string;
      };

      if (!response.ok || !payload.id || !payload.certificateCode) {
        throw new Error(payload.error ?? t("setupError"));
      }

      setCertificateCode(payload.certificateCode);
      setDocId(payload.id);
      setQrLoading(true);
      setStep("qr");
    } catch (e) {
      console.error("Error creating pending sponsorship document:", e);
      const message = e instanceof Error ? e.message : t("setupError");
      setSetupError(message);
    } finally {
      setCreatingPending(false);
    }
  };

  const handleCopyAccount = async () => {
    if (!account) return;
    await navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyTransferCode = async () => {
    if (!certificateCode) return;
    await navigator.clipboard.writeText(certificateCode);
    setCopiedTransferCode(true);
    setTimeout(() => setCopiedTransferCode(false), 2000);
  };

  const handleDownloadCert = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(certRef.current, {
        pixelRatio: 3,
        style: { borderRadius: "0px" }, // avoid clipping at edges
      });
      const link = document.createElement("a");
      link.download = `eneden-certificate-${certificateCode}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleShareCert = async () => {
    if (!certRef.current) return;
    try {
      const dataUrl = await toPng(certRef.current, { pixelRatio: 3 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `eneden-cert-${certificateCode}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: t("shareTitle"),
          text: t("shareText", {
            amount: formattedAmount,
            animal: animalName,
          }),
        });
      } else {
        await handleDownloadCert();
      }
    } catch {
      await handleDownloadCert();
    }
  };

  const handleClose = () => {
    // reset state when closing
    setStep("form");
    setAmount(5000);
    setUserName("");
    setMessage("");
    setCertificateCode("");
    setDocId(null);
    setQrLoading(true);
    setCreatingPending(false);
    setSetupError(null);
    setListenerError(null);
    setPendingNotice(null);
    setDevConfirming(false);
    sponsorshipRecorded.current = false;
    onClose();
  };

  const handleCheckPayment = async () => {
    setCheckingPayment(true);
    setPendingNotice(null);
    try {
      const paid = await checkPaymentStatus();
      if (!paid) {
        setPendingNotice(t("stillPending", { code: certificateCode }));
      }
    } catch (error) {
      console.error("Manual payment check failed:", error);
      setListenerError(t("listenerError"));
    } finally {
      setCheckingPayment(false);
    }
  };

  const handleDevConfirm = async () => {
    if (!docId) return;
    setDevConfirming(true);
    setPendingNotice(null);
    try {
      const response = await fetch("/api/sponsorship/dev-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId }),
      });
      if (!response.ok) {
        setListenerError(t("devConfirmError"));
      }
    } catch (error) {
      console.error("Dev confirm failed:", error);
      setListenerError(t("devConfirmError"));
    } finally {
      setDevConfirming(false);
    }
  };

  if (!open) return null;

  const qrUrl =
    isVietQrConfigured() && certificateCode
      ? buildVietQrUrl(amount, certificateCode)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <AnimatePresence>
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-background shadow-2xl"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 z-10 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t("close")}
          >
            <XIcon className="size-4" />
          </button>

          <div className="p-6">
            <StepIndicator step={step} />

            {/* ── STEP 1: FORM ─────────────────────────────────── */}
            <AnimatePresence mode="wait">
              {step === "form" && (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-5 flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-full bg-red-500/10">
                      <HeartIcon className="size-4 text-red-500" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold leading-tight">
                        {t("title")}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {t("subtitle", { animal: animalName })}
                      </p>
                    </div>
                  </div>

                  {/* Amount picker */}
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("selectAmount")}
                  </p>
                  <div className="mb-5 grid grid-cols-2 gap-2">
                    {AMOUNTS.map((a) => (
                      <AmountButton
                        key={a}
                        label={formatSponsorshipAmount(a, locale, t)}
                        selected={amount === a}
                        onClick={() => setAmount(a)}
                      />
                    ))}
                  </div>

                  {/* Name input */}
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("yourInfo")}
                  </p>
                  <input
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder={t("namePlaceholder")}
                    className="mb-2.5 w-full rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
                  />
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("messagePlaceholder")}
                    rows={2}
                    className="mb-5 w-full resize-none rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
                  />

                  <button
                    type="button"
                    onClick={handleGoToQr}
                    disabled={creatingPending}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-60"
                  >
                    {creatingPending ? (
                      <>
                        <Loader2Icon className="size-4 animate-spin" />
                        {t("creatingPending")}
                      </>
                    ) : (
                      t("continue")
                    )}
                  </button>
                  {setupError ? (
                    <p className="mt-3 text-center text-sm text-red-600">
                      {setupError}
                    </p>
                  ) : null}
                </motion.div>
              )}

              {/* ── STEP 2: QR ────────────────────────────────── */}
              {step === "qr" && (
                <motion.div
                  key="qr"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="font-display mb-1 text-lg font-bold">
                    {t("scanQr")}
                  </h2>
                  <p className="mb-4 text-xs text-muted-foreground">
                    {t("scanHint")}
                  </p>

                  {/* QR image */}
                  <div className="relative mx-auto mb-3 w-fit">
                    {qrUrl ? (
                      <>
                        {qrLoading && (
                          <div className="absolute inset-0 z-10 flex h-64 w-64 items-center justify-center rounded-2xl bg-muted/60">
                            <Loader2Icon className="size-7 animate-spin text-muted-foreground" />
                          </div>
                        )}
                        {}
                        <img
                          src={qrUrl}
                          alt={t("qrAlt")}
                          onLoad={() => setQrLoading(false)}
                          onError={() => setQrLoading(false)}
                          className={`mx-auto block h-64 w-64 rounded-2xl transition-opacity duration-300 ${
                            qrLoading ? "opacity-0" : "opacity-100"
                          }`}
                        />
                      </>
                    ) : (
                      <QrPlaceholder amount={amount} locale={locale} />
                    )}
                  </div>

                  {/* Amount badge */}
                  <div className="mb-3 rounded-xl bg-primary/8 px-4 py-2.5 text-center">
                    <p className="text-xs text-muted-foreground">
                      {t("transferAmount")}
                    </p>
                    <p className="text-xl font-bold text-primary">
                      {formattedAmount}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                      {certificateCode}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {t("transferCodeHint")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyTransferCode}
                    className="mb-3 flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm transition-colors hover:bg-muted"
                  >
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">
                        {t("copyTransferCode")}
                      </p>
                      <p className="font-mono font-medium">{certificateCode}</p>
                    </div>
                    {copiedTransferCode ? (
                      <CheckIcon className="size-4 text-primary" />
                    ) : (
                      <ClipboardIcon className="size-4 text-muted-foreground" />
                    )}
                  </button>

                  {/* Copy account number */}
                  {account && (
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="mb-4 flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm transition-colors hover:bg-muted"
                    >
                      <div className="text-left">
                        <p className="text-xs text-muted-foreground">
                          {t("accountNumberWithName", { name: accountName })}
                        </p>
                        <p className="font-mono font-medium">{account}</p>
                      </div>
                      {copied ? (
                        <CheckIcon className="size-4 text-primary" />
                      ) : (
                        <ClipboardIcon className="size-4 text-muted-foreground" />
                      )}
                    </button>
                  )}

                  {/* Auto-waiting indicator — Casso webhook sẽ tự cập nhật */}
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2Icon className="size-4 animate-spin text-primary" />
                      <p className="text-sm font-medium text-foreground">
                        {t("waitingPayment")}
                      </p>
                    </div>
                    <p className="text-center text-xs text-muted-foreground">
                      {t("certificateAutoHint")}
                    </p>
                    <p className="text-center text-[11px] text-muted-foreground/80">
                      {t("waitingHint")}
                    </p>
                    {!isFirebaseConfigured() ? (
                      <p className="text-center text-xs text-red-600">
                        {t("firebaseNotConfigured")}
                      </p>
                    ) : null}
                    {listenerError ? (
                      <p className="text-center text-xs text-red-600">
                        {listenerError}
                      </p>
                    ) : null}
                    {pendingNotice ? (
                      <p className="text-center text-xs text-amber-700">
                        {pendingNotice}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckPayment}
                    disabled={checkingPayment}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
                  >
                    {checkingPayment ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : null}
                    {t("checkPayment")}
                  </button>
                  {isDev && (
                    <button
                      type="button"
                      onClick={handleDevConfirm}
                      disabled={devConfirming}
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/60 bg-amber-500/5 py-2.5 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-500/10 disabled:opacity-60"
                    >
                      {devConfirming ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : null}
                      {t("devConfirm")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStep("form")}
                    className="mt-2 w-full py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t("back")}
                  </button>
                </motion.div>
              )}

              {/* ── STEP 3: CERTIFICATE ───────────────────────── */}
              {step === "cert" && (
                <motion.div
                  key="cert"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mb-4 text-center">
                    <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-green-500/10">
                      <HeartIcon className="size-5 text-green-600" />
                    </div>
                    <h2 className="font-display text-lg font-bold">
                      {t("certificateTitle")}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {t("certificateThanks")}
                    </p>
                  </div>

                  <CertificateCard
                    certRef={certRef}
                    userName={displayName}
                    animalName={animalName}
                    amount={amount}
                    certificateCode={certificateCode}
                    heroImage={animal.heroImage}
                    locale={locale}
                  />

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadCert}
                      disabled={downloading}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-60"
                    >
                      {downloading ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : (
                        <DownloadIcon className="size-4" />
                      )}
                      {t("downloadCert")}
                    </button>
                    <button
                      type="button"
                      onClick={handleShareCert}
                      className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card transition-colors hover:bg-muted"
                      aria-label={t("shareCertAria")}
                    >
                      <ShareIcon className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 w-full py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t("close")}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
