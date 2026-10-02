"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  HalfFloatType,
  type InstancedMesh,
  LinearFilter,
  Mesh,
  Object3D,
  OrthographicCamera,
  PlaneGeometry,
  type Points,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  type Texture,
  Vector3,
  WebGLRenderTarget,
} from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { noise, random } from "./plant-geometry";
import {
  NOISE_GLSL,
  SKY_BAKE_GLSL,
  SKY_SAMPLE_GLSL,
  SUN_DIRECTION,
} from "./shaders";
import { Water } from "./water";

/** Fixed sun bearing, for laying out things that gather along it. */
const sunBearing = new Vector3(...SUN_DIRECTION).normalize();

/**
 * Renders the procedural sky into an HDR panorama, so the dome and the water
 * reflection cost one texture fetch per pixel instead of evaluating cloud
 * noise every frame. It is re-baked only while the atmosphere is changing.
 */
function useBakedSky(width: number, atmosphere: AtmosphereRuntime) {
  const gl = useThree((state) => state.gl);
  const baked = useRef(-1);

  const target = useMemo(() => {
    const rt = new WebGLRenderTarget(width, width / 2, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
      generateMipmaps: false,
    });
    rt.texture.wrapS = RepeatWrapping;
    rt.texture.wrapT = ClampToEdgeWrapping;
    return rt;
  }, [width]);

  const bake = useMemo(() => {
    const u = atmosphere.uniforms;
    const material = new ShaderMaterial({
      uniforms: {
        uSunDir: u.sunDir,
        uHorizonSun: u.skyHorizonSun,
        uHorizonAway: u.skyHorizonAway,
        uLowSun: u.skyLowSun,
        uLowAway: u.skyLowAway,
        uSkyMid: u.skyMid,
        uSkyHigh: u.skyHigh,
        uSkyUpper: u.skyUpper,
        uZenith: u.skyZenith,
        uGlow: u.sunGlow,
        uGlowStrength: u.sunGlowStrength,
        uCloudCover: u.cloudCover,
        uCloudShade: u.cloudShade,
        uCloudLit: u.cloudLit,
        uStars: u.stars,
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: SKY_BAKE_GLSL,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const scene = new Scene();
    scene.add(quad);
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    return { scene, camera, quad, material };
  }, [atmosphere]);

  useEffect(
    () => () => {
      bake.quad.geometry.dispose();
      bake.material.dispose();
    },
    [bake],
  );

  const render = useCallback(() => {
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.render(bake.scene, bake.camera);
    gl.setRenderTarget(previous);
    baked.current = atmosphere.skyVersion;
  }, [gl, target, bake, atmosphere]);

  // Bake before the first frame, then again whenever the atmosphere moved.
  useLayoutEffect(render, [render]);
  // While easing, re-bake on every other frame to halve the cost; the final
  // look is always baked.
  const frame = useRef(0);
  useFrame(() => {
    frame.current += 1;
    if (baked.current === atmosphere.skyVersion) return;
    if (atmosphere.settled || frame.current % 2 === 0) render();
  });

  useEffect(() => () => target.dispose(), [target]);

  return target.texture;
}

/** Sky dome and water, both reading the same baked sky panorama. */
export function SkyAndWater({
  skyResolution,
  reflectionScale,
  atmosphere,
}: {
  skyResolution: number;
  reflectionScale: number;
  atmosphere: AtmosphereRuntime;
}) {
  const sky = useBakedSky(skyResolution, atmosphere);

  return (
    <>
      <Sky sky={sky} />
      <Water
        sky={sky}
        reflectionScale={reflectionScale}
        atmosphere={atmosphere}
      />
    </>
  );
}

function Sky({ sky }: { sky: Texture }) {
  const uniforms = useMemo(() => ({ uSky: { value: sky } }), [sky]);

  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[90, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        // Passed to the constructor: R3F copies a `uniforms` prop, which would
        // detach the shared atmosphere scalars (e.g. rain) from their updates.
        args={[{ uniforms }]}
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
          ${SKY_SAMPLE_GLSL}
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

const SUN_DISTANCE = 86;
const SUN_RADIUS = 2.4;

/**
 * The sun (or moon) disc, kept at a fixed bearing from the camera so it lines
 * up with the baked halo. As real geometry it sets behind the karst and is
 * the light source the god rays stream from; clouds fade it out.
 */
export function SunDisc({
  atmosphere,
  onMesh,
}: {
  atmosphere: AtmosphereRuntime;
  onMesh?: (mesh: Mesh | null) => void;
}) {
  const mesh = useRef<Mesh | null>(null);
  const uniforms = useMemo(
    () => ({
      uCore: atmosphere.uniforms.discCore,
      uEdge: atmosphere.uniforms.discEdge,
      uOpacity: atmosphere.uniforms.discOpacity,
    }),
    [atmosphere],
  );

  const setMesh = useCallback(
    (value: Mesh | null) => {
      mesh.current = value;
      onMesh?.(value);
    },
    [onMesh],
  );

  useFrame((state) => {
    mesh.current?.position
      .copy(atmosphere.uniforms.sunDir.value)
      .multiplyScalar(SUN_DISTANCE)
      .add(state.camera.position);
  });

  return (
    <mesh ref={setMesh} frustumCulled={false}>
      <sphereGeometry args={[SUN_RADIUS, 32, 16]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        args={[{ uniforms }]}
        vertexShader={
          /* glsl */ `
          varying float vFacing;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vec3 n = normalize(mat3(modelMatrix) * normal);
            vFacing = max(dot(n, normalize(cameraPosition - world.xyz)), 0.0);
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uCore;
          uniform vec3 uEdge;
          uniform float uOpacity;
          varying float vFacing;
          void main() {
            // Limb darkening keeps a readable gradient instead of a flat,
            // clipped white blob; the edge feathers into the halo. No pow():
            // pow(0.0, y) yields NaN on some ANGLE backends, which the bloom
            // then smears across the whole frame.
            float facing = clamp(vFacing, 0.0, 1.0);
            float limb = sqrt(facing) * (0.75 + 0.25 * facing);
            vec3 col = mix(uEdge, uCore, limb);
            float alpha = smoothstep(0.0, 0.45, facing) * uOpacity;
            gl_FragColor = vec4(col, alpha);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </mesh>
  );
}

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
