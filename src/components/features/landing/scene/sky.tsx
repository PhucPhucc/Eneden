"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import {
  BackSide,
  ClampToEdgeWrapping,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  type Texture,
  WebGLRenderTarget,
} from "three";

import { SCENE_UNIFORMS } from "./scene-look";
import { SKY_BAKE_GLSL, SKY_SAMPLE_GLSL } from "./shaders";
import { Water } from "./water";

/**
 * Renders the procedural sky into an HDR panorama, so the dome and the water
 * reflection cost one texture fetch per pixel instead of evaluating cloud
 * noise every frame. The look never changes, so it is baked once.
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

  const bake = useMemo(() => {
    const u = SCENE_UNIFORMS;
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
  }, []);

  useEffect(
    () => () => {
      bake.quad.geometry.dispose();
      bake.material.dispose();
    },
    [bake],
  );

  useLayoutEffect(() => {
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.render(bake.scene, bake.camera);
    gl.setRenderTarget(previous);
  }, [gl, target, bake]);

  useEffect(() => () => target.dispose(), [target]);

  return target.texture;
}

/** Sky dome and water, both reading the same baked sky panorama. */
export function SkyAndWater({
  skyResolution,
  reflectionScale,
}: {
  skyResolution: number;
  reflectionScale: number;
}) {
  const sky = useBakedSky(skyResolution);

  return (
    <>
      <Sky sky={sky} />
      <Water sky={sky} reflectionScale={reflectionScale} />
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
        // detach the shared scene uniforms.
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
