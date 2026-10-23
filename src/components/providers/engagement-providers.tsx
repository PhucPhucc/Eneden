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
}

export function EngagementProviders({
  children,
  unlockFeedback = true,
}: EngagementProvidersProps) {
  return (
    <AuthProvider>
      <GamificationProvider>
        {children}
        {unlockFeedback && <LazyUnlockFeedback />}
      </GamificationProvider>
    </AuthProvider>
  );
}
