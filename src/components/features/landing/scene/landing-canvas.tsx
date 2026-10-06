"use client";

import {
  Environment,
  Lightformer,
  PerformanceMonitor,
  Preload,
  useProgress,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  GodRays,
  Vignette,
} from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { type Mesh, Vector3 } from "three";

import { useLandingIntroStore } from "@/store/landingIntroStore";

import { Crane } from "./crane";
import { Fireflies } from "./fireflies";
import { ForegroundBlurEffect } from "./foreground-blur-effect";
import { KarstHills } from "./karst-hills";
import { MAP_ORIGIN, type MapPin, MekongMap } from "./mekong-map";
import { Mist } from "./mist";
import {
  ENVIRONMENT_COLORS,
  SCENE_FOG,
  SCENE_LIGHTS,
  SCENE_UNIFORMS,
} from "./scene-look";
import { deriveSceneState, type SectionProgressStore } from "./scene-progress";
import { SkyAndWater } from "./sky";
import { StoryGradeEffect } from "./story-grade-effect";
import { SunDisc } from "./sun";
import { Vegetation } from "./vegetation";

export type QualityTier = "high" | "low";

/**
 * Scene detail is fixed for the visit: changing it rebuilds the crane, the
 * reeds and the sky, which shows as a visible hitch.
 */
const DETAIL = {
  high: { particles: 9000, vegetation: 1, fireflies: 70, sky: 2048 },
  low: { particles: 3500, vegetation: 0.45, fireflies: 36, sky: 1024 },
} as const;

/** Render cost, which a struggling device can step down mid-visit. */
const QUALITY = {
  high: {
    dpr: 1.5,
    msaa: 2,
    reflection: 0.5,
    depthOfField: true,
    godRays: true,
    bloom: true,
    /** Frame-rate cap; null renders every display frame. */
    fps: null,
  },
  low: {
    dpr: 1.2,
    msaa: 0,
    reflection: 0,
    depthOfField: false,
    godRays: false,
    bloom: false,
    fps: 30,
  },
} as const;

const tmpPosition = new Vector3();
const tmpTarget = new Vector3();
const tmpMapPosition = new Vector3();
const tmpMapTarget = new Vector3();

function CameraRig({ progress }: { progress: SectionProgressStore }) {
  const camera = useThree((state) => state.camera);
  const lookAt = useRef(new Vector3(0, 1.1, 0));

  useFrame((state, delta) => {
    const story = deriveSceneState(progress.values);
    const wide = state.size.width / state.size.height > 1;
    const vanish = progress.values.vanish;

    const heroPos = wide
      ? tmpPosition.set(0, 1.45, 6.8 - vanish * 1.4)
      : tmpPosition.set(0, 1.7, 9 - vanish * 1.6);
    const heroTarget = tmpTarget.set(wide ? 0.75 : 0, 1.05, 0);

    const blend = story.mapReveal * story.mapReveal * (3 - 2 * story.mapReveal);
    const mapPos = tmpMapPosition.set(
      wide ? -0.6 : 0,
      wide ? 8.4 : 16,
      wide ? 5.6 : 8,
    );
    const mapTarget = tmpMapTarget.set(
      MAP_ORIGIN[0] + (wide ? -2 : 0),
      0,
      MAP_ORIGIN[2] + (wide ? 0 : 2.8),
    );

    heroPos.lerp(mapPos, blend);
    heroTarget.lerp(mapTarget, blend);

    heroPos.x += state.pointer.x * 0.35;
    heroPos.y += state.pointer.y * 0.15;

    const k = 1 - Math.exp(-delta * 2.6);
    camera.position.lerp(heroPos, k);
    lookAt.current.lerp(heroTarget, k);
    camera.lookAt(lookAt.current);
  });

  return null;
}

/**
 * Drives an on-demand canvas at a capped frame rate: phones keep a steady
 * 30 fps instead of heating up and throttling at 60.
 */
function FrameLimiter({ fps }: { fps: number }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const interval = 1000 / fps;
    let last = 0;
    let request = 0;
    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      // A millisecond of slack so a 60 Hz display reliably hits every other frame.
      if (now - last < interval - 1) return;
      last = now;
      invalidate();
    };
    request = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(request);
  }, [fps, invalidate]);

  return null;
}

