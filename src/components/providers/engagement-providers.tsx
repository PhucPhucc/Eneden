"use client";

import dynamic from "next/dynamic";

import { AuthProvider } from "@/components/providers/auth-provider";
import { GamificationProvider } from "@/components/providers/gamification-provider";

const LazyUnlockFeedback = dynamic(
  () =>
    import("@/components/features/gamification/UnlockFeedback").then(
      (module) => module.UnlockFeedback,
    ),
  { ssr: false },
);

interface EngagementProvidersProps {
  children: React.ReactNode;
  /**
   * Off on the event pages. Unlocks earned there stay queued and show on
   * the next page that has the toasts.
   */
  unlockFeedback?: boolean;
  /** Full-screen games keep the bottom corners free for touch controls. */
  unlockPlacement?: "bottom" | "top";
}

export function EngagementProviders({
  children,
  unlockFeedback = true,
  unlockPlacement,
}: EngagementProvidersProps) {
  return (
    <AuthProvider>
      <GamificationProvider>
        {children}
        {unlockFeedback && <LazyUnlockFeedback placement={unlockPlacement} />}
      </GamificationProvider>
    </AuthProvider>
  );
}
