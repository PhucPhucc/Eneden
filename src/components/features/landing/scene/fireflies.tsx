"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type Points,
  ShaderMaterial,
  Vector3,
} from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { random } from "./plant-geometry";
import { SUN_DIRECTION } from "./shaders";

/** Fixed sun bearing, for laying out things that gather along it. */
const sunBearing = new Vector3(...SUN_DIRECTION).normalize();

export function Fireflies({
  count,
  atmosphere,
}: {
  count: number;
  atmosphere: AtmosphereRuntime;
}) {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = random(7);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Gathered along the sun's bearing, where they catch the backlight;
      // one in four strays wider so the rest of the marsh is not empty.
      const z = -18 + rand() * 18;
      const spread = i % 4 === 0 ? 9 : 2.5;
      positions[i * 3] =
        (6.8 - z) * sunBearing.x * 1.08 + (rand() - 0.5) * spread;
      positions[i * 3 + 1] = 0.2 + rand() * 2.4;
      positions[i * 3 + 2] = z;
      seeds[i] = rand() * 0.85;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uIntensity: atmosphere.uniforms.fireflies,
    }),
    [atmosphere],
  );

  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value += delta;
    material.current.uniforms.uPixelRatio.value = dpr;
    // Bright daylight and storms have no fireflies.
    if (points.current) {
      points.current.visible = atmosphere.uniforms.fireflies.value > 0.01;
    }
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={
          /* glsl */ `
          uniform float uTime;
          uniform float uPixelRatio;
          attribute float aSeed;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            float t = uTime * (0.25 + aSeed * 0.35) + aSeed * 40.0;
            p.x += sin(t) * 0.6;
            p.y += sin(t * 1.3) * 0.35;
            p.z += cos(t * 0.8) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (30.0 + aSeed * 30.0) * uPixelRatio / -mv.z;
            vAlpha = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aSeed * 2.0) + aSeed * 90.0), 3.0);
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform float uIntensity;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float glow = smoothstep(0.5, 0.0, d);
            glow *= glow;
            gl_FragColor = vec4(vec3(1.0, 0.75, 0.38) * glow * vAlpha * 1.1 * uIntensity, 1.0);
          }
        `
        }
      />
    </points>
  );
}
