"use client";

import NextImage, { type ImageProps } from "next/image";

import { cloudinaryLoader, isCloudinaryImageUrl } from "@/lib/cloudinary";

/**
 * `next/image` that sends Cloudinary images straight to Cloudinary's CDN
 * (resized, AVIF/WebP) instead of through the server's image optimizer.
 * Other sources keep the default optimizer.
 */
export default function Image(props: ImageProps) {
  const { src, loader, unoptimized } = props;
  const useCloudinary =
    !loader &&
    !unoptimized &&
    typeof src === "string" &&
    isCloudinaryImageUrl(src);
  return (
    <NextImage {...props} loader={useCloudinary ? cloudinaryLoader : loader} />
  );
}
