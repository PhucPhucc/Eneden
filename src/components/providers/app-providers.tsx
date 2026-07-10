"use client";

import { AuthProvider } from "@/components/providers/auth-provider";
import { GamificationProvider } from "@/components/providers/gamification-provider";
import { QueryProvider } from "@/components/providers/query-provider";

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        <GamificationProvider>{children}</GamificationProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
