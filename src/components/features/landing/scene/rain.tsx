"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  type Mesh,
  type PerspectiveCamera,
  type Points,
  type ShaderMaterial,
} from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { random } from "./plant-geometry";

/** Size of the box of rain that travels with the camera. */
const BOX = { width: 22, height: 9, depth: 22 } as const;

/**
 * Falling rain streaks: thin camera-facing ribbons (WebGL lines are always
 * 1px, which vanishes on high-DPI screens) whose positions wrap inside a box
 * around the camera, entirely animated in the vertex shader.
 */
export function Rain({
  count,
  atmosphere,
}: {
  count: number;
  atmosphere: AtmosphereRuntime;
}) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const rand = random(41);
    // Four corners per drop sharing one random seed position.
    const positions = new Float32Array(count * 12);
    const corners = new Float32Array(count * 8);
    const indices = new Uint32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const seed = [rand(), rand(), rand()];
      for (let c = 0; c < 4; c++) positions.set(seed, i * 12 + c * 3);
      // x: -1/1 across the streak, y: 0 at the head, 1 at the tail.
      corners.set([-1, 0, 1, 0, -1, 1, 1, 1], i * 8);
      const v = i * 4;
      indices.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i * 6);
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aCorner", new BufferAttribute(corners, 2));
    geo.setIndex(new BufferAttribute(indices, 1));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPx: { value: 0 },
      uRain: atmosphere.uniforms.rain,
    }),
    [atmosphere],
  );

  useFrame((state, delta) => {
    if (!material.current || !mesh.current) return;
    material.current.uniforms.uTime.value += delta;
    // View-space size of one device pixel at depth 1.
    const fov = (state.camera as PerspectiveCamera).fov;
    material.current.uniforms.uPx.value =
      (2 * Math.tan((fov * Math.PI) / 360)) /
      (state.size.height * state.viewport.dpr);
    mesh.current.visible = atmosphere.uniforms.rain.value > 0.01;
  });

  return (
    <>
      <Splashes count={Math.round(count / 4)} atmosphere={atmosphere} />
      <mesh
        ref={mesh}
        geometry={geometry}
        frustumCulled={false}
        renderOrder={2}
        visible={false}
      >
        <shaderMaterial
          ref={material}
          // Passed to the constructor: R3F copies a `uniforms` prop, which would
          // detach the shared atmosphere scalars (e.g. rain) from their updates.
          args={[{ uniforms }]}
          transparent
          depthWrite={false}
          fog={false}
          // The ribbon winding flips with its screen direction.
          side={DoubleSide}
          vertexShader={
            /* glsl */ `
          uniform float uTime;
          uniform float uRain;
          uniform float uPx;
          attribute vec2 aCorner;
          varying float vAlpha;
          varying float vAcross;
          void main() {
            vec3 box = vec3(${BOX.width.toFixed(1)}, ${BOX.height.toFixed(1)}, ${BOX.depth.toFixed(1)});
            float speed = 10.0 + position.x * 4.0;
            // Centre the box ahead of the camera so the streaks fill the view.
            vec3 origin = cameraPosition + vec3(0.0, -3.0, -box.z * 0.42);
            vec3 p = position * box;
            p.y = mod(p.y - uTime * speed, box.y);
            vec3 head = origin - vec3(box.x * 0.5, 0.0, box.z * 0.5) + p;
            // A slight wind slant; the tail trails up and against the wind.
            float streak = 0.22 + uRain * 0.08 + position.z * 0.12;
            vec3 tail = head + normalize(vec3(-0.12, 1.0, 0.0)) * streak;

            vec4 headView = viewMatrix * vec4(head, 1.0);
            vec4 tailView = viewMatrix * vec4(tail, 1.0);
            vec4 view = mix(headView, tailView, aCorner.y);
            // Widen the ribbon across its own screen direction.
            vec2 along = tailView.xy - headView.xy;
            vec2 side = normalize(vec2(-along.y, along.x) + vec2(1e-5, 0.0));
            // Grows with distance, clamped to 1.2-4 device px in total so
            // streaks neither vanish on low-res screens nor bloat on high-DPI.
            float d = -view.z;
            float width = clamp(0.0012 + 0.0005 * d, 0.6 * uPx * d, 2.0 * uPx * d);
            view.xy += side * aCorner.x * width;
            gl_Position = projectionMatrix * view;

            vAcross = aCorner.x;
            // Bright head, fading tail; thin out with distance and drop the
            // streaks that dip below the water.
            vAlpha = (1.0 - aCorner.y * 0.85)
              * (1.0 - smoothstep(6.0, 28.0, -view.z) * 0.75)
              * smoothstep(0.6, 1.2, -view.z)
              * step(0.0, head.y);
          }
        `
          }
          fragmentShader={
            /* glsl */ `
          uniform float uRain;
          varying float vAlpha;
          varying float vAcross;
          void main() {
            // Clamped: interpolation can overshoot the ribbon edge, and a NaN
            // here would be smeared across the whole frame by the bloom.
            float edge = clamp(1.0 - abs(vAcross), 0.0, 1.0);
            // A crisp core so the thin streaks still read against a grey sky.
            float core = smoothstep(0.0, 0.45, edge);
            gl_FragColor = vec4(vec3(0.92, 0.95, 1.0), vAlpha * core * min(uRain, 1.0) * 0.85);
            #include <colorspace_fragment>
          }
        `
          }
        />
      </mesh>
    </>
  );
}

