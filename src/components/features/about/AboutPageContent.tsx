"use client";

import {
  Compass,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Shield,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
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

const sectionClass = "px-6 md:px-8 py-12 md:py-16 border-t border-border";
const containerNarrow = "max-w-5xl mx-auto";
const containerWide = "max-w-6xl mx-auto";
const cardClass = "rounded-2xl border border-border bg-card";
const eyebrowClass =
  "inline-block px-4 py-1.5 rounded-full border border-accent/20 bg-accent/5 text-accent font-body text-xs font-medium tracking-widest uppercase mb-6";
const sectionTitleClass =
  "font-display text-3xl md:text-4xl text-foreground tracking-tight leading-tight";
const sectionSubtitleClass =
  "mt-4 font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-3xl";
const bodyParagraphClass =
  "font-body text-base font-light text-muted-foreground leading-relaxed";
const cardBodyClass =
  "font-body text-base font-light text-muted-foreground leading-relaxed";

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

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

function MascotHero({ alt }: { alt: string }) {
  return (
    <div className="relative flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--accent)_22%,transparent)_0%,transparent_70%)]"
      />
      <div className="relative w-56 overflow-hidden  sm:w-64 md:w-72">
        <Image
          src="/mascot-removebg-preview.png"
          alt={alt}
          width={640}
          height={780}
          priority
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10 md:mb-14">
      <h2 className={sectionTitleClass}>{title}</h2>
      {subtitle ? <p className={sectionSubtitleClass}>{subtitle}</p> : null}
    </div>
  );
}

function ParagraphBlock({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-5">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 40)} className={bodyParagraphClass}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}

export function AboutPageContent() {
  const t = useTranslations("about");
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

  return (
    <div className="dark">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>

      <Nav showProgress />

      <main className="relative z-10 bg-background pt-28 md:pt-32">
        {/* Hero + Mascot */}
        <section className="px-6 md:px-8 pb-16 md:pb-24">
          <div
            className={`${containerNarrow} grid items-center gap-10 md:grid-cols-2`}
          >
            <FadeIn className="order-1 md:order-2">
              <MascotHero alt={t("mascot.alt")} />
            </FadeIn>
            <FadeIn className="order-2 md:order-1 text-center md:text-left">
              <span className={eyebrowClass}>{t("hero.eyebrow")}</span>
              <h1 className="font-display text-4xl md:text-5xl text-foreground tracking-tight leading-tight mb-6">
                {t("hero.title")}
              </h1>
              <p className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed">
                {t("hero.subtitle")}
              </p>
            </FadeIn>
          </div>
        </section>

        {/* Story */}
        <section id="story" className={`${sectionClass} bg-muted`}>
          <div className={containerNarrow}>
            <FadeIn>
              <h2 className={`${sectionTitleClass} mb-8 md:mb-10`}>
                {t("story.title")}
              </h2>
              <ParagraphBlock paragraphs={storyParagraphs} />
            </FadeIn>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <section id="mvv" className={sectionClass}>
          <div className={containerWide}>
            <div className="grid items-center gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
              <FadeIn className="text-left">
                <span className={eyebrowClass}>{t("mvv.eyebrow")}</span>
                <p className="mb-3 font-body text-xs font-medium uppercase tracking-[0.18em] text-accent/80">
                  {t("mvv.title")}
                </p>
                <h2 className={`${sectionTitleClass} mb-5`}>
                  {t("mvv.mission.title")}
                </h2>
                <p className="font-body text-lg font-light leading-relaxed text-foreground/90 md:text-xl">
                  {t("mvv.mission.body")}
                </p>

                <div className="mt-8 border-l-2 border-accent/50 pl-5">
                  <h3 className="mb-2 font-body text-xs font-medium uppercase tracking-[0.18em] text-accent">
                    {t("mvv.vision.title")}
                  </h3>
                  <p className={cardBodyClass}>{t("mvv.vision.body")}</p>
                </div>
              </FadeIn>

              <FadeIn delay={0.08}>
                <figure className="w-full">
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    {fieldworkImages.map((src, index) => (
                      <div
                        key={src}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-card shadow-lg shadow-black/10 sm:rounded-2xl"
                      >
                        <Image
                          src={src}
                          alt={fieldworkImageAlts[index] ?? ""}
                          fill
                          sizes="(min-width: 1280px) 320px, (min-width: 1024px) 28vw, 46vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10"
                        />
                      </div>
                    ))}
                  </div>
                  <figcaption className="mt-4 border-l-2 border-accent/50 pl-4">
                    <p className="font-body text-sm font-light leading-relaxed text-muted-foreground md:text-base">
                      {t("mvv.fieldwork.caption")}
                    </p>
                  </figcaption>
                </figure>
              </FadeIn>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 md:mt-12 lg:grid-cols-5">
              {valueItems.map((item, index) => {
                const Icon = valueIcons[item.key];
                return (
                  <FadeIn key={item.key} delay={index * 0.05}>
                    <article className="flex h-full items-start gap-3 rounded-xl border border-border bg-card/80 p-4 lg:block">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent lg:mb-3">
                        <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="mb-1 font-body text-sm font-medium text-foreground">
                          {item.title}
                        </h3>
                        <p className="font-body text-xs font-light leading-relaxed text-muted-foreground">
                          {item.body}
                        </p>
                      </div>
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team */}
        <section id="team" className={`${sectionClass} bg-muted`}>
          <div className={containerWide}>
            <FadeIn>
              <SectionHeading
                title={t("team.title")}
                subtitle={t("team.intro")}
              />
            </FadeIn>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((member, index) => {
                const initials = member.name
                  .split(" ")
                  .slice(-2)
                  .map((part) => part[0])
                  .join("");

                return (
                  <FadeIn key={member.name} delay={index * 0.05}>
                    <article className={`h-full ${cardClass} p-6`}>
                      <div className="flex items-center gap-4 mb-4">
                        <div
                          aria-hidden="true"
                          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent font-body text-sm font-semibold"
                        >
                          {initials}
                        </div>
                        <div>
                          <h3 className="font-body text-base font-medium text-foreground">
                            {member.name}
                          </h3>
                          <p className="font-body text-xs font-medium tracking-wide uppercase text-accent/80">
                            {member.role}
                          </p>
                        </div>
                      </div>
                      <Image
                        src={member.url}
                        alt={member.name}
                        width={400}
                        height={400}
                        className="w-full h-auto rounded-lg mb-4 object-cover"
                      />
                      <p className="font-body text-sm font-light text-muted-foreground leading-relaxed">
                        {member.bio}
                      </p>
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={sectionClass}>
          <div className={containerWide}>
            <FadeIn>
              <h2 className={`${sectionTitleClass}`}>{t("contact.title")}</h2>
              <p className={`${sectionSubtitleClass} mb-10 md:mb-12`}>
                {t("contact.intro")}
              </p>
            </FadeIn>

            <div className="grid items-start gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
              <FadeIn delay={0.05}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <a
                    href={t("contact.websiteUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/30"
                  >
                    <ExternalLink
                      size={18}
                      className="shrink-0 text-accent/70"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                        {t("contact.websiteLabel")}
                      </p>
                      <p className="font-body text-sm text-foreground transition-colors group-hover:text-accent">
                        {t("contact.websiteDisplay")}
                      </p>
                    </div>
                  </a>

                  <a
                    href={t("contact.facebookUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/30"
                  >
                    <ExternalLink
                      size={18}
                      className="shrink-0 text-accent/70"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                        {t("contact.facebookLabel")}
                      </p>
                      <p className="font-body text-sm text-foreground transition-colors group-hover:text-accent">
                        {t("contact.facebookDisplay")}
                      </p>
                    </div>
                  </a>

                  <a
                    href={`mailto:${t("contact.email")}`}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/30"
                  >
                    <Mail
                      size={18}
                      className="shrink-0 text-accent/70"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                        {t("contact.emailLabel")}
                      </p>
                      <p className="font-body text-sm text-foreground transition-colors group-hover:text-accent">
                        {t("contact.email")}
                      </p>
                    </div>
                  </a>

                  <a
                    href={`tel:${t("contact.phoneTel")}`}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/30"
                  >
                    <Phone
                      size={18}
                      className="shrink-0 text-accent/70"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                        {t("contact.phoneLabel")}
                      </p>
                      <p className="font-body text-sm text-foreground transition-colors group-hover:text-accent">
                        {t("contact.phone")}
                      </p>
                      <p className="font-body text-xs text-muted-foreground">
                        {t("contact.phoneNote")}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 sm:col-span-2 lg:col-span-1">
                    <MapPin
                      size={18}
                      className="mt-0.5 shrink-0 text-accent/70"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                        {t("contact.addressLabel")}
                      </p>
                      <p className="font-body text-sm leading-relaxed text-foreground">
                        {t("contact.address")}
                      </p>
                    </div>
                  </div>

                  <article className="mt-3 rounded-2xl border border-accent/15 bg-accent/5 p-6 text-left sm:col-span-2 lg:col-span-1">
                    <h3 className="mb-2 font-display text-2xl text-foreground">
                      {t("contact.partnership.title")}
                    </h3>
                    <p className="mb-5 font-body text-sm font-light leading-relaxed text-muted-foreground">
                      {t("contact.partnership.body")}
                    </p>
                    <Link
                      href={t("contact.facebookUrl")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-body text-xs font-medium uppercase tracking-wide text-accent-foreground transition-colors hover:bg-accent/80"
                    >
                      {t("contact.cta")}
                      <ExternalLink size={14} aria-hidden="true" />
                    </Link>
                  </article>
                </div>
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
