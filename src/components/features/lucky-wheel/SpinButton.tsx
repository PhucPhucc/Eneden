import { LoaderCircle, RotateCw } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

interface SpinButtonProps extends Omit<ComponentProps<"button">, "children"> {
  label: string;
  /** Spinning or preparing: the icon turns and the button is disabled. */
  busy?: boolean;
  /** Ready for a spin: a gold ring pulses out to invite a press. */
  inviting?: boolean;
}

/** The big green game button under the wheel, pressed down like a key. */
export function SpinButton({
  label,
  busy = false,
  inviting = false,
  disabled,
  className,
  ...props
}: SpinButtonProps) {
  const Icon = busy ? LoaderCircle : RotateCw;
  return (
    <span className="relative inline-flex">
      {inviting && !busy ? (
        <span
          aria-hidden
          className="absolute inset-0 animate-wheel-pulse rounded-full bg-wheel-gold/70 motion-reduce:hidden"
        />
      ) : null}
      <button
        type="button"
        disabled={disabled || busy}
        className={cn(
          "relative inline-flex min-h-16 min-w-60 items-center justify-center gap-3 overflow-hidden rounded-full border-2 border-wheel-green-deep bg-wheel-green px-10 py-3 font-cute text-2xl font-extrabold text-white shadow-[0_6px_0_var(--color-wheel-green-deep),0_16px_28px_-12px_rgb(68_40_20/0.7)] transition-[translate,box-shadow,background-color] duration-150",
          "hover:-translate-y-0.5 hover:bg-[#2a8c46] hover:shadow-[0_8px_0_var(--color-wheel-green-deep),0_20px_30px_-12px_rgb(68_40_20/0.7)]",
          "active:translate-y-1 active:shadow-[0_2px_0_var(--color-wheel-green-deep),0_8px_16px_-10px_rgb(68_40_20/0.7)]",
          "focus-visible:ring-4 focus-visible:ring-wheel-gold focus-visible:ring-offset-2 focus-visible:ring-offset-wheel-cream focus-visible:outline-none",
          "disabled:pointer-events-none disabled:translate-y-1 disabled:bg-[#4f7d5b] disabled:shadow-[0_2px_0_var(--color-wheel-green-deep)]",
          className,
        )}
        {...props}
      >
        {/* Glossy top highlight. */}
        <span
          aria-hidden
          className="absolute inset-x-6 top-1 h-[38%] rounded-full bg-white/20"
        />
        <Icon
          className={cn(
            "relative size-6",
            busy && "animate-spin motion-reduce:animate-none",
          )}
          strokeWidth={2.75}
          aria-hidden
        />
        <span className="relative">{label}</span>
      </button>
    </span>
  );
}