/**
 * Splashes where the drops hit the water: a bright dot that opens into a
 * small hollow crown and fades, scattered over the water ahead of the
 * camera. Each point re-rolls its spot every cycle in the vertex shader.
 */
function Splashes({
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
    const rand = random(53);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rand();
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(seeds, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uRain: atmosphere.uniforms.rain,
    }),
    [atmosphere],
  );

  useFrame((_, delta) => {
    if (!material.current || !points.current) return;
    material.current.uniforms.uTime.value += delta;
    material.current.uniforms.uPixelRatio.value = dpr;
    points.current.visible = atmosphere.uniforms.rain.value > 0.01;
  });

  return (
    <points
      ref={points}
      geometry={geometry}
      frustumCulled={false}
      renderOrder={2}
      visible={false}
    >
      <shaderMaterial
        ref={material}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        fog={false}
        vertexShader={
          /* glsl */ `
          uniform float uTime;
          uniform float uPixelRatio;
          varying float vLife;
          varying float vAlpha;
          float hash(float n) {
            return fract(sin(n) * 43758.5453);
          }
          void main() {
            float t = uTime * (1.4 + position.x * 1.2) + position.y * 10.0;
            float cycle = floor(t);
            float life = fract(t);
            float id = position.z * 1000.0 + cycle * 17.31;
            vec2 jitter = vec2(hash(id), hash(id + 3.7));

            // A fan of water ahead of the camera, denser close up.
            vec3 forward = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
            forward = normalize(vec3(forward.x, 0.0, forward.z) + vec3(0.0, 0.0, -1e-4));
            vec3 right = vec3(-forward.z, 0.0, forward.x);
            float dist = mix(1.5, 16.0, jitter.y * jitter.y);
            vec3 world = vec3(cameraPosition.x, 0.02, cameraPosition.z)
              + forward * dist
              + right * (jitter.x - 0.5) * dist * 1.2;
            // A tiny hop as the crown rises and falls back.
            world.y += sin(min(life * 3.0, 1.0) * 3.14159) * 0.05;

            vec4 mv = viewMatrix * vec4(world, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (6.0 + life * 10.0) * uPixelRatio / max(-mv.z, 0.5) * 2.0;
            vLife = life;
            // Visible only for the first third of each cycle.
            vAlpha = (1.0 - smoothstep(0.0, 0.33, life)) * smoothstep(18.0, 2.0, -mv.z);
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform float uRain;
          varying float vLife;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float disc = 1.0 - smoothstep(0.6, 1.0, d);
            // A solid droplet at impact that opens into a hollow crown.
            float hollow = mix(1.0, smoothstep(0.3, 0.8, d), smoothstep(0.02, 0.12, vLife));
            float alpha = disc * hollow * vAlpha * clamp(uRain, 0.0, 1.0) * 0.9;
            gl_FragColor = vec4(vec3(0.82, 0.86, 0.94), alpha);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </points>
  );
}
