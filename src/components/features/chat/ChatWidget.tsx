"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { ChatLauncher } from "./ChatLauncher";

const LazyAiChatbot = dynamic(
  () => import("./AiChatbot").then((module) => module.AiChatbot),
  { ssr: false },
);

export function ChatWidget() {
  const [shouldLoadChat, setShouldLoadChat] = useState(false);

  if (shouldLoadChat) {
    return <LazyAiChatbot initialOpen />;
  }

  return <ChatLauncher onClick={() => setShouldLoadChat(true)} />;
}
