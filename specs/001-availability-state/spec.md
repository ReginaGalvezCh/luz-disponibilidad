# Specification 001: Availability State

**Status:** working proposal with a local software prototype; behavior and scale remain to be validated.

## Purpose

Help people who share a place or coordinate remotely understand whether someone can be interrupted, while respecting focus and keeping meeting details private. A room can represent a physical or virtual group, subject to a documented membership policy. The long-term vision includes an accessible physical signal. The current experiment is local software with fictional people, rooms, and sources.

## Current prototype behavior

1. Each person has a set of required evidence sources. A claim names a person, source, Available or Busy state, validity window, and receipt time.
2. Claims are appended to an in-memory log. Reimporting an identical event ID is harmless; conflicting reuse of an ID fails.
3. Corrections can replace a claim and retractions can remove one from subsequent replay. A snapshot can be replayed at a valid time using only evidence known by a given receipt time.
4. The current demo policy yields Busy when a current source says Busy, Available only when all required sources say Available, and Unknown when evidence is missing or stale. An empty required-source list yields Unknown.
5. A room's state derives from every assigned person: Busy if anyone is Busy; otherwise Unknown if anyone is Unknown; otherwise Available. An empty room or missing person yields Unknown.
6. The browser demo uses synthetic source claims, a simulated clock, manual controls, textual state labels, and English/Spanish demo copy. It has no durable persistence or live account integration.

These precedence and aggregation rules are provisional. The demo does not yet explain every evidence path or offer an event-history UI.

## Acceptance criteria for the next development cycle

- State derivation is deterministic across import order, duplicate imports, late arrivals, correction and retraction sequences, and validity-window boundaries. Tests compare the engine with a simpler independent reference model on generated synthetic histories.
- Replaying a historical valid time at different knowledge times shows exactly when late or retracted evidence became known; a persisted log survives application restart without changing derived results.
- No person or room is falsely confirmed Available when configured evidence is absent, expired, or unresolved. The interface shows a reason for Unknown and keeps list, room view, and history in agreement.
- A synthetic scenario with a tentative target of 20 people, 10 rooms, four sources per person, and 100,000 events over six months is measured on the desktop. Any performance goal is set from an observed baseline; the target is not claimed as achieved today.
- People can distinguish Available, Busy, and Unknown through text or shape as well as color, operate controls by keyboard with visible focus, and switch English/Spanish without losing state. User-visible copy moves to maintained locale catalogs.

## Planned work, not implemented

Durable append-only storage and migration, source-specific freshness policies, configurable room assignments and policy, complete provenance and transition history, reference-model and generated tests, measured scale, Lingui localization, and a later hardware adapter that receives only the derived state.

## Product integrations and limits

Google Calendar, Google Meet, Outlook, and Microsoft Teams are candidate future sources. Their permissions and detection capabilities are unverified. The current local work uses synthetic data only and needs no real personal data, accounts, internet, GPU, Docker, or sound. The physical light, authentication, and production integrations are outside the current prototype.

## Open decisions

What constitutes sufficient evidence to confirm Available for each person? Should a manual Busy choice override every other source, and for how long? How are conflicting or simultaneously corrected claims explained? Can one person belong to multiple rooms, and how should a room with no assigned people behave? Which source details may be retained privately, and for how long? How should the eventual physical signal be read without color alone?