/**
 * Shader compiles, the crane decode and the intro all land in the first
 * seconds, so frame rates then say nothing about the device. Judging them
 * would drop the resolution for nothing and make the scene jump.
 */
const WARM_UP_MS = 2000;

function useWarmedUp() {
  const introDone = useLandingIntroStore((state) => state.phase === "done");
  const [warmedUp, setWarmedUp] = useState(false);

  useEffect(() => {
    if (!introDone) return;
    const timer = window.setTimeout(() => setWarmedUp(true), WARM_UP_MS);
    return () => window.clearTimeout(timer);
  }, [introDone]);

  return warmedUp;
}

/** Forwards the asset loading progress (0–1) to the landing intro. */
function ProgressReporter({
  onProgress,
}: {
  onProgress: (progress: number) => void;
}) {
  const progress = useProgress((state) => state.progress);

  useEffect(() => {
    onProgress(progress / 100);
  }, [progress, onProgress]);

  return null;
}

/**
 * Fires once the suspended assets (crane, environment) have mounted and a few
 * frames have rendered, so shaders are compiled before the page is revealed.
 */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);

  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });

  return null;
}

/** Frames skipped after the first render, while late uploads settle. */
const CALIBRATE_SETTLE_MS = 700;
const CALIBRATE_SAMPLE_MS = 1000;

/**
 * Measures the frame rate once, while the intro curtain still hides the
 * scene, so the resolution is settled before anyone sees it. Changing it
 * after the reveal makes the crane visibly jump.
 */
function Calibrate({ onResult }: { onResult: (fps: number) => void }) {
  const start = useRef<number | null>(null);
  const frames = useRef(0);
  const done = useRef(false);

  useFrame(() => {
    if (done.current) return;
    const now = performance.now();
    start.current ??= now;
    const elapsed = now - start.current - CALIBRATE_SETTLE_MS;
    if (elapsed < 0) return;
    frames.current += 1;
    if (elapsed >= CALIBRATE_SAMPLE_MS) {
      done.current = true;
      onResult((frames.current * 1000) / elapsed);
    }
  });

  return null;
}

/** Soft foreground grass; the blur fades out as the camera rises over the map. */
function ForegroundBlur({ progress }: { progress: SectionProgressStore }) {
  const effect = useMemo(() => new ForegroundBlurEffect(), []);

  useEffect(() => () => effect.dispose(), [effect]);

  useFrame(() => {
    effect.setStrength(1 - deriveSceneState(progress.values).mapReveal);
  });

  return <primitive object={effect} />;
}

function Grade({ progress }: { progress: SectionProgressStore }) {
  const effect = useMemo(() => new StoryGradeEffect(), []);

  useEffect(() => () => effect.dispose(), [effect]);

  useFrame((state) => {
    const story = deriveSceneState(progress.values);
    effect.setGrade({
      saturation: story.saturation,
      revealRadius: story.revealRadius,
      grain: story.grain,
      aspect: state.size.width / state.size.height,
    });
  });

  return <primitive object={effect} />;
}

const { ambient, hemi, key, fill } = SCENE_LIGHTS;

const keyLightPosition = SCENE_UNIFORMS.sunDir.value
  .clone()
  .multiplyScalar(key.distance);

function Lights() {
  return (
    <>
      <fog
        attach="fog"
        args={[SCENE_FOG.color, SCENE_FOG.near, SCENE_FOG.far]}
      />
      <ambientLight color={ambient.color} intensity={ambient.intensity} />
      <hemisphereLight args={[hemi.sky, hemi.ground, hemi.intensity]} />
      <directionalLight
        color={key.color}
        intensity={key.intensity}
        position={keyLightPosition}
      />
      <directionalLight
        color={fill.color}
        intensity={fill.intensity}
        position={[4, 3, 6]}
      />
    </>
  );
}

