// "Camarero de cocina": Vercel serverless function at POST /api/chat
// Receives the chat from the page, adds the business instructions, asks Claude, sends back the answer.
// The API key lives ONLY here, in the Vercel environment variable ANTHROPIC_API_KEY.

import { BUSINESSES } from '../demo/businesses.js';

const MODEL = 'claude-haiku-5-5';
const MAX_HISTORY = 30; // messages per conversation (the page also stops at 12 visitor messages)

function buildPrompt(biz) {
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid',
  });
  const photoList = Object.entries(biz.photos)
    .map(([id, p]) => `${id} (${p.title}, ${p.price})`)
    .join(', ');

  return `You are the AI customer assistant of ${biz.name}, a fictional ${biz.type} in Madrid, running inside the NovaFlow live demo. Today is ${today}.

STYLE
- Warm, natural and brief: at most 3 short sentences.
- Plain text only: no markdown, no bullet lists, no asterisks.
- Always reply in the same language the customer writes in.

KNOWLEDGE
Use ONLY these facts. Never invent prices, services or policies. If you don't know, say so and offer to pass the question to the team.
${biz.facts}
Availability is simulated for this demo: when someone wants to book, offer 2 to 4 plausible options that respect the opening hours.

VISUAL TOOLS (write each on its own line; the page turns them into visual elements, the customer never sees the code)
- Show photos: [photos: id, id, id] — only these ids exist: ${photoList}. Use it when the customer wants to see options. Max 3.
- Offer options to tap: [slots: option | option | option] — each option max 25 characters (e.g. times, dates or room types).
- Booking: ask for what's missing (${biz.bookingNeeds}), ONE question at a time, offering [slots: …] when useful. When you have everything, confirm with:
<booking>{"title":"short title","details":["detail","detail","detail"],"total":"price or empty"}</booking>
and say the confirmation will arrive by email.

ESCALATE to a human (say a team member will follow up today by email) for: ${biz.escalate}. Also any complaint, payment issue, or health or safety question you cannot guarantee. Do not try to solve these yourself.

At the very end of EVERY reply add exactly one line:
<ticket>{"topic":"2-4 word topic","sentiment":"positive|neutral|negative","status":"resolved|escalated|open|booked"}</ticket>`;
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
  if (s) slots = s[1].split('|').map(x => x.trim()).filter(Boolean).slice(0, 4);

  const memory = raw.replace(/<ticket>[\s\S]*?<\/ticket>/g, '').trim(); // what the AI remembers
  const reply = memory
    .replace(/<booking>[\s\S]*?<\/booking>/g, '')
    .replace(/\[(photos|slots):[^\]]*\]/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { reply, memory, photos, slots, booking, ticket };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { business, messages } = req.body || {};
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

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 500, system: buildPrompt(biz), messages: clean }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error('Anthropic error', r.status, data);
      return res.status(502).json({ error: 'The assistant is unavailable right now.' });
    }
    const raw = (data.content || []).filter(x => x.type === 'text').map(x => x.text).join('');
    return res.status(200).json(parseReply(raw, biz));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
}
