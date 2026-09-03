"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

const LazyAiChatbot = dynamic(
  () => import("./AiChatbot").then((module) => module.AiChatbot),
  { ssr: false },
);

export function ChatWidget() {
  const t = useTranslations("chatbot");
  const [shouldLoadChat, setShouldLoadChat] = useState(false);

  if (shouldLoadChat) {
    return <LazyAiChatbot initialOpen />;
  }

  return (
    <button
      type="button"
      onClick={() => setShouldLoadChat(true)}
      className="fixed bottom-4 right-4 z-50 flex size-24 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 focus:outline-none"
      aria-label={t("open")}
    >
      <Image
        src="https://res.cloudinary.com/qs1ntmt1/image/upload/v1783958313/mascot_thinking.png"
        alt="AI Mascot"
        fill
        sizes="96px"
        className="size-24 object-contain drop-shadow-xl"
      />
    </button>
  );
}
