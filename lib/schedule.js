/* Consultation calendar: which dates and times clients can book.
   Edit these to change the attorney's bookable hours. All times are New York time. */
export const SCHEDULE = {
  tz: "America/New_York",
  // 0 = Sunday … 6 = Saturday. Each day lists [start, end] blocks in 24h "HH:MM".
  hours: {
    0: [["10:00", "19:00"]],   // Sunday
    1: [["10:00", "19:00"]],
    2: [["10:00", "19:00"]],
    3: [["10:00", "19:00"]],
    4: [["10:00", "19:00"]],
    5: [["10:00", "shabbat"]], // Friday: until Shabbat (see below)
    // 6 (Saturday) is closed.
  },
  // Fridays: the last appointment ends this many minutes before candle lighting
  // in New York (18 minutes before sunset), worked out for each Friday.
  shabbatBufferMinutes: 60,
  slotMinutes: 30,      // length of each appointment
  minNoticeHours: 18,   // earliest a client can book ahead
  daysAhead: 21,        // how far ahead the calendar opens
  // Dates the office is closed ("YYYY-MM-DD"), e.g. holidays or court days.
  closed: (process.env.BOOKING_CLOSED_DATES || "")
    .split(",").map((s) => s.trim()).filter(Boolean),
};

/* Offset of a time zone from UTC, in minutes, at a given instant. */
function tzOffset(ms, tz) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(ms)).map((x) => [x.type, x.value])
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return (asUtc - ms) / 60000;
}

/* Wall-clock time in the office time zone -> UTC milliseconds. */
function zoned(y, m, d, hh, mm, tz) {
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - tzOffset(guess, tz) * 60000;
  return guess - tzOffset(first, tz) * 60000;
}

/* Sunset in New York City (UTC ms) for a calendar date, NOAA solar formula. */
function sunsetUtc(y, m, d) {
  const lat = 40.7128, lng = -74.006, rad = Math.PI / 180;
  const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1, 12)) / 86400000);
  const J = n - lng / 360;
  const M = (357.5291 + 0.98560028 * J) % 360;
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const L = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545 + J + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
  const dec = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad));
  const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec)));
  return (Jt + w / (2 * Math.PI) - 2440587.5) * 86400000;
}

/* Candle lighting in New York (UTC ms): 18 minutes before sunset. */
export const candleLighting = (y, m, d) => sunsetUtc(y, m, d) - 18 * 60000;

/* Today's date in the office time zone as [y, m, d]. */
function todayParts(now, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date(now)).map((x) => [x.type, x.value]));
  return [+p.year, +p.month, +p.day];
}

/* Every bookable start time (ISO strings) from now through daysAhead, minus `taken`. */
export function openSlots(taken = [], now = Date.now()) {
  const s = SCHEDULE;
  const busy = new Set(taken.map((t) => new Date(t).toISOString()));
  const earliest = now + s.minNoticeHours * 3600000;
  const [y, m, d] = todayParts(now, s.tz);
  const out = [];
  for (let i = 0; i <= s.daysAhead; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    const key = day.toISOString().slice(0, 10);
    if (s.closed.includes(key)) continue;
    const blocks = s.hours[day.getUTCDay()] || [];
    for (const [a, b] of blocks) {
      const [ah, am] = a.split(":").map(Number);
      const Y = day.getUTCFullYear(), Mo = day.getUTCMonth() + 1, D = day.getUTCDate();
      // "shabbat" = stop so the last appointment ends before candle lighting.
      const endMs = b === "shabbat"
        ? candleLighting(Y, Mo, D) - (s.shabbatBufferMinutes || 0) * 60000
        : zoned(Y, Mo, D, +b.split(":")[0], +b.split(":")[1], s.tz);
      for (let t = ah * 60 + am; ; t += s.slotMinutes) {
        const ms = zoned(Y, Mo, D, Math.floor(t / 60), t % 60, s.tz);
        if (ms + s.slotMinutes * 60000 > endMs) break;
        const iso = new Date(ms).toISOString();
        if (ms >= earliest && !busy.has(iso)) out.push(iso);
      }
    }
  }
  return out;
}

export const isOpenSlot = (iso, taken, now) => openSlots(taken, now).includes(new Date(iso).toISOString());

const LOCALE = { en: "en-US", es: "es-US", ru: "ru-RU" };
/* "Tuesday, January 5 at 11:00 AM (New York time)" in the client's language. */
export function formatSlot(iso, lang = "en", withZone = true) {
  const loc = LOCALE[lang] || "en-US";
  const d = new Date(iso);
  const date = d.toLocaleDateString(loc, { timeZone: SCHEDULE.tz, weekday: "long", month: "long", day: "numeric" });
  const time = d.toLocaleTimeString(loc, { timeZone: SCHEDULE.tz, hour: "numeric", minute: "2-digit" });
  const at = { en: "at", es: "a las", ru: "в" }[lang] || "at";
  const zone = { en: " (New York time)", es: " (hora de Nueva York)", ru: " (по нью-йоркскому времени)" }[lang] || "";
  return `${date} ${at} ${time}${withZone ? zone : ""}`;
}
