"use client";

import {
  CherryIcon,
  DropletIcon,
  HandHeartIcon,
  type LucideIcon,
  MapPinIcon,
  MessageCircleQuestionIcon,
  RulerIcon,
  ShieldAlertIcon,
  TreesIcon,
} from "lucide-react";

import { type ChatTopic } from "@/lib/bus-trip-chat";
import { cn } from "@/lib/utils";

import { TripLeaf } from "./trip-art";

const TOPIC_ICON: Record<ChatTopic, LucideIcon> = {
  size: RulerIcon,
  blood: DropletIcon,
  food: CherryIcon,
  place: MapPinIcon,
  forest: TreesIcon,
  danger: ShieldAlertIcon,
  help: HandHeartIcon,
  other: MessageCircleQuestionIcon,
};

/** Answers to these hold what stage 2 (province) and stage 3 (food) ask for. */
const KEY_TOPICS: ReadonlySet<ChatTopic> = new Set(["place", "food"]);

export function SuggestedQuestionChip({
  text,
  topic,
  keyLabel,
  disabled,
  onClick,
}: {
  text: string;
  topic: ChatTopic;
  /** Badge for the questions whose answers the later stages need. */
  keyLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = TOPIC_ICON[topic];
  const key = KEY_TOPICS.has(topic);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border-[1.5px] border-trip-forest bg-trip-card py-1.5 pr-3.5 pl-1.5 text-left text-[13px] leading-snug font-semibold text-trip-forest sm:min-h-11 sm:py-2 sm:pr-4 sm:pl-2 sm:text-sm transition duration-200 hover:bg-trip-mint focus-visible:ring-4 focus-visible:ring-trip-leaf/35 focus-visible:outline-none active:scale-[0.97] disabled:cursor-wait disabled:opacity-55 disabled:active:scale-100",
        key &&
          "border-2 border-trip-amber bg-trip-ticket-light hover:bg-trip-ticket",
      )}
    >
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full bg-trip-mint",
          key && "bg-trip-sun",
        )}
      >
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="min-w-0">
        {text}
        {key && (
          <span className="ml-1.5 inline-block rounded-full bg-trip-rust px-2 py-0.5 align-middle text-[11px] leading-none font-bold tracking-wide text-trip-card uppercase">
            {keyLabel}
          </span>
        )}
      </span>
    </button>
  );
}

/** The questions not yet asked, as chips under the chat. */
export function SuggestedQuestions({
  title,
  keyLabel,
  questions,
  disabled,
  onAsk,
}: {
  title: string;
  keyLabel: string;
  questions: readonly { id: string; text: string; topic: ChatTopic }[];
  disabled: boolean;
  onAsk: (id: string) => void;
}) {
  return (
    // Capped so a long list of questions scrolls here instead of pushing
    // the whole chat off a small phone.
    <div className="max-h-[42%] shrink-0 overflow-y-auto overscroll-contain border-t border-trip-earth/10 bg-trip-card px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pt-3">
      <p className="mb-2 flex items-center gap-1.5 px-1 font-trip-display text-[15px] font-bold text-trip-green sm:mb-2.5 sm:text-base">
        <TripLeaf className="size-4" />
        {title}
      </p>
      <ul className="flex flex-wrap gap-2">
        {questions.map((question) => (
          <li key={question.id} className="max-w-full">
            <SuggestedQuestionChip
              text={question.text}
              topic={question.topic}
              keyLabel={keyLabel}
              disabled={disabled}
              onClick={() => onAsk(question.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
