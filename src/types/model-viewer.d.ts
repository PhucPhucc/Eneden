import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {
          src?: string;
          alt?: string;
          "camera-controls"?: boolean;
          "auto-rotate"?: boolean;
          "auto-rotate-delay"?: string;
          "rotation-per-second"?: string;
          "interaction-prompt"?: string;
          "touch-action"?: "pan-y" | "pan-x" | "none";
          "shadow-intensity"?: string;
          exposure?: string;
          loading?: string;
          ar?: boolean;
          "ar-modes"?: string;
        },
        HTMLElement
      >;
    }
  }
}

export {};
