"use client";

import {
  BarChart3,
  BookOpen,
  Compass,
  ExternalLink,
  Gamepad2,
  GraduationCap,
  Lightbulb,
  Mail,
  Map,
  MapPin,
  Phone,
  ScrollText,
  Shield,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";

const featureIcons = {
  "species-library": BookOpen,
  "habitat-map": Map,
  scrollytelling: ScrollText,
  "data-viz": BarChart3,
  quiz: Gamepad2,
} as const;

const valueIcons = {
  education: GraduationCap,
  exploration: Compass,
  conservation: Shield,
  innovation: Lightbulb,
  connection: Users,
} as const;

const sectionClass = "px-6 md:px-8 py-16 md:py-24 border-t border-border";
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
const cardTitleClass = "font-display text-2xl md:text-3xl text-accent mb-4";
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
  const whatIsParagraphs = t.raw("whatIs.paragraphs") as string[];
  const whyParagraphs = t.raw("why.paragraphs") as string[];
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
  const featureItems = t.raw("features.items") as {
    id: keyof typeof featureIcons;
    title: string;
    subtitle: string;
    body: string;
  }[];
  const partnershipItems = t.raw("contact.partnership.items") as string[];

  return (
    <div className="dark">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>

      <Nav />

      <main className="relative z-10 bg-background pt-28 md:pt-32">
        {/* Hero */}
        <section className="px-6 md:px-8 pb-20 md:pb-28">
          <div className={`${containerNarrow} text-center`}>
            <FadeIn>
              <span className={eyebrowClass}>{t("hero.eyebrow")}</span>
              <h1 className="font-display text-4xl md:text-6xl text-foreground tracking-tight leading-tight mb-6">
                {t("hero.title")}
              </h1>
              <p className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                {t("hero.subtitle")}
              </p>
            </FadeIn>
          </div>
        </section>

        {/* What is ENEDEN */}
        <section id="what-is" className={sectionClass}>
          <div className={containerNarrow}>
            <FadeIn>
              <SectionHeading title={t("whatIs.title")} />
              <ParagraphBlock paragraphs={whatIsParagraphs} />
            </FadeIn>
          </div>
        </section>

        {/* Why ENEDEN */}
        <section id="why" className={`${sectionClass} bg-muted`}>
          <div className={containerNarrow}>
            <FadeIn>
              <SectionHeading title={t("why.title")} />
              <ParagraphBlock paragraphs={whyParagraphs} />
            </FadeIn>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <section id="mvv" className={sectionClass}>
          <div className={containerWide}>
            <FadeIn>
              <SectionHeading title={t("mvv.title")} />
            </FadeIn>

            <div className="grid gap-6 md:grid-cols-2 mb-10 md:mb-14">
              <FadeIn delay={0.05}>
                <article className={`h-full ${cardClass} p-6 md:p-8`}>
                  <h3 className={cardTitleClass}>{t("mvv.mission.title")}</h3>
                  <p className={cardBodyClass}>{t("mvv.mission.body")}</p>
                </article>
              </FadeIn>
              <FadeIn delay={0.1}>
                <article className={`h-full ${cardClass} p-6 md:p-8`}>
                  <h3 className={cardTitleClass}>{t("mvv.vision.title")}</h3>
                  <p className={cardBodyClass}>{t("mvv.vision.body")}</p>
                </article>
              </FadeIn>
            </div>

            <FadeIn delay={0.15}>
              <h3 className="font-display text-2xl md:text-3xl text-foreground mb-8">
                {t("mvv.values.title")}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {valueItems.map((item) => {
                  const Icon = valueIcons[item.key];
                  return (
                    <article
                      key={item.key}
                      className="rounded-xl border border-border bg-card/80 p-5 md:p-6"
                    >
                      <div className="flex size-10 items-center justify-center rounded-full bg-accent/10 text-accent mb-4">
                        <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <h4 className="font-body text-sm font-medium text-foreground mb-2">
                        {item.title}
                      </h4>
                      <p className="font-body text-sm font-light text-muted-foreground leading-relaxed">
                        {item.body}
                      </p>
                    </article>
                  );
                })}
              </div>
            </FadeIn>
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

        {/* Features */}
        <section id="features" className={sectionClass}>
          <div className={containerWide}>
            <FadeIn>
              <SectionHeading
                title={t("features.title")}
                subtitle={t("features.intro")}
              />
            </FadeIn>

            <div className="grid gap-5 md:grid-cols-2">
              {featureItems.map((item, index) => {
                const Icon = featureIcons[item.id];
                return (
                  <FadeIn key={item.id} delay={index * 0.05}>
                    <article className={`h-full ${cardClass} p-6 md:p-8`}>
                      <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                          <Icon
                            size={20}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <h3 className="font-body text-base font-medium text-foreground">
                            {item.title}
                          </h3>
                          <p className="mt-1 font-body text-sm font-medium text-accent/75">
                            {item.subtitle}
                          </p>
                          <p className="mt-3 font-body text-sm font-light text-muted-foreground leading-relaxed">
                            {item.body}
                          </p>
                        </div>
                      </div>
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={`${sectionClass} bg-muted`}>
          <div className={containerNarrow}>
            <FadeIn>
              <SectionHeading title={t("contact.title")} />
              <ParagraphBlock
                paragraphs={[t("contact.thanks"), t("contact.invite")]}
              />
            </FadeIn>

            <FadeIn delay={0.1}>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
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
                    <p className="font-body text-sm text-foreground group-hover:text-accent transition-colors">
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
                    <p className="font-body text-sm text-foreground group-hover:text-accent transition-colors">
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
                    <p className="font-body text-sm text-foreground group-hover:text-accent transition-colors">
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
                    <p className="font-body text-sm text-foreground group-hover:text-accent transition-colors">
                      {t("contact.phone")}
                    </p>
                    <p className="font-body text-xs text-muted-foreground">
                      {t("contact.phoneNote")}
                    </p>
                  </div>
                </a>

                <div className="sm:col-span-2 flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                  <MapPin
                    size={18}
                    className="shrink-0 text-accent/70 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                      {t("contact.addressLabel")}
                    </p>
                    <p className="font-body text-sm text-foreground leading-relaxed">
                      {t("contact.address")}
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.15}>
              <article className="mt-12 rounded-2xl border border-accent/15 bg-accent/5 p-6 md:p-8">
                <h3 className="font-display text-2xl md:text-3xl text-foreground mb-3">
                  {t("contact.partnership.title")}
                </h3>
                <p className="font-body text-sm font-light text-muted-foreground leading-relaxed mb-4">
                  {t("contact.partnership.intro")}
                </p>
                <ul className="space-y-2 mb-5">
                  {partnershipItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-body text-sm font-light text-muted-foreground leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="font-body text-sm font-light text-muted-foreground leading-relaxed">
                  {t("contact.partnership.closing")}
                </p>
              </article>
            </FadeIn>

            <FadeIn delay={0.2}>
              <article className="mt-8 text-center">
                <h3 className="font-display text-xl md:text-2xl text-foreground mb-3">
                  {t("contact.follow.title")}
                </h3>
                <p className="font-body text-sm font-light text-muted-foreground leading-relaxed max-w-xl mx-auto mb-6">
                  {t("contact.follow.body")}
                </p>
                <Link
                  href={t("contact.facebookUrl")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-body text-xs font-medium tracking-wide uppercase text-accent-foreground transition-colors hover:bg-accent/80"
                >
                  {t("contact.follow.cta")}
                  <ExternalLink size={14} aria-hidden="true" />
                </Link>
              </article>
            </FadeIn>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
