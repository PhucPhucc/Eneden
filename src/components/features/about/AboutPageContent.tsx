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

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import {
  ChapterHeading,
  Chip,
  DASHED_RULE,
  Eyebrow,
  eyebrow,
  IconBadge,
  journalHeading,
  NOTEBOOK_TEXT,
  NotebookPage,
  PaperCard,
  Polaroid,
  revealUp,
  stickerButton,
  STICKY_NOTE,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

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

const jumpSections = ["story", "mvv", "team", "contact"] as const;

const sectionClass = "relative scroll-mt-24 px-4 py-16 sm:px-6 md:py-24";
const containerWide = "mx-auto max-w-6xl";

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
          : { duration: 0.6, ease: "easeOut", delay }
      }
    >
      {children}
    </motion.div>
  );
}

/** The mascot standing inside a pencilled compass ring. */
function MascotHero({ alt }: { alt: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[16rem] items-center justify-center sm:max-w-sm md:max-w-md">
      <div
        aria-hidden="true"
        className="absolute inset-[8%] rounded-full bg-tape"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[2%] rounded-full border-2 border-dashed border-paper-edge"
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
          className="h-auto w-full drop-shadow-xl"
        />
      </motion.div>
    </div>
  );
}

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
  const chapter = (position: number, key: string) =>
    `${sectionIndex(position)} · ${t(key)}`;

  return (
    <JournalSiteShell
      navProps={{ showProgress: true }}
      className="pt-0 md:pt-0"
    >
      {/* Hero */}
      <section className="relative px-4 pt-32 pb-16 sm:px-6 md:pt-40 md:pb-24">
        {/* Above the fold: render without a fade so LCP can be reported. */}
        <div
          className={cn(
            containerWide,
            "grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-8",
          )}
        >
          <div className="order-2 text-center md:order-1 md:text-left">
            <Eyebrow tone="primary">{t("hero.eyebrow")}</Eyebrow>
            <h1 className={cn(journalHeading({ size: "hero" }), "mt-4")}>
              <span className="block">{t("hero.titleLead")}</span>
              <span className="block text-primary italic">
                {t("hero.titleAccent")}
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink/70 md:mx-0">
              {t("hero.subtitle")}
            </p>

            <nav
              aria-label={t("hero.jumpLabel")}
              className="mt-8 flex flex-wrap justify-center gap-2.5 md:justify-start"
            >
              {jumpSections.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={stickerButton({ size: "sm", raised: false })}
                >
                  {t(`hero.jump.${id}`)}
                  <ArrowDown size={14} aria-hidden="true" />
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
      <section id="story" className={sectionClass}>
        <div className={containerWide}>
          <FadeIn>
            <ChapterHeading
              id="about-story-heading"
              icon={Quote}
              eyebrow={chapter(1, "story.eyebrow")}
              title={t("story.title")}
            />
            <NotebookPage>
              {leadParagraph ? (
                <p
                  className={cn(
                    NOTEBOOK_TEXT,
                    "mb-8 font-display text-2xl text-ink first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.9] first-letter:font-bold first-letter:text-primary",
                  )}
                >
                  {leadParagraph}
                </p>
              ) : null}
              {restParagraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className={cn(NOTEBOOK_TEXT, "mb-8 text-ink/90 last:mb-0")}
                >
                  {paragraph}
                </p>
              ))}
            </NotebookPage>
          </FadeIn>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section id="mvv" className={sectionClass}>
        <div className={containerWide}>
          <FadeIn>
            <ChapterHeading
              id="about-mvv-heading"
              icon={Compass}
              eyebrow={chapter(2, "mvv.eyebrow")}
              title={t("mvv.title")}
            />
          </FadeIn>

          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="grid content-start gap-8 lg:col-span-5">
              <FadeIn>
                <article className={cn(STICKY_NOTE, "-rotate-1 p-7 md:p-8")}>
                  <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
                  <h3 className={eyebrow({ tone: "stamp", className: "mb-3" })}>
                    {t("mvv.mission.title")}
                  </h3>
                  <p className="font-display text-2xl leading-snug font-bold text-ink md:text-[1.75rem]">
                    {t("mvv.mission.body")}
                  </p>
                </article>
              </FadeIn>
              <FadeIn delay={0.06}>
                <PaperCard shadow="md" radius="2xl" className="p-7 md:p-8">
                  <h3
                    className={eyebrow({ tone: "primary", className: "mb-3" })}
                  >
                    {t("mvv.vision.title")}
                  </h3>
                  <p className="text-lg leading-relaxed text-ink/90">
                    {t("mvv.vision.body")}
                  </p>
                </PaperCard>
              </FadeIn>
            </div>

            <FadeIn delay={0.1} className="lg:col-span-7">
              <figure>
                <ul className="grid grid-cols-2 gap-5 sm:gap-6">
                  {fieldworkImages.map((src, index) => (
                    <li
                      key={src}
                      className={cn(
                        "transition-transform duration-300 hover:z-10 hover:scale-105 hover:rotate-0",
                        tiltAt(index, TILTS.scattered),
                      )}
                    >
                      <Polaroid
                        size="sm"
                        aspect="aspect-[4/3]"
                        pins={
                          index % 3 === 0 ? (
                            <Tape className="-top-3 left-1/2 w-16 -translate-x-1/2 rotate-3" />
                          ) : null
                        }
                      >
                        <Image
                          src={src}
                          alt={fieldworkImageAlts[index] ?? ""}
                          fill
                          sizes="(min-width: 1024px) 28vw, 45vw"
                          className="object-cover"
                        />
                      </Polaroid>
                    </li>
                  ))}
                </ul>
                <figcaption className="mt-6 flex items-start gap-2">
                  <MapPin
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-stamp"
                  />
                  <span className="font-cute text-base leading-snug text-ink/80">
                    {t("mvv.fieldwork.caption")}
                  </span>
                </figcaption>
              </figure>
            </FadeIn>
          </div>

          <FadeIn className="mt-20 md:mt-24">
            <h3 className={cn(journalHeading({ size: "section" }), "mb-8")}>
              {t("mvv.values.title")}
            </h3>
          </FadeIn>
          <ul className="grid grid-cols-2 gap-5 lg:grid-cols-5">
            {valueItems.map((item, index) => (
              <motion.li
                key={item.key}
                {...revealUp({ index, y: 16 })}
                className={cn(
                  index === valueItems.length - 1 && "col-span-2 lg:col-span-1",
                  tiltAt(index),
                )}
              >
                <PaperCard
                  shadow="md"
                  radius="2xl"
                  className="h-full p-5 md:p-6"
                >
                  <IconBadge icon={valueIcons[item.key]} size="sm" tilt />
                  <h4 className="mt-5 font-display text-xl leading-tight font-bold text-ink">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">
                    {item.body}
                  </p>
                </PaperCard>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section id="team" className={sectionClass}>
        <div className={containerWide}>
          <FadeIn>
            <ChapterHeading
              id="about-team-heading"
              icon={Users}
              eyebrow={chapter(3, "team.eyebrow")}
              title={t("team.title")}
              hint={t("team.intro")}
            />
          </FadeIn>

          <ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
            {teamMembers.map((member, index) => (
              <motion.li
                key={member.name}
                {...revealUp({ index: index % 3 })}
                className={tiltAt(index, TILTS.scattered)}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -6, rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                <Polaroid
                  aspect="aspect-[900/1273]"
                  pins={
                    index % 2 === 0 ? (
                      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
                    ) : null
                  }
                  caption={
                    <span className="text-lg font-semibold">{member.name}</span>
                  }
                >
                  <Image
                    src={member.url}
                    alt={member.name}
                    fill
                    sizes="(min-width: 1024px) 360px, 46vw"
                    className="object-cover"
                  />
                </Polaroid>
                <div className="mt-4 px-1">
                  <Chip variant="solid">{member.role}</Chip>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">
                    {member.bio}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className={cn(sectionClass, "pb-24")}>
        <div className={containerWide}>
          <FadeIn>
            <ChapterHeading
              id="about-contact-heading"
              icon={Mail}
              eyebrow={chapter(4, "contact.eyebrow")}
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
    </JournalSiteShell>
  );
}
