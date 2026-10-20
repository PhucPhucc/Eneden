# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Visitors to Eneden: Vietnamese and English readers learning about Mekong Delta wildlife (species library, map, parks, Passport, games).
- Chuyến xe Eneden event (27/10/2026, one day, outdoors): adult visitors walking between four staffed tables. They use a phone only for stage 1 (draw a ticket, chat with the animal) and at the end (certificate, pledge). People passing the TV wall read it from a few metres away.
- Event staff, who keep the TV wall running on a laptop over HDMI and watch the pledges shown on it.

## Product Purpose

Teach where Mekong Delta animals live, what they eat and why they are threatened, through a bilingual (vi default, en) site and a one-off event game. The event succeeds when visitors finish the trip, sign a pledge to protect nature, and see their ticket appear on the TV wall.

## Operating Context

- TV wall (`/[locale]/chuyen-xe/man-hinh`): full-screen laptop on a TV, no keyboard or mouse in normal use, live Firestore data, auto-reconnect, wake lock, a mute toggle. Headline text about 48px minimum so it reads from a distance.
- The paper tables must work with no phone at all.

## Capabilities and Constraints

- Firestore is the only data source: no seed or fallback data. Every view handles empty, loading, error and offline states.
- All UI text goes through next-intl in both locales; ESLint rejects literal JSX text.
- Event data lives under `busTrip/{eventCode}` and is purged after the event.
- Province names use the post-merger list: An Giang, Đồng Tháp, Vĩnh Long, Cần Thơ, Cà Mau.
- The QR code on the TV encodes `{siteUrl}/{locale}/chuyen-xe?su-kien={eventCode}` and must stay scannable.

## Evidence on Hand

- Species photos (`animals/{slug}.heroImage`, Cloudinary), the Eneden bus side view (`public/images/bus-trip/eneden-bus.png`), province geometry (`src/data/vietnam-provinces.json`).
- No mascots and no invented statistics. Chat answers must match sourced species data.

## Product Principles

- Truthful wildlife facts over flourish: never invent ecology.
- Every player's moment counts: arrivals, ranks and pledges show on the wall as they happen.
- Readable at a distance and from a phone: content outranks decoration.

## Accessibility & Inclusion

Honour reduced-motion settings. Text contrast at least 4.5:1 (3:1 for large text). Vietnamese diacritics must render in every face used.
