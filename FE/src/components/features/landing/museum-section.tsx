"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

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
      style={{
        perspective: "800px",
        cursor: "pointer",
      }}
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

interface Species {
  id: string;
  name: string;
  scientificName: string;
  status: "CR" | "EN" | "VU";
  statusLabel: string;
  statusColor: string;
  image: string;
  sketchfabId?: string;
  habitat: string;
  discovered: string;
  population: string;
  description: string;
}

const speciesAssets: Record<
  string,
  Pick<Species, "image" | "sketchfabId" | "statusColor">
> = {
  saola: {
    statusColor: "#dc2626",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB43Xbwa16X-5I6aQwCCVxPh3Gvw7NHan0cJfu1Glmn5rIDmMjrkYRDFrUL6C1EHU_jvK4TzX0yl65TNxBFcBDKEjDrLW7XbBPrlkpvtYVQixv1M4K2ctP7bjp9CU2hP_aeism4N3bN1z8ZEDxO3aXaZtM1E-m1vqivKffTsdwK9ebv8CAMp1DEBC86muc33k3jcH5Sbrz1RCFNM-v0gG8YEucpSWUTS04qTRt1c8kS9lSYv6BO6O7j6hbO3UUDbaAZUY4EBc38rMg",
  },
  "ca-thu-lu": {
    statusColor: "#eab308",
    image:
      "https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=600&q=80",
    sketchfabId: "a76eb200d5fc4100b4def2465c281010",
  },
  "vooc-cat-ba": {
    statusColor: "#dc2626",
    image:
      "https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?w=600&q=80",
  },
  "rua-ho-guom": {
    statusColor: "#dc2626",
    image:
      "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=600&q=80",
  },
  "te-te": {
    statusColor: "#dc2626",
    image:
      "https://images.unsplash.com/photo-1549366021-9f761d450615?w=600&q=80",
  },
  "vuon-den": {
    statusColor: "#dc2626",
    image:
      "https://images.unsplash.com/photo-1574598587234-0d6e43b4f3c1?w=600&q=80",
  },
};

function getSpecies(speciesArray: Array<Partial<Species>>): Species[] {
  return speciesArray.map((species) => ({
    ...(species as Species),
    ...speciesAssets[species.id as string],
  }));
}

export function MuseumSection() {
  const t = useTranslations("museum");
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const speciesList = getSpecies(t.raw("species") as Array<Partial<Species>>);
  const [selectedId, setSelectedId] = useState(speciesList[0].id);

  const selected =
    speciesList.find((species) => species.id === selectedId) ?? speciesList[0];

  const factItems = [
    { label: t("facts.habitat"), value: selected.habitat },
    { label: t("facts.discovered"), value: selected.discovered },
    { label: t("facts.population"), value: selected.population },
  ];

  return (
    <section
      ref={sectionRef}
      id="museum"
      className="relative w-full py-24 md:py-32 overflow-hidden bg-muted"
    >
      <div className="absolute top-0 left-1/4 size-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 size-80 rounded-full bg-foreground/5 blur-3xl pointer-events-none" />

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="relative z-10 px-6 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-14"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-foreground/5 text-muted-foreground font-body text-xs font-medium tracking-widest uppercase mb-5">
            {t("badge")}
          </span>
          <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight text-foreground mb-3">
            {t("heading")}
          </h2>
          <p className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {t("description")}
          </p>
        </motion.div>

        {/* Main layout: grid left + detail right */}
        <div className="flex flex-col xl:flex-row gap-8 xl:gap-10">
          {/* LEFT: Species grid */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
            className="w-full xl:w-[45%] grid grid-cols-2 gap-3 md:gap-4 auto-rows-fr"
          >
            {speciesList.map((species) => {
              const isActive = species.id === selectedId;

              return (
                <TiltCard
                  key={species.id}
                  onClick={() => setSelectedId(species.id)}
                  className={`relative rounded-xl overflow-hidden text-left border transition-all duration-400 bg-card ${
                    isActive
                      ? "border-accent/50 ring-1 ring-accent/20"
                      : "border-border hover:border-foreground/15"
                  }`}
                >
                  {/* Image */}
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <div
                      className="w-full h-full bg-cover bg-center transition-transform duration-700"
                      style={{
                        backgroundImage: `url('${species.image}')`,
                        transform: isActive ? "scale(1.08)" : "scale(1)",
                      }}
                    />
                    {/* Dark gradient from bottom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  </div>

                  {/* Overlay content */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="text-xs font-semibold font-body px-1.5 py-0.5 rounded"
                        style={{
                          color: species.statusColor,
                          backgroundColor: `${species.statusColor}15`,
                        }}
                      >
                        {species.status}
                      </span>
                    </div>
                    <h3 className="font-body text-sm md:text-base font-medium text-foreground leading-tight">
                      {species.name}
                    </h3>
                    <p className="font-body text-xs text-muted-foreground italic mt-0.5 truncate">
                      {species.scientificName}
                    </p>
                  </div>

                  {/* Active indicator dot */}
                  {isActive && (
                    <motion.div
                      layoutId="activeDot"
                      className="absolute top-3 right-3 size-2 rounded-full bg-accent"
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </TiltCard>
              );
            })}
          </motion.div>

          {/* RIGHT: Detail panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedId}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full xl:w-[55%] flex flex-col gap-5"
            >
              {/* 3D Viewer or Image */}
              <div className="relative rounded-xl overflow-hidden border border-border bg-card aspect-[16/10] xl:aspect-[16/9]">
                {selected.sketchfabId ? (
                  <iframe
                    src={`https://sketchfab.com/models/${selected.sketchfabId}/embed?autospin=0.2&autostart=1&preload=1&ui_controls=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_watermark_link=0`}
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
                    title={`${selected.name} ${t("modelTitle")}`}
                  />
                ) : (
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url('${selected.image}')` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-background/50 backdrop-blur-sm border border-border">
                      <span className="font-body text-xs text-muted-foreground tracking-widest">
                        {t("comingSoon")}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Species info */}
              <div className="space-y-4 px-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="text-xs font-semibold font-body px-2 py-0.5 rounded"
                        style={{
                          color: selected.statusColor,
                          backgroundColor: `${selected.statusColor}15`,
                        }}
                      >
                        {selected.status} — {selected.statusLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl leading-tight tracking-tight text-foreground">
                      {selected.name}
                    </h3>
                    <p className="font-body text-sm italic text-muted-foreground mt-0.5">
                      {selected.scientificName}
                    </p>
                  </div>
                </div>

                <p className="font-body text-sm md:text-base font-light text-muted-foreground leading-relaxed">
                  {selected.description}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                  {factItems.map((item) => (
                    <div
                      key={item.label}
                      className="p-3 rounded-lg bg-foreground/5 border border-border"
                    >
                      <p className="font-body text-xs font-medium tracking-widest uppercase text-muted-foreground mb-1">
                        {item.label}
                      </p>
                      <p className="font-body text-xs md:text-sm text-foreground/60 leading-snug">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
