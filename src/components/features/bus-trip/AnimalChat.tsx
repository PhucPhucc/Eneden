"use client";

import { PauseIcon, Volume2Icon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import { INK_SHADOW } from "@/components/ui/journal";
import { askedEntries, openQuestions, typingDelay } from "@/lib/bus-trip";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { BusTripSpecies } from "@/types/bus-trip";

const BUBBLE = "max-w-[82%] rounded-3xl px-4 py-2.5 text-base leading-snug";
const appear = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.2 },
} as const;

function Avatar({ src, size = "sm" }: { src: string; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-full border-2 border-ink bg-paper-card",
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

function AnimalBubble({
  avatar,
  children,
}: {
  avatar: string;
  children: ReactNode;
}) {
  return (
    <motion.li {...appear} className="flex items-end gap-2">
      <Avatar src={avatar} />
      <div
        className={cn(
          BUBBLE,
          "rounded-bl-md border-2 border-ink/15 bg-paper-card text-ink",
        )}
      >
        {children}
      </div>
    </motion.li>
  );
}

function PlayerBubble({ label, text }: { label: string; text: string }) {
  return (
    <motion.li {...appear} className="flex justify-end">
      <p
        className={cn(
          BUBBLE,
          "rounded-br-md bg-primary text-primary-foreground",
        )}
      >
        <span className="sr-only">{label}: </span>
        {text}
      </p>
    </motion.li>
  );
}

function TypingBubble({ avatar, label }: { avatar: string; label: string }) {
  return (
    <motion.li {...appear} className="flex items-end gap-2" role="status">
      <Avatar src={avatar} />
      <span
        className={cn(
          BUBBLE,
          "flex gap-1 rounded-bl-md border-2 border-ink/15 bg-paper-card py-4",
        )}
      >
        <span className="sr-only">{label}</span>
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            aria-hidden
            className="size-2 rounded-full bg-ink/50"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.15 }}
          />
        ))}
      </span>
    </motion.li>
  );
}

interface ChatProps {
  animal: Animal;
  species: BusTripSpecies;
  asked: readonly string[];
  locale: string;
}

const avatarOf = (animal: Animal, species: BusTripSpecies) =>
  species.sprites.standing ?? animal.heroImage;

/** The answered questions as bubbles; also shown read-only at the bus stop. */
export function ChatTranscript({ animal, species, asked, locale }: ChatProps) {
  const t = useTranslations("busTrip.ticket");
  const avatar = avatarOf(animal, species);
  return (
    <>
      <AnimalBubble avatar={avatar}>
        {localize(species, "greeting", locale)}
      </AnimalBubble>
      {askedEntries(species.chat, asked).map((entry) => (
        <ChatPair
          key={entry.id}
          avatar={avatar}
          you={t("you")}
          question={localize(entry, "question", locale)}
          answer={localize(entry, "answer", locale)}
        />
      ))}
    </>
  );
}

function ChatPair({
  avatar,
  you,
  question,
  answer,
}: {
  avatar: string;
  you: string;
  question: string;
  answer: string;
}) {
  return (
    <>
      <PlayerBubble label={you} text={question} />
      <AnimalBubble avatar={avatar}>{answer}</AnimalBubble>
    </>
  );
}

/**
 * Stage 1 chat, Messenger style: the animal greets the player, who taps the
 * questions; each answer arrives after a short "typing" pause. Answered ids
 * go to `onAsk` so a reload keeps the conversation.
 */
export function AnimalChat({
  animal,
  species,
  asked,
  locale,
  onAsk,
}: ChatProps & { onAsk: (asked: string[]) => void }) {
  const t = useTranslations("busTrip.ticket");
  const name = localize(animal, "name", locale);
  const avatar = avatarOf(animal, species);
  const greeting = localize(species, "greeting", locale);
  const [greeted, setGreeted] = useState(asked.length > 0);
  const [pending, setPending] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const log = useRef<HTMLOListElement>(null);
  const open = openQuestions(species.chat, asked);
  const pendingEntry = species.chat.find((entry) => entry.id === pending);
  const done = open.length === 0;

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (greeted) return;
    timer.current = window.setTimeout(
      () => setGreeted(true),
      typingDelay(greeting),
    );
    return () => window.clearTimeout(timer.current);
  }, [greeted, greeting]);
  // Keep the newest bubble in view inside the chat window.
  useEffect(() => {
    const element = log.current;
    if (element)
      element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [greeted, pending, asked.length]);

  const ask = (id: string) => {
    const entry = species.chat.find((item) => item.id === id);
    if (!entry || pending) return;
    setPending(id);
    timer.current = window.setTimeout(
      () => {
        setPending(null);
        onAsk([...asked, id]);
      },
      typingDelay(localize(entry, "answer", locale)),
    );
  };

  return (
    <section
      aria-label={t("chatLabel", { name })}
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl border-2 border-ink bg-paper",
        INK_SHADOW.md,
      )}
    >
      <header className="flex items-center gap-3 border-b-2 border-ink/10 bg-paper-card px-4 py-3">
        <span className="relative shrink-0">
          <Avatar src={avatar} size="md" />
          <span
            aria-hidden
            className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-paper-card bg-primary"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{name}</span>
          <span className="block text-xs text-ink/70">{t("status")}</span>
        </span>
        {animal.soundscapeUrl && <Listen src={animal.soundscapeUrl} />}
      </header>

      <ol
        ref={log}
        aria-live="polite"
        className="relative flex max-h-[55svh] min-h-64 flex-col gap-3 overflow-y-auto px-3 py-4"
      >
        {greeted ? (
          <AnimalBubble avatar={avatar}>{greeting}</AnimalBubble>
        ) : (
          <TypingBubble avatar={avatar} label={t("typing", { name })} />
        )}
        {askedEntries(species.chat, asked).map((entry) => (
          <ChatPair
            key={entry.id}
            avatar={avatar}
            you={t("you")}
            question={localize(entry, "question", locale)}
            answer={localize(entry, "answer", locale)}
          />
        ))}
        {pendingEntry && (
          <>
            <PlayerBubble
              label={t("you")}
              text={localize(pendingEntry, "question", locale)}
            />
            <TypingBubble avatar={avatar} label={t("typing", { name })} />
          </>
        )}
        {done && <AnimalBubble avatar={avatar}>{t("closing")}</AnimalBubble>}
      </ol>

      {greeted && !done && (
        <div className="border-t-2 border-ink/10 bg-paper-card px-3 py-3">
          <p className="mb-2 text-xs font-semibold text-ink/70">
            {t("ask", { name })}
          </p>
          <div className="flex flex-wrap gap-2">
            {open.map((entry) => (
              <button
                key={entry.id}
                type="button"
                disabled={pending !== null}
                onClick={() => ask(entry.id)}
                className="min-h-11 rounded-full border-2 border-primary bg-paper px-4 py-2 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              >
                {localize(entry, "question", locale)}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function Listen({ src }: { src: string }) {
  const t = useTranslations("busTrip.ticket");
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-pressed={playing}
        aria-label={playing ? t("stopListening") : t("listen")}
        onClick={() => {
          const element = audio.current;
          if (!element) return;
          if (element.paused) void element.play();
          else element.pause();
        }}
        className="grid size-11 place-items-center rounded-full border-2 border-ink bg-paper hover:bg-tape/50"
      >
        {playing ? (
          <PauseIcon aria-hidden className="size-5" />
        ) : (
          <Volume2Icon aria-hidden className="size-5" />
        )}
      </button>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </>
  );
}
