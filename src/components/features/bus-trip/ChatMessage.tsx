"use client";

import { CherryIcon, type LucideIcon, MapPinIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import Image from "@/components/ui/image";
import {
  type ChatHighlightKind,
  type ChatHighlightTerm,
  highlightSegments,
} from "@/lib/bus-trip-chat";
import { cn } from "@/lib/utils";

const BUBBLE =
  "max-w-[80%] rounded-[20px] px-4 py-2.5 text-[15px] leading-normal shadow-[0_1px_2px_rgb(73_48_31/0.08)]";
const ANIMAL_BUBBLE =
  "rounded-bl-md border border-trip-earth/10 bg-trip-card text-trip-earth";
const appear = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.24, ease: "easeOut" },
} as const;

/** Highlighter marks: sun for places (stage 2), lotus for foods (stage 3). */
export const HIGHLIGHT: Record<
  ChatHighlightKind,
  { icon: LucideIcon; mark: string }
> = {
  place: {
    icon: MapPinIcon,
    mark: "bg-trip-sun/70 text-trip-earth decoration-trip-amber",
  },
  food: {
    icon: CherryIcon,
    mark: "bg-trip-lotus/40 text-trip-earth decoration-trip-rust",
  },
};

/** A highlighted fact, with an icon so it does not rely on colour alone. */
export function HighlightMark({
  kind,
  children,
}: {
  kind: ChatHighlightKind;
  children: ReactNode;
}) {
  const { icon: Icon, mark } = HIGHLIGHT[kind];
  return (
    <mark
      className={cn(
        "rounded-md px-1 py-px font-bold underline decoration-2 underline-offset-2 box-decoration-clone",
        mark,
      )}
    >
      <Icon
        aria-hidden
        className="mr-0.5 inline size-3.5 -translate-y-px align-middle"
      />
      {children}
    </mark>
  );
}

/** Answer text with the places and foods the later stages need marked. */
export function HighlightedText({
  text,
  terms,
}: {
  text: string;
  terms: readonly ChatHighlightTerm[];
}) {
  return highlightSegments(text, terms).map((segment, index) =>
    segment.kind ? (
      <HighlightMark key={index} kind={segment.kind}>
        {segment.text}
      </HighlightMark>
    ) : (
      segment.text
    ),
  );
}

export function ChatAvatar({
  src,
  size = "sm",
}: {
  src: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-full border-[1.5px] border-trip-earth/20 bg-trip-mint",
        size === "md" ? "size-11" : "size-8",
      )}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes={size === "md" ? "44px" : "32px"}
        className="object-cover"
      />
    </span>
  );
}

/** One chat line: the animal on the left with its avatar, the player on the right. */
export function ChatMessage({
  from,
  avatar,
  label,
  children,
}:
  | { from: "animal"; avatar: string; label?: never; children: ReactNode }
  | { from: "player"; avatar?: never; label: string; children: ReactNode }) {
  if (from === "player")
    return (
      <motion.li {...appear} className="flex justify-end">
        <p
          className={cn(
            BUBBLE,
            "rounded-br-md border border-trip-leaf/25 bg-trip-mint font-medium text-trip-forest",
          )}
        >
          <span className="sr-only">{label}: </span>
          {children}
        </p>
      </motion.li>
    );
  return (
    <motion.li {...appear} className="flex items-end gap-2">
      <ChatAvatar src={avatar} />
      <div className={cn(BUBBLE, ANIMAL_BUBBLE)}>{children}</div>
    </motion.li>
  );
}

/** "…is typing": three bouncing dots in the animal's bubble. */
export function TypingMessage({
  avatar,
  label,
}: {
  avatar: string;
  label: string;
}) {
  return (
    <motion.li {...appear} className="flex items-end gap-2" role="status">
      <ChatAvatar src={avatar} />
      <span className={cn(BUBBLE, ANIMAL_BUBBLE, "flex gap-1.5 py-4")}>
        <span className="sr-only">{label}</span>
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            aria-hidden
            className="size-2 rounded-full bg-trip-leaf/60"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.15 }}
          />
        ))}
      </span>
    </motion.li>
  );
}
