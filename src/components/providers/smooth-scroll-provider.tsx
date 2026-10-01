"use client";

import "lenis/dist/lenis.css";

import { ReactLenis } from "lenis/react";
import { type ReactNode } from "react";

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.04,
        duration: 1.5,
        smoothWheel: true,
        allowNestedScroll: true,
        anchors: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
