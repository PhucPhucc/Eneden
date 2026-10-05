"use client";

import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import { Mesh } from "three";

import type { AtmosphereRuntime } from "./atmosphere-runtime";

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
