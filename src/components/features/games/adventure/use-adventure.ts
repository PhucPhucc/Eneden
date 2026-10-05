"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { GameCard } from "@/types/game";

export type AdventurePhase = "intro" | "banner" | "play" | "paused" | "end";

const BANNER_MS = 2200;
const CARD_SECONDS = 4.5;

/**
 * Phase machine shared by the adventure games: the stage banner hands over to
 * play after a moment, and leaving the window pauses (after `onBlur` releases
 * any held keys).
 */
export function useAdventurePhase(onBlur: () => void) {
  const [phase, setPhase] = useState<AdventurePhase>("intro");
  const blurRef = useRef(onBlur);
  useEffect(() => {
    blurRef.current = onBlur;
  }, [onBlur]);

  useEffect(() => {
    if (phase !== "banner") return;
    const timer = window.setTimeout(() => setPhase("play"), BANNER_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const blur = () => {
      blurRef.current();
      setPhase((p) => (p === "play" ? "paused" : p));
    };
    window.addEventListener("blur", blur);
    return () => window.removeEventListener("blur", blur);
  }, []);

  const togglePause = useCallback(
    () =>
      setPhase((p) => (p === "play" ? "paused" : p === "paused" ? "play" : p)),
    [],
  );

  return { phase, setPhase, togglePause };
}

/**
 * Fact cards unlocked during play. Each card shows for a few seconds and the
 * rest wait their turn, so none is replaced before it can be read. Call
 * `tick(dt)` from the frame loop.
 */
export function useAdventureCards(cards: GameCard[], onUnlock: () => void) {
  const [card, setCard] = useState<GameCard | null>(null);
  const [collected, setCollected] = useState<string[]>([]);
  const collectedRef = useRef<string[]>([]);
  const shown = useRef<GameCard | null>(null);
  const queue = useRef<GameCard[]>([]);
  const timer = useRef(0);
  const unlockRef = useRef(onUnlock);
  useEffect(() => {
    unlockRef.current = onUnlock;
  }, [onUnlock]);

  const show = useCallback((next: GameCard | null) => {
    shown.current = next;
    setCard(next);
    if (next) timer.current = CARD_SECONDS;
  }, []);

  const unlock = useCallback(
    (found: GameCard | undefined) => {
      if (!found || collectedRef.current.includes(found.id)) return;
      collectedRef.current = [...collectedRef.current, found.id];
      setCollected(collectedRef.current);
      unlockRef.current();
      if (timer.current > 0) queue.current.push(found);
      else show(found);
    },
    [show],
  );

  const unlockTrigger = useCallback(
    (trigger: string) => unlock(cards.find((c) => c.trigger === trigger)),
    [cards, unlock],
  );
  const unlockCard = useCallback(
    (id: string | undefined) => id && unlock(cards.find((c) => c.id === id)),
    [cards, unlock],
  );

  const tick = useCallback(
    (dt: number) => {
      timer.current -= dt;
      if (timer.current <= 0 && shown.current)
        show(queue.current.shift() ?? null);
    },
    [show],
  );

  const reset = useCallback(() => {
    collectedRef.current = [];
    queue.current = [];
    timer.current = 0;
    setCollected([]);
    show(null);
  }, [show]);

  return { card, collected, unlockTrigger, unlockCard, tick, reset };
}
