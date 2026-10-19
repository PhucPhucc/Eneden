# User analytics (admin)

`/vi/admin/analytics` (or `/en/...`) shows which features people use, on which
devices, the most active users, and a Gemini-written analysis. Only accounts
with the `admin` custom claim can load it (`npm run cms:set-admin -- email`).

## Collection

- `AnalyticsTracker` (mounted in `[locale]/layout.tsx`) records one `view` per
  client navigation. `featureFromPath` in `src/lib/analytics.ts` maps routes
  to features; `/admin` and dev preview pages return `null` and are skipped.
- Explicit actions call `trackFeature(feature, action, detail)` from
  `src/lib/analytics-client.ts`: chatbot messages, add to cart, pre-order
  sent, share. To track something new, add the feature/action to
  `ANALYTICS_FEATURES` / `ANALYTICS_ACTIONS` and its label to
  `messages/*/adminAnalytics.ts` (both locales).
- The client batches events (4 s, or a beacon on page hide) to
  `POST /api/analytics`. The visitor id (localStorage) and session id
  (sessionStorage) are random UUIDs.
- Signed-in pages (inside `AuthProvider`) attach the Firebase ID token; the
  server verifies it and stores `uid`, `email`, `displayName`. Earlier
  anonymous visits by the same browser are merged into that account in the
  summary.
- The server derives device type, OS and browser from the User-Agent
  (`parseUserAgent`); crawlers are dropped.

## Storage

`analyticsEvents/{autoId}`, written only by the admin SDK. There are no
Firestore rules for it, so clients can neither read nor write it. Each event
carries `expireAt` (180 days); the TTL policy is declared in
`firestore.indexes.json` and is applied with
`firebase deploy --only firestore:indexes`.

## Dashboard and AI

- `GET /api/admin/analytics?days=7|30|90` verifies the bearer ID token has
  `admin`, reads up to 20,000 events of the range and returns
  `summarizeAnalytics` output.
- `POST /api/admin/analytics/insights` rebuilds the same summary server-side,
  removes names and emails (`anonymizeSummary`, users become `U1`, `U2`…) and
  asks `gemini-2.5-flash` (key `AI_MODEL_API_KEY`, shared with the chatbot)
  for an analysis in the page locale. Limited to 10 runs per admin per hour.
