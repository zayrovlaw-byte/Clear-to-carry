/* Netlify scheduled function: once an hour, ask the site to send any client
   reminders that are due (see app/api/cron/reminders/route.js). */
export default async () => {
  const base = process.env.URL || process.env.SITE_URL || "https://cleartocarrynyc.com";
  const r = await fetch(`${base}/api/cron/reminders`, { headers: { "user-agent": "c2c-reminders" } });
  console.log("[reminders]", r.status, await r.text());
};

export const config = { schedule: "@hourly" };
