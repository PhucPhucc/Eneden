"use client";

import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  Globe,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Shield,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";

import { ContactForm } from "./ContactForm";

const valueIcons = {
  education: GraduationCap,
  exploration: Compass,
  conservation: Shield,
  innovation: Lightbulb,
  connection: Users,
} as const;

const fieldworkImages = [
  "/about/tram-chim-fieldwork-01.jpg",
  "/about/tram-chim-fieldwork-02.jpg",
  "/about/tram-chim-fieldwork-03.jpg",
  "/about/tram-chim-fieldwork-04.jpg",
] as const;

// Bento placement for the four fieldwork photos (4 cols × 2 rows).
const fieldworkTileClass = [
  "col-span-2 row-span-2",
  "col-span-2",
  "col-span-1",
  "col-span-1",
] as const;

const fieldworkSizes = [
  "(min-width: 1024px) 30vw, 50vw",
  "(min-width: 1024px) 30vw, 50vw",
  "(min-width: 1024px) 15vw, 25vw",
  "(min-width: 1024px) 15vw, 25vw",
] as const;

const jumpSections = ["story", "mvv", "team", "contact"] as const;

const sectionClass = "relative px-4 sm:px-6 md:px-8 py-20 md:py-28";
const containerWide = "max-w-6xl mx-auto";
const eyebrowClass =
  "inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/25 bg-accent/5 text-accent font-body text-xs font-medium tracking-widest uppercase";
const sectionTitleClass =
  "font-display text-4xl md:text-5xl text-foreground tracking-tight leading-[1.05]";
const sectionSubtitleClass =
  "font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl";

function sectionIndex(position: number) {
  return String(position).padStart(2, "0");
}

function FadeIn({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  // Always render the same motion element so SSR and hydration agree; a plain
  // <div> branch for reduced motion kept the server's opacity: 0 forever.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.7, ease: "easeOut", delay }
      }
    >
      {children}
    </motion.div>
  );
}

function MascotHero({ alt }: { alt: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[16rem] items-center justify-center sm:max-w-sm md:max-w-md">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--accent)_28%,transparent)_0%,transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[6%] rounded-full border border-accent/15"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[18%] rounded-full border border-dashed border-primary/25"
      />
      <motion.div
        className="relative w-[64%]"
        animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 5, ease: "easeInOut", repeat: Infinity }}
      >
        <Image
          src="/mascot-removebg-preview.png"
          alt={alt}
          width={456}
          height={547}
          priority
          sizes="(min-width: 768px) 288px, 64vw"
          className="h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
        />
      </motion.div>
    </div>
  );
}

function SectionHeader({
  position,
  eyebrow,
  title,
  subtitle,
  className = "",
}: {
  position: number;
  eyebrow: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={`mb-12 md:mb-16 ${className}`}>
      <div className="mb-6 flex items-center gap-4">
        <span className="font-display text-2xl text-accent/70 tabular-nums">
          {sectionIndex(position)}
        </span>
        <span aria-hidden="true" className="h-px w-10 bg-accent/40" />
        <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </span>
      </div>
      <h2 className={sectionTitleClass}>{title}</h2>
      {subtitle ? (
        <p className={`mt-5 ${sectionSubtitleClass}`}>{subtitle}</p>
      ) : null}
    </div>
  );
}

