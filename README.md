# Availability Light

Availability Light began with a personal question: how can someone at home know whether it is a good moment to interrupt me without seeing my calendar or meeting details? That question also matters when people coordinate remotely. The longer-term vision is a gentle, accessible signal for people sharing a place or working across rooms and distances. The current repository contains a **local software prototype** with fictional people and rooms. It does not contain a working light or live account integrations.

## What works today

- A React and TypeScript browser demo shows three fictional people and two rooms, with English and Spanish demo text.
- A pure TypeScript evidence engine accepts manual, calendar-like, and call-like synthetic claims in an append-only in-memory log.
- Claims have validity windows and receipt times. The engine can replay a state at a chosen simulated time using only evidence known by a chosen receipt time. Corrections and retractions change later replays.
- The demo policy marks a person Busy when a current source says Busy, Available only when every required source currently says Available, and Unknown otherwise. A room is Busy if anyone assigned to it is Busy, Unknown if nobody is Busy and someone is Unknown, and Available only if everyone is Available. These rules are provisional product decisions.
- Six behavior tests cover expiry boundaries, incomplete evidence, corrections, retractions, reimporting, order independence, and room aggregation.

This is a small executable foundation. It does **not yet** provide durable storage, source-specific freshness rules, a complete event-history interface, configurable room policies, Lingui catalogs, reference-model testing, or large-scale replay. Those are the substantive next steps; the current demo does not establish their performance or correctness.

## Run locally

Use Node.js 22 or newer. Installing packages requires a package source or a populated local cache; the app itself uses no account, network API, Docker, GPU, or sound.

```bash
npm ci
npm test
npm run build
npm run dev
```

Open the local URL printed by Vite. The demo keeps its log in memory and resets on reload. All people, rooms, and signal data are fictional.

## Direction

The intended project is a privacy-conscious evidence system for multiple people and physical or virtual rooms over simulated months of events. It should represent source validity, late and out-of-order observations, corrections and retractions, and explain why a state is Busy or Unknown. Deterministic replay must keep displayed person and room states consistent with the underlying evidence. A tentative test scenario is 20 people, 10 rooms, four sources per person, and 100,000 synthetic events over six simulated months; this is a target to validate, **not a measured capability**.

A later physical light should receive only a derived state. Google Calendar, Google Meet, Outlook, and Microsoft Teams remain candidate product integrations whose permissions and reliability have not been verified. The local prototype uses no real accounts or personal information.

## Repository guide

- [Availability-state specification](specs/001-availability-state/spec.md) distinguishes current behavior from planned behavior and open questions.
- [Shared maker-project method](docs/method.md) describes documentation and localization direction.
- [MIT license](LICENSE).

The next development cycle should first settle the actual evidence and room policies, then add durable event storage and replay, strengthen correctness with a reference model and generated cases, expand the interface and localization, and measure the stated synthetic scenario. Existing issues document the earlier manual-first pilot and should be revised as those decisions are made.

## Privacy

Do not publish credentials, access tokens, real account data, calendar events, meeting titles, participant names, or personal schedules. The demo exposes only fictional source states and derived availability. Hardware and live integrations require separate design and privacy review.
