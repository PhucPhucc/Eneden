"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { ShaderMaterial } from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { NOISE_GLSL } from "./shaders";

const MIST_BANKS = [
  { z: -52, y: 0.6, height: 1.7, opacity: 0.55 },
  { z: -36, y: 0.45, height: 1.2, opacity: 0.5 },
  { z: -25, y: 0.3, height: 0.9, opacity: 0.4 },
  { z: -14, y: 0.25, height: 0.9, opacity: 0.24 },
  { z: -6, y: 0.15, height: 0.55, opacity: 0.12 },
] as const;

function MistBank({
  z,
  y,
  height,
  opacity,
  atmosphere,
}: (typeof MIST_BANKS)[number] & { atmosphere: AtmosphereRuntime }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uDensity: atmosphere.uniforms.mistDensity,
      uColor: atmosphere.uniforms.mist,
      uSunColor: atmosphere.uniforms.mistSun,
      uSunDir: atmosphere.uniforms.sunDir,
    }),
    [opacity, atmosphere],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
  });

  return (
    <mesh position={[0, y, z]} renderOrder={1}>
      <planeGeometry args={[180, height]} />
      <shaderMaterial
        ref={material}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        fog={false}
        vertexShader={
          /* glsl */ `
              varying vec2 vUv;
              varying vec3 vWorld;
              void main() {
                vUv = uv;
                vec4 world = modelMatrix * vec4(position, 1.0);
                vWorld = world.xyz;
                gl_Position = projectionMatrix * viewMatrix * world;
              }
            `
        }
        fragmentShader={
          /* glsl */ `
              uniform float uTime;
              uniform float uOpacity;
              uniform float uDensity;
              uniform vec3 uColor;
              uniform vec3 uSunColor;
              uniform vec3 uSunDir;
              varying vec2 vUv;
              varying vec3 vWorld;
              ${NOISE_GLSL}
              void main() {
                // Two octaves are plenty for soft, low-contrast mist.
                vec2 q = vec2(vWorld.x * 0.08 + uTime * 0.02, vUv.y * 1.5);
                float n = noise2(q) * 0.65 + noise2(q * 2.3 + 5.0) * 0.35;
                float band = smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.3, 1.0, vUv.y));
                float alpha = min(band * smoothstep(0.2, 0.75, n) * uOpacity * uDensity, 0.9);
                vec3 dir = normalize(vWorld - cameraPosition);
                float sun = max(dot(dir, normalize(uSunDir)), 0.0);
                // Mist glows towards the sun and takes the sky tint elsewhere.
                vec3 col = mix(uColor, uSunColor, pow(sun, 10.0));
                gl_FragColor = vec4(col, alpha);
                #include <colorspace_fragment>
              }
            `
        }
      />
    </mesh>
  );
}

/** Drifting mist banks, from the karst bases down to a thin layer on the water. */
export function Mist({ atmosphere }: { atmosphere: AtmosphereRuntime }) {
  return (
    <>
      {MIST_BANKS.map((bank) => (
        <MistBank key={bank.z} {...bank} atmosphere={atmosphere} />
      ))}
    </>
  );
}
