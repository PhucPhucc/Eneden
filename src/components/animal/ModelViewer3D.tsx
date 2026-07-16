"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { createElement, useState } from "react";

import { cn } from "@/lib/utils";

interface ViewerProps {
  src: string;
  alt: string;
  autoRotate: boolean;
  onLoad: () => void;
  onError: () => void;
}

const ModelViewer = dynamic(
  () =>
    import("@google/model-viewer").then(() => {
      const Viewer = ({ src, alt, autoRotate, onLoad, onError }: ViewerProps) =>
        createElement("model-viewer", {
          src,
          alt,
          className: "block h-full w-full",
          "camera-controls": true,
          "auto-rotate": autoRotate,
          "auto-rotate-delay": "1000",
          "rotation-per-second": "18deg",
          "interaction-prompt": "auto",
          "touch-action": "pan-y",
          "shadow-intensity": "1",
          exposure: "1",
          loading: "lazy",
          ar: true,
          "ar-modes": "webxr scene-viewer quick-look",
          onLoad,
          onError,
        });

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
}

type ModelStatus = "loading" | "ready" | "error";

export function ModelViewer3D(props: ModelViewer3DProps) {
  return <ModelViewer3DForSource key={props.src} {...props} />;
}

function ModelViewer3DForSource({ src, alt, className }: ModelViewer3DProps) {
  const t = useTranslations("details");
  const common = useTranslations("common");
  const shouldReduceMotion = useReducedMotion();
  const [status, setStatus] = useState<ModelStatus>("loading");
  const frameClassName = cn("h-[360px] w-full md:h-[520px]", className);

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
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")}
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
