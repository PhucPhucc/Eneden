"use client";

import { useEffect, useRef } from "react";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";

const fragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform vec2 uCover;
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 delta = uv - uMouse;
    float dist = length(delta);
    vec2 dir = delta / max(dist, 1e-4);
    float ripple = sin(dist * 34.0 - uTime * 5.0) * exp(-dist * 5.0);
    uv += dir * ripple * 0.018 * uStrength;
    uv += (uMouse - 0.5) * 0.02 * uStrength;

    vec2 cover = (uv - 0.5) * uCover + 0.5;
    float split = 0.006 * uStrength * exp(-dist * 3.0);
    float r = texture2D(uTexture, cover + dir * split).r;
    float g = texture2D(uTexture, cover).g;
    float b = texture2D(uTexture, cover - dir * split).b;
    gl_FragColor = vec4(r, g, b, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * WebGL ripple + RGB-split overlay for a hovered image. Mounted only while a
 * card is hovered so at most one extra WebGL context exists at a time. The
 * plain <img> underneath stays as the fallback (e.g. if CORS blocks the
 * texture).
 */
export function DistortImage({
  src,
  active,
  onSettled,
}: {
  src: string;
  active: boolean;
  onSettled: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const settledRef = useRef(onSettled);

  useEffect(() => {
    activeRef.current = active;
    settledRef.current = onSettled;
  }, [active, onSettled]);

  useEffect(() => {
    const host = container.current;
    if (!host) return;

    const renderer = new WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.domElement.className =
      "size-full opacity-0 transition-opacity duration-300";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mouse = new Vector2(0.5, 0.5);
    const target = new Vector2(0.5, 0.5);
    const material = new ShaderMaterial({
      uniforms: {
        uTexture: { value: null },
        uMouse: { value: mouse },
        uCover: { value: new Vector2(1, 1) },
        uTime: { value: 0 },
        uStrength: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader,
    });
    const geometry = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geometry, material));

    let texture: Texture | null = null;
    let frame = 0;
    let disposed = false;

    function resize() {
      if (!host) return;
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      const image = texture?.image as HTMLImageElement | undefined;
      if (!image?.width) return;
      const boxAspect = width / height;
      const imageAspect = image.width / image.height;
      material.uniforms.uCover.value.set(
        imageAspect > boxAspect ? boxAspect / imageAspect : 1,
        imageAspect > boxAspect ? 1 : imageAspect / boxAspect,
      );
    }

    function handleMove(event: PointerEvent) {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      target.set(
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height,
      );
    }

    let last = performance.now();
    function tick(now: number) {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const u = material.uniforms;
      u.uTime.value += delta;
      mouse.lerp(target, 1 - Math.exp(-delta * 8));
      const goal = activeRef.current ? 1 : 0;
      u.uStrength.value +=
        (goal - u.uStrength.value) * (1 - Math.exp(-delta * 6));
      renderer.render(scene, camera);
      if (!activeRef.current && u.uStrength.value < 0.01) {
        settledRef.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    const loader = new TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      src,
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = SRGBColorSpace;
        texture = loaded;
        material.uniforms.uTexture.value = loaded;
        resize();
        renderer.domElement.classList.replace("opacity-0", "opacity-100");
        frame = requestAnimationFrame(tick);
      },
      undefined,
      () => settledRef.current(),
    );

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener("pointermove", handleMove);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", handleMove);
      texture?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [src]);

  return <div ref={container} className="absolute inset-0" aria-hidden />;
}
