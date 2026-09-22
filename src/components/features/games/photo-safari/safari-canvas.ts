import type { Locale } from "@/i18n/config";
import {
  birdRect,
  boundCamera,
  type Camera,
  clamp,
  createBirds,
  distance,
  evaluateShot,
  fitScale,
  frameRect,
  isSafariComplete,
  recordShot,
  type ShotStatus,
  tickBirds,
  type Viewport,
  worldToScreen,
  zoomCamera,
} from "@/lib/photo-safari";
import type { PhotoSafariConfig, Point, SafariFact } from "@/types/game";

export interface SafariPhoto {
  birdId: string;
  imageUrl: string;
  fact: SafariFact;
}
interface Callbacks {
  onStatus: (status: ShotStatus) => void;
  onPhoto: (photo: SafariPhoto, complete: boolean) => void;
  onError: () => void;
}
export async function loadSafariImages(
  config: PhotoSafariConfig,
): Promise<[HTMLImageElement, HTMLImageElement]> {
  const load = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      const timeout = window.setTimeout(() => {
        image.src = "";
        reject(new Error("Image timeout"));
      }, 20000);
      image.onload = () => {
        clearTimeout(timeout);
        resolve(image);
      };
      image.onerror = () => {
        clearTimeout(timeout);
        reject(new Error("Image load failed"));
      };
      image.src = url;
    });
  const images = await Promise.all([
    load(config.backgroundUrl),
    load(config.spriteUrl),
  ]);
  for (const frame of config.frames)
    if (
      frame.x + frame.width > images[1].naturalWidth ||
      frame.y + frame.height > images[1].naturalHeight
    )
      throw new Error("Atlas frame outside image");
  // Verify that the real remote assets permit pixel export before starting a round.
  const test = document.createElement("canvas");
  test.width = 1;
  test.height = 1;
  const ctx = test.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  for (const image of images) ctx.drawImage(image, 0, 0, 1, 1);
  test.toDataURL();
  return images as [HTMLImageElement, HTMLImageElement];
}

/** Owns fast ephemeral state; React only receives status changes and successful photos. */
export class SafariCanvas {
  private viewport: Viewport = { width: 1, height: 1 };
  private camera: Camera;
  private birds;
  private aim: Point = { x: 0, y: 0 };
  private pointerInside = false;
  private touch = false;
  private pointers = new Map<number, Point>();
  private start: Point | null = null;
  private dragged = false;
  private paused = true;
  private raf = 0;
  private lastTime = 0;
  private clock = 0;
  private status: ShotStatus = "search";
  private dpr = 1;
  private observer: ResizeObserver;
  private listeners = new AbortController();
  private ctx: CanvasRenderingContext2D;

