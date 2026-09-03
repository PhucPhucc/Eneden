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
}

export function EngagementProviders({ children }: EngagementProvidersProps) {
  return (
    <AuthProvider>
      <GamificationProvider>
        {children}
        <LazyUnlockFeedback />
      </GamificationProvider>
    </AuthProvider>
  );
}
