"use client";

import { addDoc, collection, doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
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
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import { getDb } from "@/lib/firebase";
import type { Animal } from "@/types/animal";

interface SponsorshipModalProps {
  animal: Animal;
  locale: Locale;
  open: boolean;
  onClose: () => void;
}

const AMOUNTS = [5000, 10000, 50000, 100000];

function generateCertificateCode(): string {
  return `END-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function getVietQrConfig() {
  return {
    bank: process.env.NEXT_PUBLIC_VIETQR_BANK_ID ?? "",
    account: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO ?? "",
    name: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ?? "ENEDEN",
  };
}

function isVietQrConfigured(): boolean {
  const { bank, account } = getVietQrConfig();
  return Boolean(bank && account);
}

function buildVietQrUrl(amount: number, addInfo: string): string {
  const { bank, account, name } = getVietQrConfig();
  const encodedName = encodeURIComponent(name);
  const encodedInfo = encodeURIComponent(addInfo);
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?amount=${amount}&addInfo=${encodedInfo}&accountName=${encodedName}`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: "form" | "qr" | "cert" }) {
  const steps = [
    { id: "form", label: "1" },
    { id: "qr", label: "2" },
    { id: "cert", label: "3" },
  ];
  const currentIdx = steps.findIndex((s) => s.id === step);

  return (
    <div className="mb-6 flex items-center justify-center gap-2">
      {steps.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2">
          <div
            className={`flex size-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
              i <= currentIdx
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {i < currentIdx ? <CheckIcon className="size-3.5" /> : s.label}
          </div>
          {i < steps.length - 1 && (
            <div
              className={`h-px w-8 transition-all duration-300 ${
                i < currentIdx ? "bg-primary" : "bg-border"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function AmountButton({
  value,
  selected,
  onClick,
}: {
  value: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
        selected
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105"
          : "bg-muted text-foreground hover:bg-muted/70"
      }`}
    >
      {value.toLocaleString("vi-VN")}đ
      {selected && (
        <motion.div
          layoutId="amount-selected"
          className="absolute inset-0 rounded-xl ring-2 ring-primary/50"
          transition={{ duration: 0.2 }}
        />
      )}
    </button>
  );
}

function QrPlaceholder({ amount }: { amount: number }) {
  return (
    <div className="mx-auto mb-4 flex h-64 w-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/30">
      <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
        <svg
          className="size-6 text-muted-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h.01M14 17h3M17 14v3M20 20h.01" />
        </svg>
      </div>
      <p className="px-4 text-center text-xs text-muted-foreground">
        Chưa có thông tin ngân hàng.
        <br />
        <span className="font-mono text-[10px]">
          NEXT_PUBLIC_VIETQR_* chưa được điền
        </span>
      </p>
      <p className="text-center text-sm font-semibold text-foreground">
        {amount.toLocaleString("vi-VN")}đ
      </p>
    </div>
  );
}

// ── Certificate ───────────────────────────────────────────────────────────────

interface CertificateCardProps {
  userName: string;
  animalName: string;
  amount: number;
  certificateCode: string;
  heroImage?: string;
  certRef: React.RefObject<HTMLDivElement>;
}

function CertificateCard({
  userName,
  animalName,
  amount,
  certificateCode,
  heroImage,
  certRef,
}: CertificateCardProps) {
  return (
    <div
      ref={certRef}
      className="relative overflow-hidden rounded-2xl"
      style={{
        background:
          "linear-gradient(135deg, #0a2e1a 0%, #0f4a2a 40%, #1a6b3a 70%, #0d3520 100%)",
        fontFamily: "'Georgia', serif",
        width: "100%",
        aspectRatio: "3/2",
        minHeight: "200px",
      }}
    >
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 80%, white 1px, transparent 1px),
            radial-gradient(circle at 80% 20%, white 1px, transparent 1px),
            radial-gradient(circle at 50% 50%, white 0.5px, transparent 0.5px)`,
          backgroundSize: "40px 40px, 60px 60px, 20px 20px",
        }}
      />

      {/* Animal image tinted overlay */}
      {heroImage && (
        <div className="absolute inset-0 opacity-10">
          <Image
            src={heroImage}
            alt={animalName}
            fill
            className="object-cover"
            sizes="600px"
          />
        </div>
      )}

      {/* Glow effects */}
      <div
        className="absolute -top-10 -right-10 size-40 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(134,239,172,0.6), transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-10 -left-10 size-32 rounded-full opacity-15"
        style={{
          background:
            "radial-gradient(circle, rgba(74,222,128,0.5), transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative flex h-full flex-col items-center justify-center px-6 py-5 text-center">
        {/* Header */}
        <p
          className="mb-1 text-[10px] uppercase tracking-[0.25em] font-medium"
          style={{ color: "rgba(134,239,172,0.8)" }}
        >
          Eneden Conservation
        </p>

        <div
          className="my-2 h-px w-16 opacity-40"
          style={{ background: "rgba(134,239,172,0.6)" }}
        />

        <h3
          className="text-xl font-bold leading-tight"
          style={{ color: "#f0fdf4", fontFamily: "'Georgia', serif" }}
        >
          Nhà Bảo Tồn
        </h3>

        {/* Name */}
        <p
          className="mt-3 text-base font-semibold"
          style={{ color: "#86efac" }}
        >
          {userName || "Anonymous"}
        </p>

        {/* Body */}
        <p
          className="mt-2 text-xs leading-relaxed opacity-85"
          style={{ color: "#bbf7d0", maxWidth: "240px" }}
        >
          Đã ủng hộ{" "}
          <span className="font-bold text-white">
            {amount.toLocaleString("vi-VN")}đ
          </span>{" "}
          cho{" "}
          <span className="font-semibold" style={{ color: "#86efac" }}>
            {animalName}
          </span>
        </p>

        {/* Divider */}
        <div
          className="my-3 h-px w-12 opacity-30"
          style={{ background: "rgba(134,239,172,0.6)" }}
        />

        {/* Code */}
        <p
          className="font-mono text-[10px] tracking-widest opacity-60"
          style={{ color: "#bbf7d0" }}
        >
          {certificateCode}
        </p>

        {/* Watermark */}
        <p
          className="absolute bottom-2 right-4 text-[9px] opacity-30 tracking-widest"
          style={{ color: "#86efac" }}
        >
          eneden.id.vn
        </p>
      </div>
    </div>
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────

export function SponsorshipModal({
  animal,
  locale,
  open,
  onClose,
}: SponsorshipModalProps) {
  const t = useTranslations("sponsorship");
  const certRef = useRef<HTMLDivElement>(null!);

  const [amount, setAmount] = useState(5000);
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "qr" | "cert">("form");
  const [certificateCode, setCertificateCode] = useState("");
  const [docId, setDocId] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [saving, setSaving] = useState(false);

  const animalName = locale === "vi" ? animal.nameVi : animal.nameEn;
  const { account, name: accountName } = getVietQrConfig();

  // ── Realtime Listener for payment webhook ──────────────────────────────────
  useEffect(() => {
    if (!docId || step !== "qr") return;
    const db = getDb();
    if (!db) return;

    // Lắng nghe sự thay đổi của document trên Firestore
    const unsub = onSnapshot(doc(db, "sponsorships", docId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Nếu webhook của Casso cập nhật trạng thái là paid, tự động nhảy sang bước certificate
        if (data.status === "paid") {
          setStep("cert");
        }
      }
    });

    return () => unsub();
  }, [docId, step]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleGoToQr = async () => {
    const code = generateCertificateCode();
    setCertificateCode(code);
    setQrLoading(true);
    setStep("qr");

    // Tạo record pending trong Firestore trước khi thanh toán
    const db = getDb();
    if (db) {
      try {
        const docRef = await addDoc(collection(db, "sponsorships"), {
          userName: userName.trim() || "Anonymous",
          animalSlug: animal.slug,
          amount,
          certificateCode: code,
          message: message.trim() || null,
          status: "pending",
          createdAt: serverTimestamp(),
        });
        setDocId(docRef.id);
      } catch (e) {
        console.error("Error creating pending sponsorship document:", e);
      }
    }
  };


  const handleCopyAccount = async () => {
    if (!account) return;
    await navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          title: "Tôi vừa ủng hộ bảo tồn tại Eneden!",
          text: `Tôi đã ủng hộ ${amount.toLocaleString("vi-VN")}đ cho ${animalName} qua @Eneden 🌿`,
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
    onClose();
  };

  if (!open) return null;

  const qrUrl =
    isVietQrConfigured() && certificateCode
      ? buildVietQrUrl(amount, `ENEDEN ${certificateCode}`)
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
                    Chọn số tiền
                  </p>
                  <div className="mb-5 grid grid-cols-2 gap-2">
                    {AMOUNTS.map((a) => (
                      <AmountButton
                        key={a}
                        value={a}
                        selected={amount === a}
                        onClick={() => setAmount(a)}
                      />
                    ))}
                  </div>

                  {/* Name input */}
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Thông tin của bạn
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
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]"
                  >
                    {t("continue")}
                  </button>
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
                    Quét mã bằng app ngân hàng hoặc ví điện tử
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
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={qrUrl}
                          alt="VietQR"
                          onLoad={() => setQrLoading(false)}
                          onError={() => setQrLoading(false)}
                          className={`mx-auto block h-64 w-64 rounded-2xl transition-opacity duration-300 ${
                            qrLoading ? "opacity-0" : "opacity-100"
                          }`}
                        />
                      </>
                    ) : (
                      <QrPlaceholder amount={amount} />
                    )}
                  </div>

                  {/* Amount badge */}
                  <div className="mb-3 rounded-xl bg-primary/8 px-4 py-2.5 text-center">
                    <p className="text-xs text-muted-foreground">Số tiền</p>
                    <p className="text-xl font-bold text-primary">
                      {amount.toLocaleString("vi-VN")}đ
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {certificateCode}
                    </p>
                  </div>

                  {/* Copy account number */}
                  {account && (
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="mb-4 flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm transition-colors hover:bg-muted"
                    >
                      <div className="text-left">
                        <p className="text-xs text-muted-foreground">
                          Số tài khoản — {accountName}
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
                        Đang chờ xác nhận thanh toán...
                      </p>
                    </div>
                    <p className="text-center text-xs text-muted-foreground">
                      Chứng nhận sẽ tự động xuất hiện sau khi ngân hàng xác nhận
                    </p>
                  </div>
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
                      Cảm ơn bạn đã ủng hộ bảo tồn 💚
                    </p>
                  </div>

                  <CertificateCard
                    certRef={certRef}
                    userName={userName.trim() || "Anonymous"}
                    animalName={animalName}
                    amount={amount}
                    certificateCode={certificateCode}
                    heroImage={animal.heroImage}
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
                      aria-label="Chia sẻ chứng nhận"
                    >
                      <ShareIcon className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 w-full py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Đóng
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
