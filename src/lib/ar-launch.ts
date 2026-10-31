/**
 * Ways to open a species in AR when `<model-viewer>` cannot.
 *
 * model-viewer opens Android Scene Viewer through an `intent://` link, which
 * only Chrome (and a few Chromium browsers) understand: Firefox is skipped by
 * the library and in-app browsers (Zalo, Facebook, Messenger, TikTok…) either
 * ignore the link or bounce back to the page. These helpers build the
 * alternatives: the Scene Viewer *App Link* (an https URL the Google app
 * claims, so any browser can hand it over) and an intent that reopens the
 * page in Chrome. Pure functions, so they are unit-tested.
 */

export type ArPlatform = "android" | "ios" | "other";

/** Which native AR the device could have: ARCore (android) or Quick Look (ios). */
export function detectArPlatform(
  userAgent: string,
  maxTouchPoints = 0,
): ArPlatform {
  if (/android/i.test(userAgent)) return "android";
  if (/iPad|iPhone|iPod/.test(userAgent)) return "ios";
  // iPadOS reports itself as desktop Safari; touch points tell it apart.
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return "ios";
  return "other";
}

/**
 * Android WebViews and in-app browsers, which rarely handle `intent://`.
 * `; wv)` is the system WebView marker and `Version/x.y … Chrome/` the
 * pre-Lollipop one; the rest are app names that ship their own browser.
 */
export function isAndroidInAppBrowser(userAgent: string): boolean {
  if (!/android/i.test(userAgent)) return false;
  return /; wv\)|Version\/\d+\.\d+[^)]*Chrome\/|Zalo|FBAN|FBAV|Instagram|TikTok|musical_ly|Line\/|MicroMessenger/i.test(
    userAgent,
  );
}

/** Scene Viewer truncates longer titles. */
export const SCENE_VIEWER_TITLE_MAX = 60;

export interface SceneViewerLinkInput {
  /** Absolute URL of the `.glb`. */
  modelUrl: string;
  /** Page the "visit" link inside Scene Viewer returns to. */
  pageUrl: string;
  title?: string;
}

/**
 * Scene Viewer App Link (https, no `intent://`). On Android the Google app
 * claims `arvr.google.com/scene-viewer`, so Firefox, Samsung Internet and
 * in-app browsers can open it too.
 */
export function sceneViewerAppLink({
  modelUrl,
  pageUrl,
  title,
}: SceneViewerLinkInput): string {
  const url = new URL("https://arvr.google.com/scene-viewer/1.1");
  url.searchParams.set("file", modelUrl);
  url.searchParams.set("mode", "ar_preferred");
  url.searchParams.set("resizable", "true");
  const trimmedTitle = title?.trim().slice(0, SCENE_VIEWER_TITLE_MAX);
  if (trimmedTitle) url.searchParams.set("title", trimmedTitle);
  url.searchParams.set("link", pageUrl);
  return url.toString();
}

/**
 * Android intent that reopens `pageUrl` in Chrome, for browsers that cannot
 * run AR themselves. Returns null for anything that is not an http(s) URL.
 */
export function chromeIntentUrl(pageUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(pageUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  url.hash = "";
  const scheme = url.protocol.slice(0, -1);
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.toString())};end`;
}

export type ArFallbackKind = "android" | "ios" | "desktop";

/** What to offer once model-viewer's own AR is not available. */
export interface ArFallback {
  kind: ArFallbackKind;
  /** Page URL without hash, for copying and for Scene Viewer's back link. */
  pageUrl: string;
  /** Scene Viewer App Link; Android only. */
  sceneViewerUrl: string | null;
  /** "Open in Chrome" intent; Android only. */
  chromeUrl: string | null;
}

export interface ArFallbackInput extends SceneViewerLinkInput {
  userAgent: string;
  maxTouchPoints?: number;
}

export function describeArFallback({
  userAgent,
  maxTouchPoints = 0,
  modelUrl,
  pageUrl,
  title,
}: ArFallbackInput): ArFallback {
  const platform = detectArPlatform(userAgent, maxTouchPoints);
  const cleanPageUrl = stripHash(pageUrl);
  if (platform === "android") {
    return {
      kind: "android",
      pageUrl: cleanPageUrl,
      sceneViewerUrl: sceneViewerAppLink({
        modelUrl,
        pageUrl: cleanPageUrl,
        title,
      }),
      chromeUrl: chromeIntentUrl(cleanPageUrl),
    };
  }
  return {
    kind: platform === "ios" ? "ios" : "desktop",
    pageUrl: cleanPageUrl,
    sceneViewerUrl: null,
    chromeUrl: null,
  };
}

function stripHash(pageUrl: string): string {
  try {
    const url = new URL(pageUrl);
    url.hash = "";
    return url.toString();
  } catch {
    return pageUrl;
  }
}
