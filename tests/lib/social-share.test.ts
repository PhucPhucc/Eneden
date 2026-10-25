import assert from "node:assert/strict";
import test from "node:test";

import {
  buildShareLink,
  SHARE_CHANNELS,
  shareCaption,
  toOgImageUrl,
  toShareDescription,
  withShareSource,
} from "@/lib/social-share";

const payload = {
  url: "https://eneden.id.vn/vi/animal/seu-dau-do",
  title: "Sếu đầu đỏ",
  text: "Cùng khám phá Sếu đầu đỏ & đồng cỏ Tràm Chim!",
};

test("withShareSource tags the link without dropping existing params", () => {
  const tagged = new URL(
    withShareSource(`${payload.url}?ref=journal`, "facebook"),
  );
  assert.equal(tagged.searchParams.get("ref"), "journal");
  assert.equal(tagged.searchParams.get("utm_source"), "facebook");
  assert.equal(tagged.searchParams.get("utm_medium"), "social");
  assert.equal(withShareSource("not a url", "x"), "not a url");
});

test("buildShareLink encodes the tagged url and text for every channel", () => {
  for (const channel of SHARE_CHANNELS) {
    const link = buildShareLink(channel, payload);
    assert.ok(link.length > 0);
    assert.doesNotMatch(link, / /, `${channel} link must be encoded`);
  }

  const facebook = new URL(buildShareLink("facebook", payload));
  assert.equal(facebook.hostname, "www.facebook.com");
  assert.equal(
    new URL(facebook.searchParams.get("u")!).searchParams.get("utm_source"),
    "facebook",
  );

  const x = new URL(buildShareLink("x", payload));
  assert.equal(x.searchParams.get("text"), payload.text);
  assert.match(x.searchParams.get("url")!, /utm_source=x/);

  const threads = new URL(buildShareLink("threads", payload));
  assert.match(
    threads.searchParams.get("text")!,
    /seu-dau-do\?utm_source=threads/,
  );

  const telegram = new URL(buildShareLink("telegram", payload));
  assert.equal(telegram.hostname, "t.me");
  assert.equal(telegram.searchParams.get("text"), payload.text);

  const email = buildShareLink("email", payload);
  assert.match(email, /^mailto:\?subject=S%E1%BA%BFu/);
  assert.match(decodeURIComponent(email), /utm_source=email/);
});

test("shareCaption puts the message before the link", () => {
  assert.equal(shareCaption(payload), `${payload.text}\n${payload.url}`);
});

test("toShareDescription flattens markdown and truncates on a word", () => {
  assert.equal(
    toShareDescription("**Sếu** đầu đỏ\n\n- cao 1,8 m\n- sống ở _Tràm Chim_"),
    "Sếu đầu đỏ cao 1,8 m sống ở Tràm Chim",
  );
  const long = toShareDescription("chim ".repeat(60), 40);
  assert.ok(long.length <= 40);
  assert.match(long, /chim…$/);
});

test("toOgImageUrl crops Cloudinary images and leaves other hosts alone", () => {
  assert.equal(
    toOgImageUrl(
      "https://res.cloudinary.com/demo/image/upload/v1712/eneden/animals/seu.jpg",
    ),
    "https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/v1712/eneden/animals/seu.jpg",
  );
  const other = "https://images.example.com/seu.jpg";
  assert.equal(toOgImageUrl(other), other);
  assert.equal(toOgImageUrl("/local.jpg"), "/local.jpg");
});
