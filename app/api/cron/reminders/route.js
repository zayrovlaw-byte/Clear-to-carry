import { NextResponse } from "next/server";
import { runReminders } from "@/lib/reminders";

/* Called hourly by netlify/functions/reminders.mjs. Safe to call at any time:
   reminders go out only 9am–7pm New York time and only when a client's own
   schedule says one is due, so an extra call cannot send anything early. */
export const dynamic = "force-dynamic";
export async function GET() {
  if (process.env.REMINDERS === "off") return NextResponse.json({ ok: true, sent: 0, off: true });
  const sent = await runReminders();
  return NextResponse.json({ ok: true, sent });
}
