import type { Claim, Person, Room } from "./engine.ts";

export const start = Date.UTC(2026, 11, 4, 9, 0);
export const people: Person[] = [
  { id: "regina", label: "Regina", requiredSources: ["manual", "calendar", "call"] },
  { id: "alex", label: "Alex", requiredSources: ["manual", "calendar", "call"] },
  { id: "sam", label: "Sam", requiredSources: ["manual", "calendar", "call"] },
];
export const rooms: Room[] = [
  { id: "studio", label: "Studio", personIds: ["regina", "alex"] },
  { id: "shared", label: "Shared room", personIds: ["sam"] },
];

export const initialEvidence: Claim[] = people.flatMap((person) =>
  person.requiredSources.map((source) => ({
    kind: "claim" as const,
    id: `${person.id}-${source}-initial`,
    personId: person.id,
    sourceId: source,
    state: "available" as const,
    validFrom: start,
    validUntil: start + 2 * 60 * 60 * 1000,
    receivedAt: start,
  })),
);
