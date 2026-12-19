# Sales Kit: Selling the AI Receptionist to Local Businesses

## 1. Who needs it most

Best buyers are businesses where **one missed call is a lost job worth hundreds of dollars** and the owner is usually busy with their hands.

| Rank | Industry | Why they buy | Typical job value |
|---|---|---|---|
| 1 | Plumbers, HVAC, electricians, roofers, garage door | On job sites all day, emergencies after hours, the caller just phones the next company | $200–$10,000 |
| 2 | Dentists, chiropractors, med spas, vets | Front desk swamped, after-hours new patients. Industry studies report ~32% of healthcare calls go unanswered | $150–$3,000 lifetime |
| 3 | Law firms (injury, family, criminal) | ~28% of legal calls missed, and one client can be worth thousands | $1,000+ |
| 4 | Auto repair, towing, locksmiths, pest control, cleaners | Owner-operators who can't answer while working | $100–$1,000 |

Skip restaurants and retail at first: low value per call, and they're hard to sell.

**The numbers to use in a pitch:** depending on the study, home-service businesses miss between 14% and 48% of calls, and most missed callers never get a call back within 48 hours.
These are vendor studies, so present them as "industry research," not hard fact. The strongest proof is your own test call (below).

## 2. Finding leads (free)

1. Search Google Maps for "[industry] near [city]", e.g. "plumber Round Rock TX".
2. Look for **small, owner-run** businesses: 10–150 reviews, one location, an owner's name in the reviews.
3. **Qualify with a mystery call.** Phone them at lunch, or at 6:30pm. If it goes to voicemail or rings out, they're a lead. Write down what happened.
4. Read the 1–3 star reviews for "never called back," "couldn't reach," "no answer." That's your pitch, written by their own customers.
5. Get the email from their website's contact page, or from the Facebook "About" section. Track everything in `leads.csv`.

Aim for 20 qualified leads a week. Expect 3–5% of cold emails to turn into a meeting, and about 25% of follow-up phone calls from you.

## 3. Pricing

Comparable products cost **$50–$300/month as DIY software**, which the owner has to set up themselves, and **$175–$700+/month for human answering services**.
You sit in between: done-for-you, local, and cheaper than a human service.

| Plan | Price | Includes | Your cost* | Your margin |
|---|---|---|---|---|
| **Starter** | **$149/mo** | Missed-call and after-hours phone answering, text alerts, up to 100 calls | ~$30 | ~80% |
| **Pro** (push this one) | **$299/mo** | 24/7 phone + website chat, urgent alerts, monthly lead report, up to 300 calls | ~$90 | ~70% |
| **Premium** | **$499/mo** | Up to 800 calls, bilingual (English/Spanish), calendar booking link, priority changes | ~$240 | ~50% |

- **Setup fee:** $199 (Starter) / $299 (Pro and Premium). Waive it to close a deal, never discount the monthly price.
- **Overage:** $0.50 per call above the plan limit.
- **Risk reversal:** "First 14 days free. If it doesn't catch at least one job you'd have missed, you don't pay."
- **Annual prepay:** 2 months free.

*Estimated at ~$0.30 per call, the plan's full call volume, and a $1.15 number.

**10 Pro clients ≈ $3,000/month recurring, ≈ $2,100 profit.**

## 4. Cold email sequence

Send from your own Gmail, **at most ~30 a day**, one business at a time, personalized. Fill in the [brackets].

### Email 1: Day 1
**Subject:** missed your call today, [Business]

> Hi [Owner first name],
>
> I called [Business] at [time] today about [a water heater question] and it went to voicemail. Totally normal when you're on a job.
> The catch is that most people who reach voicemail just call the next [plumber] on Google.
>
> I set up AI receptionists for local [plumbers] in [area]. It answers every call you miss, 24/7, knows your prices and service area,
> spots emergencies, and texts you the caller's name, number and what they need within seconds.
>
> I already built one for [Business] so you can try it: [demo link]
> (Or call [demo number] and pretend to be a customer.)
>
> Pro plan is $299/month, and the first 14 days are free. One saved job usually pays for the year.
> Worth a 10-minute call this week?
>
> [Your name]
> [Phone] · [Your mailing address]
> Not interested? Just reply "no" and I won't email again.

### Email 2: Day 4
**Subject:** re: missed your call today, [Business]

> Hi [Name], quick follow-up. I saw a review from [month] where a customer said "[couldn't get anyone on the phone]".
> That's exactly what this fixes. The demo built for you is still live: [demo link]. Want me to turn it on for a free 2-week trial?

### Email 3: Day 10 (breakup)
**Subject:** closing the loop

> Hi [Name], I'll stop reaching out after this. If after-hours calls ever become a headache, reply here and I'll have you live the same day. Good luck this season!

**Legal (CAN-SPAM):** use honest subject lines, include your real mailing address, honor opt-outs right away, and never buy email lists.

## 5. Phone script (you call them, not the AI)

Automated or AI-voice cold calls are restricted under US robocall law (TCPA), so **make these calls yourself**.

> "Hi, is this [Owner]? This is [Name]. I'm local, in [city]. Quick question: when you're on a job and the phone rings, who answers it?
> *(listen)*
> Got it. I build AI receptionists for [plumbers] around here. It picks up every call you miss, books the details, and texts you right away.
> I actually built one already for [Business]. Can I text you the link to try it? It takes 30 seconds."

**Goal of the call:** get permission to text the demo link, then book a 10-minute follow-up.

## 6. Objection handling

| They say | You say |
|---|---|
| "Customers hate robots." | "That's why it sounds natural, says it's your assistant, and only covers calls you'd miss anyway. Voicemail is the real robot, and most people hang up on it." |
| "Too expensive." | "What's your average job? [$400.] So one extra job a month is a 30% return. If it doesn't catch one in the trial, you pay nothing." |
| "I already have an answering service." | "What do you pay? [$400+.] This costs less, works 24/7 with no hold times, and knows your prices." |
| "I'll think about it." | "Totally fair. How about I just switch on the free trial on missed calls only? Nothing changes unless you miss a call." |

## 7. Onboarding questionnaire (fill one out per new client)

1. Business name, city, service area
2. Hours, plus what counts as an emergency and what to say for one
3. Services and the prices they're happy to quote ("from $X")
4. Top 5 questions customers ask, and the answers
5. Owner's mobile number for text alerts, and an email address
6. Online booking link (if any)
7. Missed calls only, or answer everything?
8. Greeting wording and voice preference (female/male)

Then copy `clients/demo-plumbing.json`, fill it in, connect their Twilio number, place three test calls, and send them the go-live text.

## 8. Every month, per client
- Send a lead report from `leads.jsonl` ("Your receptionist caught 23 calls, 6 marked urgent").
- Ask for a referral once they've seen it catch a job. Happy contractors know other contractors.
