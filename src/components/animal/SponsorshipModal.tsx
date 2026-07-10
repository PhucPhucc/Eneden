"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toPng } from "html-to-image";
import { HeartIcon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import { getDb } from "@/lib/firebase";
import type { Animal } from "@/types/animal";

interface SponsorshipModalProps {
  animal: Animal;
  locale: Locale;
  open: boolean;
  onClose: () => void;
  onSponsored?: (animalSlug: string) => void;
}

const AMOUNTS = [5000, 10000, 50000, 100000];

function generateCertificateCode(): string {
  return `END-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function buildVietQrUrl(amount: number, addInfo: string): string {
  const bank = process.env.NEXT_PUBLIC_VIETQR_BANK_ID ?? "970422";
  const account = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO ?? "0000000000";
  const name = encodeURIComponent(
    process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ?? "ENEDEN",
  );
  const info = encodeURIComponent(addInfo);
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${name}`;
}

export function SponsorshipModal({
  animal,
  locale,
  open,
  onClose,
  onSponsored,
}: SponsorshipModalProps) {
  const t = useTranslations("sponsorship");
  const certRef = useRef<HTMLDivElement>(null);
  const [amount, setAmount] = useState(5000);
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "qr" | "cert">("form");
  const [certificateCode, setCertificateCode] = useState("");

  const animalName = locale === "vi" ? animal.nameVi : animal.nameEn;

  const handleConfirmPayment = async () => {
    const code = generateCertificateCode();
    setCertificateCode(code);

    let sponsorshipRecorded = false;
    const db = getDb();
    if (db) {
      try {
        await addDoc(collection(db, "sponsorships"), {
          userName: userName || "Anonymous",
          animalSlug: animal.slug,
          amount,
          certificateCode: code,
          message: message || null,
          createdAt: serverTimestamp(),
        });
        sponsorshipRecorded = true;
      } catch {
        // dev: continue even if Firestore write fails
      }
    }

    if (sponsorshipRecorded) {
      onSponsored?.(animal.slug);
    }

    setStep("cert");
  };

  const handleDownloadCert = async () => {
    if (!certRef.current) return;
    const dataUrl = await toPng(certRef.current, { pixelRatio: 2 });
    const link = document.createElement("a");
    link.download = `eneden-certificate-${certificateCode}.png`;
    link.href = dataUrl;
    link.click();
  };

  if (!open) return null;

  const amountText = `${amount.toLocaleString("vi-VN")}đ — ${animalName}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-background p-6 shadow-xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 hover:bg-muted"
          aria-label={t("close")}
        >
          <XIcon className="size-5" />
        </button>

        {step === "form" && (
          <>
            <div className="mb-4 flex items-center gap-2">
              <HeartIcon className="size-5 text-red-500" />
              <h2 className="font-display text-xl font-bold">{t("title")}</h2>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              {t("subtitle", { animal: animalName })}
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAmount(a)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium ${
                    amount === a
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {a.toLocaleString("vi-VN")}đ
                </button>
              ))}
            </div>
            <input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={t("namePlaceholder")}
              className="mb-3 w-full rounded-xl border border-border px-3 py-2 text-sm"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("messagePlaceholder")}
              rows={2}
              className="mb-4 w-full rounded-xl border border-border px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => setStep("qr")}
              className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground"
            >
              {t("continue")}
            </button>
          </>
        )}

        {step === "qr" && (
          <>
            <h2 className="font-display mb-4 text-xl font-bold">
              {t("scanQr")}
            </h2>
            <img
              src={buildVietQrUrl(
                amount,
                `ENEDEN ${certificateCode || "DONATE"}`,
              )}
              alt="VietQR"
              className="mx-auto mb-4 w-64 rounded-xl"
            />
            <p className="mb-4 text-center text-sm text-muted-foreground">
              {t("amountText", { amount: amountText })}
            </p>
            <button
              type="button"
              onClick={handleConfirmPayment}
              className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground"
            >
              {t("confirmPaid")}
            </button>
            <button
              type="button"
              onClick={() => setStep("form")}
              className="mt-2 w-full text-sm text-muted-foreground"
            >
              {t("back")}
            </button>
          </>
        )}

        {step === "cert" && (
          <>
            <h2 className="font-display mb-4 text-xl font-bold">
              {t("certificateTitle")}
            </h2>
            <div
              ref={certRef}
              className="mb-4 rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-green-50 to-emerald-100 p-6 text-center"
            >
              <p className="text-xs uppercase tracking-widest text-primary">
                {t("certificateOrganization")}
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold text-foreground">
                {t("certificateHeading")}
              </h3>
              <p className="mt-4 text-lg font-semibold">
                {userName || "Anonymous"}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("certificateBody", {
                  animal: animalName,
                  amount: amount.toLocaleString("vi-VN"),
                })}
              </p>
              <p className="mt-4 font-mono text-xs text-primary">
                {certificateCode}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadCert}
              className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground"
            >
              {t("downloadCert")}
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