function ContactRow({
  href,
  icon: Icon,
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
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
        <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-body text-[11px] uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <span className="block break-words font-body text-sm text-foreground transition-colors group-hover:text-accent">
          {value}
        </span>
        {note ? (
          <span className="block font-body text-xs text-muted-foreground">
            {note}
          </span>
        ) : null}
      </span>
      {href ? (
        <ArrowUpRight
          size={16}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
        />
      ) : null}
    </>
  );

  const rowClass = "group flex items-center gap-4 px-5 py-4";

  if (!href) {
    return <div className={rowClass}>{content}</div>;
  }

  return (
    <a
      href={href}
      className={`${rowClass} transition-colors hover:bg-accent/5`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}

export function AboutPageContent() {
  const t = useTranslations("about");
  const prefersReducedMotion = useReducedMotion();
  const storyParagraphs = t.raw("story.paragraphs") as string[];
  const valueItems = t.raw("mvv.values.items") as {
    key: keyof typeof valueIcons;
    title: string;
    body: string;
  }[];
  const teamMembers = t.raw("team.members") as {
    name: string;
    role: string;
    bio: string;
    url: string;
  }[];
  const fieldworkImageAlts = t.raw("mvv.fieldwork.alts") as string[];
  const [leadParagraph, ...restParagraphs] = storyParagraphs;

  return (
    <div className="dark">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>

      <Nav showProgress />

      <main className="relative z-10 overflow-x-clip bg-background">
        {/* Hero */}
        <section className="relative px-4 pb-20 pt-32 sm:px-6 md:px-8 md:pb-28 md:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--primary)_14%,transparent)_0%,transparent_65%)]"
          />
          {/* Above the fold: render without a fade so LCP can be reported. */}
          <div
            className={`${containerWide} relative grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-8`}
          >
            <div className="order-2 text-center md:order-1 md:text-left">
              <span className={eyebrowClass}>
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-accent"
                />
                {t("hero.eyebrow")}
              </span>
              <h1 className="mt-7 font-display text-[2.6rem] leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                <span className="block">{t("hero.titleLead")}</span>
                <span className="block italic text-accent">
                  {t("hero.titleAccent")}
                </span>
              </h1>
              <p className="mx-auto mt-7 max-w-xl font-body text-base font-light leading-relaxed text-muted-foreground md:mx-0 md:text-lg">
                {t("hero.subtitle")}
              </p>

              <nav
                aria-label={t("hero.jumpLabel")}
                className="mt-10 flex flex-wrap justify-center gap-2 md:justify-start"
              >
                {jumpSections.map((id) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card/40 px-4 py-2 font-body text-sm text-foreground/90 backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    {t(`hero.jump.${id}`)}
                    <ArrowDown
                      size={14}
                      aria-hidden="true"
                      className="text-muted-foreground transition-transform group-hover:translate-y-0.5 group-hover:text-accent"
                    />
                  </a>
                ))}
              </nav>
            </div>

            <div className="order-1 md:order-2">
              <MascotHero alt={t("mascot.alt")} />
            </div>
          </div>
        </section>

        {/* Story */}
        <section id="story" className={`${sectionClass} scroll-mt-20`}>
          <div className={containerWide}>
            <FadeIn>
              <div className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-muted via-card to-background p-8 sm:p-12 md:p-16">
                <Quote
                  aria-hidden="true"
                  strokeWidth={1}
                  className="pointer-events-none absolute -right-6 -top-6 size-48 rotate-180 text-accent/10 md:size-64"
                />
                <div className="relative grid gap-10 lg:grid-cols-[0.32fr_0.68fr] lg:gap-16">
                  <div>
                    <div className="mb-5 flex items-center gap-4">
                      <span className="font-display text-2xl text-accent/70 tabular-nums">
                        {sectionIndex(1)}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-10 bg-accent/40"
                      />
                      <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                        {t("story.eyebrow")}
                      </span>
                    </div>
                    <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
                      {t("story.title")}
                    </h2>
                  </div>
                  <div className="space-y-6">
                    {leadParagraph ? (
                      <p className="font-display text-2xl leading-snug text-foreground/95 md:text-[2rem] md:leading-[1.3]">
                        {leadParagraph}
                      </p>
                    ) : null}
                    {restParagraphs.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 40)}
                        className="font-body text-base font-light leading-relaxed text-muted-foreground"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <section id="mvv" className={`${sectionClass} scroll-mt-20`}>
          <div className={containerWide}>
            <FadeIn>
              <SectionHeader
                position={2}
                eyebrow={t("mvv.eyebrow")}
                title={t("mvv.title")}
              />
            </FadeIn>

            <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="grid gap-6 lg:col-span-5">
                <FadeIn>
                  <article className="relative h-full overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/15 via-accent/5 to-transparent p-7 md:p-9">
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-16 -right-16 size-48 rounded-full bg-accent/10 blur-2xl"
                    />
                    <h3 className="relative mb-4 font-body text-xs font-medium uppercase tracking-[0.2em] text-accent">
                      {t("mvv.mission.title")}
                    </h3>
                    <p className="relative font-display text-2xl leading-snug text-foreground md:text-[1.75rem]">
                      {t("mvv.mission.body")}
                    </p>
                  </article>
                </FadeIn>
                <FadeIn delay={0.06}>
                  <article className="h-full rounded-3xl border border-border bg-card/70 p-7 md:p-9">
                    <h3 className="mb-4 font-body text-xs font-medium uppercase tracking-[0.2em] text-primary">
                      {t("mvv.vision.title")}
                    </h3>
                    <p className="font-body text-base font-light leading-relaxed text-foreground/85 md:text-lg">
                      {t("mvv.vision.body")}
                    </p>
                  </article>
                </FadeIn>
              </div>

              <FadeIn delay={0.1} className="lg:col-span-7">
                <figure className="h-full">
                  <div className="grid aspect-[2/1] grid-cols-4 grid-rows-2 gap-2 sm:gap-3 lg:aspect-auto lg:h-[calc(100%-3.5rem)] lg:min-h-[22rem]">
                    {fieldworkImages.map((src, index) => (
                      <div
                        key={src}
                        className={`group relative overflow-hidden rounded-2xl border border-border bg-card ${fieldworkTileClass[index]}`}
                      >
                        <Image
                          src={src}
                          alt={fieldworkImageAlts[index] ?? ""}
                          fill
                          sizes={fieldworkSizes[index]}
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-60 transition-opacity group-hover:opacity-0"
                        />
                      </div>
                    ))}
                  </div>
                  <figcaption className="mt-4 flex items-start gap-3">
                    <MapPin
                      size={16}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-accent"
                    />
                    <span className="font-body text-sm font-light leading-relaxed text-muted-foreground">
                      {t("mvv.fieldwork.caption")}
                    </span>
                  </figcaption>
                </figure>
              </FadeIn>
            </div>

            <FadeIn className="mt-20 md:mt-24">
              <h3 className="mb-8 font-display text-2xl text-foreground md:text-3xl">
                {t("mvv.values.title")}
              </h3>
            </FadeIn>
            <div className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border grid-cols-2 lg:grid-cols-5">
              {valueItems.map((item, index) => {
                const Icon = valueIcons[item.key];
                return (
                  <FadeIn
                    key={item.key}
                    delay={index * 0.05}
                    className={`bg-background ${index === valueItems.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}
                  >
                    <article className="group h-full p-5 transition-colors hover:bg-card/60 md:p-7">
                      <div className="mb-6 flex items-center justify-between md:mb-8">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                          <Icon
                            size={20}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="font-display text-lg text-muted-foreground/60 tabular-nums">
                          {sectionIndex(index + 1)}
                        </span>
                      </div>
                      <h4 className="mb-1.5 font-body text-base font-medium text-foreground">
                        {item.title}
                      </h4>
                      <p className="font-body text-sm font-light leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team */}
        <section
          id="team"
          className={`${sectionClass} scroll-mt-20 bg-gradient-to-b from-transparent via-muted/40 to-transparent`}
        >
          <div className={containerWide}>
            <FadeIn>
              <SectionHeader
                position={3}
                eyebrow={t("team.eyebrow")}
                title={t("team.title")}
                subtitle={t("team.intro")}
              />
            </FadeIn>

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
              {teamMembers.map((member, index) => (
                <FadeIn key={member.name} delay={(index % 3) * 0.06}>
                  <motion.article
                    className="group"
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -6, rotate: index % 2 === 0 ? -0.8 : 0.8 }
                    }
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  >
                    <div className="relative aspect-[900/1273] overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/30 transition-shadow group-hover:shadow-2xl group-hover:shadow-accent/10">
                      <Image
                        src={member.url}
                        alt={member.name}
                        fill
                        sizes="(min-width: 1024px) 360px, 46vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 transition-colors group-hover:ring-accent/40"
                      />
                    </div>
                    <div className="mt-4 px-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl text-foreground md:text-2xl">
                          {member.name}
                        </h3>
                        <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-body text-[11px] font-semibold tracking-wider text-accent">
                          {member.role}
                        </span>
                      </div>
                      <p className="mt-1.5 font-body text-xs font-light leading-relaxed text-muted-foreground md:text-sm">
                        {member.bio}
                      </p>
                    </div>
                  </motion.article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={`${sectionClass} scroll-mt-20`}>
          <div className={containerWide}>
            <FadeIn>
              <SectionHeader
                position={4}
                eyebrow={t("contact.eyebrow")}
                title={t("contact.title")}
                subtitle={t("contact.intro")}
              />
            </FadeIn>

            <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
              <FadeIn delay={0.05} className="grid gap-6">
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <p className="border-b border-border px-5 py-4 font-body text-xs font-medium uppercase tracking-[0.18em] text-accent">
                    {t("contact.channelsTitle")}
                  </p>
                  <div className="divide-y divide-border">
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
                  </div>
                </div>

                <article className="relative overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/15 via-accent/5 to-transparent p-7">
                  <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-10 size-40 rounded-full bg-accent/15 blur-2xl"
                  />
                  <h3 className="relative mb-2 font-display text-2xl text-foreground md:text-3xl">
                    {t("contact.partnership.title")}
                  </h3>
                  <p className="relative mb-6 font-body text-sm font-light leading-relaxed text-muted-foreground">
                    {t("contact.partnership.body")}
                  </p>
                  <a
                    href={t("contact.facebookUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-body text-xs font-semibold uppercase tracking-wide text-accent-foreground transition-colors hover:bg-accent/85"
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
      </main>

      <Footer />
    </div>
  );
}
