"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Box3,
  BufferAttribute,
  BufferGeometry,
  type Group,
  Mesh,
  type MeshBasicMaterial,
  MeshStandardMaterial,
  type Points,
  type ShaderMaterial,
  Vector3,
} from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

import { SCENE_UNIFORMS } from "./scene-look";
import { deriveSceneState, type SectionProgressStore } from "./scene-progress";

export const CRANE_MODEL_URL = "/model3d/landing/seu-dau-do.glb";
export const DRACO_DECODER_PATH = "/draco/";

const CRANE_HEIGHT = 2.3;

/** Sun direction in view space and rim colour, shared by every crane material. */
const rimUniforms = {
  uSunView: { value: new Vector3() },
  uRimColor: SCENE_UNIFORMS.craneRim,
};

/**
 * Warm backlit rim: the low sun sits behind the crane, so its silhouette
 * edges catch a thin golden outline that lifts it off the background.
 */
function addRimLight(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunView = rimUniforms.uSunView;
    shader.uniforms.uRimColor = rimUniforms.uRimColor;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uSunView;\nuniform vec3 uRimColor;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        {
          vec3 viewDir = normalize(vViewPosition);
          float edge = pow(1.0 - saturate(dot(normal, viewDir)), 3.0);
          float towardSun = saturate(dot(normal, uSunView) * 0.8 + 0.45);
          totalEmissiveRadiance += uRimColor * edge * towardSun * 0.9;
        }`,
      );
  };
}

function buildCrane(source: Group, particleCount: number) {
  const model = source.clone(true);
  const box = new Box3().setFromObject(model);
  model.scale.setScalar(CRANE_HEIGHT / box.getSize(new Vector3()).y);
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const center = box.getCenter(new Vector3());
  model.position.set(-center.x, -box.min.y - 0.12, -center.z);
  model.updateMatrixWorld(true);

  const meshes: Mesh[] = [];
  const materials: MeshStandardMaterial[] = [];
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    meshes.push(object);
    if (object.material instanceof MeshStandardMaterial) {
      const material = object.material.clone();
      // The scan ships metalness=1, which renders black without an env map.
      material.metalness = 0.1;
      material.transparent = true;
      // Deepen the feather relief so the plumage reads under the backlight.
      if (material.normalMap) material.normalScale.multiplyScalar(1.6);
      addRimLight(material);
      object.material = material;
      materials.push(material);
    }
  });
  model.userData.fadeMaterials = materials;

  const positions = new Float32Array(particleCount * 3);
  const directions = new Float32Array(particleCount * 3);
  const delays = new Float32Array(particleCount);
  const point = new Vector3();
  const totalVertices = meshes.reduce(
    (sum, mesh) => sum + mesh.geometry.attributes.position.count,
    0,
  );

  let written = 0;
  meshes.forEach((mesh, index) => {
    const share =
      index === meshes.length - 1
        ? particleCount - written
        : Math.round(
            (mesh.geometry.attributes.position.count / totalVertices) *
              particleCount,
          );
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const sampler = new MeshSurfaceSampler(new Mesh(geometry)).build();
    for (let i = 0; i < share; i++, written++) {
      sampler.sample(point);
      positions.set([point.x, point.y, point.z], written * 3);
      const dir = new Vector3(
        Math.random() - 0.5,
        Math.random() * 0.6,
        Math.random() - 0.5,
      ).normalize();
      directions.set([dir.x, dir.y, dir.z], written * 3);
      // Head and neck crumble first, then the body, like ash blown upward.
      const height = point.y / CRANE_HEIGHT;
      delays[written] = Math.random() * 0.45 + (1 - height) * 0.55;
    }
    geometry.dispose();
  });

  const particles = new BufferGeometry();
  particles.setAttribute("position", new BufferAttribute(positions, 3));
  particles.setAttribute("aDir", new BufferAttribute(directions, 3));
  particles.setAttribute("aDelay", new BufferAttribute(delays, 1));

  return { model, materials, particles };
}

export function Crane({
  progress,
  particleCount,
}: {
  progress: SectionProgressStore;
  particleCount: number;
}) {
  const { scene } = useGLTF(CRANE_MODEL_URL, DRACO_DECODER_PATH);
  const group = useRef<Group>(null);
  const modelRef = useRef<Group>(null);
  const points = useRef<Points>(null);
  const pointsMaterial = useRef<ShaderMaterial>(null);
  const ripples = useRef<(Mesh | null)[]>([]);
  const dpr = useThree((state) => state.viewport.dpr);
  const aspect = useThree((state) => state.size.width / state.size.height);

  const { model, materials, particles } = useMemo(
    () => buildCrane(scene, particleCount),
    [scene, particleCount],
  );

  useEffect(
    () => () => {
      particles.dispose();
      materials.forEach((material) => material.dispose());
    },
    [materials, particles],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDissolve: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const story = deriveSceneState(progress.values);
    const time = state.clock.elapsedTime;
    rimUniforms.uSunView.value
      .copy(SCENE_UNIFORMS.sunDir.value)
      .transformDirection(state.camera.matrixWorldInverse);

    if (group.current) {
      group.current.position.x = aspect > 1 ? 1.4 : 0;
      group.current.position.y = Math.sin(time * 0.8) * 0.02;
      group.current.rotation.y = -0.9 + Math.sin(time * 0.18) * 0.18;
    }

    const crane = modelRef.current;
    if (crane) {
      crane.visible = story.craneOpacity > 0.01;
      const opaque = story.craneOpacity > 0.999;
      // Cached in buildCrane so fading skips a scene-graph traverse.
      for (const material of crane.userData
        .fadeMaterials as MeshStandardMaterial[]) {
        material.opacity = story.craneOpacity;
        // Fully visible: draw in the opaque pass, skipping transparent sorting.
        material.transparent = !opaque;
        material.depthWrite = story.craneOpacity > 0.95;
      }
    }

    if (pointsMaterial.current) {
      const u = pointsMaterial.current.uniforms;
      u.uTime.value += delta;
      u.uDissolve.value = story.dissolve;
      u.uOpacity.value = story.particleOpacity;
      u.uPixelRatio.value = dpr;
    }
    // The particles only show while the crane dissolves; skip their vertex
    // work for the rest of the page.
    if (points.current) points.current.visible = story.particleOpacity > 0.01;

    ripples.current.forEach((ring, index) => {
      if (!ring) return;
      const phase = (time * 0.22 + index / 3) % 1;
      ring.scale.setScalar(0.4 + phase * 8);
      ring.visible = story.hope > 0.01;
      (ring.material as MeshBasicMaterial).opacity =
        (1 - phase) * (1 - phase) * story.hope * 0.7;
    });
  });

  return (
    <group ref={group}>
      <primitive ref={modelRef} object={model} />
      <points ref={points} geometry={particles} frustumCulled={false}>
        <shaderMaterial
          ref={pointsMaterial}
          // Passed to the constructor: R3F copies a `uniforms` prop, which would
          // detach the shared scene uniforms.
          args={[{ uniforms }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          vertexShader={
            /* glsl */ `
            uniform float uTime;
            uniform float uDissolve;
            uniform float uPixelRatio;
            attribute vec3 aDir;
            attribute float aDelay;
            varying float vT;
            varying float vDelay;
            void main() {
              float t = clamp(uDissolve * 1.6 - aDelay * 0.6, 0.0, 1.0);
              t = t * t * (3.0 - 2.0 * t);
              vec3 drift = aDir * (2.0 + aDelay * 3.5) + vec3(0.0, 1.2 + aDelay * 2.5, 0.0);
              drift += vec3(
                sin(uTime * 0.6 + aDelay * 21.0),
                cos(uTime * 0.5 + aDelay * 13.0),
                sin(uTime * 0.4 + aDelay * 7.0)
              ) * 0.45;
              vec3 p = position + drift * t;
              p += aDir * sin(uTime * 2.0 + aDelay * 40.0) * 0.006;
              vT = t;
              vDelay = aDelay;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (30.0 - 12.0 * t) * uPixelRatio / -mv.z;
            }
          `
          }
          fragmentShader={
            /* glsl */ `
            uniform float uOpacity;
            varying float vT;
            varying float vDelay;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              float a = smoothstep(0.5, 0.05, d);
              vec3 formed = mix(vec3(1.0, 0.92, 0.75), vec3(1.0, 0.55, 0.45), step(0.92, 1.0 - vDelay));
              vec3 ember = vec3(1.0, 0.45, 0.18);
              vec3 ash = vec3(0.32, 0.31, 0.3);
              vec3 col = mix(formed, ember, smoothstep(0.0, 0.35, vT));
              col = mix(col, ash, smoothstep(0.35, 1.0, vT));
              gl_FragColor = vec4(col * a * uOpacity * (0.42 - vT * 0.18), 1.0);
            }
          `
          }
        />
      </points>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          ref={(ring) => {
            ripples.current[index] = ring;
          }}
          rotation-x={-Math.PI / 2}
          position-y={0.01}
          visible={false}
        >
          <ringGeometry args={[0.96, 1, 96]} />
          <meshBasicMaterial
            color="#ffd27a"
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
