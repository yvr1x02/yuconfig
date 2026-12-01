import { env } from "./env";

/**
 * Sends the sign-in link. With RESEND_API_KEY it uses Resend's HTTP API;
 * in development without a key the link is printed in the terminal.
 */
export async function sendLoginEmail(to: string, link: string) {
  // End-to-end tests read sign-in links from a local file instead of a mailbox.
  const outbox = process.env.MAIL_OUTBOX;
  if (outbox) {
    const { appendFile } = await import("node:fs/promises");
    await appendFile(outbox, `${JSON.stringify({ to, link, at: new Date().toISOString() })}\n`);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // MAIL_LOG_LINKS=1 allows it in a local production build (`pnpm build && pnpm start`).
    if (process.env.NODE_ENV === "production" && process.env.MAIL_LOG_LINKS !== "1") {
      throw new Error("RESEND_API_KEY mancante: impossibile inviare il link di accesso");
    }
    console.info(`\n[yuconfig] Link di accesso per ${to}:\n${link}\n`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "YuConfig <accesso@resend.dev>",
      to,
      subject: "Il tuo link per entrare in YuConfig",
      text: `Ciao,\n\nper entrare nel pannello del tuo sito apri questo link entro 15 minuti:\n${link}\n\nSe non hai chiesto tu l'accesso, ignora questa email.\n\n${env.appUrl()}`,
      html: `<p>Ciao,</p><p>per entrare nel pannello del tuo sito apri questo link entro 15 minuti:</p><p><a href="${link}">Entra in YuConfig</a></p><p style="color:#666">Se non hai chiesto tu l'accesso, ignora questa email.</p>`,
    }),
  });
  if (!response.ok) {
    throw new Error(`Invio email fallito (${response.status})`);
  }
}
