import { useMemo, useState } from "react";
import { appendEvidence, personState, roomState, type Claim, type Evidence, type State } from "./engine.ts";
import { initialEvidence, people, rooms, start } from "./demo.ts";

const copy = {
  en: { title: "Availability Light", subtitle: "Local evidence demo · fictional people and signals", people: "People", rooms: "Rooms", clock: "Simulated time", available: "Available", busy: "Busy", unknown: "Unknown", setBusy: "Set busy for one hour", setAvailable: "Set available for one hour", reset: "Reset manual choice", explanation: "A room is Busy if a member is Busy, Unknown if no one is Busy and a member is Unknown, and Available only when all members are Available.", privacy: "Only derived states are shown. No meeting details are stored in this demo.", note: "Demo policy for review; precedence and room rules are not yet final." },
  es: { title: "Luz de disponibilidad", subtitle: "Demostración local · personas y señales ficticias", people: "Personas", rooms: "Habitaciones", clock: "Hora simulada", available: "Disponible", busy: "Ocupada", unknown: "Desconocido", setBusy: "Marcar ocupada por una hora", setAvailable: "Marcar disponible por una hora", reset: "Restablecer elección manual", explanation: "Una habitación está Ocupada si alguien está Ocupado, Desconocida si nadie está Ocupado y alguien está Desconocido, y Disponible solo cuando todos están Disponibles.", privacy: "Solo se muestran estados derivados. Esta demostración no guarda detalles de reuniones.", note: "Política de demostración para revisar; la precedencia y las reglas por habitación aún no son definitivas." },
} as const;

export function App() {
  const [language, setLanguage] = useState<"en" | "es">("en");
  const [time, setTime] = useState(start);
  const [log, setLog] = useState<Evidence[]>(initialEvidence);
  const t = copy[language];
  const statusLabel = (state: State) => t[state];
  const roomResults = useMemo(() => rooms.map((room) => ({ room, result: roomState(log, room, people, time) })), [log, time]);

  function setManual(personId: string, state: "busy" | "available") {
    const claim: Claim = {
      kind: "claim", id: `manual-${personId}-${time}-${state}-${crypto.randomUUID()}`,
      personId, sourceId: "manual", state, validFrom: time,
      validUntil: time + 60 * 60 * 1000, receivedAt: time,
    };
    setLog((current) => appendEvidence(current, [claim]));
  }

  function resetManual(personId: string) {
    const active = log.filter((event): event is Claim => event.kind === "claim" && event.personId === personId && event.sourceId === "manual" && event.validFrom <= time && time < event.validUntil);
    if (!active.length) return;
    setLog((current) => appendEvidence(current, active.map((event) => ({ kind: "retraction", id: `reset-${event.id}-${crypto.randomUUID()}`, targetId: event.id, receivedAt: time }))));
  }

  return <main className="layout">
    <header>
      <div><h1>{t.title}</h1><p>{t.subtitle}</p></div>
      <label className="language">Language / Idioma <select value={language} onChange={(event) => setLanguage(event.target.value as "en" | "es")}><option value="en">English</option><option value="es">Español</option></select></label>
    </header>
    <section className="clock"><label htmlFor="clock">{t.clock}</label><input id="clock" type="range" min={start} max={start + 3 * 60 * 60 * 1000} step={5 * 60 * 1000} value={time} onChange={(event) => setTime(Number(event.target.value))}/><output htmlFor="clock">{new Date(time).toLocaleString(language === "es" ? "es-CL" : "en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC</output></section>
    <div className="columns">
      <section><h2>{t.people}</h2><div className="cards">{people.map((person) => { const result = personState(log, person, time); return <article key={person.id} className="card"><h3>{person.label}</h3><p className={`status ${result.state}`} aria-live="polite">{statusLabel(result.state)}</p><div className="actions"><button onClick={() => setManual(person.id, "busy")}>{t.setBusy}</button><button onClick={() => setManual(person.id, "available")}>{t.setAvailable}</button><button onClick={() => resetManual(person.id)}>{t.reset}</button></div></article>; })}</div></section>
      <section><h2>{t.rooms}</h2><div className="cards">{roomResults.map(({room,result}) => <article key={room.id} className="card"><h3>{room.label}</h3><p className={`status ${result.state}`} aria-live="polite">{statusLabel(result.state)}</p><p>{room.personIds.map((id) => people.find((person) => person.id === id)?.label).join(", ")}</p></article>)}</div></section>
    </div>
    <aside><p>{t.explanation}</p><p>{t.privacy}</p><p><strong>{t.note}</strong></p></aside>
  </main>;
}
