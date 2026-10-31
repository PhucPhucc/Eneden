import assert from "node:assert/strict";
import test from "node:test";

import {
  chromeIntentUrl,
  describeArFallback,
  detectArPlatform,
  isAndroidInAppBrowser,
  SCENE_VIEWER_TITLE_MAX,
  sceneViewerAppLink,
} from "@/lib/ar-launch";

const UA = {
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  samsung:
    "Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36",
  firefoxAndroid:
    "Mozilla/5.0 (Android 14; Mobile; rv:131.0) Gecko/131.0 Firefox/131.0",
  webView:
    "Mozilla/5.0 (Linux; Android 13; SM-A525F Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/129.0.0.0 Mobile Safari/537.36",
  zalo: "Mozilla/5.0 (Linux; Android 12; Redmi Note 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 Zalo/24.1.1 ZaloTheme/light ZaloLanguage/vi",
  facebook:
    "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0.0.0;]",
  safariIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  chromeIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/128.0.0.0 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  desktop:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
};

const page =
  "https://eneden.id.vn/vi/animal/seu-dau-do?ref=qr#model-viewer-no-ar-fallback";
const model =
  "https://res.cloudinary.com/demo/raw/upload/v1/eneden/seu-dau-do.glb";

test("detectArPlatform tells Android, iOS (including iPad) and the rest apart", () => {
  assert.equal(detectArPlatform(UA.chromeAndroid), "android");
  assert.equal(detectArPlatform(UA.firefoxAndroid), "android");
  assert.equal(detectArPlatform(UA.webView), "android");
  assert.equal(detectArPlatform(UA.safariIos), "ios");
  assert.equal(detectArPlatform(UA.chromeIos), "ios");
  assert.equal(detectArPlatform(UA.ipad, 5), "ios");
  assert.equal(detectArPlatform(UA.ipad, 0), "other");
  assert.equal(detectArPlatform(UA.desktop), "other");
});

test("isAndroidInAppBrowser flags WebViews and app browsers only", () => {
  assert.equal(isAndroidInAppBrowser(UA.webView), true);
  assert.equal(isAndroidInAppBrowser(UA.zalo), true);
  assert.equal(isAndroidInAppBrowser(UA.facebook), true);
  assert.equal(isAndroidInAppBrowser(UA.chromeAndroid), false);
  assert.equal(isAndroidInAppBrowser(UA.samsung), false);
  assert.equal(isAndroidInAppBrowser(UA.firefoxAndroid), false);
  assert.equal(isAndroidInAppBrowser(UA.safariIos), false);
});

test("sceneViewerAppLink is an https link that carries the model, title and back link", () => {
  const link = new URL(
    sceneViewerAppLink({
      modelUrl: model,
      pageUrl: "https://eneden.id.vn/vi/animal/seu-dau-do",
      title: "  Sếu đầu đỏ  ",
    }),
  );
  assert.equal(
    link.origin + link.pathname,
    "https://arvr.google.com/scene-viewer/1.1",
  );
  assert.equal(link.searchParams.get("file"), model);
  assert.equal(link.searchParams.get("mode"), "ar_preferred");
  assert.equal(link.searchParams.get("resizable"), "true");
  assert.equal(link.searchParams.get("title"), "Sếu đầu đỏ");
  assert.equal(
    link.searchParams.get("link"),
    "https://eneden.id.vn/vi/animal/seu-dau-do",
  );
  assert.ok(!link.href.includes("intent://"));
});

test("sceneViewerAppLink trims the title to what Scene Viewer shows and drops a blank one", () => {
  const long = "a".repeat(SCENE_VIEWER_TITLE_MAX + 20);
  const link = new URL(
    sceneViewerAppLink({ modelUrl: model, pageUrl: page, title: long }),
  );
  assert.equal(link.searchParams.get("title")?.length, SCENE_VIEWER_TITLE_MAX);
  const untitled = new URL(
    sceneViewerAppLink({ modelUrl: model, pageUrl: page, title: "   " }),
  );
  assert.equal(untitled.searchParams.has("title"), false);
});

test("chromeIntentUrl keeps host, path and query, drops the hash and names Chrome", () => {
  const intent = chromeIntentUrl(page);
  assert.ok(intent);
  assert.ok(
    intent.startsWith(
      "intent://eneden.id.vn/vi/animal/seu-dau-do?ref=qr#Intent;",
    ),
  );
  assert.ok(intent.includes("scheme=https;"));
  assert.ok(intent.includes("package=com.android.chrome;"));
  assert.ok(
    intent.includes(
      `S.browser_fallback_url=${encodeURIComponent("https://eneden.id.vn/vi/animal/seu-dau-do?ref=qr")};end`,
    ),
  );
  assert.ok(!intent.includes("model-viewer-no-ar-fallback"));
  assert.equal(chromeIntentUrl("not a url"), null);
  assert.equal(chromeIntentUrl("file:///tmp/page.html"), null);
});

test("describeArFallback offers Scene Viewer and Chrome on Android only", () => {
  const android = describeArFallback({
    userAgent: UA.firefoxAndroid,
    modelUrl: model,
    pageUrl: page,
    title: "Sếu đầu đỏ",
  });
  assert.equal(android.kind, "android");
  assert.equal(
    android.pageUrl,
    "https://eneden.id.vn/vi/animal/seu-dau-do?ref=qr",
  );
  assert.ok(android.sceneViewerUrl?.startsWith("https://arvr.google.com/"));
  assert.ok(android.chromeUrl?.startsWith("intent://"));

  const ios = describeArFallback({
    userAgent: UA.chromeIos,
    modelUrl: model,
    pageUrl: page,
  });
  assert.equal(ios.kind, "ios");
  assert.equal(ios.sceneViewerUrl, null);
  assert.equal(ios.chromeUrl, null);

  const desktop = describeArFallback({
    userAgent: UA.desktop,
    modelUrl: model,
    pageUrl: page,
  });
  assert.equal(desktop.kind, "desktop");
  assert.equal(desktop.sceneViewerUrl, null);
});
