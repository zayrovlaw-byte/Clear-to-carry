import { NextResponse } from "next/server";
import { storageInfo, readDoc, writeDoc } from "@/lib/store";
import { mailCheck } from "@/lib/mail";

export const dynamic = "force-dynamic";

/* Launch self-check. Reports only yes/no and error messages, never settings or records.
   /api/health          storage check
   /api/health?mail=1   also tests the Gmail login */
export async function GET(req) {
  const out = { storage: await storageInfo() };
  if (out.storage.mode !== "unavailable") {
    const t = Date.now();
    try {
      const { etag } = await readDoc("health.json", null);
      const wrote = await writeDoc("health.json", { at: new Date().toISOString() }, etag);
      const back = await readDoc("health.json", null);
      out.storage.writeRead = wrote && back.data?.at ? "ok" : "failed";
      out.storage.ms = Date.now() - t;
    } catch (e) {
      out.storage.writeRead = "failed";
      out.storage.error = e.message;
    }
  }
  out.settings = {
    ADMIN_USERS: Boolean(process.env.ADMIN_USERS),
    SMTP_USER: Boolean(process.env.SMTP_USER),
    SMTP_PASS: Boolean(process.env.SMTP_PASS),
    NOTIFY_EMAIL: Boolean(process.env.NOTIFY_EMAIL),
    SITE_URL: Boolean(process.env.SITE_URL),
    NEXT_PUBLIC_ZELLE_TO: Boolean(process.env.NEXT_PUBLIC_ZELLE_TO),
  };
  if (new URL(req.url).searchParams.get("mail")) out.mail = await mailCheck();
  return NextResponse.json(out, { headers: { "cache-control": "no-store" } });
}