  constructor(
    private canvas: HTMLCanvasElement,
    private config: PhotoSafariConfig,
    private images: [HTMLImageElement, HTMLImageElement],
    private locale: Locale,
    private callbacks: Callbacks,
    private reducedMotion: boolean,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    this.ctx = ctx;
    this.camera = { x: config.width / 2, y: config.height / 2, zoom: 1 };
    this.birds = createBirds(config);
    this.touch = matchMedia("(pointer: coarse)").matches;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    const opts = { signal: this.listeners.signal };
    canvas.addEventListener("pointerdown", this.pointerDown, opts);
    canvas.addEventListener("pointermove", this.pointerMove, opts);
    canvas.addEventListener("pointerup", this.pointerUp, opts);
    canvas.addEventListener("pointercancel", this.pointerCancel, opts);
    canvas.addEventListener("lostpointercapture", this.pointerCancel, opts);
    canvas.addEventListener(
      "pointerleave",
      () => {
        if (!this.pointers.size) this.pointerInside = false;
      },
      opts,
    );
    canvas.addEventListener("wheel", this.wheel, { ...opts, passive: false });
    canvas.addEventListener("keydown", this.keyDown, opts);
    document.addEventListener(
      "visibilitychange",
      () => {
        this.lastTime = 0;
        this.pointers.clear();
      },
      opts,
    );
    this.resize();
    this.raf = requestAnimationFrame(this.loop);
  }
  setReducedMotion(value: boolean) {
    this.reducedMotion = value;
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    this.listeners.abort();
  }
  setPaused(value: boolean) {
    this.paused = value;
    this.lastTime = 0;
    this.pointers.clear();
    this.start = null;
  }
  reset() {
    this.birds = createBirds(this.config);
    this.camera = {
      x: this.config.width / 2,
      y: this.config.height / 2,
      zoom: 1,
    };
    this.clock = 0;
    this.status = "search";
    this.callbacks.onStatus("search");
    this.setPaused(false);
  }
  focus() {
    this.canvas.focus({ preventScroll: true });
  }
  zoom(factor: number) {
    if (this.paused) return;
    this.camera = zoomCamera(
      this.camera,
      factor,
      this.frameCenter(),
      this.viewport,
      this.config,
    );
  }
  private frameCenter() {
    return this.touch
      ? { x: this.viewport.width / 2, y: this.viewport.height / 2 }
      : this.aim;
  }
  private frame() {
    return frameRect(this.frameCenter(), this.viewport);
  }
  private resize() {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const old = this.viewport;
    this.viewport = { width: bounds.width, height: bounds.height };
    this.aim =
      old.width > 1
        ? {
            x: (this.aim.x / old.width) * bounds.width,
            y: (this.aim.y / old.height) * bounds.height,
          }
        : { x: bounds.width / 2, y: bounds.height / 2 };
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(bounds.width * this.dpr);
    this.canvas.height = Math.round(bounds.height * this.dpr);
    this.camera = boundCamera(this.camera, this.viewport, this.config);
  }
  private local(e: PointerEvent): Point {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  private pointerDown = (e: PointerEvent) => {
    if (this.paused || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    this.focus();
    this.touch = e.pointerType !== "mouse";
    this.pointerInside = true;
    const p = this.local(e);
    this.pointers.set(e.pointerId, p);
    this.canvas.setPointerCapture(e.pointerId);
    if (this.pointers.size === 1) {
      this.start = p;
      this.dragged = false;
    } else {
      this.dragged = true;
    }
    if (!this.touch) this.aim = p;
  };
  private pointerMove = (e: PointerEvent) => {
    if (this.paused) return;
    const p = this.local(e);
    this.pointerInside = true;
    if (e.pointerType === "mouse") {
      this.touch = false;
      this.aim = p;
    }
    const previous = this.pointers.get(e.pointerId);
    if (!previous) return;
    if (this.pointers.size >= 2) {
      const entries = [...this.pointers.entries()];
      const other = entries.find(([id]) => id !== e.pointerId)![1];
      const before = distance(previous, other),
        after = distance(p, other);
      const mid = {
        x: (previous.x + other.x) / 2,
        y: (previous.y + other.y) / 2,
      };
      if (before > 5)
        this.camera = zoomCamera(
          this.camera,
          after / before,
          mid,
          this.viewport,
          this.config,
        );
      this.pan((p.x - previous.x) / 2, (p.y - previous.y) / 2);
      this.dragged = true;
    } else {
      if (this.start && distance(this.start, p) > 6) this.dragged = true;
      if (this.dragged) this.pan(p.x - previous.x, p.y - previous.y);
    }
    this.pointers.set(e.pointerId, p);
  };
  private pointerUp = (e: PointerEvent) => {
    if (!this.pointers.has(e.pointerId)) return;
    const click = !this.dragged && !this.touch && this.pointers.size === 1;
    this.pointers.delete(e.pointerId);
    if (this.canvas.hasPointerCapture(e.pointerId))
      this.canvas.releasePointerCapture(e.pointerId);
    if (click) this.capture();
    if (!this.pointers.size) this.start = null;
  };
  private pointerCancel = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    this.dragged = true;
    this.start = null;
  };
  private pan(dx: number, dy: number) {
    const scale = fitScale(this.config, this.viewport) * this.camera.zoom;
    this.camera = boundCamera(
      {
        ...this.camera,
        x: this.camera.x - dx / scale,
        y: this.camera.y - dy / scale,
      },
      this.viewport,
      this.config,
    );
  }
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.paused) return;
    const units =
      e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.viewport.height : 1;
    const r = this.canvas.getBoundingClientRect();
    const anchor = { x: e.clientX - r.left, y: e.clientY - r.top };
    this.camera = zoomCamera(
      this.camera,
      Math.exp(-clamp(e.deltaY * units, -240, 240) * 0.002),
      anchor,
      this.viewport,
      this.config,
    );
  };
  private keyDown = (e: KeyboardEvent) => {
    if (this.paused) return;
    const key = e.key.toLowerCase();
    if (
      ![
        "arrowleft",
        "arrowright",
        "arrowup",
        "arrowdown",
        "w",
        "a",
        "s",
        "d",
        "+",
        "=",
        "-",
        "enter",
        " ",
      ].includes(key)
    )
      return;
    e.preventDefault();
    this.pointerInside = true;
    if (key === "+" || key === "=") this.zoom(1.15);
    else if (key === "-") this.zoom(1 / 1.15);
    else if (key === "enter" || key === " ") this.capture();
    else {
      const dx =
        key === "arrowleft" || key === "a"
          ? -28
          : key === "arrowright" || key === "d"
            ? 28
            : 0;
      const dy =
        key === "arrowup" || key === "w"
          ? -28
          : key === "arrowdown" || key === "s"
            ? 28
            : 0;
      if (e.shiftKey) {
        this.touch = false;
        this.aim = {
          x: clamp(this.aim.x + dx, 0, this.viewport.width),
          y: clamp(this.aim.y + dy, 0, this.viewport.height),
        };
      } else this.pan(-dx, -dy);
    }
  };
  capture() {
    if (this.paused || document.hidden) return;
    const frame = this.frame();
    const shot = evaluateShot(
      this.birds,
      this.config,
      this.camera,
      this.viewport,
      frame,
    );
    this.callbacks.onStatus(shot.status);
    if (shot.status !== "ready" || !shot.bird) return;
    try {
      this.drawScene();
      const photo = document.createElement("canvas");
      photo.width = Math.round(frame.width * this.dpr);
      photo.height = Math.round(frame.height * this.dpr);
      const context = photo.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(
        this.canvas,
        frame.x * this.dpr,
        frame.y * this.dpr,
        frame.width * this.dpr,
        frame.height * this.dpr,
        0,
        0,
        photo.width,
        photo.height,
      );
      const imageUrl = photo.toDataURL("image/webp", 0.9);
      if (!recordShot(this.birds, shot)) return;
      const definition = this.config.birds.find(
        (bird) => bird.id === shot.bird!.id,
      )!;
      const fact = this.config.facts.find((f) => f.id === definition.factId)!;
      this.setPaused(true);
      this.callbacks.onPhoto(
        { birdId: shot.bird.id, imageUrl, fact },
        isSafariComplete(this.birds),
      );
    } catch {
      this.setPaused(true);
      this.callbacks.onError();
    }
  }
  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden) {
      this.lastTime = 0;
      return;
    }
    const dt = this.lastTime ? Math.min((now - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = now;
    if (!this.paused) {
      this.clock += dt;
      // No invisible camera disturbance while the mouse is outside the game.
      const frame =
        this.touch ||
        this.pointerInside ||
        document.activeElement === this.canvas
          ? this.frame()
          : { x: -10000, y: -10000, width: 1, height: 1 };
      tickBirds(this.birds, this.config, this.camera, this.viewport, frame, dt);
      const shot = evaluateShot(
        this.birds,
        this.config,
        this.camera,
        this.viewport,
        frame,
      );
      if (shot.status !== this.status) {
        this.status = shot.status;
        this.callbacks.onStatus(shot.status);
      }
    }
    this.drawScene();
    this.drawOverlay();
  };
  private drawScene() {
    const ctx = this.ctx;
    const { width, height } = this.viewport;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#172d27";
    ctx.fillRect(0, 0, width, height);
    const origin = worldToScreen(
      { x: 0, y: 0 },
      this.camera,
      this.viewport,
      this.config,
    );
    const scale = fitScale(this.config, this.viewport) * this.camera.zoom;
    ctx.drawImage(
      this.images[0],
      origin.x,
      origin.y,
      this.config.width * scale,
      this.config.height * scale,
    );
    for (const bird of this.birds) {
      const p = worldToScreen(bird, this.camera, this.viewport, this.config);
      const w = this.config.birdWidth * scale,
        h = this.config.birdHeight * scale;
      if (p.x + h < 0 || p.y + h < 0 || p.x - h > width || p.y - h > height)
        continue;
      const index = this.reducedMotion
        ? 0
        : bird.mode === "fleeing"
          ? 3
          : bird.restTime > 0
            ? 2
            : Math.floor(this.clock * 4) % 2;
      const tile = this.config.frames[index];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(bird.angle);
      ctx.drawImage(
        this.images[1],
        tile.x,
        tile.y,
        tile.width,
        tile.height,
        -w / 2,
        -h / 2,
        w,
        h,
      );
      ctx.restore();
    }
  }
  private drawOverlay() {
    const ctx = this.ctx;
    // Habitat labels stay screen-sized and disappear when approaching a subject.
    if (this.camera.zoom < 2) {
      ctx.font = "600 12px sans-serif";
      ctx.textAlign = "center";
      for (const zone of this.config.zones) {
        const p = worldToScreen(
          { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 },
          this.camera,
          this.viewport,
          this.config,
        );
        const label = this.locale === "vi" ? zone.nameVi : zone.nameEn;
        const w = ctx.measureText(label).width + 24;
        ctx.fillStyle = "rgba(16,38,28,.72)";
        ctx.beginPath();
        ctx.roundRect(p.x - w / 2, p.y - 14, w, 28, 14);
        ctx.fill();
        ctx.fillStyle = "#fff7dc";
        ctx.fillText(label, p.x, p.y + 4);
      }
    }
    if (
      !this.touch &&
      !this.pointerInside &&
      document.activeElement !== this.canvas
    )
      return;
    const frame = this.frame();
    const shot = evaluateShot(
      this.birds,
      this.config,
      this.camera,
      this.viewport,
      frame,
    );
    if (shot.bird?.photographed) {
      const bounds = birdRect(
        shot.bird,
        this.config,
        this.camera,
        this.viewport,
      );
      ctx.font = "bold 18px sans-serif";
      ctx.fillStyle = "#bbf7d0";
      ctx.textAlign = "center";
      ctx.fillText("✓", bounds.x + bounds.width / 2, bounds.y - 8);
    }
    ctx.strokeStyle =
      shot.status === "ready"
        ? "#bbf7d0"
        : ["close", "scared"].includes(shot.status)
          ? "#fbbf24"
          : "#fff7dc";
    ctx.lineWidth = 2;
    ctx.strokeRect(frame.x, frame.y, frame.width, frame.height);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(frame.x + (frame.width * i) / 3, frame.y);
      ctx.lineTo(frame.x + (frame.width * i) / 3, frame.y + frame.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(frame.x, frame.y + (frame.height * i) / 3);
      ctx.lineTo(frame.x + frame.width, frame.y + (frame.height * i) / 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
