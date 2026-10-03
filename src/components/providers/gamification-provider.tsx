"use client";

import { useEffect, useRef } from "react";

import { createProgressSaveQueue } from "@/lib/progress-save-queue";
import {
  mergeAndSaveUserProgress,
  saveUserProgress,
} from "@/lib/user-progress-sync";
import { useUserStore } from "@/store/userStore";
import type { UserProgress } from "@/types/gamification";

import { useAuth } from "./auth-provider";

interface GamificationProviderProps {
  children: React.ReactNode;
}

const getProgressSnapshot = (): UserProgress => ({
  events: useUserStore.getState().events,
});

// Map discoveries now live in the passport; drop the pre-v3 store once.
const LEGACY_DISCOVERY_STORAGE_KEY = "eneden-map-discovery-v1";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Failed to sync Passport progress";

export function GamificationProvider({ children }: GamificationProviderProps) {
  const { user, isConfigured } = useAuth();
  const saveQueueRef = useRef<ReturnType<
    typeof createProgressSaveQueue
  > | null>(null);

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_DISCOVERY_STORAGE_KEY);
    } catch {
      /* Storage unavailable: nothing to clean up. */
    }
  }, []);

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
      useUserStore.subscribe((state, previous) => {
        // Unlock toasts and sync status changes are not progress.
        if (state.events !== previous.events) {
          saveQueue.enqueue({ events: state.events });
        }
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
        useUserStore.getState().markPassportSynced();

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
