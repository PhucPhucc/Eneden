"use client";

import { PauseIcon, Volume2Icon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";

import { askedEntries, openQuestions, typingDelay } from "@/lib/bus-trip";
import { type ChatHighlightTerm, chatTopic } from "@/lib/bus-trip-chat";
import { localize } from "@/lib/locale-text";
import type { Animal } from "@/types/animal";
import type { BusTripChatEntry, BusTripSpecies } from "@/types/bus-trip";

import { chatHighlightTerms } from "./bus-trip-labels";
import {
  ChatAvatar,
  ChatMessage,
  HighlightedText,
  HighlightMark,
  TypingMessage,
} from "./ChatMessage";
import { ChatStationBackdrop } from "./ChatStationBackdrop";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { TripLeaf } from "./trip-art";

interface ChatProps {
  animal: Animal;
  species: BusTripSpecies;
  asked: readonly string[];
  locale: string;
}

const avatarOf = (animal: Animal, species: BusTripSpecies) =>
  species.sprites.avatar ?? species.sprites.standing ?? animal.heroImage;

// The Vietnamese wording is the reference; English only when it says nothing.
const topicOf = (entry: BusTripChatEntry) => {
  const topic = chatTopic(entry.questionVi);
  return topic === "other" ? chatTopic(entry.questionEn) : topic;
};

/** The answered questions as bubbles; also shown read-only at the bus stop. */
export function ChatTranscript({ animal, species, asked, locale }: ChatProps) {
  const t = useTranslations("busTrip.ticket");
  const avatar = avatarOf(animal, species);
  const terms = chatHighlightTerms(animal, species, locale);
  return (
    <>
      <ChatMessage from="animal" avatar={avatar}>
        <HighlightedText
          text={localize(species, "greeting", locale)}
          terms={terms}
        />
      </ChatMessage>
      {askedEntries(species.chat, asked).map((entry) => (
        <ChatPair
          key={entry.id}
          avatar={avatar}
          terms={terms}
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
  terms,
  you,
  question,
  answer,
}: {
  avatar: string;
  terms: readonly ChatHighlightTerm[];
  you: string;
  question: string;
  answer: string;
}) {
  return (
    <>
      <ChatMessage from="player" label={you}>
        {question}
      </ChatMessage>
      <ChatMessage from="animal" avatar={avatar}>
        <HighlightedText text={answer} terms={terms} />
      </ChatMessage>
    </>
  );
}

/** Who the player is talking to: avatar with an online dot, name and status. */
export function AnimalChatHeader({
  name,
  avatar,
  status,
  action,
}: {
  name: string;
  avatar: string;
  status: string;
  action?: ReactNode;
}) {
  return (
    <header className="relative flex shrink-0 items-center gap-3 overflow-hidden border-b border-trip-earth/10 bg-trip-card px-4 py-2.5 sm:py-3">
      <TripLeaf className="pointer-events-none absolute -top-2 right-16 size-8 rotate-[160deg] opacity-15" />
      <TripLeaf
        tone="forest"
        className="pointer-events-none absolute right-24 -bottom-3 size-6 rotate-[80deg] opacity-10"
      />
      <span className="relative shrink-0">
        <ChatAvatar src={avatar} size="md" />
        <span
          aria-hidden
          className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-trip-card bg-trip-leaf"
        >
          <span className="absolute inset-0 rounded-full bg-trip-leaf motion-safe:animate-trip-pulse" />
        </span>
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate font-trip-display text-lg leading-tight font-bold text-trip-earth">
          {name}
        </span>
        <span className="mt-0.5 block text-xs font-medium text-trip-muted">
          {status}
        </span>
      </span>
      {action}
    </header>
  );
}

/**
 * The message log: takes whatever height the chat has left and scrolls on
 * its own (never the page) over the faded station scene.
 */
export function ChatConversation({
  logRef,
  children,
}: {
  logRef: Ref<HTMLOListElement>;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-trip-sand">
      <ChatStationBackdrop />
      <ol
        ref={logRef}
        aria-live="polite"
        // Never squeezed below a bubble or two by the question chips.
        className="relative flex min-h-28 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-3 py-4"
      >
        {children}
      </ol>
    </div>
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
  const reduced = useReducedMotion();
  const name = localize(animal, "name", locale);
  const avatar = avatarOf(animal, species);
  const greeting = localize(species, "greeting", locale);
  const terms = chatHighlightTerms(animal, species, locale);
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
      element.scrollTo({
        top: element.scrollHeight,
        behavior: reduced ? "auto" : "smooth",
      });
  }, [greeted, pending, asked.length, reduced]);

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
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-[1.5px] border-trip-earth/70 bg-trip-card font-trip shadow-trip-soft"
    >
      <AnimalChatHeader
        name={name}
        avatar={avatar}
        status={t("status")}
        action={animal.soundscapeUrl && <Listen src={animal.soundscapeUrl} />}
      />
      <RememberHint />

      <ChatConversation logRef={log}>
        {greeted ? (
          <ChatMessage from="animal" avatar={avatar}>
            <HighlightedText text={greeting} terms={terms} />
          </ChatMessage>
        ) : (
          <TypingMessage avatar={avatar} label={t("typing", { name })} />
        )}
        {askedEntries(species.chat, asked).map((entry) => (
          <ChatPair
            key={entry.id}
            avatar={avatar}
            terms={terms}
            you={t("you")}
            question={localize(entry, "question", locale)}
            answer={localize(entry, "answer", locale)}
          />
        ))}
        {pendingEntry && (
          <>
            <ChatMessage from="player" label={t("you")}>
              {localize(pendingEntry, "question", locale)}
            </ChatMessage>
            <TypingMessage avatar={avatar} label={t("typing", { name })} />
          </>
        )}
        {done && (
          <ChatMessage from="animal" avatar={avatar}>
            {t("closing")}
          </ChatMessage>
        )}
      </ChatConversation>

      {greeted && !done && (
        <SuggestedQuestions
          title={t("ask", { name })}
          keyLabel={t("keyQuestion")}
          questions={open.map((entry) => ({
            id: entry.id,
            text: localize(entry, "question", locale),
            topic: topicOf(entry),
          }))}
          disabled={pending !== null}
          onAsk={ask}
        />
      )}
    </section>
  );
}

/** Tells the player what the marks mean and which stage needs them. */
function RememberHint() {
  const t = useTranslations("busTrip.ticket");
  return (
    <p className="shrink-0 border-b border-trip-earth/10 bg-trip-ticket-light px-4 py-2 text-[13px] leading-snug font-medium text-trip-earth sm:py-2.5 sm:text-sm sm:leading-relaxed">
      {t.rich("remember", {
        place: (chunks) => <HighlightMark kind="place">{chunks}</HighlightMark>,
        food: (chunks) => <HighlightMark kind="food">{chunks}</HighlightMark>,
      })}
    </p>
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
        className="relative grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-trip-green bg-trip-card text-trip-green transition duration-200 hover:bg-trip-mint focus-visible:ring-4 focus-visible:ring-trip-leaf/35 focus-visible:outline-none active:scale-95"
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