export default function LandingCanvas({
  progress,
  pins,
  onSelectPin,
  tier: deviceTier,
  active,
  held,
  onReady,
  onProgress,
}: {
  progress: SectionProgressStore;
  pins: MapPin[];
  onSelectPin: (slug: string) => void;
  tier: QualityTier;
  /** False while the scene is covered (e.g. by the footer): stop rendering. */
  active: boolean;
  /**
   * A section covers the scene while nothing in it changes: keep the last
   * frame and redraw only when the canvas resizes.
   */
  held: boolean;
  onReady: () => void;
  onProgress: (progress: number) => void;
}) {
  const detail = DETAIL[deviceTier];
  // A device that cannot hold its frame rate even at 1x drops to the low
  // tier's render cost for the rest of the visit.
  const [downgraded, setDowngraded] = useState(false);
  const quality = QUALITY[downgraded ? "low" : deviceTier];
  const [dpr, setDpr] = useState<number>(quality.dpr);
  const [sunMesh, setSunMesh] = useState<Mesh | null>(null);
  const capped = quality.fps !== null;
  const warmedUp = useWarmedUp();
  const [live, setLive] = useState(false);
  const [calibrated, setCalibrated] = useState(false);

  // Below three quarters of the target rate, render at 1x. Fill rate
  // dominates here, so 1x (less than half the pixels of 1.5x) roughly doubles
  // the frame rate. One short sample is too noisy to also drop the effects;
  // that is left to the PerformanceMonitor, which needs a sustained slump.
  const calibrate = (fps: number) => {
    if (fps < (quality.fps ?? 60) * 0.75) setDpr(1);
    setCalibrated(true);
    // The intro opens once the scene is ready, so report it only now.
    onReady();
  };

  // Steps only go down: climbing back up would resize every render target
  // again, which is the hitch this avoids.
  const degrade = () => {
    if (dpr > 1) setDpr(1);
    else setDowngraded(true);
  };

  return (
    <Canvas
      frameloop={!active ? "never" : held || capped ? "demand" : "always"}
      dpr={[1, dpr]}
      camera={{ position: [0, 1.45, 6.8], fov: 42, near: 0.1, far: 200 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      {active && !held && quality.fps !== null ? (
        <FrameLimiter fps={quality.fps} />
      ) : null}
      <ProgressReporter onProgress={onProgress} />
      {live && !calibrated ? <Calibrate onResult={calibrate} /> : null}
      {/* Should the device slow down later (e.g. a phone heating up), drop
          to 1x, then to the low tier's render cost. Unmounted while held, so
          the paused stretch never reads as a slump. */}
      {warmedUp && !downgraded && !held ? (
        <PerformanceMonitor
          // Judge a capped canvas against its cap, not the display rate.
          bounds={capped ? () => [24, 29] : undefined}
          onDecline={degrade}
        />
      ) : null}
      <Lights />

      <CameraRig progress={progress} />
      <SkyAndWater
        skyResolution={detail.sky}
        reflectionScale={quality.reflection}
      />
      <SunDisc onMesh={setSunMesh} />
      <KarstHills />
      <Mist />
      <Vegetation density={detail.vegetation} progress={progress} />
      <Fireflies count={detail.fireflies} />

      <Suspense fallback={null}>
        <Environment resolution={64} frames={1}>
          <Lightformer
            intensity={2.2}
            color={ENVIRONMENT_COLORS.key}
            position={[-6, 2, -10]}
            scale={[14, 5, 1]}
          />
          <Lightformer
            intensity={0.8}
            color={ENVIRONMENT_COLORS.fill}
            position={[6, 6, 6]}
            scale={[10, 10, 1]}
          />
        </Environment>
        <Crane progress={progress} particleCount={detail.particles} />
        <Preload all />
        <ReadySignal onReady={() => setLive(true)} />
      </Suspense>

      <MekongMap progress={progress} pins={pins} onSelectPin={onSelectPin} />

      <EffectComposer multisampling={quality.msaa} autoClear={false}>
        {quality.depthOfField ? <ForegroundBlur progress={progress} /> : <></>}
        {/* Soft shafts of light streaming past the karst and reeds. */}
        {quality.godRays && sunMesh ? (
          <GodRays
            sun={sunMesh}
            samples={48}
            density={0.92}
            decay={0.94}
            weight={0.32}
            exposure={0.32}
            clampMax={0.55}
            blur
          />
        ) : (
          <></>
        )}
        {/* Its mip chain costs several full-screen passes, too many for a
            phone GPU. */}
        {quality.bloom ? (
          <Bloom
            mipmapBlur
            luminanceThreshold={1}
            luminanceSmoothing={0.2}
            intensity={0.4}
          />
        ) : (
          <></>
        )}
        <Grade progress={progress} />
        <Vignette offset={0.3} darkness={0.55} />
      </EffectComposer>
    </Canvas>
  );
}
