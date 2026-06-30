"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { createElement } from "react";

const ModelViewer = dynamic(
  () =>
    import("@google/model-viewer").then(() => {
      const Viewer = ({ src, alt }: { src: string; alt: string }) =>
        createElement("model-viewer", {
          src,
          alt,
          "camera-controls": true,
          "auto-rotate": true,
          "shadow-intensity": "1",
          exposure: "1",
          style: { width: "100%", height: "100%", minHeight: "360px" },
          loading: "lazy",
          ar: true,
          "ar-modes": "webxr scene-viewer quick-look",
        });
      return { default: Viewer };
    }),
  {
    ssr: false,
    loading: function Loading() {
      const t = useTranslations("common");
      return (
        <div className="flex h-[360px] w-full items-center justify-center rounded-2xl bg-muted animate-pulse">
          <span className="text-sm text-muted-foreground">
            {t("loading3d")}
          </span>
        </div>
      );
    },
  },
);

interface ModelViewer3DProps {
  src: string;
  alt: string;
}

export function ModelViewer3D({ src, alt }: ModelViewer3DProps) {
  const t = useTranslations("details");

  if (!src) {
    return (
      <div className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50">
        <p className="text-sm text-muted-foreground">
          {t("model3dUnavailable")}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <ModelViewer src={src} alt={alt} />
    </div>
  );
}
