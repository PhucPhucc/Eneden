"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { RedListBadge } from "@/components/ui/RedListBadge";
import type { RedListStatus } from "@/types/region";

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

interface Species {
  id: string;
  name: string;
  scientificName: string;
  status: RedListStatus;
  statusLabel: string;
  image: string;
  sketchfabId?: string;
  habitat: string;
  region: string;
  encounter: string;
  description: string;
}

const speciesAssets: Record<string, Pick<Species, "image" | "sketchfabId">> = {
  "ca-heo-irrawaddy": {
    image:
      "https://upload.wikimedia.org/wikipedia/commons/a/ae/Irrawaddy_dolphin-Orcaella_brevirostris_by_2eight.jpg",
  },
  "te-te": {
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Pangolin_borneo.jpg/330px-Pangolin_borneo.jpg",
  },
  "ca-sau-nuoc-man": {
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/SaltwaterCrocodile%28%27Maximo%27%29.jpg/330px-SaltwaterCrocodile%28%27Maximo%27%29.jpg",
  },
  "co-oc-dau-do": {
    image:
      "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80",
  },
  "rua-dong": {
    image:
      "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=800&q=80",
  },
  cadjutant: {
    image:
      "https://images.unsplash.com/photo-1547721064-da6cfb341d50?w=800&q=80",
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
    { label: t("facts.region"), value: selected.region },
    { label: t("facts.encounter"), value: selected.encounter },
  ];

  return (
    <section
      ref={sectionRef}
      id="species-library"
      className="relative w-full py-24 md:py-32 overflow-hidden bg-muted"
    >
      <div className="absolute top-0 left-1/4 size-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 size-80 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="relative z-10 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-14"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-accent/10 text-accent font-body text-xs font-medium tracking-widest uppercase mb-5">
            {t("badge")}
          </span>
          <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight text-foreground mb-3">
            {t("heading")}
          </h2>
          <p className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {t("description")}
          </p>
        </motion.div>

        <div className="flex flex-col xl:flex-row gap-8 xl:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="w-full xl:w-[45%] grid grid-cols-2 gap-3 md:gap-4 auto-rows-fr"
          >
            {speciesList.map((species, index) => {
              const isActive = species.id === selectedId;

              return (
                <motion.div
                  key={species.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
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
                        ? "border-accent/50 ring-1 ring-accent/20"
                        : "border-border hover:border-accent/30"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden relative">
                      <motion.div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url('${species.image}')` }}
                        animate={{ scale: isActive ? 1.08 : 1 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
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
              key={selectedId}
              initial={{ opacity: 0, x: 30, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -20, filter: "blur(4px)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full xl:w-[55%] flex flex-col gap-5"
            >
              <div className="relative rounded-xl overflow-hidden border border-border bg-card aspect-[16/10] xl:aspect-[16/9]">
                <motion.div
                  key={selected.image}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${selected.image}')` }}
                  initial={{ scale: 1.05, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                </motion.div>
              </div>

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

                <p className="font-body text-sm md:text-base font-light text-muted-foreground leading-relaxed">
                  {selected.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {factItems.map((item, index) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08, duration: 0.4 }}
                      className="p-3 rounded-lg bg-card border border-border"
                    >
                      <p className="font-body text-xs font-medium tracking-widest uppercase text-muted-foreground mb-1">
                        {item.label}
                      </p>
                      <p className="font-body text-xs md:text-sm text-foreground/70 leading-snug">
                        {item.value}
                      </p>
                    </motion.div>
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
