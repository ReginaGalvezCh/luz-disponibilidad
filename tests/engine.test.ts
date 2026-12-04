import test from "node:test";
import assert from "node:assert/strict";
import { appendEvidence, personState, roomState, type Claim, type Evidence, type Person, type Room } from "../src/engine.ts";

const person: Person = { id: "p", label: "P", requiredSources: ["manual", "calendar"] };
const room: Room = { id: "r", label: "R", personIds: ["p"] };
const claim = (id: string, sourceId: string, state: "available" | "busy", validFrom = 0, validUntil = 100, receivedAt = 0): Claim => ({ kind: "claim", id, personId: "p", sourceId, state, validFrom, validUntil, receivedAt });

test("availability needs every required fresh source and expires at the exact boundary", () => {
  const log = appendEvidence([], [claim("m", "manual", "available"), claim("c", "calendar", "available", 0, 50)]);
  assert.equal(personState(log, person, 49).state, "available");
  assert.equal(personState(log, person, 50).state, "unknown");
  assert.equal(roomState(log, room, [person], 50).state, "unknown");
});

test("busy is visible while another required source is missing", () => {
  assert.equal(personState([claim("m", "manual", "busy")], person, 25).state, "busy");
});

test("no configured sources cannot falsely confirm availability", () => {
  assert.equal(personState([], { ...person, requiredSources: [] }, 25).state, "unknown");
});

test("correction and retraction change replay only when they are known", () => {
  const first = claim("first", "calendar", "busy", 0, 100, 1);
  const corrected = { ...claim("corrected", "calendar", "available", 0, 100, 20), replacesId: "first" };
  const log: Evidence[] = appendEvidence([], [claim("m", "manual", "available"), first, corrected]);
  assert.equal(personState(log, person, 30, 10).state, "busy");
  assert.equal(personState(log, person, 30, 30).state, "available");
  const withRetraction = appendEvidence(log, [{ kind: "retraction", id: "undo", targetId: "corrected", receivedAt: 40 }]);
  assert.equal(personState(withRetraction, person, 30, 50).state, "unknown");
});

test("reimport and arrival order do not change a snapshot", () => {
  const events = [claim("a", "manual", "available"), claim("b", "calendar", "available"), claim("c", "calendar", "busy", 40, 80, 5)];
  const expected = personState(appendEvidence([], events), person, 50);
  for (const permutation of [[...events].reverse(), [events[1], events[2], events[0]]]) {
    const log = appendEvidence(appendEvidence([], permutation), permutation);
    assert.equal(log.length, 3);
    assert.deepEqual(personState(log, person, 50), expected);
  }
});

test("room policy uses every assigned person's derived state", () => {
  const other: Person = { id: "q", label: "Q", requiredSources: ["manual"] };
  const shared: Room = { id: "shared", label: "Shared", personIds: ["p", "q"] };
  const log = appendEvidence([], [claim("m", "manual", "available"), claim("c", "calendar", "available"), { ...claim("q", "manual", "busy"), personId: "q" }]);
  assert.equal(roomState(log, shared, [person, other], 20).state, "busy");
});
