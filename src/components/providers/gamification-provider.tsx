"use client";

import { useEffect, useRef } from "react";

import { normalizeUserProgress } from "@/lib/gamification";
import { createProgressSaveQueue } from "@/lib/progress-save-queue";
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

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Failed to sync Passport progress";

export function GamificationProvider({ children }: GamificationProviderProps) {
  const { user, isConfigured } = useAuth();
  const saveQueueRef = useRef<ReturnType<
    typeof createProgressSaveQueue
  > | null>(null);

  useEffect(() => {
    let isCancelled = false;
    let unsubscribe: (() => void) | undefined;

    const resetTracking = () => {
      saveQueueRef.current?.reset();
      saveQueueRef.current = null;
    };

    if (!isConfigured || !user) {
      useUserStore.getState().setSyncStatus("idle");
      resetTracking();
      return () => {
        isCancelled = true;
        unsubscribe?.();
      };
    }

    const saveQueue = createProgressSaveQueue({
      save: (progress) => saveUserProgress(user, progress),
      onSaved: (savedProgress) => {
        if (isCancelled) {
          return;
        }

        useUserStore.getState().replaceProgress(savedProgress);
        useUserStore.getState().setSyncStatus("synced");
      },
      onError: (error) => {
        if (isCancelled) {
          return;
        }

        useUserStore.getState().setSyncStatus("error", getErrorMessage(error));
      },
      isCancelled: () => isCancelled,
    });

    saveQueueRef.current = saveQueue;

    const subscribeToLocalChanges = () =>
      useUserStore.subscribe((state) => {
        const progress = normalizeUserProgress({
          stamps: state.stamps,
          achievements: state.achievements,
          discountCodes: state.discountCodes,
          trackedActions: state.trackedActions,
        });
        saveQueue.enqueue(progress);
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
        const savedPostSyncProgress = await saveUserProgress(
          user,
          postSyncProgress,
        );

        if (isCancelled) {
          return;
        }

        saveQueue.markSaved(savedPostSyncProgress);
        useUserStore.getState().replaceProgress(savedPostSyncProgress);
        useUserStore.getState().setSyncStatus("synced");

        unsubscribe = subscribeToLocalChanges();
        saveQueue.enqueue(getProgressSnapshot());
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
