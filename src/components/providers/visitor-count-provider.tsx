"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface VisitorCountResponse {
  count?: unknown;
}

const VisitorCountContext = createContext<number | null>(null);
let visitRegistration: Promise<number | null> | undefined;

async function registerVisit(): Promise<number | null> {
  try {
    const response = await fetch("/api/visitors", {
      method: "POST",
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = (await response.json()) as VisitorCountResponse;
    if (typeof data.count !== "number" || !Number.isFinite(data.count)) {
      return null;
    }

    return Math.max(0, Math.trunc(data.count));
  } catch (error: unknown) {
    console.error("[Visitor Counter Error]", error);
    return null;
  }
}

export function VisitorCountProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    visitRegistration ??= registerVisit();
    void visitRegistration.then((registeredCount) => {
      if (isMounted && registeredCount !== null) setCount(registeredCount);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <VisitorCountContext.Provider value={count}>
      {children}
    </VisitorCountContext.Provider>
  );
}

export function useVisitorCount() {
  return useContext(VisitorCountContext);
}
