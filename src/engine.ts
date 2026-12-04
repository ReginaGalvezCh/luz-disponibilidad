export type State = "available" | "busy" | "unknown";

export type Claim = {
  kind: "claim";
  id: string;
  personId: string;
  sourceId: string;
  state: "available" | "busy";
  validFrom: number;
  validUntil: number;
  receivedAt: number;
  replacesId?: string;
};

export type Retraction = {
  kind: "retraction";
  id: string;
  targetId: string;
  receivedAt: number;
};

export type Evidence = Claim | Retraction;

export type Person = {
  id: string;
  label: string;
  requiredSources: string[];
};

export type Room = {
  id: string;
  label: string;
  personIds: string[];
};

export type Result = { state: State; reason: "busy" | "missing" | "confirmed" };

/** Append-only ingestion. Repeating the same event is harmless; conflicting IDs fail. */
export function appendEvidence(log: Evidence[], incoming: Evidence[]): Evidence[] {
  const byId = new Map(log.map((event) => [event.id, event]));
  for (const event of incoming) {
    if (!event.id || !Number.isFinite(event.receivedAt)) throw new Error("Invalid evidence metadata");
    if (event.kind === "claim") {
      if (!event.personId || !event.sourceId ||
          !Number.isFinite(event.validFrom) || !Number.isFinite(event.validUntil) ||
          event.validUntil <= event.validFrom) throw new Error("Invalid claim window");
    }
    const previous = byId.get(event.id);
    if (previous && JSON.stringify(previous) !== JSON.stringify(event)) {
      throw new Error(`Conflicting evidence ID: ${event.id}`);
    }
    byId.set(event.id, event);
  }
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** Replays valid time `at` using only evidence known by `knowledgeAt`. */
export function personState(
  log: Evidence[], person: Person, at: number, knowledgeAt = Number.POSITIVE_INFINITY,
): Result {
  if (person.requiredSources.length === 0) return { state: "unknown", reason: "missing" };
  const visible = log.filter((event) => event.receivedAt <= knowledgeAt);
  const removed = new Set<string>();
  for (const event of visible) {
    if (event.kind === "retraction") removed.add(event.targetId);
    else if (event.replacesId) removed.add(event.replacesId);
  }
  const latest = new Map<string, Claim>();
  for (const event of visible) {
    if (event.kind !== "claim" || event.personId !== person.id || removed.has(event.id) ||
        event.validFrom > at || at >= event.validUntil) continue;
    const current = latest.get(event.sourceId);
    if (!current || event.validFrom > current.validFrom ||
        (event.validFrom === current.validFrom && event.receivedAt > current.receivedAt) ||
        (event.validFrom === current.validFrom && event.receivedAt === current.receivedAt && event.id > current.id)) {
      latest.set(event.sourceId, event);
    }
  }
  if ([...latest.values()].some((claim) => claim.state === "busy")) {
    return { state: "busy", reason: "busy" };
  }
  if (person.requiredSources.some((source) => latest.get(source)?.state !== "available")) {
    return { state: "unknown", reason: "missing" };
  }
  return { state: "available", reason: "confirmed" };
}

/** Demo room policy: busy if anyone is busy; unknown if anyone is unknown. */
export function roomState(
  log: Evidence[], room: Room, people: Person[], at: number, knowledgeAt = Number.POSITIVE_INFINITY,
): Result {
  const members = room.personIds.map((id) => people.find((person) => person.id === id));
  if (members.length === 0 || members.some((person) => !person)) return { state: "unknown", reason: "missing" };
  const states = members.map((person) => personState(log, person!, at, knowledgeAt));
  if (states.some((result) => result.state === "busy")) return { state: "busy", reason: "busy" };
  if (states.some((result) => result.state === "unknown")) return { state: "unknown", reason: "missing" };
  return { state: "available", reason: "confirmed" };
}
