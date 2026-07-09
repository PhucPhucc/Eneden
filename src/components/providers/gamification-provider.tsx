"use client";

import { useEffect, useRef } from "react";

import { normalizeUserProgress } from "@/lib/gamification";
import {
  mergeAndSaveUserProgress,
  saveUserProgress,
} from "@/lib/user-progress-sync";
import { useUserStore } from "@/store/userStore";
import type { UserGamificationProgress } from "@/types/gamification";

import { useAuth } from "./auth-provider";

interface GamificationProviderProps {
  children: React.ReactNode;
}

const getProgressSnapshot = (): UserGamificationProgress => {
  const state = useUserStore.getState();

  return normalizeUserProgress({
    stamps: state.stamps,
    achievements: state.achievements,
    discountCodes: state.discountCodes,
    trackedActions: state.trackedActions,
  });
};

const serializeProgressSnapshot = (
  progress: UserGamificationProgress,
): string => JSON.stringify(normalizeUserProgress(progress));

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Failed to sync Passport progress";

export function GamificationProvider({ children }: GamificationProviderProps) {
  const { user, isConfigured } = useAuth();
  const lastSavedSnapshotRef = useRef<string | null>(null);
  const pendingSnapshotRef = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    let unsubscribe: (() => void) | undefined;

    const resetTracking = () => {
      lastSavedSnapshotRef.current = null;
      pendingSnapshotRef.current = null;
    };

    if (!isConfigured || !user) {
      useUserStore.getState().setSyncStatus("idle");
      resetTracking();
      return () => {
        isCancelled = true;
        unsubscribe?.();
      };
    }

    const syncOnLogin = async () => {
      useUserStore.getState().setSyncStatus("syncing");

      try {
        const mergedProgress = await mergeAndSaveUserProgress(
          user,
          getProgressSnapshot(),
        );

        if (isCancelled) {
          return;
        }

        useUserStore.getState().replaceProgress(mergedProgress);
        useUserStore.getState().trackPassportSynced();

        const postSyncProgress = getProgressSnapshot();
        const serializedPostSyncProgress =
          serializeProgressSnapshot(postSyncProgress);

        await saveUserProgress(user, postSyncProgress);

        if (isCancelled) {
          return;
        }

        lastSavedSnapshotRef.current = serializedPostSyncProgress;
        pendingSnapshotRef.current = null;
        useUserStore.getState().setSyncStatus("synced");

        unsubscribe = useUserStore.subscribe((state) => {
          const progress = normalizeUserProgress({
            stamps: state.stamps,
            achievements: state.achievements,
            discountCodes: state.discountCodes,
            trackedActions: state.trackedActions,
          });
          const serializedProgress = serializeProgressSnapshot(progress);

          if (
            serializedProgress === lastSavedSnapshotRef.current ||
            serializedProgress === pendingSnapshotRef.current
          ) {
            return;
          }

          pendingSnapshotRef.current = serializedProgress;

          void saveUserProgress(user, progress)
            .then(() => {
              if (isCancelled) {
                return;
              }

              lastSavedSnapshotRef.current = serializedProgress;
              pendingSnapshotRef.current = null;
              useUserStore.getState().setSyncStatus("synced");
            })
            .catch((error: unknown) => {
              if (isCancelled) {
                return;
              }

              pendingSnapshotRef.current = null;
              useUserStore
                .getState()
                .setSyncStatus("error", getErrorMessage(error));
            });
        });
      } catch (error) {
        if (isCancelled) {
          return;
        }

        resetTracking();
        useUserStore.getState().setSyncStatus("error", getErrorMessage(error));
      }
    };

    void syncOnLogin();

    return () => {
      isCancelled = true;
      unsubscribe?.();
    };
  }, [isConfigured, user]);

  return children;
}
