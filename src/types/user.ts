import type { TrackedActions } from "@/types/gamification";

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  stamps: string[];
  achievements: string[];
  trackedActions: TrackedActions;
  discountCodes: string[];
  createdAt: string;
  updatedAt?: string;
}
