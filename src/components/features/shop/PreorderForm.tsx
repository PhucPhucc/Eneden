"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";

import {
  DASHED_RULE,
  JournalHeading,
  StickerButton,
  stickerButton,
} from "@/components/ui/journal";
import { trackFeature } from "@/lib/analytics-client";
import type { CartSummary } from "@/lib/cart";
import { buildSavedOrder } from "@/lib/order-history";
import {
  PREORDER_FIELD_LIMITS,
  type PreorderFieldErrorCode,
  type PreorderFieldErrors,
} from "@/lib/preorder";
import { localizeProduct, localizeVariantName } from "@/lib/products";
import { productKeys } from "@/lib/shop-queries";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore, useOrderStoreHydrated } from "@/store/orderStore";

import { OrderTotals } from "./OrderTotals";
import { Price } from "./Price";

type FormError =
  "generic" | "rateLimited" | "cartChanged" | "outOfStock" | "notConfigured";

// Inked outline (not paper-edge): a form control's border must read at 3:1.
const fieldClass =
  "mt-1.5 w-full rounded-xl border-2 border-ink bg-paper-card px-3.5 py-2.5 text-base font-normal text-ink outline-none transition-colors placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-stamp";

const REQUIRED_MARK = "*";
const TIMES = " × ";

const readValue = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};

function Field({
  name,
  label,
  optional,
  error,
  children,
}: {
  name: string;
  label: string;
  optional?: string;
  error?: PreorderFieldErrorCode;
  children: React.ReactNode;
}) {
  const t = useTranslations("shop.preorder.errors");
  const optionalLabel = optional ? `(${optional})` : null;
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      {optional ? (
        <span className="ml-1 font-normal text-ink/70">{optionalLabel}</span>
      ) : (
        <span className="ml-1 text-stamp" aria-hidden>
          {REQUIRED_MARK}
        </span>
      )}
      {children}
      {error ? (
        <span
          id={`${name}-error`}
          role="alert"
          className="mt-1 block text-xs font-normal text-stamp"
        >
          {t(error)}
        </span>
      ) : null}
    </label>
  );
}

