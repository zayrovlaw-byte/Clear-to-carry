import crypto from "crypto";
import { readDoc, writeDoc } from "@/lib/store";

/* Lead pipeline stages, in funnel order. Edit labels freely; ids are stored. */
export const LEAD_STAGES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "consult", label: "Consult booked" },
  { id: "retained", label: "Retained" },
  { id: "lost", label: "Not a fit / lost" },
];

/* Client status after filing, shown in the client portal tracker. */
export const APP_STATUS = ["Filed with the License Division", "Under investigation", "Interview", "Decision"];

/* One write at a time within this server, plus a version check in storage so
   writes from different servers cannot erase each other (see lib/store.js).
   fn(current) returns { next, result }; `next` undefined means no change. */
let chain = Promise.resolve();
function locked(fn) {
  const run = chain.then(fn, fn);
  chain = run.catch(() => {});
  return run;
}
function mutate(file, fn) {
  return locked(async () => {
    for (let attempt = 0; attempt < 6; attempt++) {
      const { data, etag } = await readDoc(file, []);
      const { next, result } = fn(data);
      if (next === undefined) return result;
      if (await writeDoc(file, next, etag)) return result;
      await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
    }
    throw new Error("Storage busy, please try again.");
  });
}
const readJson = async (file, fallback) => (await readDoc(file, fallback)).data;

/* ---------------- consultation calendar ---------------- */
/* Booked start times. A slot is held the moment a client books it, so two
   clients can never take the same time (the write is version-checked). */
export const listAppointments = () => readJson("appointments.json", []);

export function reserveSlot(start, clientId, isOpen) {
  return mutate("appointments.json", (list) => {
    const taken = list.filter((a) => !a.cancelled).map((a) => a.start);
    if (!isOpen(start, taken)) return { result: false };
    return { next: [...list, { start, clientId, at: new Date().toISOString() }], result: true };
  });
}

export function releaseSlot(clientId) {
  return mutate("appointments.json", (list) => {
    const i = list.findIndex((a) => a.clientId === clientId && !a.cancelled);
    if (i === -1) return { result: false };
    const next = list.slice(); next[i] = { ...next[i], cancelled: new Date().toISOString() };
    return { next, result: true };
  });
}

/* ---------------- leads ---------------- */
export function addLead(lead) {
  const record = { id: crypto.randomUUID(), stage: "new", ...lead, at: new Date().toISOString() };
  return mutate("leads.json", (leads) => ({ next: [...leads, record], result: record }));
}

export const listLeads = () => readJson("leads.json", []);

export function updateLead(id, patch) {
  return mutate("leads.json", (leads) => {
    const i = leads.findIndex((l) => l.id === id);
    if (i === -1) return { result: null };
    const next = [...leads];
    next[i] = { ...leads[i], ...patch, updatedAt: new Date().toISOString() };
    return { next, result: next[i] };
  });
}

/* ---------------- clients ---------------- */
export function addClient(client) {
  {
    const record = {
      id: crypto.randomUUID(),
      ref: "CTC" + crypto.randomInt(100000, 999999),
      phase: 1,
      docs: {},
      paymentVerified: false,
      appStatus: 0,
      createdAt: new Date().toISOString(),
      ...client,
    };
    return mutate("clients.json", (clients) => ({ next: [...clients, record], result: record }));
  }
}

export const listClients = () => readJson("clients.json", []);

export async function getClient(id) {
  if (!id) return null;
  const clients = await readJson("clients.json", []);
  return clients.find((c) => c.id === id) || null;
}

/* patch may be an object or a function of the current record (for safe
   read-modify-write of nested fields like docs). */
export function updateClient(id, patch) {
  return mutate("clients.json", (clients) => {
    const i = clients.findIndex((c) => c.id === id);
    if (i === -1) return { result: null };
    const p = typeof patch === "function" ? patch(clients[i]) : patch;
    const next = [...clients];
    next[i] = { ...clients[i], ...p, updatedAt: new Date().toISOString() };
    return { next, result: next[i] };
  });
}

/* What the client's own browser is allowed to see: no attorney notes, no
   server file names. */
export function publicClient(c) {
  const { adminNotes, log, reminders, remindersPaused, ...rest } = c;
  const docs = {};
  for (const [k, d] of Object.entries(c.docs || {})) docs[k] = { name: d.name, at: d.at, status: d.status };
  return { ...rest, docs };
}

export function siteUrl() {
  return (process.env.SITE_URL || "https://cleartocarrynyc.com").replace(/\/$/, "");
}

export function portalLink(client) {
  const prefix = client.lang && client.lang !== "en" ? "/" + client.lang : "";
  return `${siteUrl()}${prefix}/apply?view=portal&id=${encodeURIComponent(client.id)}`;
}

/* ---------------- activity log ----------------
   Every client record keeps a timeline: who did what, and every email sent.
   `by` is a staff name, "Client", "Stripe" or "System". */
export function addLog(id, text, by = "System") {
  return updateClient(id, (cur) => ({ log: [...(cur.log || []), { at: new Date().toISOString(), text, by }] }));
}
