import { NextResponse } from "next/server";
import { listAppointments } from "@/lib/db";
import { openSlots } from "@/lib/schedule";

export const dynamic = "force-dynamic";

/* Open consultation times for the booking calendar. */
export async function GET() {
  try {
    const taken = (await listAppointments()).filter((a) => !a.cancelled).map((a) => a.start);
    return NextResponse.json({ slots: openSlots(taken) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ slots: [], error: "unavailable" }, { status: 500 });
  }
}
