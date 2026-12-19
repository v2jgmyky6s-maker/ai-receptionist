# AI Receptionist for Local Businesses

One server answers **phone calls** and **website chat** for any number of client businesses.
For each call it answers questions from the business's own facts, captures name, number and reason,
flags emergencies, and **texts the owner a lead summary**. Every lead is also saved to `leads.jsonl`.

```
Caller ──> Twilio number ──> /voice/<client>  ──┐
Website ──> chat widget  ──> /chat/<client>   ──┼──> Claude (business facts from clients/<client>.json)
                                                └──> SMS to owner + leads.jsonl
```

## 1. One-time setup (about 30 minutes)

1. **Install Node.js 20+**, then in this folder run:
   ```bash
   npm install
   ```
2. **Claude API access**: create an account at console.anthropic.com. Either run `ant auth login`, or create an API key and set `ANTHROPIC_API_KEY`.
3. **Twilio**: create an account at twilio.com and buy one phone number per client (about $1.15/month). Note your Account SID and Auth Token.
4. **Host it** somewhere with a public HTTPS URL. Render, Railway and Fly.io all work (start command: `npm start`).
   For a quick local test, use `ngrok http 3000`.
5. Set these environment variables on the host (see `.env.example`):
   `ANTHROPIC_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `PUBLIC_URL`.

## 2. Add a new client (about 15 minutes each)

1. Copy `clients/demo-plumbing.json` to `clients/<their-name>.json`. Use lowercase letters and dashes in the name, e.g. `joes-hvac`.
2. Fill in their hours, services and prices, FAQs, emergency rules, and the owner's mobile number (`ownerSms`).
   Use the onboarding questionnaire in `SALES-KIT.md`.
3. In Twilio, open their number and set:
   - **A call comes in** → Webhook → `https://YOUR-SERVER/voice/<their-name>` (HTTP POST)
   - **Call status changes** → `https://YOUR-SERVER/voice/<their-name>/status`
4. Pick how calls reach the AI:
   - **After-hours and missed calls only** (most popular): the business sets "forward when busy or no answer" on their phone line to the Twilio number.
   - **Answer everything**: they forward all calls, or put the Twilio number on their website and Google profile.
5. Website chat: they paste one line into their site:
   ```html
   <script src="https://YOUR-SERVER/widget.js" data-client="<their-name>" data-name="Their Business"></script>
   ```
6. Test it: call the number, and open `https://YOUR-SERVER/demo/<their-name>`.

**Sales tip:** set up a client file for a prospect *before* you contact them, then send the
`/demo/<their-name>` link. Seeing a receptionist that already knows their business sells it better than any pitch.

## Running costs (estimate)

| Item | Approx. cost |
|---|---|
| Twilio number | ~$1.15 / month per client |
| Twilio voice + speech recognition | ~$0.10–0.20 per 3-minute call |
| Claude (Opus 5.5, low effort) | ~$0.05–0.15 per call |
| Hosting | $0–20 / month total |

Budget about **$0.30 per call**. A client getting 200 calls a month costs you about $60.

## Notes
- If the main model declines a request, `fallbacks: "default"` retries on a backup model inside the same API call. Remove it in `src/brain.ts` if you don't want that.
- Effort is set to `low` to keep phone replies fast. If answers are too thin, raise it to `medium`.
- Conversations are held in memory, so run a single server instance.
- The receptionist says it's a virtual assistant. Keep that: several states require AI disclosure.
