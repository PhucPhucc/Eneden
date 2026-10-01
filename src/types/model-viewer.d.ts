import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {
          src?: string;
          alt?: string;
          cameraControls?: boolean;
          autoRotate?: boolean;
          autoRotateDelay?: number;
          rotationPerSecond?: string;
          interactionPrompt?: "auto" | "none" | "when-focused";
          touchAction?: "pan-y" | "pan-x" | "none";
          shadowIntensity?: number;
          exposure?: number;
          loading?: "auto" | "lazy" | "eager";
          autoplay?: boolean;
          ar?: boolean;
          arModes?: string;
          disableZoom?: boolean;
          disablePan?: boolean;
        },
        HTMLElement
      >;
    }
  }
}

export {};
