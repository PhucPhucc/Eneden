"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type InstancedMesh,
  Object3D,
  PlaneGeometry,
  type ShaderMaterial,
  Vector3,
} from "three";

import { SKY_GLSL, SUN_DIRECTION } from "./shaders";

const sunDir = new Vector3(...SUN_DIRECTION).normalize();

/** Seeded PRNG so the layout is identical on every render. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function Sky() {
  const uniforms = useMemo(() => ({ uSunDir: { value: sunDir } }), []);

  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[90, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={
          /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          varying vec3 vDir;
          ${SKY_GLSL}
          void main() {
            gl_FragColor = vec4(skyColor(normalize(vDir)), 1.0);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </mesh>
  );
}

export function Water() {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uSunDir: { value: sunDir }, uTime: { value: 0 } }),
    [],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0}>
      <planeGeometry args={[160, 160, 1, 1]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={
          /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vWorld = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform float uTime;
          varying vec3 vWorld;
          ${SKY_GLSL}

          vec2 waveSlope(vec2 p) {
            vec2 s = vec2(0.0);
            s += vec2(0.8, 0.3) * cos(dot(p, vec2(0.8, 0.3)) * 1.6 + uTime * 0.9) * 0.05;
            s += vec2(-0.4, 0.9) * cos(dot(p, vec2(-0.4, 0.9)) * 2.7 + uTime * 1.3) * 0.035;
            s += vec2(0.2, -1.0) * cos(dot(p, vec2(0.2, -1.0)) * 5.1 + uTime * 1.9) * 0.02;
            s += vec2(-0.9, -0.2) * cos(dot(p, vec2(-0.9, -0.2)) * 9.3 + uTime * 2.4) * 0.012;
            return s;
          }

          void main() {
            vec2 slope = waveSlope(vWorld.xz);
            vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
            vec3 v = normalize(cameraPosition - vWorld);
            vec3 r = reflect(-v, n);
            r.y = abs(r.y);

            float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
            vec3 deep = vec3(0.03, 0.07, 0.09);
            vec3 col = mix(deep, skyColor(r), clamp(fresnel * 1.15, 0.0, 1.0));

            float sun = max(dot(r, normalize(uSunDir)), 0.0);
            col += vec3(1.0, 0.75, 0.45) * pow(sun, 220.0) * 2.4;
            col += vec3(1.0, 0.6, 0.35) * pow(sun, 24.0) * 0.18;

            float dist = length(vWorld.xz - cameraPosition.xz);
            col = mix(col, skyColor(normalize(vec3(-v.x, 0.001, -v.z))), smoothstep(25.0, 75.0, dist));

            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </mesh>
  );
}

export function Fireflies({ count }: { count: number }) {
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = random(7);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 26;
      positions[i * 3 + 1] = 0.2 + rand() * 3.2;
      positions[i * 3 + 2] = -16 + rand() * 20;
      seeds[i] = rand();
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 } }),
    [],
  );

  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value += delta;
    material.current.uniforms.uPixelRatio.value = dpr;
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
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
            gl_PointSize = (40.0 + aSeed * 50.0) * uPixelRatio / -mv.z;
            vAlpha = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aSeed * 2.0) + aSeed * 90.0), 3.0);
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float glow = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(vec3(1.0, 0.86, 0.45) * glow * glow * vAlpha * 1.6, 1.0);
          }
        `
        }
      />
    </points>
  );
}

const reedDummy = new Object3D();

export function Reeds({ count }: { count: number }) {
  const material = useRef<ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new PlaneGeometry(0.05, 1, 1, 5);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBase: { value: new Color("#1d2a1c") },
      uTip: { value: new Color("#d9a85b") },
    }),
    [],
  );

  // A callback ref re-places the instances whenever R3F (re)creates the mesh.
  const placeReeds = useCallback(
    (target: InstancedMesh | null) => {
      if (!target) return;
      const rand = random(11);
      for (let placed = 0; placed < count; placed++) {
        const clump = rand();
        // Two banks either side of the crane plus a distant strip.
        const side = clump < 0.42 ? -1 : clump < 0.84 ? 1 : 0;
        const x =
          side === 0
            ? (rand() - 0.5) * 30
            : side * (2.6 + rand() * 9 + Math.pow(rand(), 2) * 4);
        const z = side === 0 ? -9 - rand() * 6 : -8 + rand() * 9.5;
        reedDummy.position.set(x, -0.05, z);
        reedDummy.rotation.set(
          (rand() - 0.5) * 0.25,
          rand() * Math.PI,
          (rand() - 0.5) * 0.25,
        );
        const height = 0.6 + rand() * (side === 0 ? 2.4 : 1.6);
        reedDummy.scale.set(1 + rand(), height, 1);
        reedDummy.updateMatrix();
        target.setMatrixAt(placed, reedDummy.matrix);
      }
      target.instanceMatrix.needsUpdate = true;
    },
    [count],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
  });

  return (
    <instancedMesh
      ref={placeReeds}
      args={[geometry, undefined, count]}
      frustumCulled={false}
    >
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        side={DoubleSide}
        vertexShader={
          /* glsl */ `
          uniform float uTime;
          varying float vHeight;
          void main() {
            vec3 p = position;
            p.x *= 1.0 - uv.y * 0.92;
            vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
            float bend = uv.y * uv.y;
            float sway = sin(uTime * 1.2 + world.x * 0.55 + world.z * 0.35) * 0.16
              + sin(uTime * 2.6 + world.x * 1.7) * 0.04;
            world.x += sway * bend;
            world.z += sway * 0.4 * bend;
            vHeight = uv.y;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uBase;
          uniform vec3 uTip;
          varying float vHeight;
          void main() {
            vec3 col = mix(uBase, uTip, smoothstep(0.25, 1.0, vHeight));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </instancedMesh>
  );
}

const treeDummy = new Object3D();

/** Melaleuca (rừng tràm) silhouette on the horizon; fades into the fog. */
export function TreeLine() {
  const count = 260;

  const placeTrees = useCallback((target: InstancedMesh | null) => {
    if (!target) return;
    const rand = random(23);
    for (let i = 0; i < count; i++) {
      const x = -70 + (i / count) * 140 + (rand() - 0.5) * 1.2;
      const height = 0.7 + rand() * rand() * 1.6;
      treeDummy.position.set(x, height * 0.55 - 0.15, -42 - rand() * 6);
      treeDummy.scale.set(0.45 + rand() * 0.7, height, 0.6 + rand() * 0.6);
      treeDummy.updateMatrix();
      target.setMatrixAt(i, treeDummy.matrix);
    }
    target.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={placeTrees} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial color="#120d1c" />
    </instancedMesh>
  );
}