export function PreorderForm({
  summary,
  onBack,
  onSuccess,
}: {
  summary: CartSummary;
  onBack: () => void;
  onSuccess: (code: string) => void;
}) {
  const t = useTranslations("shop.preorder");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const hydrated = useOrderStoreHydrated();
  const savedContact = useOrderStore((state) => state.contact);
  const remember = useOrderStore((state) => state.remember);
  const setRemember = useOrderStore((state) => state.setRemember);
  const setContact = useOrderStore((state) => state.setContact);
  const addOrder = useOrderStore((state) => state.addOrder);
  // Prefill only once storage has loaded; `key` re-applies the defaults then.
  const prefill = hydrated ? savedContact : null;
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<FormError | null>(null);
  const [fieldErrors, setFieldErrors] = useState<PreorderFieldErrors>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const contact = {
      name: readValue(data, "name").trim(),
      phone: readValue(data, "phone").trim(),
      email: readValue(data, "email").trim(),
      address: readValue(data, "address").trim(),
    };
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    try {
      const response = await fetch("/api/preorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: readValue(data, "name"),
          phone: readValue(data, "phone"),
          email: readValue(data, "email"),
          address: readValue(data, "address"),
          note: readValue(data, "note"),
          website: readValue(data, "website"),
          locale,
          items,
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        success?: boolean;
        code?: string;
        error?: { code?: string; fieldErrors?: PreorderFieldErrors };
      } | null;
      if (response.ok && body?.success && body.code) {
        trackFeature("shop", "preorderSubmit");
        setContact(remember ? contact : null);
        addOrder(
          buildSavedOrder({
            code: body.code,
            submittedAt: new Date(),
            locale,
            summary,
            contact: { ...contact, note: readValue(data, "note").trim() },
          }),
        );
        clear();
        onSuccess(body.code);
        return;
      }
      const code = body?.error?.code;
      if (code === "VALIDATION_ERROR" && body?.error?.fieldErrors) {
        setFieldErrors(body.error.fieldErrors);
        return;
      }
      if (code === "CART_CHANGED" || code === "OUT_OF_STOCK") {
        // Prices or stock moved under the cart: refresh and let them look.
        await queryClient.invalidateQueries({ queryKey: productKeys.all });
        setFormError(code === "CART_CHANGED" ? "cartChanged" : "outOfStock");
        return;
      }
      setFormError(
        response.status === 429
          ? "rateLimited"
          : code === "NOT_CONFIGURED"
            ? "notConfigured"
            : "generic",
      );
    } catch (error) {
      console.error("[Preorder Form Error]", error);
      setFormError("generic");
    } finally {
      setSubmitting(false);
    }
  };

  const invalid = (field: keyof PreorderFieldErrors) =>
    fieldErrors[field]
      ? { "aria-invalid": true, "aria-describedby": `${field}-error` }
      : {};

  return (
    <form
      key={hydrated ? "ready" : "pending"}
      className="py-4"
      onSubmit={handleSubmit}
      noValidate
    >
      <button
        type="button"
        onClick={onBack}
        className={stickerButton({ size: "sm", raised: false })}
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t("back")}
      </button>

      <JournalHeading level={3} size="small" className="mt-5">
        {t("title")}
      </JournalHeading>
      <p className="mt-1 text-sm text-ink/70">{t("intro")}</p>

      <section
        aria-label={t("itemsTitle")}
        className={cn("mt-4 border-y-2 py-3", DASHED_RULE)}
      >
        <ul className="space-y-1 text-sm text-ink/80">
          {summary.lines.map((line) => (
            <li key={line.key} className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                {line.quantity}
                {TIMES}
                {localizeProduct(line.product, locale).name}
                {line.variant
                  ? ` (${localizeVariantName(line.variant, locale)})`
                  : ""}
              </span>
              <Price amount={line.lineTotal} size="sm" />
            </li>
          ))}
        </ul>
        <OrderTotals
          size="sm"
          className="mt-3"
          subtotal={summary.subtotal}
          total={summary.total}
          discounts={summary.discounts.map((entry) => ({
            key: `${entry.bundle.slug}::${entry.variantId ?? ""}`,
            nameVi: entry.bundle.nameVi,
            nameEn: entry.bundle.nameEn,
            variantNameVi: entry.variantNameVi,
            variantNameEn: entry.variantNameEn,
            count: entry.count,
            saving: entry.saving,
          }))}
        />
      </section>

      <div className="mt-5 space-y-4">
        <Field name="name" label={t("name")} error={fieldErrors.name}>
          <input
            name="name"
            autoComplete="name"
            defaultValue={prefill?.name ?? ""}
            required
            maxLength={PREORDER_FIELD_LIMITS.name}
            disabled={submitting}
            className={fieldClass}
            {...invalid("name")}
          />
        </Field>
        <Field name="phone" label={t("phone")} error={fieldErrors.phone}>
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={prefill?.phone ?? ""}
            required
            maxLength={PREORDER_FIELD_LIMITS.phone}
            disabled={submitting}
            className={fieldClass}
            {...invalid("phone")}
          />
        </Field>
        <Field name="email" label={t("email")} error={fieldErrors.email}>
          <input
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            defaultValue={prefill?.email ?? ""}
            required
            maxLength={PREORDER_FIELD_LIMITS.email}
            disabled={submitting}
            className={fieldClass}
            {...invalid("email")}
          />
        </Field>
        <Field name="address" label={t("address")} error={fieldErrors.address}>
          <textarea
            name="address"
            rows={2}
            autoComplete="street-address"
            defaultValue={prefill?.address ?? ""}
            required
            maxLength={PREORDER_FIELD_LIMITS.address}
            disabled={submitting}
            className={fieldClass}
            {...invalid("address")}
          />
        </Field>
        <Field
          name="note"
          label={t("note")}
          optional={t("optional")}
          error={fieldErrors.note}
        >
          <textarea
            name="note"
            rows={2}
            maxLength={PREORDER_FIELD_LIMITS.note}
            placeholder={t("notePlaceholder")}
            disabled={submitting}
            className={fieldClass}
            {...invalid("note")}
          />
        </Field>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink/80">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          {t("remember")}
        </label>
        {prefill ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/70">
            {t("prefilled")}
            <button
              type="button"
              onClick={() => setContact(null)}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {t("forget")}
            </button>
          </p>
        ) : null}
        {/* Honeypot: hidden from people, filled by bots. */}
        <input
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
      </div>

      {formError || fieldErrors.items ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border-2 border-stamp bg-paper-card px-3 py-2 text-sm text-stamp"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t(`errors.${formError ?? "cartChanged"}`)}
        </p>
      ) : null}

      <StickerButton
        type="submit"
        tone="primary"
        shape="block"
        disabled={submitting}
        className="mt-5 justify-center"
      >
        {submitting ? (
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden
          />
        ) : (
          <Send className="size-4" aria-hidden />
        )}
        {submitting ? t("submitting") : t("submit")}
      </StickerButton>
    </form>
  );
}
