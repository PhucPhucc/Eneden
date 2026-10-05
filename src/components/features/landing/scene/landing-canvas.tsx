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
import {
  type AmbientLight,
  type DirectionalLight,
  type Fog,
  type HemisphereLight,
  type Mesh,
  Vector3,
} from "three";

import type { AtmosphereParams } from "@/lib/atmosphere";

import { AtmosphereRuntime } from "./atmosphere-runtime";
import { Crane } from "./crane";
import { Fireflies } from "./fireflies";
import { ForegroundBlurEffect } from "./foreground-blur-effect";
import { KarstHills } from "./karst-hills";
import { MAP_ORIGIN, type MapPin, MekongMap } from "./mekong-map";
import { Mist } from "./mist";
import { Rain } from "./rain";
import { deriveSceneState, type SectionProgressStore } from "./scene-progress";
import { SkyAndWater } from "./sky";
import { StoryGradeEffect } from "./story-grade-effect";
import { SunDisc } from "./sun";
import { Vegetation } from "./vegetation";

export type QualityTier = "high" | "low";

const QUALITY = {
  high: {
    particles: 9000,
    vegetation: 1,
    fireflies: 70,
    dpr: 1.5,
    msaa: 2,
    sky: 2048,
    reflection: 0.5,
    depthOfField: true,
    godRays: true,
    rain: 2400,
  },
  low: {
    particles: 3500,
    vegetation: 0.45,
    fireflies: 36,
    dpr: 1.2,
    msaa: 0,
    sky: 1024,
    reflection: 0,
    depthOfField: false,
    godRays: false,
    rain: 1000,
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

/** Soft foreground grass; the blur fades out as the camera rises over the map. */
function ForegroundBlur({ progress }: { progress: SectionProgressStore }) {
  const effect = useMemo(() => new ForegroundBlurEffect(), []);

  useEffect(() => () => effect.dispose(), [effect]);

  useFrame(() => {
    effect.setStrength(1 - deriveSceneState(progress.values).mapReveal);
  });

  return <primitive object={effect} />;
}

function Grade({
  progress,
  atmosphere,
}: {
  progress: SectionProgressStore;
  atmosphere: AtmosphereRuntime;
}) {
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
    const look = atmosphere.current;
    effect.setAtmosphere({
      shadows: look.gradeShadows,
      highlights: look.gradeHighlights,
      exposure: look.exposure,
      flash: atmosphere.flash,
    });
  });

  return <primitive object={effect} />;
}

const KEY_LIGHT_DISTANCE = 20;

/**
 * The fog and lights, driven by the atmosphere. It also eases the atmosphere
 * every frame, before anything else reads it.
 */
function AtmosphereLights({ atmosphere }: { atmosphere: AtmosphereRuntime }) {
  const fog = useRef<Fog>(null);
  const ambient = useRef<AmbientLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const keyLight = useRef<DirectionalLight>(null);
  const fillLight = useRef<DirectionalLight>(null);

  useFrame((_, delta) => {
    atmosphere.update(delta);
    const look = atmosphere.current;
    if (fog.current) {
      fog.current.color.copy(atmosphere.fogColor);
      fog.current.near = look.fogNear;
      fog.current.far = look.fogFar;
    }
    if (ambient.current) {
      ambient.current.color.copy(atmosphere.ambient);
      ambient.current.intensity = look.ambientIntensity;
    }
    if (hemi.current) {
      hemi.current.color.copy(atmosphere.hemiSky);
      hemi.current.groundColor.copy(atmosphere.hemiGround);
      hemi.current.intensity = look.hemiIntensity;
    }
    if (keyLight.current) {
      keyLight.current.position
        .copy(atmosphere.uniforms.sunDir.value)
        .multiplyScalar(KEY_LIGHT_DISTANCE);
      keyLight.current.color.copy(atmosphere.keyLight);
      keyLight.current.intensity = look.keyIntensity;
    }
    if (fillLight.current) {
      fillLight.current.color.copy(atmosphere.fillLight);
      fillLight.current.intensity = look.fillIntensity;
    }
  }, -1);

  return (
    <>
      <fog ref={fog} attach="fog" args={[atmosphere.fogColor, 40, 150]} />
      <ambientLight ref={ambient} />
      <hemisphereLight ref={hemi} />
      <directionalLight ref={keyLight} />
      <directionalLight ref={fillLight} position={[4, 3, 6]} />
    </>
  );
}

