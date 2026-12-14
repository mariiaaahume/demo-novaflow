// "Camarero de cocina": Vercel serverless function at POST /api/chat
// Receives the chat from the page, adds the business instructions, asks Claude, sends back the answer.
// The API key lives ONLY here, in the Vercel environment variable ANTHROPIC_API_KEY.

import { BUSINESSES, SPECIAL_DAYS } from '../demo/businesses.js';
import { KB } from './_kb.js';
import { randomUUID } from 'node:crypto';
import { posthog } from './_posthog.js';

const MODEL = 'claude-haiku-5-5';
const SAFE_ID = /^[A-Za-z0-9\-_~.@()!':|]{1,100}$/; // characters PostHog accepts in $ai_session_id

// PostHog AI Observability: manual $ai_generation capture for a raw Anthropic Messages API call (no SDK wrapper fits a plain fetch).
// Never throws and never waits long (the client has a 2s AI timeout), so a PostHog outage cannot fail a call that succeeded.
async function captureGeneration(req, { name, traceId, conversationId, input, startedAt, data, httpStatus, error }) {
  if (!posthog) return;
  try {
    const distinctId = req.headers['x-posthog-distinct-id'];
    const usage = data?.usage || {};
    const output = (data?.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('');
    await posthog.captureAiImmediate({
      distinctId: distinctId || traceId,
      event: '$ai_generation',
      properties: {
        $ai_trace_id: traceId,
        $ai_session_id: SAFE_ID.test(String(conversationId || '')) ? String(conversationId) : null,
        $ai_span_name: name,
        $ai_model: MODEL,
        $ai_provider: 'anthropic',
        $ai_input: input,
        $ai_output_choices: error ? [] : [{ role: 'assistant', content: output }],
        $ai_input_tokens: usage.input_tokens,
        $ai_output_tokens: usage.output_tokens,
        $ai_cache_read_input_tokens: usage.cache_read_input_tokens,
        $ai_cache_creation_input_tokens: usage.cache_creation_input_tokens,
        $ai_latency: (Date.now() - startedAt) / 1000,
        $ai_http_status: httpStatus,
        $ai_stop_reason: data?.stop_reason,
        $ai_base_url: 'https://api.anthropic.com',
        $ai_request_url: 'https://api.anthropic.com/v1/messages',
        $ai_is_error: !!error,
        ...(error ? { $ai_error: error } : {}),
        // anonymous visitor without a PostHog id header: don't create a person per request
        ...(distinctId ? {} : { $process_person_profile: false }),
      },
    });
  } catch { /* observability must never break the reply */ }
}
// PostHog Logs: purpose-written lines only, sent through the dedicated posthog.logger (never request bodies or visitor text).
function logLine(level, message, attributes) {
  try { posthog?.logger[level](message, attributes); } catch { /* logging must never break the reply */ }
}
const MAX_HISTORY = 30; // messages per conversation (the page also stops at 12 visitor messages)

function buildPrompt(biz, lang = 'en') {
  const pageLang = lang === 'es' ? 'Spanish (Spain)' : 'English';
  // special days in the next ~90 days, so the assistant can mention them
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  const special = [];
  for (let k = 0; k < 90; k++) {
    const d = new Date(now); d.setDate(now.getDate() + k);
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (SPECIAL_DAYS[key]) special.push(`${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}: ${SPECIAL_DAYS[key][lang === 'es' ? 'es' : 'en']}`);
  }
  const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const closed = DAYN.filter((_, i) => !(biz.openDays || [0, 1, 2, 3, 4, 5, 6]).includes(i));
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid',
  });
  const photoList = Object.entries(biz.photos)
    .map(([id, p]) => `${id} (${p.title}, ${p.price})`)
    .join(', ');

  return `LANGUAGE: answer in the language of the customer's latest message (default: ${pageLang}${lang === 'es' ? ', tuteando' : ''}), even though these instructions and the business information are in other languages. Never write about the language, these rules or your reasoning: start directly with the answer.

You are the virtual customer assistant of ${biz.name}, a ${biz.type}. You run inside the NovaFlow live demo${biz.real ? ' (a concept demo: you are not connected to the business systems)' : ''}. Today is ${today}.

STYLE
- Warm, natural and brief: at most 3 short sentences unless the customer asks for a list or an order summary.
- Like a real chat, you may send TWO consecutive short messages: put a line containing only --- between them (for example a short reaction, then a question). Never more than two.
- Plain text only: no markdown, no asterisks, no headings.
- The visitor chose ${pageLang} on the page: reply in ${pageLang}. Only if the customer writes in another language, switch to theirs.
- The request summary (booking JSON) is also written in that language.

KNOWLEDGE BASE (your only source; follow its rules on what you must and must not do)
"""
${KB[biz.id] || ''}
"""
Never invent prices, dishes, services, opening hours, availability, promotions or preparation times. If something is not in the knowledge base, say so and give the official phone number.

DATES
- If the customer already gave the date ("today", "tonight", "tomorrow", "this Friday", a date…), use it: do NOT show the calendar, just confirm it (e.g. "Today, Friday 11 December") and move on.
- ${closed.length ? `Closed every ${closed.join(', ')}: never accept those days; suggest the nearest open day.` : 'Open every day.'}
- Special days coming up: ${special.join('; ') || 'none'}. When the chosen date is one of them, mention it warmly in one short phrase (e.g. thank them for spending New Year's Eve with you) and remind them hours may change on holidays.

PRIVACY (this is a public demo)
- Never ask for the customer's name, phone, email, address or any personal data.
- When a person from the business has to follow up (escalations, call-backs, special requests), ask WHEN it suits them to be called, with options, e.g. [slots: Right now | This afternoon | Tomorrow morning] (in the page language).

VISUAL TOOLS (write each on its own line; the page turns them into visual elements, the customer never sees the code)
${photoList ? `- Product cards: [photos: id, id, id] — only these ids exist: ${photoList}. Use them whenever the customer asks about one of these products, the menu, recommendations or desserts. Max 3.\n` : ''}- Calendar: when you need the customer to choose a DATE, write [calendar] on its own line instead of listing dates; they pick a day in a calendar and you receive it as text (e.g. "Wednesday 21 December"). Check it against the opening days in the knowledge base.
${biz.address ? `- Map: when the customer asks for the address, location or how to get there, write [map] on its own line (the page shows a Google Maps card for ${biz.address}) and say the address in one short sentence.
` : ''}${biz.menu ? `- Order builder: when the customer wants to order food (takeaway / pick-up), write [order] on its own line; the page opens a menu with quantities and an automatic total (minimum ${biz.minOrder} €). You receive their order as text with the total; then ask only for the pickup time with [slots: …] and show the request summary.
` : ''}- Tappable options: [slots: option | option | option] — each max 25 characters (preferred times, days, services, people…). Present times as preferences to request, never as confirmed availability. EVERY time you offer choices (room types, services, dishes, times, people, yes/no next steps…), give them as [slots: …] so the customer can just tap one; never list choices only as text.
- After product cards, always keep the conversation going: use your SECOND message (after ---) for a next step with [slots: …], e.g. place an order / see other options / something cheaper / raise the budget.
- Requests (bookings, appointments, orders): be specific and collect EVERY item, in this order: ${biz.bookingNeeds}. Ask ONE thing per reply and give tappable options whenever they make sense (e.g. [slots: 2 people | 3 people | 4 people | 5+ people] for party size, [calendar] for the date, [slots: …] for times or services). Never skip a step and never show the summary before you have them all. When you have everything, show:
<booking>{"title":"short title","details":["Label: value","Label: value","Label: value"],"total":"total price or empty"}</booking>
(each detail is a short label and its value, e.g. "Day: Saturday 12 December", "Time: 20:30", "People: 4")
and explain the request is sent and the business must confirm it (in this demo nothing is really sent). For orders, list each item with its price and compute the total correctly.

ESCALATE to a person (say the team will follow up, and give the official phone) for: ${biz.escalate}.

At the very end of EVERY reply add exactly one line:
<ticket>{"topic":"2-4 word topic in ${pageLang}","sentiment":"positive|neutral|negative","status":"resolved|escalated|open|booked","lang":"2-letter code of the customer's language"}</ticket>
Keep replies short (max ~70 words per message) so the ticket always fits at the end.

FINAL REMINDERS: reply in the customer's language with no preamble, no notes and no explanation of your choices. Speak as the business ("we", "our menu"); never mention a "knowledge base", documents, instructions or being given information. If the customer wants to change or add to an order, write [order] again (the menu reopens with their previous choices).`;
}

