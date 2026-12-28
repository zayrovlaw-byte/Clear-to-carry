/* Runs once when the server starts. On a regular server, starts the hourly client-reminder check
   (lib/reminders.js). Set REMINDERS=off to disable it. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.REMINDERS === "off") return;
  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) return; // Netlify runs netlify/functions/reminders.mjs hourly instead
  const { runReminders } = await import("./lib/reminders");
  const tick = () =>
    runReminders()
      .then((n) => { if (n) console.log(`[reminders] sent ${n}`); })
      .catch((e) => console.error("[reminders]", e.message));
  setTimeout(tick, 60 * 1000);
  setInterval(tick, 60 * 60 * 1000);
}
