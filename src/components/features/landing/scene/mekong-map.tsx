"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  EdgesGeometry,
  ExtrudeGeometry,
  type Group,
  type LineBasicMaterial,
  type Material,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  Path,
  Shape,
  Vector2,
} from "three";

import { provinceGeo } from "@/data/province-geo";

import {
  projectedBounds,
  projectLngLat,
  projectMekongProvinces,
} from "./map-projection";
import { deriveSceneState, type SectionProgressStore } from "./scene-progress";

export interface MapPin {
  slug: string;
  name: string;
  lat: number;
  lng: number;
}

/** Where the map sits; the camera rig frames this point. */
export const MAP_ORIGIN: [number, number, number] = [0, 0, -1.5];
/** World-space XZ box the risen map covers: [minX, minZ, maxX, maxZ]. */
export const MAP_FOOTPRINT = (() => {
  const [minX, minZ, maxX, maxZ] = projectedBounds(
    projectMekongProvinces(provinceGeo).flatMap(
      (province) => province.polygons,
    ),
  );
  const [x, , z] = MAP_ORIGIN;
  return [minX + x, minZ + z, maxX + x, maxZ + z] as const;
})();
const DEPTH = 0.18;
const PROVINCE_COLORS = ["#0f3f3a", "#12463c", "#0d3a37", "#154b40", "#10433e"];

function buildProvinceGeometries() {
  return projectMekongProvinces(provinceGeo).flatMap((province, index) =>
    province.polygons.map((polygon) => {
      // Shape lives in XY; after rotating -90° about X, shape y becomes -z.
      const shape = new Shape(
        polygon.outer.map(([x, z]) => new Vector2(x, -z)),
      );
      shape.holes = polygon.holes.map(
        (hole) => new Path(hole.map(([x, z]) => new Vector2(x, -z))),
      );
      const geometry = new ExtrudeGeometry(shape, {
        depth: DEPTH,
        bevelEnabled: false,
      });
      geometry.rotateX(-Math.PI / 2);
      return {
        key: `${province.name}-${geometry.uuid}`,
        geometry,
        edges: new EdgesGeometry(geometry, 25),
        color: PROVINCE_COLORS[index % PROVINCE_COLORS.length],
      };
    }),
  );
}

function Pin({
  pin,
  revealRef,
  onSelect,
}: {
  pin: MapPin;
  revealRef: RefObject<number>;
  onSelect: (slug: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const ring = useRef<Mesh>(null);
  const [x, z] = projectLngLat(pin.lng, pin.lat);
  const phase = useMemo(() => (pin.lat * 13.7 + pin.lng * 7.3) % 1, [pin]);

  useFrame((state) => {
    if (!ring.current) return;
    const t = (state.clock.elapsedTime * 0.6 + phase) % 1;
    ring.current.scale.setScalar(1 + t * 2.6);
    (ring.current.material as MeshBasicMaterial).opacity = (1 - t) * 0.8;
  });

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  const interactive = () => revealRef.current > 0.6;

  return (
    <group position={[x, DEPTH + 0.01, z]}>
      <mesh
        position-y={0.06}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (interactive()) setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation();
          if (interactive()) onSelect(pin.slug);
        }}
      >
        <sphereGeometry args={[hovered ? 0.11 : 0.075, 16, 16]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <mesh position-y={0.5}>
        <cylinderGeometry args={[0.012, 0.012, 1, 6, 1, true]} />
        <meshBasicMaterial
          color="#ffcf70"
          transparent
          opacity={0.45}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.005}>
        <ringGeometry args={[0.08, 0.1, 40]} />
        <meshBasicMaterial
          color="#ffd27a"
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {hovered ? (
        <Html position={[0, 0.42, 0]} center zIndexRange={[20, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full border border-amber-300/40 bg-black/70 px-3 py-1 text-xs font-medium text-amber-100 backdrop-blur">
            {pin.name}
          </span>
        </Html>
      ) : null}
    </group>
  );
}

export function MekongMap({
  progress,
  pins,
  onSelectPin,
}: {
  progress: SectionProgressStore;
  pins: MapPin[];
  onSelectPin: (slug: string) => void;
}) {
  const group = useRef<Group>(null);
  const pinGroup = useRef<Group>(null);
  const reveal = useRef(0);
  const materials = useRef<Material[]>([]);
  const provinces = useMemo(() => buildProvinceGeometries(), []);

  useEffect(
    () => () => {
      for (const province of provinces) {
        province.geometry.dispose();
        province.edges.dispose();
      }
    },
    [provinces],
  );

  useFrame((state) => {
    const { mapReveal } = deriveSceneState(progress.values);
    reveal.current = mapReveal;
    if (!group.current) return;
    group.current.visible = mapReveal > 0.005;
    group.current.position.y = -0.6 + mapReveal * 0.85;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.06;
    group.current.scale.setScalar(0.85 + mapReveal * 0.15);
    if (pinGroup.current) pinGroup.current.visible = mapReveal > 0.45;
    for (const material of materials.current) {
      material.opacity = mapReveal * (material.userData.baseOpacity ?? 1);
    }
  });

  const register = (material: Material | null, baseOpacity = 1) => {
    if (!material || materials.current.includes(material)) return;
    material.userData.baseOpacity = baseOpacity;
    materials.current.push(material);
  };

  return (
    <group ref={group} position={MAP_ORIGIN} visible={false}>
      {provinces.map((province) => (
        <group key={province.key}>
          <mesh geometry={province.geometry}>
            <meshStandardMaterial
              ref={(material: MeshStandardMaterial | null) =>
                register(material, 0.92)
              }
              color={province.color}
              emissive="#0b6b5a"
              emissiveIntensity={0.35}
              roughness={0.55}
              transparent
            />
          </mesh>
          <lineSegments geometry={province.edges}>
            <lineBasicMaterial
              ref={(material: LineBasicMaterial | null) => register(material)}
              color="#6ff3d6"
              transparent
              toneMapped={false}
            />
          </lineSegments>
        </group>
      ))}
      <group ref={pinGroup}>
        {pins.map((pin) => (
          <Pin
            key={pin.slug}
            pin={pin}
            revealRef={reveal}
            onSelect={onSelectPin}
          />
        ))}
      </group>
    </group>
  );
}
