"use client";

import { Mascot } from "page-mascot";
import { useEffect, useRef } from "react";

const DIRECTIONS_SHEET = "/mascots/deer-directions.webp";
const REACTIONS_SHEET = "/mascots/deer-reactions.webp";

interface ChatMascotProps {
  className?: string;
  label: string;
  onActivate?: () => void;
  size: number;
}

export function ChatMascot({
  className,
  label,
  onActivate,
  size,
}: ChatMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current
      ?.querySelector("button")
      ?.setAttribute("aria-label", label);
  }, [label]);

  return (
    <div ref={containerRef} onClickCapture={() => onActivate?.()}>
      <Mascot
        className={className}
        directions={DIRECTIONS_SHEET}
        label={label}
        reactions={REACTIONS_SHEET}
        size={size}
      />
    </div>
  );
}
