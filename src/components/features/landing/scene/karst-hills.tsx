"use client";

import { useCallback, useMemo } from "react";
import { Color, type InstancedMesh, Object3D } from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { noise, random } from "./plant-geometry";
import { NOISE_GLSL } from "./shaders";

const hillDummy = new Object3D();

const HILL_LAYERS = [
  {
    seed: 19,
    count: 26,
    z: -28,
    depth: 4,
    height: 2.2,
    spread: 60,
    color: "#08040a",
    haze: 0,
  },
  {
    seed: 23,
    count: 54,
    z: -40,
    depth: 6,
    height: 3.4,
    spread: 75,
    color: "#1c0f20",
    haze: 0.3,
  },
  {
    seed: 31,
    count: 44,
    z: -58,
    depth: 10,
    height: 5.2,
    spread: 80,
    color: "#2e1a36",
    haze: 0.52,
  },
] as const;

/**
 * Limestone karst towers on the horizon. Sphere instances are roughened in
 * the vertex shader into craggy, tree-capped silhouettes whose bases fade
 * into the mist.
 */
function KarstLayer({
  seed,
  count,
  z,
  depth,
  height,
  spread,
  color,
  haze,
  atmosphere,
}: (typeof HILL_LAYERS)[number] & { atmosphere: AtmosphereRuntime }) {
  const placeHills = useCallback(
    (target: InstancedMesh | null) => {
      if (!target) return;
      const rand = random(seed);
      for (let i = 0; i < count; i++) {
        const x = -spread + (i / count) * spread * 2 + (rand() - 0.5) * 5;
        // Lower the ridge where the sun sets so the disc stays visible.
        const nearSun = Math.exp(-Math.pow((x - -z * 0.42) / 7, 2));
        // Group towers into clusters with low saddles between them.
        const cluster = Math.pow(noise(x * 0.12, seed), 1.6);
        const h =
          height *
          (0.2 + cluster * 1.3) *
          (0.55 + rand() * 0.6) *
          (1 - nearSun * 0.55);
        const w = 0.9 + rand() * 1.6;
        hillDummy.position.set(x, h * 0.35 - 0.4, z - rand() * depth);
        hillDummy.scale.set(w, h, w * 0.8);
        hillDummy.updateMatrix();
        target.setMatrixAt(i, hillDummy.matrix);
      }
      target.instanceMatrix.needsUpdate = true;
    },
    [seed, count, z, depth, height, spread],
  );

  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(color) },
      uMist: atmosphere.uniforms.hillMist,
      uMistSun: atmosphere.uniforms.mistSun,
      uRim: atmosphere.uniforms.hillRim,
      uLift: atmosphere.uniforms.hillLift,
      uHazeBoost: atmosphere.uniforms.hillHaze,
      uHaze: { value: haze },
      uSunDir: atmosphere.uniforms.sunDir,
      uSeed: { value: seed },
    }),
    [color, haze, seed, atmosphere],
  );

  return (
    <instancedMesh ref={placeHills} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 28, 18]} />
      <shaderMaterial
        args={[{ uniforms }]}
        vertexShader={
          /* glsl */ `
          uniform float uSeed;
          varying vec3 vWorld;
          varying float vY;
          varying vec3 vNormal;
          ${NOISE_GLSL}
          void main() {
            vec3 p = position;
            float id = instanceMatrix[3].x * 0.37 + uSeed;
            // Craggy limestone sides and a fuzzy canopy of trees on top.
            float crag = fbm(vec2(atan(p.z, p.x) * 2.0 + id, p.y * 2.5)) - 0.5;
            float canopy = noise2(vec2(atan(p.z, p.x) * 9.0 + id, p.y * 7.0)) - 0.5;
            float top = smoothstep(0.2, 0.9, p.y);
            p += normal * (crag * 0.35 + canopy * 0.12 * top);
            vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
            vWorld = world.xyz;
            vY = p.y;
            vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uColor;
          uniform vec3 uMist;
          uniform vec3 uMistSun;
          uniform vec3 uRim;
          uniform vec3 uLift;
          uniform float uHaze;
          uniform float uHazeBoost;
          uniform vec3 uSunDir;
          varying vec3 vWorld;
          varying float vY;
          varying vec3 vNormal;
          void main() {
            vec3 col = uColor + uLift;
            float haze = min(uHaze + uHazeBoost, 0.95);
            // Warm rim where the flank faces the low sun; only the nearest
            // ridges are crisp enough to show it.
            float rim = pow(max(dot(normalize(vNormal), normalize(uSunDir)), 0.0), 3.0);
            col += uRim * rim * (1.0 - haze);
            // Haze glows gold towards the sun and mauve away from it.
            vec3 view = normalize(vWorld - cameraPosition);
            float sunward = pow(max(dot(view, normalize(uSunDir)), 0.0), 10.0);
            vec3 mist = mix(uMist, uMistSun, sunward * 0.7);
            // Distance haze, thicker low down, and bases dissolving into the mist.
            float low = 1.0 - smoothstep(0.0, 5.0, vWorld.y);
            col = mix(col, mist, clamp(haze * (0.8 + low * 0.35), 0.0, 0.9));
            float base = 1.0 - smoothstep(0.0, 1.6, vWorld.y);
            col = mix(col, mist, base * base * 0.55);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </instancedMesh>
  );
}

export function KarstHills({ atmosphere }: { atmosphere: AtmosphereRuntime }) {
  return (
    <>
      {HILL_LAYERS.map((layer) => (
        <KarstLayer key={layer.seed} {...layer} atmosphere={atmosphere} />
      ))}
    </>
  );
}
