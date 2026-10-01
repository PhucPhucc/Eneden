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
  DoubleSide,
  HalfFloatType,
  type InstancedMesh,
  LinearFilter,
  Mesh,
  Object3D,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  type Texture,
  Vector3,
  WebGLRenderTarget,
} from "three";

import {
  NOISE_GLSL,
  SKY_BAKE_GLSL,
  SKY_SAMPLE_GLSL,
  SUN_DIRECTION,
} from "./shaders";

const sunDir = new Vector3(...SUN_DIRECTION).normalize();

/** Seeded PRNG so the layout is identical on every render. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Smooth 2D value noise used to cluster reeds into clumps. */
function noise(x: number, y: number) {
  const cell = (ix: number, iy: number) => {
    const h = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const top = cell(ix, iy) + (cell(ix + 1, iy) - cell(ix, iy)) * ux;
  const bottom =
    cell(ix, iy + 1) + (cell(ix + 1, iy + 1) - cell(ix, iy + 1)) * ux;
  return top + (bottom - top) * uy;
}

/**
 * Renders the static procedural sky once into an HDR panorama, so the dome
 * and the water reflection cost one texture fetch per pixel instead of
 * evaluating cloud noise every frame.
 */
function useBakedSky(width: number) {
  const gl = useThree((state) => state.gl);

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

  useLayoutEffect(() => {
    const material = new ShaderMaterial({
      uniforms: { uSunDir: { value: sunDir } },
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

    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(previous);

    quad.geometry.dispose();
    material.dispose();
  }, [gl, target]);

  useEffect(() => () => target.dispose(), [target]);

  return target.texture;
}

/** Sky dome and water, both reading the same baked sky panorama. */
export function SkyAndWater({ skyResolution }: { skyResolution: number }) {
  const sky = useBakedSky(skyResolution);

  return (
    <>
      <Sky sky={sky} />
      <Water sky={sky} />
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

function Water({ sky }: { sky: Texture }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uSunDir: { value: sunDir },
      uTime: { value: 0 },
      uSky: { value: sky },
    }),
    [sky],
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
          uniform vec3 uSunDir;
          varying vec3 vWorld;
          ${SKY_SAMPLE_GLSL}
          ${NOISE_GLSL}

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
            vec3 deep = vec3(0.05, 0.03, 0.06);
            vec3 col = mix(deep, skyColor(r) * 0.7, clamp(fresnel * 1.1 + 0.08, 0.0, 1.0));

            float sun = max(dot(r, normalize(uSunDir)), 0.0);
            col += vec3(1.0, 0.75, 0.45) * pow(sun, 220.0) * 2.4;
            col += vec3(1.0, 0.6, 0.35) * pow(sun, 60.0) * 0.12;

            // Glittering column of sunlight running from the sun to the viewer.
            vec2 toSun = normalize(uSunDir.xz);
            vec2 toFrag = normalize(vWorld.xz - cameraPosition.xz);
            float align = dot(toFrag, toSun);
            float column = smoothstep(0.996, 0.99985, align);
            float sparkle = noise2(vWorld.xz * vec2(5.0, 26.0) + vec2(uTime * 0.6, uTime * 1.7));
            sparkle = pow(sparkle, 5.0);
            col += vec3(1.0, 0.7, 0.32) * column * (0.15 + sparkle * 5.0);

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
      positions[i * 3 + 1] = 0.15 + rand() * 3.4;
      positions[i * 3 + 2] = -16 + rand() * 21;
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
          varying float vBokeh;
          void main() {
            vec3 p = position;
            float t = uTime * (0.25 + aSeed * 0.35) + aSeed * 40.0;
            p.x += sin(t) * 0.6;
            p.y += sin(t * 1.3) * 0.35;
            p.z += cos(t * 0.8) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            // A few large near-camera points read as out-of-focus bokeh.
            float bokeh = step(0.86, aSeed);
            gl_PointSize = (40.0 + aSeed * 50.0 + bokeh * 90.0) * uPixelRatio / -mv.z;
            vBokeh = bokeh;
            vAlpha = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aSeed * 2.0) + aSeed * 90.0), 3.0);
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          varying float vAlpha;
          varying float vBokeh;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float glow = smoothstep(0.5, 0.0, d);
            glow *= glow;
            float disc = smoothstep(0.5, 0.4, d) * 0.22;
            float shape = mix(glow, disc, vBokeh);
            gl_FragColor = vec4(vec3(1.0, 0.72, 0.32) * shape * vAlpha * 1.6, 1.0);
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
      uBase: { value: new Color("#120f10") },
      uMid: { value: new Color("#3a3c1e") },
      uTip: { value: new Color("#f2c46a") },
    }),
    [],
  );

  // A callback ref re-places the instances whenever R3F (re)creates the mesh.
  const placeReeds = useCallback(
    (target: InstancedMesh | null) => {
      if (!target) return;
      const rand = random(11);
      const sunLane = Math.atan2(SUN_DIRECTION[0], -SUN_DIRECTION[2]);
      let placed = 0;
      while (placed < count) {
        // Clumps fill the marsh from the foreground to the far shore.
        const x = (rand() - 0.5) * 34;
        const z = -18 + Math.pow(rand(), 0.8) * 21;
        // Keep open water around the crane and along the sun's reflection.
        const craneGap = Math.hypot((x - 1.4) / 2.2, z / 2.6);
        const laneOffset = Math.abs(Math.atan2(x, 6.8 - z) - sunLane);
        const keep =
          (craneGap > 1 || rand() < 0.04) &&
          (laneOffset > 0.05 || rand() < 0.15) &&
          noise(x * 0.35, z * 0.35) > 0.38 &&
          // Close to the camera, only frame the corners.
          (z < 1 || Math.abs(x - 0.75) > 1.8);
        if (!keep) continue;

        reedDummy.position.set(x, -0.05, z);
        reedDummy.rotation.set(
          (rand() - 0.5) * 0.3,
          rand() * Math.PI,
          (rand() - 0.5) * 0.3,
        );
        const height = (0.7 + rand() * 1.9) * (z > 1 ? 0.55 : 1);
        reedDummy.scale.set(0.8 + rand() * 0.8, height, 1);
        reedDummy.updateMatrix();
        target.setMatrixAt(placed, reedDummy.matrix);
        placed++;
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
          varying float vShade;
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
            vShade = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uBase;
          uniform vec3 uMid;
          uniform vec3 uTip;
          varying float vHeight;
          varying float vShade;
          void main() {
            vec3 col = mix(uBase, uMid, smoothstep(0.0, 0.55, vHeight));
            // Backlit tips catch the low golden sun.
            col = mix(col, uTip, smoothstep(0.55, 1.0, vHeight) * (0.55 + vShade * 0.45));
            col *= 0.8 + vShade * 0.35;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `
        }
      />
    </instancedMesh>
  );
}

const hillDummy = new Object3D();

const HILL_LAYERS = [
  { seed: 23, count: 54, z: -40, depth: 6, height: 3.2, color: "#1f1322" },
  { seed: 31, count: 44, z: -58, depth: 10, height: 5, color: "#3d2238" },
] as const;

/** Rounded limestone karst towers on the horizon, layered into the haze. */
function KarstLayer({
  seed,
  count,
  z,
  depth,
  height,
  color,
}: (typeof HILL_LAYERS)[number]) {
  const placeHills = useCallback(
    (target: InstancedMesh | null) => {
      if (!target) return;
      const rand = random(seed);
      for (let i = 0; i < count; i++) {
        const x = -75 + (i / count) * 150 + (rand() - 0.5) * 5;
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
    [seed, count, z, depth, height],
  );

  return (
    <instancedMesh ref={placeHills} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 14, 10]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
}

export function KarstHills() {
  return (
    <>
      {HILL_LAYERS.map((layer) => (
        <KarstLayer key={layer.seed} {...layer} />
      ))}
    </>
  );
}

const MIST_BANKS = [
  { z: -36, y: 0.9, height: 2.6, opacity: 0.75 },
  { z: -22, y: 0.45, height: 1.4, opacity: 0.4 },
] as const;

function MistBank({ z, y, height, opacity }: (typeof MIST_BANKS)[number]) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uSunDir: { value: sunDir },
    }),
    [opacity],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
  });

  return (
    <mesh position={[0, y, z]} renderOrder={1}>
      <planeGeometry args={[180, height]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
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
              uniform vec3 uSunDir;
              varying vec2 vUv;
              varying vec3 vWorld;
              ${NOISE_GLSL}
              void main() {
                // Two octaves are plenty for soft, low-contrast mist.
                vec2 q = vec2(vWorld.x * 0.08 + uTime * 0.02, vUv.y * 1.5);
                float n = noise2(q) * 0.65 + noise2(q * 2.3 + 5.0) * 0.35;
                float band = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
                float alpha = band * smoothstep(0.25, 0.75, n) * uOpacity;
                vec3 dir = normalize(vWorld - cameraPosition);
                float sun = max(dot(dir, normalize(uSunDir)), 0.0);
                vec3 col = mix(vec3(0.6, 0.34, 0.4), vec3(1.0, 0.62, 0.36), pow(sun, 8.0));
                gl_FragColor = vec4(col, alpha);
                #include <colorspace_fragment>
              }
            `
        }
      />
    </mesh>
  );
}

/** Low drifting mist banks that soften the karst bases and the far marsh. */
export function Mist() {
  return (
    <>
      {MIST_BANKS.map((bank) => (
        <MistBank key={bank.z} {...bank} />
      ))}
    </>
  );
}
