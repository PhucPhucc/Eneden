"use client";

import { useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  DoubleSide,
  type InstancedMesh,
  Object3D,
  type ShaderMaterial,
  Vector4,
} from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { MAP_FOOTPRINT } from "./mekong-map";
import { buildPlant, noise, type PlantKind, random } from "./plant-geometry";
import { deriveSceneState, type SectionProgressStore } from "./scene-progress";
import { SUN_DIRECTION } from "./shaders";

const sunLane = Math.atan2(SUN_DIRECTION[0], -SUN_DIRECTION[2]);
const CAMERA_Z = 6.8;

export interface PlantField {
  kind: PlantKind;
  seed: number;
  count: number;
  /** Area to scatter over: x range and z range (towards the camera is +z). */
  x: readonly [number, number];
  z: readonly [number, number];
  height: readonly [number, number];
  /** Clump threshold on the layout noise; higher means sparser clumps. */
  clump: number;
  /** Keep the open water around the crane and the sun's reflection clear. */
  clearings?: boolean;
  /** Only place near the left/right edges of the frame. */
  framing?: number;
  /** Lie flat on the water and drift instead of swaying. */
  floating?: boolean;
}

/**
 * Wetland plant fields in three readable layers: a dense reed bank on the
 * far shore, sparse clumps around open water in the midground, and a few
 * blurred blades framing the foreground corners.
 */
export function plantFields(scale: number): PlantField[] {
  const n = (count: number) => Math.round(count * scale);
  return [
    // Background: the far reed bank.
    {
      kind: "reed",
      seed: 11,
      count: n(950),
      x: [-20, 20],
      z: [-22, -10],
      height: [1.1, 2.4],
      clump: 0.3,
      clearings: true,
    },
    {
      kind: "plume",
      seed: 17,
      count: n(150),
      x: [-18, 18],
      z: [-22, -8],
      height: [1.7, 2.6],
      clump: 0.45,
      clearings: true,
    },
    // Midground: islands of reeds with open water between them.
    {
      kind: "reed",
      seed: 12,
      count: n(420),
      x: [-14, 14],
      z: [-9, 2.5],
      height: [0.8, 2.0],
      clump: 0.52,
      clearings: true,
    },
    {
      kind: "clump",
      seed: 13,
      count: n(200),
      x: [-14, 14],
      z: [-12, 3.5],
      height: [0.7, 1.4],
      clump: 0.5,
      clearings: true,
    },
    {
      kind: "cattail",
      seed: 19,
      count: n(36),
      x: [-14, 14],
      z: [-12, 2],
      height: [1.1, 1.7],
      clump: 0.66,
      clearings: true,
    },
    {
      kind: "tuft",
      seed: 23,
      count: n(150),
      x: [-10, 10],
      z: [-8, 4.8],
      height: [0.8, 1.4],
      clump: 0.48,
      clearings: true,
    },
    {
      kind: "sedge",
      seed: 29,
      count: n(70),
      x: [-6, 6],
      z: [1, 4.6],
      height: [0.8, 1.3],
      clump: 0.3,
      framing: 1.7,
    },
    // Close to the lens: tall blades in the corners for depth of field.
    {
      kind: "sedge",
      seed: 31,
      count: n(16),
      x: [-2.6, 3.2],
      z: [4.6, 5.7],
      height: [0.9, 1.3],
      clump: 0,
      framing: 1.15,
    },
    {
      kind: "clump",
      seed: 37,
      count: n(14),
      x: [-2.6, 3.2],
      z: [4.4, 5.8],
      height: [0.9, 1.4],
      clump: 0,
      framing: 1.25,
    },
    {
      kind: "pad",
      seed: 41,
      count: n(170),
      x: [-9, 10],
      z: [-9, 5],
      height: [0.1, 0.24],
      clump: 0.47,
      clearings: true,
      floating: true,
    },
    {
      kind: "lotus",
      seed: 43,
      count: n(14),
      x: [-7, 8],
      z: [-6, 3.5],
      height: [0.9, 1.2],
      clump: 0.5,
      clearings: true,
    },
  ];
}

const dummy = new Object3D();

function placeField(target: InstancedMesh, field: PlantField) {
  const rand = random(field.seed);
  let placed = 0;
  let attempts = 0;

  while (placed < field.count && attempts < field.count * 60) {
    attempts++;
    const x = field.x[0] + rand() * (field.x[1] - field.x[0]);
    const z = field.z[0] + Math.pow(rand(), 0.85) * (field.z[1] - field.z[0]);

    if (noise(x * 0.35 + field.seed, z * 0.35) < field.clump) continue;
    if (field.clearings) {
      const craneGap = Math.hypot((x - 1.4) / 2.2, z / 2.4);
      const laneOffset = Math.abs(Math.atan2(x, CAMERA_Z - z) - sunLane);
      const tall = !field.floating && field.kind !== "lotus";
      if (craneGap < 1 && rand() > 0.03) continue;
      if (tall && laneOffset < 0.05 && rand() > 0.15) continue;
    }
    // Near the camera only frame the corners, leaving the hero text clear.
    if (field.framing && Math.abs(x - 0.6) < field.framing) continue;

    const size = field.height[0] + rand() * (field.height[1] - field.height[0]);
    dummy.position.set(x, field.floating ? 0.012 : -0.04, z);
    if (field.floating) {
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.setScalar(size);
    } else {
      dummy.rotation.set(
        (rand() - 0.5) * 0.25,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.25,
      );
      dummy.scale.set(0.8 + rand() * 0.5, size, 0.8 + rand() * 0.5);
    }
    dummy.updateMatrix();
    target.setMatrixAt(placed, dummy.matrix);
    placed++;
  }

  target.count = placed;
  target.instanceMatrix.needsUpdate = true;
}

