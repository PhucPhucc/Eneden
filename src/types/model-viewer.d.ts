import type { DetailedHTMLProps, HTMLAttributes } from "react";

/** `ar-status` event detail, see model-viewer's AR docs. */
export type ModelViewerArStatus =
  "not-presenting" | "session-started" | "object-placed" | "failed";

/** The parts of `<model-viewer>` the app reads or calls. */
export interface ModelViewerElement extends HTMLElement {
  loaded: boolean;
  /** False once model-viewer found no AR mode for this browser. */
  canActivateAR: boolean;
  /** Must be called synchronously from a user gesture for Scene Viewer / Quick Look. */
  activateAR(): Promise<void>;
}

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
