const CLOUDINARY_HOST = "res.cloudinary.com";
const UPLOAD_MARKER = "/image/upload/";
const VERSION_SEGMENT = /^v\d+$/;

/** True for raster images served from Cloudinary's image delivery path. */
export function isCloudinaryImageUrl(src: string): boolean {
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname === CLOUDINARY_HOST &&
      url.pathname.includes(UPLOAD_MARKER) &&
      !url.pathname.toLowerCase().endsWith(".svg")
    );
  } catch {
    return false;
  }
}

/**
 * Adds a Cloudinary transformation to a delivery URL. Segments before the
 * version (`v123`) are earlier transformations, so ours is chained after them;
 * without a version it goes first. Other URLs are returned unchanged.
 */
export function addCloudinaryTransform(
  src: string,
  transformation: string,
): string {
  if (!isCloudinaryImageUrl(src)) return src;
  const url = new URL(src);
  const index = url.pathname.indexOf(UPLOAD_MARKER) + UPLOAD_MARKER.length;
  const head = url.pathname.slice(0, index);
  const segments = url.pathname.slice(index).split("/");
  const versionIndex = segments.findIndex((segment) =>
    VERSION_SEGMENT.test(segment),
  );
  segments.splice(Math.max(versionIndex, 0), 0, transformation);
  url.pathname = head + segments.join("/");
  return url.toString();
}

/**
 * A resized copy in the best format the browser accepts (AVIF/WebP) at
 * automatic quality, generated and cached by Cloudinary's CDN. `c_limit`
 * never upscales past the original.
 */
export function cloudinaryImageUrl(src: string, width: number): string {
  return addCloudinaryTransform(src, `f_auto,q_auto,c_limit,w_${width}`);
}

/** `next/image` loader that lets Cloudinary resize instead of the server. */
export function cloudinaryLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  return cloudinaryImageUrl(src, width);
}
