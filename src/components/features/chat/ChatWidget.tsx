"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { ChatMascot } from "./ChatMascot";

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
    <div className="fixed bottom-4 right-4 z-50">
      <ChatMascot
        className="drop-shadow-xl transition-transform hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        label={t("open")}
        onActivate={() => setShouldLoadChat(true)}
        size={96}
      />
    </div>
  );
}
