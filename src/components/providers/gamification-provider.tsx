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

    const saveSnapshot = async (
      snapshot: UserGamificationProgress,
      serializedSnapshot: string,
    ) => {
      pendingSnapshotRef.current = serializedSnapshot;
      await saveUserProgress(user, snapshot);

      if (isCancelled) {
        return;
      }

      lastSavedSnapshotRef.current = serializedSnapshot;
      pendingSnapshotRef.current = null;
      useUserStore.getState().setSyncStatus("synced");
    };

    const subscribeToLocalChanges = () =>
      useUserStore.subscribe((state) => {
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

        void saveSnapshot(progress, serializedProgress).catch(
          (error: unknown) => {
            if (isCancelled) {
              return;
            }

            pendingSnapshotRef.current = null;
            useUserStore
              .getState()
              .setSyncStatus("error", getErrorMessage(error));
          },
        );
      });

    const syncOnLogin = async () => {
      useUserStore.getState().setSyncStatus("syncing");

      try {
        const { progress } = await mergeAndSaveUserProgress(
          user,
          getProgressSnapshot(),
        );

        if (isCancelled) {
          return;
        }

        useUserStore.getState().replaceProgress(progress);
        useUserStore.getState().trackPassportSynced();

        const postSyncProgress = getProgressSnapshot();
        const serializedPostSyncProgress =
          serializeProgressSnapshot(postSyncProgress);

        await saveSnapshot(postSyncProgress, serializedPostSyncProgress);

        if (isCancelled) {
          return;
        }

        unsubscribe = subscribeToLocalChanges();

        const currentProgress = getProgressSnapshot();
        const serializedCurrentProgress =
          serializeProgressSnapshot(currentProgress);

        if (serializedCurrentProgress !== lastSavedSnapshotRef.current) {
          await saveSnapshot(currentProgress, serializedCurrentProgress);
        }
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
