/** Networks reachable through a public share URL, without an SDK or app ID. */
export const SHARE_CHANNELS = [
  "facebook",
  "x",
  "threads",
  "telegram",
  "linkedin",
  "email",
] as const;

export type ShareChannel = (typeof SHARE_CHANNELS)[number];

/** Channels tracked for analytics, including the non-link ones. */
export type ShareSource = ShareChannel | "native" | "copy" | "download";

export interface SharePayload {
  url: string;
  title: string;
  text: string;
}

export const DEFAULT_SITE_URL = "https://eneden.id.vn";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
}

/** Tags the shared link so visits can be attributed to the network. */
export function withShareSource(url: string, source: ShareSource): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("utm_source", source);
    parsed.searchParams.set("utm_medium", "social");
    parsed.searchParams.set("utm_campaign", "share");
    return parsed.toString();
  } catch {
    return url;
  }
}

export function buildShareLink(
  channel: ShareChannel,
  { url, title, text }: SharePayload,
): string {
  const tagged = withShareSource(url, channel);
  const u = encodeURIComponent(tagged);

  switch (channel) {
    // Facebook ignores prefilled text; the preview comes from Open Graph tags.
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "x":
      return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${u}`;
    case "threads":
      return `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${tagged}`)}`;
    case "telegram":
      return `https://t.me/share/url?url=${u}&text=${encodeURIComponent(text)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    case "email":
      return `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${tagged}`)}`;
  }
}

/** Caption for networks that keep text: message followed by the link. */
export function shareCaption({ url, text }: SharePayload): string {
  return `${text}\n${url}`;
}

/** Plain, single-line summary of light markdown for meta descriptions. */
export function toShareDescription(markdown: string, maxLength = 160): string {
  const plain = markdown
    .replace(/\*\*|__|[*_`#>]/g, "")
    .replace(/^\s*(?:[-+]|\d+[.)])\s+/gm, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLength) return plain;
  const cut = plain.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * Social previews want a 1.91:1 image. Cloudinary URLs get a smart crop to
 * that size; other hosts are passed through unchanged.
 */
export function toOgImageUrl(imageUrl: string): string {
  try {
    const parsed = new URL(imageUrl);
    if (parsed.hostname !== "res.cloudinary.com") return imageUrl;
    const marker = "/image/upload/";
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return imageUrl;
    const head = parsed.pathname.slice(0, index + marker.length);
    const tail = parsed.pathname.slice(index + marker.length);
    parsed.pathname = `${head}c_fill,g_auto,w_${OG_IMAGE_WIDTH},h_${OG_IMAGE_HEIGHT},f_jpg,q_auto/${tail}`;
    return parsed.toString();
  } catch {
    return imageUrl;
  }
}