const mapBox = new Vector4(...MAP_FOOTPRINT);

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMapReveal;
  uniform vec4 uMapBox;
  attribute float aHeight;
  attribute vec3 aTint;
  varying float vHeight;
  varying float vShade;
  varying vec3 vTint;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    float bend = aHeight * aHeight;
    float sway = sin(uTime * 1.1 + world.x * 0.55 + world.z * 0.35) * 0.14
      + sin(uTime * 2.4 + world.x * 1.7 + world.z) * 0.035;
    world.x += sway * bend;
    world.z += sway * 0.4 * bend;
    // Plants on and around the Mekong map sink into the water as it rises,
    // otherwise the reeds poke straight through it.
    vec4 root = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec2 outside = max(uMapBox.xy - root.xz, root.xz - uMapBox.zw);
    float gap = length(max(outside, 0.0));
    float sink = uMapReveal * (1.0 - smoothstep(0.8, 2.2, gap));
    world.xyz = mix(world.xyz, root.xyz - vec3(0.0, 0.2, 0.0), sink);
    vHeight = aHeight;
    vTint = aTint;
    vShade = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uRim;
  uniform vec3 uHaze;
  uniform float uLight;
  uniform float uHazeDensity;
  varying float vHeight;
  varying float vShade;
  varying vec3 vTint;
  varying vec3 vWorld;
  void main() {
    vec3 col = vTint * mix(0.14, 0.45, smoothstep(0.0, 0.6, vHeight)) * uLight;
    // Backlit leaves lose their green: pull towards a warm, dusky olive.
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(col, lum * vec3(1.25, 0.95, 0.85), 0.35);
    // Light shining through the leaves only right around the low sun, so
    // most plants stay dark silhouettes with golden tips.
    vec3 view = normalize(vWorld - cameraPosition);
    float back = pow(max(dot(view, normalize(uSunDir)), 0.0), 24.0);
    float tips = smoothstep(0.55, 1.0, vHeight);
    col += uRim * (back * 0.9 + 0.05) * tips * (0.6 + vShade * 0.6);
    col *= 0.82 + vShade * 0.24;
    float dist = length(vWorld - cameraPosition);
    // Plants near the lens read as darker silhouettes against the water.
    col *= mix(0.55, 1.0, smoothstep(2.5, 9.0, dist));
    // Aerial perspective: the far bank melts into the haze.
    col = mix(col, uHaze, smoothstep(9.0 / uHazeDensity, 40.0 / uHazeDensity, dist) * min(0.8 * uHazeDensity, 0.95));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function PlantFieldMesh({
  field,
  progress,
  atmosphere,
}: {
  field: PlantField;
  progress: SectionProgressStore;
  atmosphere: AtmosphereRuntime;
}) {
  const material = useRef<ShaderMaterial>(null);
  const geometry = useMemo(
    () => buildPlant(field.kind, field.seed),
    [field.kind, field.seed],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: atmosphere.uniforms.sunDir,
      uRim: atmosphere.uniforms.plantRim,
      uHaze: atmosphere.uniforms.plantHaze,
      uLight: atmosphere.uniforms.plantLight,
      uHazeDensity: atmosphere.uniforms.plantHazeDensity,
      uMapReveal: { value: 0 },
      uMapBox: { value: mapBox },
    }),
    [atmosphere],
  );

  // A callback ref re-places the instances whenever R3F (re)creates the mesh.
  const place = useCallback(
    (target: InstancedMesh | null) => {
      if (target) placeField(target, field);
    },
    [field],
  );

  useFrame((_, delta) => {
    if (!material.current) return;
    const { uniforms } = material.current;
    uniforms.uTime.value += delta;
    uniforms.uMapReveal.value = deriveSceneState(progress.values).mapReveal;
  });

  if (field.count === 0) return null;

  return (
    <instancedMesh
      ref={place}
      args={[geometry, undefined, field.count]}
      frustumCulled={false}
    >
      <shaderMaterial
        ref={material}
        // Passed to the constructor: R3F copies a `uniforms` prop, which would
        // detach the shared atmosphere scalars (e.g. rain) from their updates.
        args={[{ uniforms }]}
        side={DoubleSide}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </instancedMesh>
  );
}

/** Reeds, grasses, sedges, cattails, lily pads and lotus across the marsh. */
export function Vegetation({
  density,
  progress,
  atmosphere,
}: {
  density: number;
  progress: SectionProgressStore;
  atmosphere: AtmosphereRuntime;
}) {
  const fields = useMemo(() => plantFields(density), [density]);

  return (
    <>
      {fields.map((field) => (
        <PlantFieldMesh
          key={`${field.kind}-${field.seed}`}
          field={field}
          progress={progress}
          atmosphere={atmosphere}
        />
      ))}
    </>
  );
}
