import Image from "next/image";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";

import { formatSponsorshipAmount } from "./utils";

export interface CertificateCardProps {
  userName: string;
  animalName: string;
  amount: number;
  certificateCode: string;
  heroImage?: string;
  locale: Locale;
  certRef: React.RefObject<HTMLDivElement>;
}

export function CertificateCard({
  userName,
  animalName,
  amount,
  certificateCode,
  heroImage,
  locale,
  certRef,
}: CertificateCardProps) {
  const t = useTranslations("sponsorship");
  const formattedAmount = formatSponsorshipAmount(amount, locale, t);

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
          {t("certificateOrganization")}
        </p>

        <div
          className="my-2 h-px w-16 opacity-40"
          style={{ background: "rgba(134,239,172,0.6)" }}
        />

        <h3
          className="text-xl font-bold leading-tight"
          style={{ color: "#f0fdf4", fontFamily: "'Georgia', serif" }}
        >
          {t("certificateHeading")}
        </h3>

        {/* Name */}
        <p
          className="mt-3 text-base font-semibold"
          style={{ color: "#86efac" }}
        >
          {userName || t("anonymous")}
        </p>

        {/* Body */}
        <p
          className="mt-2 text-xs leading-relaxed opacity-85"
          style={{ color: "#bbf7d0", maxWidth: "240px" }}
        >
          {t("certificateBody", {
            amount: formattedAmount,
            animal: animalName,
          })}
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
          {t("linkText")}
        </p>
      </div>
    </div>
  );
}
