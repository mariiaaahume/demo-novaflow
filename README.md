

# ✳️ NovaFlow — AI customer assistant for local businesses

**Live demo:** [demo-novaflow.vercel.app](https://demo-novaflow.vercel.app)

NovaFlow is a working MVP of an AI assistant that answers customers, takes bookings and orders, and turns every conversation into a clear report for the business. Four local businesses are included in the demo — a pizzeria, a hotel, a hair salon and a dental clinic — so you can try it as a customer and see, in real time, what the business team would receive.

> Concept project by Maria Hume. The businesses in the demo are used as realistic examples; there is no affiliation with them and no real bookings are sent.

## 🎞️ Preview

https://github.com/user-attachments/assets/0d1f73f8-05d6-4563-9ef3-6544ee8af016


## ✨ Technologies & Tools🛠️ Built with

| Tool | Used for |
|---|---|
| `Figma` | Product flows, UI design and visual identity |
| `Claude Code` | Frontend and backend development |
| `Anthropic API (Claude)` | The assistant's conversations, tickets and translations |
| `HTML5` / `CSS3` / `JavaScript` | The app, without frameworks |
| `GSAP` | Preloader, transitions and motion |
| `Vercel` | Hosting and the serverless function that talks to the AI |
| `PostHog` | Product analytics and the conversion funnel |
| `Vercel Web Analytics` | Visits, countries and devices |

## 🧑‍🎨 My role and📍 The Process

I defined the problem, the scope of the MVP, the product decisions and the full experience: flows, interface, visual identity and the rules the assistant follows. I built it with Claude Code, which wrote the code while I directed what to build, reviewed every version and tested it on desktop and mobile.

The process was a fast loop: design a flow, build it, try it on real devices, find what breaks, and adjust. Most of the work went into the details that make it feel reliable, like how the assistant behaves, how each card reads, and how the chat responds to the mobile keyboard.

## 🧩 The problem

Small local businesses lose customers in the moments they can't answer:

- **Outside opening hours**, when many people decide where to eat, sleep or book an appointment.
- **At peak times**, when staff are busy with the customers already in front of them.
- **With repetitive questions** (opening hours, prices, availability, where they are) that take time but add little value.

Big chains solve this with call centres and booking platforms. A neighbourhood restaurant or salon usually can't afford them, so the phone rings out and the customer goes elsewhere.

## 👥 Who it's for

| | Who | What they need |
|---|---|---|
| **Business** | Owners of small hospitality, beauty and health businesses | Not to lose requests, and to know what customers ask for without reading every message |
| **Customer** | People booking or asking from their phone, often outside opening hours | A quick, clear answer and a way to book or order without calling |

## 💡 Value proposition

**For the customer:** an instant answer, any time, that ends in a concrete action — a booking, an order or a call-back — instead of a voicemail.

**For the business:** every conversation arrives already organised (what it's about, how the customer feels, what's pending), so the team only steps in where it adds value.

## ⚙️ How it works

**Customer side**
1. Choose a business from the selector.
2. Ask anything in natural language, in English or Spanish.
3. The assistant answers using that business's own information and offers the next step: available days on a calendar, time slots, product photos, a map, or an online order.
4. The request is confirmed with a receipt-style summary, pending the business's approval.

**Business side**
- A **live report** shows each request as a ticket with its topic, customer sentiment, status and language.
- A **notification badge** signals new requests as they arrive.

## 📦 MVP scope

**What's in — and why**

| Feature | Why it's in |
|---|---|
| Bookings with a calendar that knows open/closed days and special dates (Christmas, New Year's Eve, bank holidays) | Booking is the most frequent request and the one with the clearest value |
| Online orders for the pizzeria, with a 20 € minimum and a receipt | Tests a second, higher-value action beyond bookings |
| Product and room photos, prices and follow-up questions | Customers decide faster when they can see the options |
| Map card with the business address | "Where are you?" is one of the most repeated questions |
| Call-back time slots instead of asking for personal data | Keeps the conversation private and lowers friction |
| Live business report with tickets and sentiment | It is the business-side value: without it, NovaFlow is just a chatbot |
| English/Spanish with full conversation translation | Tourist areas and international customers |

**What's out — on purpose**
- Real integrations with booking or POS systems.
- Payments.
- Accounts and logins for businesses.
- A business-side admin panel to edit information.

These are needed for a real product, but they don't help validate the core question: *will customers use an AI assistant to book and order, and does the business find the report useful?*

## 🧭 Key product decisions

1. **Ask *when* to call, not *who* you are.** Instead of collecting names and phone numbers, the assistant offers call-back time slots. Less friction for the customer, no personal data in a demo, and a pattern a real business could adopt.
2. **Every choice is a button.** Days, times, rooms and products are shown as options to tap, not something to type. Fewer mistakes and faster completion, especially on mobile.
3. **The business view is part of the product, not an extra.** The report is what makes NovaFlow a business tool rather than a chat widget.
4. **The assistant only uses the business's own information.** It doesn't invent availability or prices, and it never talks about its own rules or reasoning to the customer.
5. **Bookings stay "pending" until the business confirms.** The AI handles the conversation; the business keeps the final say.
6. **Mobile first.** Most customers book from their phone, so the chat follows mobile patterns: the input stays above the keyboard and the conversation scrolls underneath the header.

## 📊 How success is measured

The demo tracks an anonymous funnel with PostHog (no cookies, no personal data):

```
Visit → Business selected → Message sent → Request completed
```

| Event | Question it answers |
|---|---|
| `business_selected` | Do visitors engage, and which business interests them most? |
| `message_sent` | Do they actually use the assistant? |
| `tool_shown` | Which features (calendar, photos, order, map) appear most? |
| `request_completed` | Do they reach a booking or order, and in how many messages? |
| `report_opened` | Do they discover the business view? |
| `language_switched` | How much do people use English vs Spanish? |
| `cta_clicked` | Is there real interest beyond the demo? |

**Main success metric:** the share of visitors who complete a request.

*Status: data collection has just started. Results and the changes made from them will be added here.*

## 🔍 What I learned building it

- **The AI needs product rules, not just knowledge.** Early versions answered in English to Spanish speakers, leaked internal notes, and showed a calendar even when the customer had already given a date. Each one became an explicit rule.
- **Mobile is where it breaks.** The keyboard covering the input, landscape mode and older iPhones (one small piece of code froze the whole app at 0% on iOS versions before 16.4) took more iterations than any feature.
- **One wrong line can take everything down.** An automatic setup tool added a line that stopped the site from loading. Since then, every change is reviewed before it goes live.

## ❓ Open questions

- Would a business trust an AI to talk to its customers without checking every answer?
- Is the report more useful as a live feed or as a daily summary?
- Which type of business gets the most value: restaurants, hotels, salons or clinics?

## 🔜 Next steps

- **User tests:** five people completing set tasks (book a table, place an order, ask the hotel for a cheaper room), watching where they get stuck.
- **Talk to business owners:** short conversations with local restaurants and salons about how they handle bookings today.
- **First hypothesis to test:** *showing available times as buttons in the first reply will increase completed bookings, because typing a time is where people drop off.*

## 🚦 Running the project

**Without AI (scripted answers):**
1. Clone the repository.
2. Run `npx serve .` in the project folder.
3. Open the local URL and add `?mock=1` at the end.

**With the real AI:**
1. Deploy the repository to Vercel.
2. In the Vercel project settings, add the environment variable `ANTHROPIC_API_KEY`.
3. The serverless function in `api/chat.js` uses it to talk to Claude.

*The API key is only stored in Vercel. Never put it in the code.*

**Analytics:** add your PostHog project key in `demo/analytics.js`. Visits from `localhost`, the mock mode, or a browser that has opened the site with `?notrack` are not counted.



## 🎨 Credits

**Design & Creative Direction:** Maria Hume
**Frontend Development:** Claude (Anthropic)
**Visual Assets:** Original designs & Midjourney-generated imagery

