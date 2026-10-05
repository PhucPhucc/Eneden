"use client";

import {
  ArrowUpRight,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { useTranslations } from "next-intl";

import {
  ChapterHeading,
  DASHED_RULE,
  eyebrow,
  IconBadge,
  journalHeading,
  PaperCard,
  stickerButton,
  STICKY_NOTE,
  Tape,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { ContactForm } from "../ContactForm";
import { chapterLabel, containerWide, FadeIn, sectionClass } from "./shared";

function ContactRow({
  href,
  icon,
  label,
  value,
  note,
  external = false,
}: {
  href?: string;
  icon: typeof Mail;
  label: string;
  value: string;
  note?: string;
  external?: boolean;
}) {
  const content = (
    <>
      <IconBadge icon={icon} shape="circle" size="sm" />
      <span className="min-w-0 flex-1">
        <span className="font-cute block text-xs font-semibold tracking-wide text-ink/70 uppercase">
          {label}
        </span>
        <span className="block font-semibold break-words text-ink transition-colors group-hover:text-primary">
          {value}
        </span>
        {note ? (
          <span className="block text-xs text-ink/70">{note}</span>
        ) : null}
      </span>
      {href ? (
        <ArrowUpRight
          size={16}
          aria-hidden="true"
          className="shrink-0 text-ink/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      ) : null}
    </>
  );

  const rowClass = cn(
    "group flex items-center gap-4 border-b-2 px-5 py-4 last:border-0",
    DASHED_RULE,
  );

  if (!href) {
    return <div className={rowClass}>{content}</div>;
  }

  return (
    <a
      href={href}
      className={cn(rowClass, "transition-colors hover:bg-accent/20")}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}

export function AboutContact() {
  const t = useTranslations("about");
  return (
    <section id="contact" className={cn(sectionClass, "pb-24")}>
      <div className={containerWide}>
        <FadeIn>
          <ChapterHeading
            id="about-contact-heading"
            icon={Mail}
            eyebrow={chapterLabel(4, t("contact.eyebrow"))}
            title={t("contact.title")}
            hint={t("contact.intro")}
          />
        </FadeIn>

        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <FadeIn delay={0.05} className="grid gap-10">
            <PaperCard shadow="md" radius="2xl" className="overflow-hidden">
              <p
                className={cn(
                  eyebrow({ tone: "stamp" }),
                  "border-b-2 px-5 py-4",
                  DASHED_RULE,
                )}
              >
                {t("contact.channelsTitle")}
              </p>
              <ContactRow
                href={t("contact.websiteUrl")}
                icon={Globe}
                label={t("contact.websiteLabel")}
                value={t("contact.websiteDisplay")}
                external
              />
              <ContactRow
                href={t("contact.facebookUrl")}
                icon={MessageCircle}
                label={t("contact.facebookLabel")}
                value={t("contact.facebookDisplay")}
                external
              />
              <ContactRow
                href={`mailto:${t("contact.email")}`}
                icon={Mail}
                label={t("contact.emailLabel")}
                value={t("contact.email")}
              />
              <ContactRow
                href={`tel:${t("contact.phoneTel")}`}
                icon={Phone}
                label={t("contact.phoneLabel")}
                value={t("contact.phone")}
                note={t("contact.phoneNote")}
              />
              <ContactRow
                icon={MapPin}
                label={t("contact.addressLabel")}
                value={t("contact.address")}
              />
            </PaperCard>

            <article className={cn(STICKY_NOTE, "rotate-1 p-7")}>
              <Tape className="-top-3 left-10 -rotate-6 bg-paper-card/70" />
              <h3 className={journalHeading({ size: "card" })}>
                {t("contact.partnership.title")}
              </h3>
              <p className="mt-2 mb-6 text-sm leading-relaxed text-ink/80">
                {t("contact.partnership.body")}
              </p>
              <a
                href={t("contact.facebookUrl")}
                target="_blank"
                rel="noopener noreferrer"
                className={stickerButton({ tone: "paper" })}
              >
                {t("contact.cta")}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>
          </FadeIn>

          <FadeIn delay={0.1}>
            <ContactForm />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
