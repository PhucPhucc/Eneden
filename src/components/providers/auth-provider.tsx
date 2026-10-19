"use client";

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { setAnalyticsTokenSource } from "@/lib/analytics-client";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseAuth } from "@/lib/firebase-auth";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const isConfigured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured);

  useEffect(() => {
    if (!isConfigured) {
      return undefined;
    }

    const auth = getFirebaseAuth();

    if (!auth) {
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
      setAnalyticsTokenSource(nextUser ? () => nextUser.getIdToken() : null);
    });
    return () => {
      unsubscribe();
      setAnalyticsTokenSource(null);
    };
  }, [isConfigured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured,
      signInWithGoogle: async () => {
        const auth = getFirebaseAuth();

        if (!auth) {
          throw new Error("Firebase Auth is not configured");
        }

        await signInWithPopup(auth, new GoogleAuthProvider());
      },
      signOut: async () => {
        const auth = getFirebaseAuth();

        if (!auth) {
          return;
        }

        await firebaseSignOut(auth);
      },
    }),
    [isConfigured, isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
