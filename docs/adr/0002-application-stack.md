# ADR 0002: Application stack and hosting

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-26 |
| Decided by | Technical Lead (AI agent) |

## Context

The app must be an installable PWA that works well on phones, let players and the Dungeon Master access sheets with different permissions, and cost nothing to run for a small group. A small codebase matters more than flexibility.

## Decision

- **React, TypeScript, and Vite**, with `vite-plugin-pwa` for installation and offline loading.
- **Firebase on the no-cost Spark plan**: Hosting, Authentication with Google, and Firestore. There is no server code; the browser talks to Firestore, and [`firestore.rules`](../../firestore.rules) is the security boundary, so it has its own tests.
- **One build for every environment.** The app reads its Firebase configuration from Hosting at startup, so the build validated in staging can be promoted unchanged.

## Alternatives

| Option | Why not |
| --- | --- |
| Supabase | Free projects are paused after about a week of low activity, and offline storage would have to be built |
| Cloudflare Workers and D1 | Sign-in, permissions, and synchronization would have to be built |
| GitHub Pages with local storage | No sharing between players and the Dungeon Master |

## Consequences

- Offline storage and synchronization come with Firestore. Concurrent edits to the same field resolve as last write wins.
- The daily free quota (50,000 reads and 20,000 writes) is ample for a play group, but the app stops working if it is exhausted. Anyone with a Google account can sign in, so a stranger could exhaust it on purpose. Whether to restrict sign-up depends on who the product is for.
- Signing out removes the local copy of the data, unless any user of the device may have changes waiting to be sent. If a session expires and its user never returns, local data stays on that device.
- The data layer is tied to Firebase. Access to it is kept in `src/lib`.
- The Firebase SDK makes the initial download about 265 kB compressed; it is cached after the first visit.
- Users need a Google account.
