"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface ViewerProps {
  src: string;
  alt: string;
  autoRotate: boolean;
  onLoad: () => void;
  onError: () => void;
  arButtonText: string;
}

interface ModelViewerElement extends HTMLElement {
  loaded: boolean;
}

const ModelViewer = dynamic(
  () =>
    import("@google/model-viewer").then(() => {
      const Viewer = ({
        src,
        alt,
        autoRotate,
        onLoad,
        onError,
        arButtonText,
      }: ViewerProps) => {
        const ref = useRef<ModelViewerElement | null>(null);

        useEffect(() => {
          const el = ref.current;
          if (!el) return;

          const handleLoad = () => onLoad();
          const handleError = () => onError();

          el.addEventListener("load", handleLoad);
          el.addEventListener("error", handleError);

          if (el.loaded) {
            onLoad();
          }

          return () => {
            el.removeEventListener("load", handleLoad);
            el.removeEventListener("error", handleError);
          };
        }, [onLoad, onError, src]);

        return React.createElement(
          "model-viewer",
          {
            ref,
            src,
            alt,
            className: "block h-full w-full",
            cameraControls: true,
            autoRotate: autoRotate,
            autoRotateDelay: 1000,
            rotationPerSecond: "18deg",
            interactionPrompt: "auto",
            touchAction: "pan-y",
            shadowIntensity: 1,
            exposure: 1,
            loading: "lazy",
            autoplay: true,
            ar: true,
            arModes: "webxr scene-viewer quick-look",
          },
          React.createElement(
            "button",
            {
              slot: "ar-button",
              className:
                "absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg hover:bg-primary/90 md:bottom-8",
            },
            arButtonText,
          ),
        );
      };

      return { default: Viewer };
    }),
  {
    ssr: false,
    loading: function Loading() {
      return (
        <div
          aria-hidden="true"
          className="h-full w-full animate-pulse bg-muted"
        />
      );
    },
  },
);

interface ModelViewer3DProps {
  src: string;
  alt: string;
  className?: string;
  presentation?: "default" | "immersive";
}

type ModelStatus = "loading" | "ready" | "error";

export function ModelViewer3D(props: ModelViewer3DProps) {
  return <ModelViewer3DForSource key={props.src} {...props} />;
}

function ModelViewer3DForSource({
  src,
  alt,
  className,
  presentation = "default",
}: ModelViewer3DProps) {
  const t = useTranslations("details");
  const common = useTranslations("common");
  const shouldReduceMotion = useReducedMotion();
  const [status, setStatus] = useState<ModelStatus>("loading");
  const frameClassName = cn(
    presentation === "immersive"
      ? "h-full w-full"
      : "h-[360px] w-full md:h-[520px]",
    className,
  );

  const handleLoad = React.useCallback(() => setStatus("ready"), []);
  const handleError = React.useCallback(() => setStatus("error"), []);

  if (!src) {
    return (
      <div
        className={cn(
          frameClassName,
          "flex items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 px-6 text-center",
        )}
      >
        <p className="text-sm text-muted-foreground">
          {t("model3dUnavailable")}
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        className={cn(
          frameClassName,
          "flex items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 px-6 text-center",
        )}
        role="alert"
      >
        <p className="max-w-md text-sm text-destructive">{t("model3dError")}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        frameClassName,
        "relative overflow-hidden rounded-2xl border border-border bg-[var(--surface-animal-stage)]",
      )}
    >
      <ModelViewer
        src={src}
        alt={alt}
        autoRotate={!shouldReduceMotion}
        onLoad={handleLoad}
        onError={handleError}
        arButtonText={t("viewInAR")}
      />
      {status === "loading" && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-muted/70 px-6 text-center"
        >
          <span className="text-sm text-muted-foreground">
            {common("loading3d")}
          </span>
        </div>
      )}
    </div>
  );
}
