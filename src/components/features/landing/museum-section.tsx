"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import { useRandomAnimals } from "@/lib/queries";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

const MASCOT_THINKING_URL =
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1783958313/mascot_thinking.png";

function TiltCard({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 14;
    const y = -((e.clientY - top) / height - 0.5) * 14;
    setTilt({ x, y });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={onClick}
      style={{ perspective: "800px", cursor: "pointer" }}
      className={className}
    >
      <motion.div
        animate={{ rotateX: tilt.y, rotateY: tilt.x }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface MuseumSpecies {
  id: string;
  name: string;
  scientificName: string;
  status: RedListStatus;
  statusLabel: string;
  image: string;
  description: string;
  facts: { label: string; value: string }[];
}

function mapAnimalToSpecies(
  animal: Animal,
  locale: Locale,
  getStatusLabel: (status: RedListStatus) => string,
): MuseumSpecies {
  const facts = (animal.facts ?? []).slice(0, 3).map((fact) => ({
    label: locale === "vi" ? fact.titleVi : fact.titleEn,
    value: locale === "vi" ? fact.contentVi : fact.contentEn,
  }));

  return {
    id: animal.slug,
    name: locale === "vi" ? animal.nameVi : animal.nameEn,
    scientificName: animal.scientificName,
    status: animal.redListStatus,
    statusLabel: getStatusLabel(animal.redListStatus),
    image: animal.heroImage,
    description: locale === "vi" ? animal.descriptionVi : animal.descriptionEn,
    facts,
  };
}

export function MuseumSection() {
  const t = useTranslations("museum");
  const locale = useLocale() as Locale;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const {
    data: animals,
    isLoading,
    isError,
    error,
    refetch,
  } = useRandomAnimals(6);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [factsOpenForId, setFactsOpenForId] = useState<string | null>(null);
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const [currentFact, setCurrentFact] = useState(1);

  const speciesList: MuseumSpecies[] =
    animals?.map((animal: Animal) =>
      mapAnimalToSpecies(animal, locale, (status) =>
        t(`redListStatus.${status}`),
      ),
    ) ?? [];

  const activeId =
    selectedId &&
    speciesList.some((species: MuseumSpecies) => species.id === selectedId)
      ? selectedId
      : (speciesList[0]?.id ?? null);

  const hasSpecies = speciesList.length > 0 && !!activeId;
  const shouldAnimate = isInView || hasSpecies;
  const selected = hasSpecies
    ? (speciesList.find((species: MuseumSpecies) => species.id === activeId) ??
      speciesList[0])
    : null;
  const factItems = selected?.facts ?? [];
  const factsOpen = !!activeId && factsOpenForId === activeId;

  function handleFactsOpenChange(open: boolean) {
    if (open && activeId) {
      setFactsOpenForId(activeId);
      return;
    }

    setFactsOpenForId(null);
  }

  // comment
  useEffect(() => {
    if (!carouselApi) return;

    const onSelect = () => setCurrentFact(carouselApi.selectedScrollSnap() + 1);
    onSelect();
    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", onSelect);

    return () => {
      carouselApi.off("select", onSelect);
      carouselApi.off("reInit", onSelect);
    };
  }, [carouselApi]);

  return (
    <section
      ref={sectionRef}
      id="species-library"
      className="relative w-full py-24 md:py-32 overflow-hidden bg-muted"
    >
      <div className="absolute top-0 left-1/4 size-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 size-80 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />

      <div className="relative z-10 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={shouldAnimate ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-14"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-accent/10 text-accent-ink font-body text-xs font-medium tracking-widest uppercase mb-5">
            {t("badge")}
          </span>
          <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight text-foreground mb-3">
            {t("heading")}
          </h2>
          <p className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {t("description")}
          </p>
        </motion.div>

        {isLoading && (
          <p className="font-body text-sm text-muted-foreground text-center">
            {t("loading")}
          </p>
        )}

        {!isLoading && (isError || !hasSpecies) && (
          <CatalogFeedback error={error} onRetry={() => void refetch()} />
        )}

        {hasSpecies && selected && (
          <div className="flex flex-col xl:flex-row gap-8 xl:gap-10">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={shouldAnimate ? { opacity: 1, x: 0 } : {}}
              transition={{
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.1,
              }}
              className="w-full xl:w-[45%] grid grid-cols-2 gap-3 md:gap-4 auto-rows-fr"
            >
              {speciesList.map((species, index) => {
                const isActive = species.id === activeId;

                return (
                  <motion.div
                    key={species.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={shouldAnimate ? { opacity: 1, y: 0 } : {}}
                    transition={{
                      duration: 0.5,
                      delay: 0.15 + index * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <TiltCard
                      onClick={() => setSelectedId(species.id)}
                      className={`relative rounded-xl overflow-hidden text-left border transition-all duration-300 bg-card h-full ${
                        isActive
                          ? "border-accent-ink ring-2 ring-accent-ink"
                          : "border-border hover:border-accent-ink"
                      }`}
                    >
                      <div className="aspect-4/3 w-full overflow-hidden relative">
                        <motion.div
                          className="w-full h-full bg-cover bg-center"
                          style={{
                            backgroundImage: `url('${species.image}')`,
                          }}
                          animate={{ scale: isActive ? 1.08 : 1 }}
                          transition={{
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-card via-card/40 to-transparent" />
                      </div>

                      <div className="relative bg-card p-3 md:p-4">
                        <div className="flex items-center gap-2 mb-0.5">
                          <RedListBadge status={species.status} />
                        </div>
                        <h3 className="font-body text-sm md:text-base font-medium text-foreground leading-tight">
                          {species.name}
                        </h3>
                        <p className="font-body text-xs text-muted-foreground italic mt-0.5 truncate">
                          {species.scientificName}
                        </p>
                      </div>

                      {isActive && (
                        <motion.div
                          layoutId="speciesActiveDot"
                          className="absolute top-3 right-3 size-2 rounded-full bg-accent"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                        />
                      )}
                    </TiltCard>
                  </motion.div>
                );
              })}
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeId}
                initial={{ opacity: 0, x: 30, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -20, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full xl:w-[55%] flex flex-col gap-5"
              >
                <div className="relative rounded-xl overflow-hidden border border-border bg-card aspect-16/10 xl:aspect-video">
                  <motion.div
                    key={selected.image}
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url('${selected.image}')` }}
                    initial={{ scale: 1.05, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="absolute inset-0 bg-linear-to-t from-card via-card/20 to-transparent" />
                  </motion.div>

                  {factItems.length > 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="absolute bottom-3 left-3 z-10 shadow-sm"
                      onClick={() => activeId && setFactsOpenForId(activeId)}
                    >
                      <Sparkles />
                      {t("facts.show")}
                    </Button>
                  )}
                </div>

                <Dialog open={factsOpen} onOpenChange={handleFactsOpenChange}>
                  <DialogContent className="max-w-3xl overflow-hidden p-0 sm:max-w-3xl">
                    <div className="flex flex-col md:flex-row">
                      <div className="flex w-full flex-col p-5 md:w-3/5 md:p-6">
                        <DialogHeader className="mb-4 text-left">
                          <DialogTitle className="font-display text-xl">
                            {selected.name}
                          </DialogTitle>
                          <DialogDescription>
                            {t("facts.dialogTitle")}
                          </DialogDescription>
                        </DialogHeader>

                        <Carousel
                          setApi={setCarouselApi}
                          opts={{ loop: factItems.length > 1 }}
                          className="w-full"
                        >
                          <CarouselContent>
                            {factItems.map(
                              (
                                item: MuseumSpecies["facts"][number],
                                index: number,
                              ) => (
                                <CarouselItem
                                  key={`${selected.id}-fact-${index}`}
                                >
                                  <div className="flex min-h-36 flex-col rounded-xl border border-border bg-muted p-4">
                                    <p className="font-body text-xs font-medium tracking-widest uppercase text-accent-ink mb-2">
                                      {item.label}
                                    </p>
                                    <p className="font-body text-sm text-foreground/80 leading-relaxed">
                                      {item.value}
                                    </p>
                                  </div>
                                </CarouselItem>
                              ),
                            )}
                          </CarouselContent>

                          {factItems.length > 1 && (
                            <div className="mt-4 flex items-center justify-between">
                              <span className="font-body text-xs text-muted-foreground tabular-nums">
                                {t("facts.counter", {
                                  current: currentFact,
                                  total: factItems.length,
                                })}
                              </span>
                              <div className="flex items-center gap-2">
                                <CarouselPrevious className="static translate-y-0" />
                                <CarouselNext className="static translate-y-0" />
                              </div>
                            </div>
                          )}
                        </Carousel>
                      </div>

                      <div className="relative flex w-full items-center justify-center overflow-hidden bg-linear-to-br from-accent/10 to-primary/5 p-6 md:w-2/5">
                        <Image
                          src={MASCOT_THINKING_URL}
                          alt={t("facts.mascotAlt")}
                          width={320}
                          height={320}
                          className="h-full w-auto object-contain md:max-h-72"
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="space-y-4 px-1">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <RedListBadge status={selected.status} />
                      <span className="font-body text-xs text-muted-foreground">
                        {selected.statusLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl leading-tight tracking-tight text-foreground">
                      {selected.name}
                    </h3>
                    <p className="font-body text-sm italic text-muted-foreground mt-0.5">
                      {selected.scientificName}
                    </p>
                  </div>

                  <p className="font-body text-sm md:text-base font-light text-muted-foreground leading-relaxed line-clamp-3">
                    {selected.description}
                  </p>

                  <div className="pt-1">
                    <Button asChild size="sm" className="hover:bg-primary">
                      <Link href={`/${locale}/animal/${selected.id}`}>
                        {t("viewDetails")}
                        <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
