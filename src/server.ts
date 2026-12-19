// AI receptionist server: Twilio phone calls + website chat widget, one server for many clients.
import express from "express";
import fs from "node:fs";
import crypto from "node:crypto";
import twilio from "twilio";
import { loadClient, type BusinessConfig } from "./config.js";
import { nextTurn, type ChatMessage, type Turn } from "./brain.js";

const PORT = Number(process.env.PORT ?? 3000);
const PUBLIC_URL = process.env.PUBLIC_URL ?? `http://localhost:${PORT}`;
const sms =
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ---- conversation memory (in-process; fine for a single server) ----
type Session = { history: ChatMessage[]; lead: Turn["lead"]; notified: boolean; updated: number };
const sessions = new Map<string, Session>();
function session(key: string): Session {
  let s = sessions.get(key);
  if (!s) sessions.set(key, (s = { history: [], lead: null, notified: false, updated: Date.now() }));
  s.updated = Date.now();
  return s;
}
setInterval(() => {
  for (const [k, s] of sessions) if (Date.now() - s.updated > 60 * 60 * 1000) sessions.delete(k);
}, 10 * 60 * 1000).unref();

// ---- lead notification: log to file + text the owner ----
async function notifyOwner(b: BusinessConfig, s: Session, channel: string) {
  if (!s.lead || s.notified) return;
  s.notified = true;
  const l = s.lead;
  const record = { time: new Date().toISOString(), client: b.id, channel, ...l };
  fs.appendFileSync("leads.jsonl", JSON.stringify(record) + "\n");
  const text =
    `${l.urgent ? "🚨 URGENT " : ""}New ${channel} lead for ${b.name}\n` +
    `${l.caller_name} - ${l.callback_number}\n${l.reason}` +
    (l.appointment_request ? `\nWants: ${l.appointment_request}` : "");
  console.log("[lead]", text.replace(/\n/g, " | "));
  if (sms && process.env.TWILIO_FROM_NUMBER) {
    await sms.messages
      .create({ to: b.ownerSms, from: process.env.TWILIO_FROM_NUMBER, body: text })
      .catch((e) => console.error("SMS failed:", e.message));
  }
}

// ---- PHONE (Twilio Voice webhooks) ----
// Verifies requests really come from Twilio when TWILIO_AUTH_TOKEN is set.
const twilioOnly = process.env.TWILIO_AUTH_TOKEN
  ? twilio.webhook({ host: new URL(PUBLIC_URL).host, protocol: "https" })
  : (_req: express.Request, _res: express.Response, next: express.NextFunction) => next();

function say(vr: twilio.twiml.VoiceResponse, b: BusinessConfig, text: string) {
  vr.say({ voice: (b.voice ?? "Polly.Joanna-Neural") as any }, text);
}
function listen(vr: twilio.twiml.VoiceResponse, b: BusinessConfig) {
  vr.gather({
    input: ["speech"],
    action: `${PUBLIC_URL}/voice/${b.id}/turn`,
    speechTimeout: "auto",
    speechModel: "phone_call",
    enhanced: true,
    actionOnEmptyResult: true,
  });
}

app.post("/voice/:clientId", twilioOnly, (req, res) => {
  const b = loadClient(String(req.params.clientId));
  const vr = new twilio.twiml.VoiceResponse();
  if (!b) {
    vr.say("Sorry, this number is not configured.");
    return res.type("text/xml").send(vr.toString());
  }
  const s = session(`call:${req.body.CallSid}`);
  s.history.push({ role: "user", content: `(phone call connected from ${req.body.From ?? "unknown number"})` });
  s.history.push({ role: "assistant", content: b.greeting });
  say(vr, b, b.greeting);
  listen(vr, b);
  res.type("text/xml").send(vr.toString());
});

app.post("/voice/:clientId/turn", twilioOnly, async (req, res) => {
  const b = loadClient(String(req.params.clientId));
  const vr = new twilio.twiml.VoiceResponse();
  if (!b) return res.type("text/xml").send(vr.hangup().toString());
  const s = session(`call:${req.body.CallSid}`);
  const heard = (req.body.SpeechResult ?? "").trim();
  s.history.push({ role: "user", content: heard || "(caller was silent)" });
  try {
    const turn = await nextTurn(b, "phone", s.history);
    s.history.push({ role: "assistant", content: turn.reply });
    if (turn.lead) s.lead = turn.lead;
    say(vr, b, turn.reply);
    if (turn.lead?.urgent) await notifyOwner(b, s, "phone");
    if (turn.end_conversation) {
      await notifyOwner(b, s, "phone");
      vr.hangup();
    } else listen(vr, b);
  } catch (e: any) {
    console.error("turn failed:", e.message);
    say(vr, b, "Sorry, I'm having trouble right now. Please leave your name and number after the tone.");
    vr.record({ maxLength: 120, playBeep: true });
  }
  res.type("text/xml").send(vr.toString());
});

// Twilio calls this when the call ends (set as the number's "Call status changes" webhook).
app.post("/voice/:clientId/status", twilioOnly, async (req, res) => {
  const b = loadClient(String(req.params.clientId));
  const s = sessions.get(`call:${req.body.CallSid}`);
  if (b && s) await notifyOwner(b, s, "phone");
  res.sendStatus(204);
});

// ---- WEBSITE CHAT ----
app.use("/chat", (req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*").set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.post("/chat/:clientId", async (req, res) => {
  const b = loadClient(String(req.params.clientId));
  if (!b) return res.status(404).json({ error: "unknown client" });
  const sid = typeof req.body.sessionId === "string" ? req.body.sessionId.slice(0, 64) : crypto.randomUUID();
  const text = String(req.body.message ?? "").slice(0, 2000);
  const s = session(`chat:${b.id}:${sid}`);
  if (s.history.length > 60) return res.json({ sessionId: sid, reply: "Thanks! Someone from our team will follow up shortly." });
  s.history.push({ role: "user", content: text });
  try {
    const turn = await nextTurn(b, "chat", s.history);
    s.history.push({ role: "assistant", content: turn.reply });
    if (turn.lead) s.lead = turn.lead;
    if (turn.lead && (turn.lead.urgent || turn.end_conversation)) await notifyOwner(b, s, "chat");
    res.json({ sessionId: sid, reply: turn.reply });
  } catch (e: any) {
    console.error("chat failed:", e.message);
    res.status(500).json({ sessionId: sid, reply: "Sorry, something went wrong. Please call us instead." });
  }
});

app.get("/widget.js", (_req, res) => res.type("application/javascript").sendFile("widget.js", { root: "public" }));
app.get("/demo/:clientId", (req, res) => {
  const b = loadClient(String(req.params.clientId));
  if (!b) return res.status(404).send("Unknown client");
  res.send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${b.name} – AI receptionist demo</title></head>
<body style="font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px">
<h1>${b.name}</h1><p>This is a demo of the AI receptionist. Click the chat bubble in the corner and talk to it like a customer would.</p>
<script src="/widget.js" data-client="${b.id}" data-name="${b.name}"></script></body></html>`);
});

app.get("/health", (_req, res) => res.send("ok"));
app.listen(PORT, () => console.log(`AI receptionist listening on ${PUBLIC_URL}`));
