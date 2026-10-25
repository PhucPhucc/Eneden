"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { UT_LOOK } from "@/data/so-tay/portraits";
import {
  BIRD_ART,
  GROUND_TEXTURES,
  type GroundTexture,
  groundUrl,
  spriteUrl,
  WORLD_SPRITES,
} from "@/data/so-tay/sprites";
import { AREAS, FLOCKS } from "@/data/so-tay/world";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import { useAllAnimals } from "@/lib/queries";
import { CHARS_PER_SECOND } from "@/lib/so-tay-settings";
import { cn } from "@/lib/utils";
import { useSoTayStore, useSoTayStoreHydrated } from "@/store/soTayStore";

import {
  ConfirmNewGame,
  EndingsPanel,
  LoadingScreen,
  MainMenu,
  MENU_IMAGES,
  PauseMenu,
  SettingsPanel,
} from "./GameScreens";
import { notebookHand } from "./notebook-theme";
import type { SoTayImages, UtView } from "./so-tay-renderer";
import { SoTayWorld } from "./SoTayWorld";

const SPRITES = "/images/games/so-tay/sprites";
/** Every world sprite, with each area's decorations. */
const ALL_SPRITES = [
  ...new Set([
    ...WORLD_SPRITES,
    ...Object.values(AREAS).flatMap(({ props = [] }) =>
      props.map(({ sprite }) => sprite),
    ),
  ]),
];
const GROUND = Object.keys(GROUND_TEXTURES) as GroundTexture[];
const DEER_SHEET = "/mascots/eneden-deer-directions.webp";
const UT_VIEWS: readonly UtView[] = ["truoc", "nghieng", "sau"];
/** Long enough that the loading screen reads as a moment, not a flash. */
const MIN_LOADING_MS = 900;

type Screen = "loading" | "menu" | "playing";
type Panel = "settings" | "endings" | "confirm" | null;

/** Resolves with the image, or null if it fails (the game draws a stand-in). */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/**
 * "Sổ Tay Của Ngoại" as a full-screen game: a loading screen while the art,
 * the catalog and the save come in, then the main menu (continue, new game,
 * endings, settings), then the world, with a pause menu over it.
 */
