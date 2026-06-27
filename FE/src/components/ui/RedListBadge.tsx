import { cn } from "@/lib/utils";
import type { RedListStatus } from "@/types/region";

const BADGE_STYLES: Record<RedListStatus, { bg: string; text: string }> = {
  EX: { bg: "bg-muted", text: "text-muted-foreground" },
  EW: { bg: "bg-muted", text: "text-muted-foreground" },
  CR: {
    bg: "bg-[var(--badge-cr-bg)]",
    text: "text-[var(--badge-cr-text)]",
  },
  EN: {
    bg: "bg-[var(--badge-en-bg)]",
    text: "text-[var(--badge-en-text)]",
  },
  VU: {
    bg: "bg-[var(--badge-vu-bg)]",
    text: "text-[var(--badge-vu-text)]",
  },
  NT: {
    bg: "bg-[var(--badge-nt-bg)]",
    text: "text-[var(--badge-nt-text)]",
  },
  LC: {
    bg: "bg-[var(--badge-lc-bg)]",
    text: "text-[var(--badge-lc-text)]",
  },
};

interface RedListBadgeProps {
  status: RedListStatus;
  className?: string;
}

export function RedListBadge({ status, className }: RedListBadgeProps) {
  const styles = BADGE_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium",
        styles.bg,
        styles.text,
        className,
      )}
    >
      {status}
    </span>
  );
}
