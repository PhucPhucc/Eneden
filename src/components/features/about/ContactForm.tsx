"use client";

import { CheckCircle2, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";

type FormStatus = "idle" | "submitting" | "success" | "rateLimited" | "error";

const fieldClass =
  "mt-2 w-full rounded-xl border border-input bg-background/70 px-4 py-3 font-body text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/70 focus:ring-2 focus:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-60";

function readFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function ContactForm() {
  const t = useTranslations("about.contact.form");
  const [status, setStatus] = useState<FormStatus>("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: readFormValue(formData, "name"),
          email: readFormValue(formData, "email"),
          phone: readFormValue(formData, "phone"),
          organization: readFormValue(formData, "organization"),
          topic: readFormValue(formData, "topic"),
          message: readFormValue(formData, "message"),
          website: readFormValue(formData, "website"),
        }),
      });

      if (response.status === 429) {
        setStatus("rateLimited");
        return;
      }

      if (!response.ok) {
        throw new Error(`Contact request failed with ${response.status}`);
      }

      form.reset();
      setStatus("success");
    } catch (error) {
      console.error("[Contact Form Error]", error);
      setStatus("error");
    }
  };

  const resetFeedback = () => {
    if (
      status === "success" ||
      status === "rateLimited" ||
      status === "error"
    ) {
      setStatus("idle");
    }
  };

  const isSubmitting = status === "submitting";

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/10 sm:p-6 md:p-8">
      <div className="mb-7">
        <p className="mb-2 font-body text-xs font-medium uppercase tracking-[0.18em] text-accent">
          {t("eyebrow")}
        </p>
        <h3 className="font-display text-2xl leading-tight text-foreground md:text-3xl">
          {t("title")}
        </h3>
        <p className="mt-3 font-body text-sm font-light leading-relaxed text-muted-foreground">
          {t("intro")}
        </p>
      </div>

      <form
        className="space-y-5"
        onSubmit={handleSubmit}
        onInput={resetFeedback}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-body text-sm font-medium text-foreground">
            {t("nameLabel")}
            <span className="ml-1 text-accent" aria-hidden="true">
              {t("requiredMark")}
            </span>
            <input
              className={fieldClass}
              type="text"
              name="name"
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              maxLength={100}
              required
              disabled={isSubmitting}
            />
          </label>

          <label className="font-body text-sm font-medium text-foreground">
            {t("emailLabel")}
            <span className="ml-1 text-accent" aria-hidden="true">
              {t("requiredMark")}
            </span>
            <input
              className={fieldClass}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder={t("emailPlaceholder")}
              maxLength={254}
              required
              disabled={isSubmitting}
            />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-body text-sm font-medium text-foreground">
            {t("phoneLabel")}
            <span className="ml-2 text-xs font-light text-muted-foreground">
              {t("optional")}
            </span>
            <input
              className={fieldClass}
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              placeholder={t("phonePlaceholder")}
              maxLength={30}
              disabled={isSubmitting}
            />
          </label>

          <label className="font-body text-sm font-medium text-foreground">
            {t("organizationLabel")}
            <span className="ml-2 text-xs font-light text-muted-foreground">
              {t("optional")}
            </span>
            <input
              className={fieldClass}
              type="text"
              name="organization"
              autoComplete="organization"
              placeholder={t("organizationPlaceholder")}
              maxLength={120}
              disabled={isSubmitting}
            />
          </label>
        </div>

        <label className="block font-body text-sm font-medium text-foreground">
          {t("topicLabel")}
          <span className="ml-1 text-accent" aria-hidden="true">
            {t("requiredMark")}
          </span>
          <select
            className={fieldClass}
            name="topic"
            defaultValue=""
            required
            disabled={isSubmitting}
          >
            <option value="" disabled>
              {t("topicPlaceholder")}
            </option>
            <option value="feedback">{t("topics.feedback")}</option>
            <option value="partnership">{t("topics.partnership")}</option>
            <option value="education">{t("topics.education")}</option>
            <option value="media">{t("topics.media")}</option>
            <option value="other">{t("topics.other")}</option>
          </select>
        </label>

        <label className="block font-body text-sm font-medium text-foreground">
          {t("messageLabel")}
          <span className="ml-1 text-accent" aria-hidden="true">
            {t("requiredMark")}
          </span>
          <textarea
            className={`${fieldClass} min-h-36 resize-y`}
            name="message"
            placeholder={t("messagePlaceholder")}
            minLength={10}
            maxLength={2000}
            required
            disabled={isSubmitting}
          />
        </label>

        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto size-px overflow-hidden"
        >
          <label htmlFor="contact-website">{t("websiteLabel")}</label>
          <input
            id="contact-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground transition-colors hover:bg-accent/80 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isSubmitting ? t("submitting") : t("submit")}
          </button>

          <div
            aria-live="polite"
            className="min-h-5 font-body text-sm sm:text-right"
          >
            {status === "success" ? (
              <p className="inline-flex items-center gap-2 text-primary">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                {t("success")}
              </p>
            ) : null}
            {status === "error" ? (
              <p className="inline-flex items-center gap-2 text-destructive">
                <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                {t("error")}
              </p>
            ) : null}
            {status === "rateLimited" ? (
              <p className="inline-flex items-center gap-2 text-destructive">
                <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                {t("rateLimited")}
              </p>
            ) : null}
          </div>
        </div>
      </form>
    </div>
  );
}
