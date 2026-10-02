"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  HalfFloatType,
  LinearFilter,
  Matrix4,
  type Mesh,
  PerspectiveCamera,
  Plane,
  type ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";
import { NOISE_GLSL, SKY_SAMPLE_GLSL } from "./shaders";

const UP = new Vector3(0, 1, 0);
const ORIGIN = new Vector3();

const mirrorCamera = new PerspectiveCamera();
const cameraPosition = new Vector3();
const rotation = new Matrix4();
const lookAt = new Vector3();
const view = new Vector3();
const target = new Vector3();
const clipPlane = new Plane();
const clip = new Vector4();
const q = new Vector4();

/**
 * Points `mirrorCamera` at the scene as seen from below the water plane
 * (y = 0) and writes the matching projective texture matrix. Uses an
 * oblique near plane so nothing under the water leaks into the reflection.
 * Adapted from three.js' Reflector.
 */
function updateMirror(camera: PerspectiveCamera, textureMatrix: Matrix4) {
  cameraPosition.setFromMatrixPosition(camera.matrixWorld);
  if (cameraPosition.y <= 0) return false;

  view.subVectors(ORIGIN, cameraPosition).reflect(UP).negate();
  rotation.extractRotation(camera.matrixWorld);
  lookAt.set(0, 0, -1).applyMatrix4(rotation).add(cameraPosition);
  target.subVectors(ORIGIN, lookAt).reflect(UP).negate();

  mirrorCamera.position.copy(view);
  mirrorCamera.up.set(0, 1, 0).applyMatrix4(rotation).reflect(UP);
  mirrorCamera.lookAt(target);
  mirrorCamera.far = camera.far;
  mirrorCamera.updateMatrixWorld();
  mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);

  textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  textureMatrix.multiply(mirrorCamera.projectionMatrix);
  textureMatrix.multiply(mirrorCamera.matrixWorldInverse);

  clipPlane.setFromNormalAndCoplanarPoint(UP, ORIGIN);
  clipPlane.applyMatrix4(mirrorCamera.matrixWorldInverse);
  clip.set(
    clipPlane.normal.x,
    clipPlane.normal.y,
    clipPlane.normal.z,
    clipPlane.constant,
  );
  const p = mirrorCamera.projectionMatrix.elements;
  q.set(
    (Math.sign(clip.x) + p[8]) / p[0],
    (Math.sign(clip.y) + p[9]) / p[5],
    -1,
    (1 + p[10]) / p[14],
  );
  clip.multiplyScalar(2 / clip.dot(q));
  p[2] = clip.x;
  p[6] = clip.y;
  p[10] = clip.z + 1;
  p[14] = clip.w;
  return true;
}

