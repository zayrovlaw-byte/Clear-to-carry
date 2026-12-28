import { NextResponse } from "next/server";
import { storageInfo, readDoc, writeDoc } from "@/lib/store";
import { mailCheck } from "@/lib/mail";

export const dynamic = "force-dynamic";

const step = async (name, fn, out, ms = 6000) => {
  const t = Date.now();
  try {
    const r = await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error("timed out")), ms))]);
    out[name] = { ok: true, ms: Date.now() - t, r: r === undefined ? null : typeof r === "object" && r ? Object.keys(r) : r };
  } catch (e) {
    out[name] = { ok: false, ms: Date.now() - t, error: e.message };
  }
};

/* Launch self-check. Reports only yes/no, timings and error messages, never settings or records.
   /api/health          storage check
   /api/health?mail=1   also tests the Gmail login */
export async function GET(req) {
  const out = { storage: await storageInfo(), steps: {} };
  const s = out.steps;
  if (out.storage.mode === "netlify-blobs") {
    const { getStore } = await import("@netlify/blobs");
    const raw = getStore({ name: "c2c-data", consistency: "strong" });
    const key = "health-" + Date.now();
    await step("plainWrite", () => raw.setJSON(key, { at: 1 }), s);
    await step("plainRead", () => raw.get(key, { type: "json" }), s);
    await step("conditionalNew", () => raw.setJSON(key + "-n", { at: 1 }, { onlyIfNew: true }), s);
    await step("withMetadata", () => raw.getWithMetadata(key, { type: "json" }), s);
    await step("missingGet", () => raw.get("missing-" + key, { type: "json" }), s);
    await step("missingWithMetadata", () => raw.getWithMetadata("missing-" + key, { type: "json" }), s);
    await step("cleanup", async () => { await raw.delete(key); await raw.delete(key + "-n"); }, s);
  }
  await step("appRead", () => readDoc("health.json", null), s);
  await step("appWrite", async () => {
    const { etag } = await readDoc("health.json", null);
    return writeDoc("health.json", { at: new Date().toISOString() }, etag);
  }, s);
  out.settings = {
    ADMIN_USERS: Boolean(process.env.ADMIN_USERS),
    SMTP_USER: Boolean(process.env.SMTP_USER),
    SMTP_PASS: Boolean(process.env.SMTP_PASS),
    NOTIFY_EMAIL: Boolean(process.env.NOTIFY_EMAIL),
    SITE_URL: Boolean(process.env.SITE_URL),
    NEXT_PUBLIC_ZELLE_TO: Boolean(process.env.NEXT_PUBLIC_ZELLE_TO),
    NEXT_PUBLIC_BOOKING_URL: Boolean(process.env.NEXT_PUBLIC_BOOKING_URL),
  };
  if (new URL(req.url).searchParams.get("mail")) await step("mail", mailCheck, s, 9000);
  return NextResponse.json(out, { headers: { "cache-control": "no-store" } });
}