export function SoTayGame() {
  const hydrated = useSoTayStoreHydrated();
  const progress = useSoTayStore((state) => state.progress);
  const endings = useSoTayStore((state) => state.endings);
  const settings = useSoTayStore((state) => state.settings);
  const save = useSoTayStore((state) => state.save);
  const restart = useSoTayStore((state) => state.restart);
  const setSettings = useSoTayStore((state) => state.setSettings);
  const eraseAll = useSoTayStore((state) => state.eraseAll);
  const { data: animals, isPending } = useAllAnimals();
  const bySlug = useMemo(
    () => new Map((animals ?? []).map((animal) => [animal.slug, animal])),
    [animals],
  );
  const imagesRef = useRef<SoTayImages>({
    ut: {},
    birds: new Map(),
    sprites: new Map(),
    ground: {},
  });
  const [screen, setScreen] = useState<Screen>("loading");
  const [panel, setPanel] = useState<Panel>(null);
  const [paused, setPaused] = useState(false);
  // Bumped for each new world, so it starts from the saved progress.
  const [run, setRun] = useState(0);
  const [artLoaded, setArtLoaded] = useState(0);
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  // The world's sprites and the menu's art: the loading screen counts them.
  const artCount =
    2 +
    UT_VIEWS.length +
    ALL_SPRITES.length +
    GROUND.length +
    MENU_IMAGES.length;
  useEffect(() => {
    const images = imagesRef.current;
    const count = <T,>(promise: Promise<T>) =>
      promise.then((value) => {
        setArtLoaded((loaded) => loaded + 1);
        return value;
      });
    void count(loadImage(DEER_SHEET)).then((image) => {
      if (image) images.deer = image;
    });
    void count(loadImage(`${SPRITES}/ong-ngoai_nam-vong.webp`)).then(
      (image) => {
        if (image) images.ongHammock = image;
      },
    );
    for (const view of UT_VIEWS) {
      void count(loadImage(`${SPRITES}/ut-${UT_LOOK}_${view}.webp`)).then(
        (image) => {
          if (image) images.ut[view] = image;
        },
      );
    }
    for (const texture of GROUND) {
      void count(loadImage(groundUrl(texture))).then((image) => {
        if (image) images.ground[texture] = image;
      });
    }
    for (const name of ALL_SPRITES) {
      void count(loadImage(spriteUrl(name))).then((image) => {
        if (image) images.sprites.set(name, image);
      });
    }
    for (const src of MENU_IMAGES) void count(loadImage(src));
    const timer = setTimeout(() => setMinTimeDone(true), MIN_LOADING_MS);
    void document.fonts.ready.then(() => setFontsReady(true));
    return () => clearTimeout(timer);
  }, []);

  // Birds without watercolor art yet are paper standees of their photos.
  useEffect(() => {
    const images = imagesRef.current;
    for (const { slug } of FLOCKS) {
      const animal = animals?.find((item) => item.slug === slug);
      if (BIRD_ART[slug] || images.birds.has(slug) || !animal?.heroImage) {
        continue;
      }
      void loadImage(cloudinaryImageUrl(animal.heroImage, 256)).then(
        (image) => {
          if (image) images.birds.set(slug, image);
        },
      );
    }
  }, [animals]);

  // Art, the catalog (for the notebook), the save and the fonts.
  const steps = [artLoaded >= artCount, !isPending, hydrated, fontsReady];
  const loaded =
    Math.min(artLoaded, artCount) + steps.slice(1).filter(Boolean).length;
  const total = artCount + 3;
  const ready = steps.every(Boolean) && minTimeDone;
  if (screen === "loading" && ready) setScreen("menu");

  const play = () => {
    setRun((count) => count + 1);
    setPaused(false);
    setPanel(null);
    setScreen("playing");
  };
  const newGame = () => {
    restart();
    play();
  };
  const toMenu = () => {
    setPaused(false);
    setPanel(null);
    setScreen("menu");
  };

  const settingsPanel = (
    <SettingsPanel
      settings={settings}
      onChange={setSettings}
      onErase={() => {
        eraseAll();
        // The world in play holds the old progress: leave it.
        if (screen === "playing") toMenu();
      }}
      onClose={() => setPanel(null)}
    />
  );

  return (
    <div
      className={cn(
        // Phones: no double-tap zoom while tapping through dialogue, no
        // text selection or image menu while holding a button.
        "fixed inset-0 z-50 touch-manipulation overflow-hidden bg-[#1f2e1a] select-none [-webkit-touch-callout:none]",
        notebookHand.variable,
      )}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="size-full"
        >
          {screen === "loading" ? (
            <LoadingScreen loaded={loaded} total={total} />
          ) : screen === "menu" ? (
            <MainMenu
              canContinue={progress.done.length > 0}
              onContinue={play}
              onNewGame={() =>
                progress.done.length > 0 ? setPanel("confirm") : newGame()
              }
              onEndings={() => setPanel("endings")}
              onSettings={() => setPanel("settings")}
            >
              {panel === "settings" ? settingsPanel : null}
              {panel === "endings" ? (
                <EndingsPanel
                  unlocked={endings}
                  onClose={() => setPanel(null)}
                />
              ) : null}
              {panel === "confirm" ? (
                <ConfirmNewGame
                  onConfirm={newGame}
                  onClose={() => setPanel(null)}
                />
              ) : null}
            </MainMenu>
          ) : (
            <div className="relative size-full">
              <SoTayWorld
                key={run}
                progress={progress}
                images={imagesRef}
                animals={bySlug}
                onSave={save}
                paused={paused}
                onPause={() => setPaused(true)}
                onMenu={toMenu}
                charsPerSecond={CHARS_PER_SECOND[settings.textSpeed]}
                guide={settings.guide}
              />
              {paused && panel === null ? (
                <PauseMenu
                  onResume={() => setPaused(false)}
                  onSettings={() => setPanel("settings")}
                  onMenu={toMenu}
                />
              ) : null}
              {paused && panel === "settings" ? settingsPanel : null}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
