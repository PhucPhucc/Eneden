import { normalizeUserProgress } from "@/lib/gamification";
import type { UserGamificationProgress } from "@/types/gamification";

interface ProgressSaveQueueOptions {
  save: (
    progress: UserGamificationProgress,
  ) => Promise<UserGamificationProgress>;
  onSaved: (progress: UserGamificationProgress) => void;
  onError: (error: unknown) => void;
  isCancelled?: () => boolean;
}

interface QueuedProgressSnapshot {
  progress: UserGamificationProgress;
  serialized: string;
}

export interface ProgressSaveQueue {
  enqueue: (progress: UserGamificationProgress) => void;
  markSaved: (progress: UserGamificationProgress) => void;
  reset: () => void;
}

const serializeProgress = (progress: UserGamificationProgress): string =>
  JSON.stringify(normalizeUserProgress(progress));

const toQueuedSnapshot = (
  progress: UserGamificationProgress,
): QueuedProgressSnapshot => {
  const normalized = normalizeUserProgress(progress);

  return {
    progress: normalized,
    serialized: serializeProgress(normalized),
  };
};

export const createProgressSaveQueue = ({
  save,
  onSaved,
  onError,
  isCancelled = () => false,
}: ProgressSaveQueueOptions): ProgressSaveQueue => {
  let lastSavedSnapshot: string | null = null;
  let inFlightSnapshot: string | null = null;
  let failedSnapshot: string | null = null;
  let queuedSnapshot: QueuedProgressSnapshot | null = null;
  let isDraining = false;

  const reset = () => {
    lastSavedSnapshot = null;
    inFlightSnapshot = null;
    failedSnapshot = null;
    queuedSnapshot = null;
    isDraining = false;
  };

  const drain = async () => {
    if (isDraining) {
      return;
    }

    isDraining = true;

    try {
      while (queuedSnapshot && !isCancelled()) {
        const currentSnapshot = queuedSnapshot;
        queuedSnapshot = null;
        inFlightSnapshot = currentSnapshot.serialized;

        try {
          const savedProgress = normalizeUserProgress(
            await save(currentSnapshot.progress),
          );
          const savedSerialized = serializeProgress(savedProgress);

          if (isCancelled()) {
            return;
          }

          lastSavedSnapshot = savedSerialized;
          failedSnapshot = null;
          inFlightSnapshot = null;
          onSaved(savedProgress);
        } catch (error) {
          if (isCancelled()) {
            return;
          }

          failedSnapshot = currentSnapshot.serialized;
          inFlightSnapshot = null;
          onError(error);

          if (!queuedSnapshot) {
            break;
          }
        }
      }
    } finally {
      isDraining = false;

      if (isCancelled()) {
        inFlightSnapshot = null;
        return;
      }

      if (queuedSnapshot) {
        void drain();
      }
    }
  };

  const markSaved = (progress: UserGamificationProgress) => {
    const snapshot = toQueuedSnapshot(progress);

    lastSavedSnapshot = snapshot.serialized;
    failedSnapshot = null;

    if (queuedSnapshot?.serialized === snapshot.serialized) {
      queuedSnapshot = null;
    }
  };

  const enqueue = (progress: UserGamificationProgress) => {
    const snapshot = toQueuedSnapshot(progress);

    if (
      snapshot.serialized === lastSavedSnapshot ||
      snapshot.serialized === inFlightSnapshot ||
      snapshot.serialized === queuedSnapshot?.serialized ||
      snapshot.serialized === failedSnapshot
    ) {
      return;
    }

    failedSnapshot = null;
    queuedSnapshot = snapshot;
    void drain();
  };

  return {
    enqueue,
    markSaved,
    reset,
  };
};
