"use client";

import { type RefObject, useEffect, useRef } from "react";

type Frame = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dt: number,
) => void;

/**
 * While paused (menus, results) nothing moves, so the scene only needs an
 * occasional redraw, e.g. once a late image has loaded.
 */
const IDLE_REDRAW_MS = 250;

/**
 * Sizes the canvas to its box (DPR capped) and draws every animation frame
 * while `running`, a few times a second otherwise.
 */
function startCanvasLoop(
  element: HTMLCanvasElement,
  frame: () => Frame,
  running: boolean,
) {
  const ctx = element.getContext("2d");
  if (!ctx) return () => {};
  let raf = 0;
  let last = performance.now();
  let lastDraw = -Infinity;
  let width = 0;
  let height = 0;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const box = element.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width * ratio));
    height = Math.max(1, Math.round(box.height * ratio));
    element.width = width;
    element.height = height;
    // Resizing clears the canvas, so redraw on the next frame even if paused.
    lastDraw = -Infinity;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    raf = requestAnimationFrame(loop);
    // Hidden tabs skip simulation entirely, so nothing happens off-screen.
    if (document.hidden) return;
    if (!running && now - lastDraw < IDLE_REDRAW_MS) return;
    lastDraw = now;
    frame()(ctx, width, height, running ? dt : 0);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
  };
}

/** Runs `frame` each animation frame; `dt` is 0 unless `running`. */
export function useGameCanvas(
  canvas: RefObject<HTMLCanvasElement | null>,
  running: boolean,
  frame: Frame,
) {
  const frameRef = useRef(frame);
  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);
  useEffect(() => {
    if (!canvas.current) return;
    return startCanvasLoop(canvas.current, () => frameRef.current, running);
  }, [canvas, running]);
}