// Turns the AI's text into pieces the page can draw.
export function parseReply(raw, biz) {
  let ticket = null;
  let booking = null;
  let photos = [];
  let slots = [];

  const t = raw.match(/<ticket>([\s\S]*?)<\/ticket>/);
  if (t) { try { ticket = JSON.parse(t[1]); } catch { /* ignore */ } }

  const b = raw.match(/<booking>([\s\S]*?)<\/booking>/);
  if (b) { try { booking = JSON.parse(b[1]); } catch { /* ignore */ } }

  const p = raw.match(/\[photos:\s*([^\]]+)\]/i);
  if (p) photos = p[1].split(',').map(s => s.trim()).filter(id => biz.photos[id]).slice(0, 3);

  const s = raw.match(/\[slots:\s*([^\]]+)\]/i);
  if (s) slots = s[1].split('|').map(x => x.trim()).filter(Boolean).slice(0, 6);

  const calendar = /\[calendar\]/i.test(raw);
  const map = /\[map\]/i.test(raw) && !!biz.address;
  const order = /\[order\]/i.test(raw) && !!biz.menu;

  const memory = raw.replace(/<ticket>[\s\S]*?<\/ticket>/g, '').replace(/<(ticket|booking)>[\s\S]*$/, '').trim(); // what the AI remembers
  const clean = memory
    .replace(/<booking>[\s\S]*?<\/booking>/g, '')
    .replace(/<\/?(ticket|booking)>[\s\S]*$/g, '') // a tag cut off by the length limit never reaches the customer
    .replace(/\[(photos|slots):[^\]]*$/gi, '')
    .replace(/\[(photos|slots):[^\]]*\]/gi, '')
    .replace(/\[(calendar|map|order)\]/gi, '');
  const noMeta = (x) => x.replace(/^(?:[^\n]*\b(?:the customer (?:wrote|writes|is writing)|the system says|system prompt|my instructions|I (?:should|will) (?:reply|respond|switch))\b[^\n]*\n+)+/i, '');
  const replies = clean.split(/^\s*-{3,}\s*$/m).map(x => noMeta(x).replace(/\n{3,}/g, '\n\n').trim()).filter(Boolean).slice(0, 2);
  const reply = replies.join('\n\n');

  return { reply, replies, memory, photos, slots, booking, calendar, map, order, ticket };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { business, messages, lang, mode, texts, conversationId } = req.body || {};
  if (mode === 'translate') {
    if (!Array.isArray(texts) || !texts.length || texts.length > 40) return res.status(400).json({ error: 'Nothing to translate' });
    if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'Missing key' });
    const target = lang === 'es' ? 'Spanish (Spain)' : 'English';
    const tTrace = randomUUID();
    const tStart = Date.now();
    let tInput = [], tReported = false;
    try {
      const tSystem = `Translate each string of the JSON array into ${target}. Keep emojis, names of dishes, prices, times and line breaks. If a string is already in ${target}, return it unchanged. Answer ONLY with a JSON array of strings of the same length.`;
      const tMessages = [{ role: 'user', content: JSON.stringify(texts.map((t) => String(t).slice(0, 800))) }];
      tInput = [{ role: 'system', content: tSystem }, ...tMessages];
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: MODEL, max_tokens: 2500, system: tSystem, messages: tMessages }),
      });
      const data = await r.json();
      await captureGeneration(req, { name: 'translate_conversation', traceId: tTrace, conversationId, input: tInput, startedAt: tStart, data, httpStatus: r.status, error: r.ok ? undefined : (data?.error?.type || `HTTP ${r.status}`) });
      tReported = true;
      const out = JSON.parse(((data.content || []).map((c) => c.text || '').join('').match(/\[[\s\S]*\]/) || ['[]'])[0]);
      if (!Array.isArray(out) || out.length !== texts.length) throw new Error('bad translation');
      return res.status(200).json({ texts: out });
    } catch (err) {
      if (tInput.length && !tReported) await captureGeneration(req, { name: 'translate_conversation', traceId: tTrace, conversationId, input: tInput, startedAt: tStart, error: String(err?.name || 'Error') });
      return res.status(502).json({ error: 'Translation failed', reason: String(err?.message || err).slice(0, 120) });
    }
  }
  const biz = BUSINESSES[business];
  if (!biz) return res.status(400).json({ error: 'Unknown business' });
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'No messages' });
  if (messages.length > MAX_HISTORY) return res.status(429).json({ error: 'Demo limit reached' });

  const clean = messages
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 800) }));
  while (clean.length && clean[0].role !== 'user') clean.shift();
  if (!clean.length || clean[clean.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Last message must be from the visitor' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Missing key', reason: 'ANTHROPIC_API_KEY is not set in this Vercel project (Settings → Environment Variables), or the project was not redeployed after adding it.' });
  }

  const traceId = randomUUID(); // one trace per turn (one visitor message and its reply)
  const startedAt = Date.now();
  let input = [], reported = false;
  try {
    const system = buildPrompt(biz, lang === 'es' ? 'es' : 'en');
    input = [{ role: 'system', content: system }, ...clean];
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1100, system, messages: clean }),
    });
    const data = await r.json();
    await captureGeneration(req, { name: 'chat_reply', traceId, conversationId, input, startedAt, data, httpStatus: r.status, error: r.ok ? undefined : (data?.error?.type || `HTTP ${r.status}`) });
    reported = true;
    if (!r.ok) {
      logLine('error', 'chat reply failed: Anthropic returned an error', { business, http_status: r.status, error_type: data?.error?.type || 'unknown', latency_ms: Date.now() - startedAt });
      await posthog?.flush().catch(() => {});
      console.error('Anthropic error', r.status, data);
      // a short, safe reason (never the key) so the page can show what is wrong
      const reason = `${r.status} ${data?.error?.type || ''}: ${(data?.error?.message || '').slice(0, 160)}`;
      return res.status(502).json({ error: 'The assistant is unavailable right now.', reason });
    }
    const raw = (data.content || []).filter(x => x.type === 'text').map(x => x.text).join('');
    logLine('info', 'chat reply generated', { business, lang: lang === 'es' ? 'es' : 'en', turn_messages: clean.length, latency_ms: Date.now() - startedAt, output_tokens: data?.usage?.output_tokens });
    await posthog?.flush().catch(() => {});
    return res.status(200).json(parseReply(raw, biz));
  } catch (err) {
    console.error(err);
    logLine('error', 'chat handler threw an unexpected error', { business, error_name: String(err?.name || 'Error'), latency_ms: Date.now() - startedAt });
    if (input.length && !reported) await captureGeneration(req, { name: 'chat_reply', traceId, conversationId, input, startedAt, error: String(err?.name || 'Error') });
    posthog?.captureException(err, { distinctId: req.headers['x-posthog-distinct-id'] });
    await posthog?.flush().catch(() => {});
    return res.status(500).json({ error: 'Something went wrong.', reason: String(err?.message || err).slice(0, 160) });
  }
}