function toHex([r, g, b]: AtmosphereParams["keyLight"]) {
  const channel = (value: number) =>
    Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export default function LandingCanvas({
  progress,
  pins,
  onSelectPin,
  tier,
  atmosphere: look,
  onReady,
  onProgress,
}: {
  progress: SectionProgressStore;
  pins: MapPin[];
  onSelectPin: (slug: string) => void;
  tier: QualityTier;
  /** Target time-of-day and weather look; the scene eases towards it. */
  atmosphere: AtmosphereParams;
  onReady: () => void;
  onProgress: (progress: number) => void;
}) {
  const quality = QUALITY[tier];
  const [dpr, setDpr] = useState<number>(quality.dpr);
  const [sunMesh, setSunMesh] = useState<Mesh | null>(null);
  // Created once with the first look; later looks are eased towards.
  const [atmosphere] = useState(() => new AtmosphereRuntime(look));

  useEffect(() => atmosphere.setTarget(look), [atmosphere, look]);

  // The environment map is baked once, so re-bake it when the light changes.
  const keyColor = toHex(look.keyLight);
  const fillColor = toHex(look.fillLight);
  const keyStrength = Math.round((look.keyIntensity / 2.4) * 10) / 10;

  return (
    <Canvas
      dpr={[1, dpr]}
      camera={{ position: [0, 1.45, 6.8], fov: 42, near: 0.1, far: 200 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      {/* Drop to 1x when frames suffer, restore when they recover; after
          repeated flip-flops settle on 1x for good. */}
      <ProgressReporter onProgress={onProgress} />
      <PerformanceMonitor
        onIncline={() => setDpr(quality.dpr)}
        onDecline={() => setDpr(1)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <AtmosphereLights atmosphere={atmosphere} />

      <CameraRig progress={progress} />
      <SkyAndWater
        skyResolution={quality.sky}
        reflectionScale={quality.reflection}
        atmosphere={atmosphere}
      />
      <SunDisc atmosphere={atmosphere} onMesh={setSunMesh} />
      <KarstHills atmosphere={atmosphere} />
      <Mist atmosphere={atmosphere} />
      <Vegetation
        density={quality.vegetation}
        progress={progress}
        atmosphere={atmosphere}
      />
      <Fireflies count={quality.fireflies} atmosphere={atmosphere} />
      <Rain count={quality.rain} atmosphere={atmosphere} />

      <Suspense fallback={null}>
        <Environment
          key={`${keyColor}-${fillColor}-${keyStrength}`}
          resolution={64}
          frames={1}
        >
          <Lightformer
            intensity={2.2 * keyStrength}
            color={keyColor}
            position={[-6, 2, -10]}
            scale={[14, 5, 1]}
          />
          <Lightformer
            intensity={0.8}
            color={fillColor}
            position={[6, 6, 6]}
            scale={[10, 10, 1]}
          />
        </Environment>
        <Crane
          progress={progress}
          particleCount={quality.particles}
          atmosphere={atmosphere}
        />
        <Preload all />
        <ReadySignal onReady={onReady} />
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
        <Bloom
          mipmapBlur
          luminanceThreshold={1}
          luminanceSmoothing={0.2}
          intensity={0.4}
        />
        <Grade progress={progress} atmosphere={atmosphere} />
        <Vignette offset={0.3} darkness={0.55} />
      </EffectComposer>
    </Canvas>
  );
}