const vertexShader = /* glsl */ `
  uniform mat4 uTextureMatrix;
  varying vec3 vWorld;
  varying vec4 vReflect;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vReflect = uTextureMatrix * world;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec2 uCrane;
  uniform sampler2D uReflection;
  uniform float uUseReflection;
  uniform vec3 uGlint;
  uniform float uGlintStrength;
  uniform float uRain;
  varying vec3 vWorld;
  varying vec4 vReflect;
  ${SKY_SAMPLE_GLSL}
  ${NOISE_GLSL}

  vec2 waveSlope(vec2 p) {
    vec2 s = vec2(0.0);
    s += vec2(0.8, 0.3) * cos(dot(p, vec2(0.8, 0.3)) * 1.6 + uTime * 0.9) * 0.035;
    s += vec2(-0.4, 0.9) * cos(dot(p, vec2(-0.4, 0.9)) * 2.7 + uTime * 1.3) * 0.025;
    s += vec2(0.2, -1.0) * cos(dot(p, vec2(0.2, -1.0)) * 5.1 + uTime * 1.9) * 0.016;
    s += vec2(-0.9, -0.2) * cos(dot(p, vec2(-0.9, -0.2)) * 9.3 + uTime * 2.4) * 0.01;
    // Rings spreading from the crane's legs.
    vec2 d = p - uCrane;
    float r = length(d);
    float ring = sin(r * 13.0 - uTime * 2.2) * exp(-r * 0.75) * smoothstep(0.05, 0.25, r);
    s += (d / max(r, 0.001)) * ring * 0.045;
    return s;
  }

  // Raindrops: rings expanding from random spots on a grid of cells, each
  // cell with its own phase so the surface is pocked unevenly. Returns the
  // slope in xy and how bright the ring crest (and the impact dot) is in z.
  vec3 rainCell(vec2 p, float scale, float offset) {
    vec2 q = p * scale + offset;
    vec2 cell = floor(q);
    vec2 local = fract(q) - 0.5;
    float seed = hash12(cell + offset);
    vec2 centre = (vec2(hash12(cell + 3.1 + offset), hash12(cell + 7.7 + offset)) - 0.5) * 0.6;
    float age = fract(uTime * (0.8 + seed * 0.7) + seed * 13.0);
    float radius = age * 0.42;
    vec2 d = local - centre;
    float r = length(d);
    float band = 1.0 - smoothstep(0.0, 0.05, abs(r - radius));
    float fade = (1.0 - age) * (1.0 - age);
    float wave = sin((r - radius) * 70.0) * band * fade;
    float impact = (1.0 - smoothstep(0.0, 0.035, r)) * (1.0 - smoothstep(0.0, 0.08, age));
    return vec3((d / max(r, 0.001)) * wave * 0.09, band * fade * 0.8 + impact);
  }

  vec3 rainSurface(vec2 p) {
    return rainCell(p, 2.5, 0.0) + rainCell(p, 3.7, 17.3) * 0.8;
  }

  // Wind-driven catspaw ripples: a finer, irregular layer on the swell.
  vec2 rippleSlope(vec2 p) {
    vec2 q = p * vec2(2.2, 4.4) + vec2(uTime * 0.35, uTime * 0.8);
    float e = 0.08;
    float c = noise2(q);
    return vec2(noise2(q + vec2(e, 0.0)) - c, noise2(q + vec2(0.0, e)) - c) / e * 0.012;
  }

  void main() {
    float dist = length(vWorld.xz - cameraPosition.xz);
    // Ripples fade with distance so the far water reads as a clean mirror.
    float near = 1.0 - smoothstep(6.0, 28.0, dist);
    vec2 slope = waveSlope(vWorld.xz) + rippleSlope(vWorld.xz) * (0.35 + near * 0.65) * (1.0 + uRain * 1.5);
    vec3 drops = vec3(0.0);
    if (uRain > 0.01) drops = rainSurface(vWorld.xz) * uRain * near;
    slope += drops.xy;
    vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
    vec3 v = normalize(cameraPosition - vWorld);
    vec3 r = reflect(-v, n);
    r.y = abs(r.y);

    // Mirror image of the marsh, rippled by the wave normal.
    vec2 uv = vReflect.xy / vReflect.w + slope * vec2(0.2, 0.1) * (0.4 + near * 0.6);
    vec3 mirror = texture2D(uReflection, uv).rgb;
    vec3 reflection = mix(skyColor(r), mirror, uUseReflection);

    // Shallow, muddy water: darker mud flats reflect less.
    float mud = smoothstep(0.55, 0.75, fbm(vWorld.xz * 0.16 + 3.0));
    mud *= smoothstep(-24.0, -10.0, vWorld.z) * smoothstep(6.0, 2.0, vWorld.z);
    vec3 deep = mix(vec3(0.05, 0.035, 0.05), vec3(0.09, 0.055, 0.035), mud);

    float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
    // Looking down near the lens the water turns dark and clear; towards
    // the horizon it becomes a bright mirror.
    // Rain roughens the surface, so it mirrors a little less.
    float mirrorAmount = clamp(fresnel * 1.3 + 0.2, 0.0, 0.94) * (1.0 - mud * 0.55) * (1.0 - min(uRain, 1.0) * 0.12);
    vec3 col = mix(deep, reflection * 0.9, mirrorAmount);

    // Sun glint off the wave facets: a soft golden sheen plus a tight
    // specular that breaks into glitter on the ripples.
    float sun = max(dot(r, normalize(uSunDir)), 0.0);
    col += uGlint * pow(sun, 40.0) * 0.35 * uGlintStrength;
    col += mix(uGlint, vec3(1.0), 0.4) * pow(sun, 700.0) * 2.2 * uGlintStrength;

    // Golden path of reflected light running from the sun to the viewer:
    // a wide glow that narrows with distance, with glitter in its core.
    vec2 toSun = normalize(uSunDir.xz);
    vec2 toFrag = normalize(vWorld.xz - cameraPosition.xz);
    float align = dot(toFrag, toSun);
    float width = mix(0.975, 0.9985, smoothstep(2.0, 40.0, dist));
    float path = smoothstep(width, 1.0, align);
    float core = smoothstep(mix(width, 1.0, 0.6), 1.0, align);
    float sparkle = noise2(vWorld.xz * vec2(7.0, 30.0) + vec2(uTime * 0.6, uTime * 1.7));
    sparkle = pow(sparkle, 7.0);
    float wet = 1.0 - mud * 0.75;
    col += uGlint * path * 0.32 * wet * uGlintStrength;
    col += mix(uGlint, vec3(1.0), 0.3) * core * (0.15 + sparkle * 5.0) * wet * uGlintStrength;

    // Raindrop rings catch the light of the sky above.
    col = mix(col, skyColor(normalize(vec3(-v.x, 0.35, -v.z))) * 1.15, clamp(drops.z, 0.0, 1.0) * 0.6);

    col = mix(col, skyColor(normalize(vec3(-v.x, 0.001, -v.z))), smoothstep(30.0, 80.0, dist));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Shallow wetland water. With `reflectionScale > 0` it renders a planar
 * mirror image of the scene each frame; otherwise it reflects only the sky.
 */
export function Water({
  sky,
  reflectionScale,
  atmosphere,
}: {
  sky: Texture;
  reflectionScale: number;
  atmosphere: AtmosphereRuntime;
}) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const aspect = size.width / size.height;

  const renderTarget = useMemo(() => {
    if (reflectionScale <= 0) return null;
    return new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      generateMipmaps: false,
    });
  }, [reflectionScale]);

  useEffect(() => {
    renderTarget?.setSize(
      Math.max(1, Math.round(size.width * dpr * reflectionScale)),
      Math.max(1, Math.round(size.height * dpr * reflectionScale)),
    );
  }, [renderTarget, size, dpr, reflectionScale]);

  useEffect(() => () => renderTarget?.dispose(), [renderTarget]);

  const uniforms = useMemo(
    () => ({
      uSunDir: atmosphere.uniforms.sunDir,
      uGlint: atmosphere.uniforms.waterGlint,
      uGlintStrength: atmosphere.uniforms.waterGlintStrength,
      uRain: atmosphere.uniforms.rain,
      uTime: { value: 0 },
      uSky: { value: sky },
      uCrane: { value: new Vector2(1.4, 0) },
      uReflection: { value: renderTarget?.texture ?? sky },
      uUseReflection: { value: renderTarget ? 1 : 0 },
      uTextureMatrix: { value: new Matrix4() },
    }),
    [sky, renderTarget, atmosphere],
  );

  useFrame((state, delta) => {
    const shader = material.current;
    const water = mesh.current;
    if (!shader || !water) return;
    shader.uniforms.uTime.value += delta;
    // The crane stands right of centre on wide screens (see Crane).
    shader.uniforms.uCrane.value.set(aspect > 1 ? 1.4 : 0, 0);

    if (!renderTarget) return;
    const camera = state.camera as PerspectiveCamera;
    if (!updateMirror(camera, shader.uniforms.uTextureMatrix.value)) return;

    const { gl, scene } = state;
    const previous = gl.getRenderTarget();
    water.visible = false;
    gl.setRenderTarget(renderTarget);
    gl.clear();
    gl.render(scene, mirrorCamera);
    gl.setRenderTarget(previous);
    water.visible = true;
  });

  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[160, 160, 1, 1]} />
      <shaderMaterial
        ref={material}
        // Passed to the constructor: R3F copies a `uniforms` prop, which would
        // detach the shared atmosphere scalars (e.g. rain) from their updates.
        args={[{ uniforms }]}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
