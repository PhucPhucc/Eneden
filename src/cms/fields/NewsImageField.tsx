"use client";
import type { FieldProps } from "@firecms/core";
import { useState } from "react";

import { uploadNewsImage } from "@/cms/news-uploads";
import { isNewsImage } from "@/lib/news-content";
import type { NewsArticle } from "@/types/news";

const labels = {
  uploading: "Đang tải ảnh…",
  hint: "Ảnh bìa: JPG, PNG, WebP, AVIF, GIF; tối đa 10 MB.",
  failed: "Không thể tải ảnh. Vui lòng thử lại.",
};
export function NewsImageField({
  value,
  setValue,
  disabled,
  isSubmitting,
  property,
  context,
}: FieldProps<string, unknown, NewsArticle>) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-3 p-2">
      <p>{property.name}</p>
      {isNewsImage(value) && (
        <img
          src={value}
          alt=""
          className="max-h-64 rounded-lg object-contain"
        />
      )}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        aria-label={property.name}
        disabled={disabled || isSubmitting || uploading}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setUploading(true);
          setError("");
          try {
            setValue(await uploadNewsImage(file, context.entityId));
          } catch (err) {
            setError(err instanceof Error ? err.message : labels.failed);
          } finally {
            setUploading(false);
          }
        }}
      />
      <p className="text-sm opacity-70" role="status">
        {uploading ? labels.uploading : labels.hint}
      </p>
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
