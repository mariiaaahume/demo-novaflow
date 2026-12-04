// NovaFlow live demo: preloader → animated selector (arc wheel) → chat.
// Add ?mock=1 to the URL to try it WITHOUT the AI (scripted answers, free).
import { BUSINESSES, WHEEL, CALL_URL, MAX_USER_MESSAGES } from './businesses.js';
import { ICONS, LOGO_NAV } from './icons.js';
import BG from './assets/bg.js';

const MOCK = new URLSearchParams(location.search).has('mock') || window.NF_MOCK === true;
const root = document.querySelector('#demo');
const $ = (s) => root.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap; // loaded from cdnjs (same version as the landing)
const svg = (name) => ICONS[name] || ICONS.lock;

/* ───────── Logos: Maria's dot pattern ───────── */
function paintDots(el, dots, stroke) {
  const NS = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(NS, 'g');
  dots.forEach(([cx, cy, r], i) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); c.setAttribute('fill', '#fff');
    if (stroke) { c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', stroke); }
    c.style.animationDelay = `-${(i * 0.37) % 2.8}s`;
    g.appendChild(c);
  });
  el.appendChild(g);
  return g;
}
paintDots($('.nf-logo'), LOGO_NAV, 1).classList.add('nf-logo-spin');

/* ───────── Background ───────── */
const bgImg = $('.nf-bg-img');
bgImg.style.backgroundImage = `url("${BG}")`;
addEventListener('pointermove', (e) => {
  if (reduceMotion || e.pointerType !== 'mouse') return;
  bgImg.style.setProperty('--px', `${((e.clientX / innerWidth) - 0.5) * -24}px`);
  bgImg.style.setProperty('--py', `${((e.clientY / innerHeight) - 0.5) * -16}px`);
});

/* ───────── Buttons: fill grows from where the cursor enters / leaves (as in the landing) ───────── */
function wireButton(btn) {
  const setOrigin = (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--x', `${e.clientX - r.left}px`);
    btn.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  btn.addEventListener('pointerenter', setOrigin);
  btn.addEventListener('pointerleave', setOrigin);
}
root.querySelectorAll('.btn').forEach(wireButton);
root.querySelectorAll('[data-action="book"]').forEach((a) => { a.href = CALL_URL; a.target = '_blank'; a.rel = 'noopener'; });

/* ───────── Preloader: real progress (fonts + background), at least 1.4 s ───────── */
(function preload() {
  const count = $('.nf-loader-count b');
  let goal = 10, shown = 0;
  const tick = () => {
    shown += (goal - shown) * 0.12 + 0.6;
    if (shown > goal) shown = goal;
    count.textContent = Math.floor(shown);
    if (shown < 100) requestAnimationFrame(tick);
    else setTimeout(() => { root.dataset.state = 'ready'; setTimeout(() => (root.dataset.intro = 'done'), 2200); }, 250);
  };
  requestAnimationFrame(tick);
  const img = new Image();
  const bgReady = new Promise((r) => { img.onload = img.onerror = r; img.src = BG; });
  bgReady.then(() => (goal = Math.max(goal, 60)));
  const fonts = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
  Promise.all([bgReady, fonts, new Promise((r) => setTimeout(r, reduceMotion ? 0 : 1400))]).then(() => (goal = 100));
})();

/* ───────── Wheel: continuous, fluid, snaps to the nearest business ───────── */
const wheel = $('.nf-wheel');
const hint = $('.nf-hint');
const soon = $('.nf-soon');
const qWord = $('.nf-q-word');
const N = WHEEL.length;
let pos = Math.max(0, WHEEL.findIndex((w) => w.start)); // where the wheel is drawn (float)
let target = pos;                                       // where it is heading (float)
let current = -1;                                       // centred item (integer)
let lastDir = 1;
let snapTimer;
if (gsap) { soon.style.translate = 'none'; gsap.set(soon, { xPercent: -50 }); } // GSAP owns the centring so its slide never fights CSS

const spokes = WHEEL.map((w, i) => {
  const spoke = el('div', 'nf-spoke');
  const item = el('button', 'nf-item');
  item.type = 'button';
  item.setAttribute('role', 'option');
  item.setAttribute('aria-label', w.locked ? `${w.label} (coming soon)` : w.label);
  item.tabIndex = -1;
  const tile = el('span', 'nf-tile');
  tile.innerHTML = svg(w.locked ? 'lock' : w.icon);
  item.append(el('span', 'nf-item-label', w.label), tile);
  item.onclick = () => (i === current && Math.abs(pos - i) < 0.15 ? press(i) : goTo(i));
  spoke.appendChild(item);
  wheel.appendChild(spoke);
  return spoke;
});

const stepDeg = () => (parseFloat(getComputedStyle(root).getPropertyValue('--R')) < 400 ? 22 : 15);
const clamp = (v) => Math.min(N - 1, Math.max(0, v));

function draw() {
  const s = stepDeg();
  spokes.forEach((spoke, i) => {
    const off = i - pos;
    const d = Math.abs(off);
    spoke.style.setProperty('--a', `${off * s}deg`);
    // Every item sinks into the gradient the further it is from the centre (enabled or locked alike)
    spoke.style.setProperty('--o', Math.max(0, 1 - d * 0.42).toFixed(3));
    spoke.style.setProperty('--b', `${Math.min(d * 0.8, 2.4).toFixed(2)}px`);
    spoke.classList.toggle('is-far', d > 2.6);
  });
  const c = Math.round(pos);
  if (c !== current) setCurrent(c);
}

function setCurrent(c) {
  const prev = current;
  current = c;
  const w = WHEEL[c];
  spokes.forEach((sp, i) => { sp.classList.toggle('is-active', i === c); sp.firstChild.setAttribute('aria-selected', i === c); });
  const touch = matchMedia('(pointer: coarse)').matches;
  hint.textContent = w.locked ? (touch ? 'Swipe' : 'Scroll') : `${touch ? 'Tap' : 'Click'} ${w.label} to start`;
  if (prev === -1) { setWord(w.word, 0); return; } // first draw: nothing to animate yet
  const firstMove = !('moved' in root.dataset);
  root.dataset.moved = '';
  setWord(w.word, firstMove ? 0 : lastDir);
  toggleSoon(!!w.locked, WHEEL[prev]?.locked, lastDir);
}

// "I run a pizzeria" — the word rolls in the direction you scroll
function setWord(word, dir) {
  const chars = [...word].map((ch) => `<span class="ch">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  if (gsap) gsap.killTweensOf(qWord.children);
  if (!gsap || !dir) { qWord.innerHTML = chars; return; }
  gsap.to(qWord.children, { yPercent: -110 * dir, opacity: 0, duration: .25, stagger: .012, ease: 'power2.in', onComplete: () => {
    qWord.innerHTML = chars;
    gsap.from(qWord.children, { yPercent: 110 * dir, opacity: 0, duration: .55, stagger: .02, ease: 'expo.out' });
  } });
}

// Coming soon: always lands centred; enters from the side you scroll towards and slides out the other way
function toggleSoon(show, wasShown, dir) {
  if (show) root.dataset.locked = ''; else delete root.dataset.locked;
  if (!gsap) { soon.hidden = !show; return; }
  gsap.killTweensOf(soon);
  if (show) {
    soon.hidden = false;
    gsap.fromTo(soon, { x: wasShown ? 70 * dir : 0, y: wasShown ? 0 : 14, opacity: 0, filter: 'blur(6px)' },
      { x: 0, y: 0, opacity: 1, filter: 'blur(0px)', duration: .6, ease: 'expo.out' });
  } else if (!soon.hidden) {
    gsap.to(soon, { x: -70 * dir, opacity: 0, filter: 'blur(6px)', duration: .35, ease: 'power2.in', onComplete: () => (soon.hidden = true) });
  }
}

function goTo(i) {
  const t = clamp(Math.round(i));
  lastDir = Math.sign(t - Math.round(target)) || lastDir;
  target = t;
}

(function loop() {
  const k = reduceMotion ? 1 : 0.14;
  pos += (target - pos) * k;
  if (Math.abs(target - pos) < 0.0005) pos = target;
  draw();
  requestAnimationFrame(loop);
})();
addEventListener('resize', draw);

// Mouse wheel / trackpad
// · trackpad (many small deltas): the arc follows your fingers, then settles on the next business in that direction
// · mouse wheel (big notches): one business per notch, gliding there smoothly
let notchLock = 0;
root.addEventListener('wheel', (e) => {
  if (root.dataset.state !== 'ready') return;
  e.preventDefault();
  const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!delta) return;
  const dir = Math.sign(delta);
  lastDir = dir;
  clearTimeout(snapTimer);
  if (e.deltaMode === 1 || Math.abs(delta) >= 50) {
    const now = performance.now();
    if (now < notchLock) return;
    notchLock = now + 160;
    target = clamp(Math.round(target) + dir);
    return;
  }
  target = clamp(target + delta * 0.0045);
  snapTimer = setTimeout(() => {
    const base = Math.floor(target), frac = target - base;
    target = clamp(dir > 0 ? (frac > 0.12 ? base + 1 : base) : (frac < 0.88 ? base : base + 1));
  }, 120);
}, { passive: false });

// Keyboard
addEventListener('keydown', (e) => {
  if (root.dataset.state !== 'ready') return;
  if (['ArrowRight', 'ArrowDown'].includes(e.key)) { goTo(Math.round(target) + 1); e.preventDefault(); }
  if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { goTo(Math.round(target) - 1); e.preventDefault(); }
  if (e.key === 'Enter' && document.activeElement?.tagName !== 'A') press(current);
});

// Touch: drag the arc with your finger
let touchX = null, touchStart = 0;
root.addEventListener('touchstart', (e) => {
  if (root.dataset.state !== 'ready') return;
  touchX = e.touches[0].clientX; touchStart = target;
}, { passive: true });
root.addEventListener('touchmove', (e) => {
  if (touchX == null) return;
  const dx = e.touches[0].clientX - touchX;
  lastDir = dx < 0 ? 1 : -1;
  target = clamp(touchStart - dx / 110);
}, { passive: true });
root.addEventListener('touchend', () => { if (touchX != null) target = Math.round(target); touchX = null; });

/* ───────── Transition: selector → chat ───────── */
// A short "press" (squeeze + ring) on the icon, then the chat opens
function press(i) {
  const w = WHEEL[i];
  if (!w || w.locked || !w.business) return;
  const tile = spokes[i].querySelector('.nf-tile');
  tile.classList.remove('is-pressed'); void tile.offsetWidth; tile.classList.add('is-pressed');
  setTimeout(() => { tile.classList.remove('is-pressed'); choose(); }, reduceMotion ? 0 : 280);
}
const app = $('.nf-app');
function choose() {
  const w = WHEEL[current];
  if (!w || w.locked || !w.business) return;
  target = pos = current;
  const tile = spokes[current].querySelector('.nf-tile').getBoundingClientRect();
  root.dataset.state = 'chat';
  app.hidden = false;
  const chat = $('.nf-chat');
  const box = chat.getBoundingClientRect();
  chat.style.setProperty('--from-y', `${tile.top + tile.height / 2 - (box.top + box.height / 2)}px`);
  app.classList.remove('is-leaving');
  app.classList.add('is-entering');
  start(w.business, w.icon);
}

$('[data-action="back"]').onclick = () => {
  app.classList.remove('is-entering');
  app.classList.add('is-leaving');
  setTimeout(() => { app.hidden = true; app.classList.remove('is-leaving'); root.dataset.state = 'ready'; }, 420);
};

/* ───────── Chat ───────── */
const msgs = $('.nf-msgs');
const chips = $('.nf-chips');
const form = $('.nf-form');
const input = form.querySelector('input');
const sendBtn = form.querySelector('button');
let biz = null, history = [], userCount = 0, busy = false, stats, session = 0;

function start(id, icon) {
  biz = BUSINESSES[id];
  session++;
  history = []; userCount = 0; busy = false;
  stats = { resolved: 0, escalated: 0, bookings: 0 };
  $('.nf-avatar').innerHTML = svg(icon);
  $('.nf-chat-title b').textContent = biz.name;
  $('.nf-chat-title small').textContent = `You're chatting as a customer of ${biz.name}`;
  root.querySelectorAll('[data-bizname]').forEach((n) => (n.textContent = biz.name));
  ['resolved', 'escalated', 'bookings'].forEach((k) => ($(`[data-stat="${k}"]`).textContent = '0'));
  $('.nf-events').replaceChildren();
  msgs.replaceChildren();
  chips.replaceChildren();
  form.hidden = false; sendBtn.disabled = false;

  // The assistant "types" its greeting right after landing
  const mine = session;
  const typing = addTyping();
  setTimeout(() => {
    if (mine !== session) return;
    typing.remove();
    addBubble('bot', biz.welcome);
    history.push({ role: 'assistant', content: biz.welcome });
    showChips(biz.chips);
    if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  }, reduceMotion ? 0 : 900);
}

form.onsubmit = (e) => { e.preventDefault(); send(input.value); };

async function send(text) {
  text = (text || '').trim();
  if (!text || busy || !biz || userCount >= MAX_USER_MESSAGES) return;
  const mine = session;
  busy = true; userCount++;
  showChips([]); clearSlots();
  input.value = '';
  addBubble('user', text);
  history.push({ role: 'user', content: text });
  sendBtn.disabled = true;
  const typing = addTyping();
  try {
    const data = MOCK ? await mockReply(text) : await callApi();
    if (mine !== session) return;
    typing.remove();
    render(data);
    history.push({ role: 'assistant', content: data.memory || data.reply });
    if (data.ticket) report(data.ticket, data.booking);
  } catch {
    if (mine !== session) return;
    typing.remove(); history.pop(); userCount--;
    const b = addBubble('bot error', "Sorry, I couldn't answer just now.");
    const retry = el('button', 'nf-link', 'Try again');
    retry.onclick = () => { b.remove(); msgs.lastElementChild?.remove(); busy = false; send(text); };
    b.appendChild(retry);
  } finally {
    if (mine === session) {
      busy = false; sendBtn.disabled = false;
      if (userCount >= MAX_USER_MESSAGES) endDemo();
    }
  }
}

async function callApi() {
  const r = await fetch('/api/chat', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ business: biz.id, messages: history }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Error');
  return data;
}

function render({ reply, photos = [], slots = [], booking }) {
  if (reply) addBubble('bot', reply);
  if (photos.length) {
    const row = el('div', 'nf-photos');
    photos.forEach((id) => {
      const p = biz.photos[id];
      const fig = el('figure', 'nf-photo');
      const img = el('img'); img.src = p.img; img.alt = p.title; img.loading = 'lazy';
      fig.append(img, el('figcaption', null, p.title), el('span', null, p.price));
      row.appendChild(fig);
    });
    append(row);
  }
  if (booking) {
    const card = el('div', 'nf-booking');
    const top = el('div', 'nf-booking-top');
    top.append(el('span', 'nf-booking-ok', '✓ Confirmed'), el('small', null, biz.name));
    const grid = el('div', 'nf-booking-grid');
    (booking.details || []).forEach((d) => grid.appendChild(el('span', null, d)));
    if (booking.total) grid.appendChild(el('span', null, booking.total));
    card.append(top, el('div', 'nf-booking-title', booking.title || 'Booking'), grid, el('small', null, 'Demo booking · confirmation by email'));
    append(card);
  }
  if (slots.length) {
    const row = el('div', 'nf-slots');
    slots.forEach((s) => { const b = el('button', 'nf-slot', s); b.type = 'button'; b.onclick = () => send(s); row.appendChild(b); });
    append(row);
  }
}

function endDemo() {
  form.hidden = true;
  const end = el('div', 'nf-end');
  const a = el('a', 'btn btn-nav'); a.href = CALL_URL; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = '<span class="btn__fill"></span><span class="btn__label roll"><span data-t="Book a call">Book a call</span></span>';
  wireButton(a);
  end.append(el('b', null, 'That’s the end of the demo'), el('p', null, 'Want an assistant like this for your business?'), a);
  append(end);
}

/* What the business sees */
const EVENT_TEXT = {
  resolved: ['✓ Answered by AI', 'No staff needed'],
  open: ['… Conversation in progress', 'Collecting details'],
  escalated: ['⚠ Sent to the team', 'A person will follow up today'],
  booked: ['✓ New booking', ''],
};
function report(t, booking) {
  if (t.status === 'resolved') stats.resolved++;
  if (t.status === 'escalated') stats.escalated++;
  if (booking) stats.bookings++;
  for (const k of Object.keys(stats)) bump($(`[data-stat="${k}"]`), stats[k]);
  if (t.status === 'open' && !booking) return; // keep the feed meaningful
  const [title, sub] = EVENT_TEXT[booking ? 'booked' : t.status] || EVENT_TEXT.resolved;
  const card = el('div', `nf-event is-${booking ? 'booked' : t.status}`);
  card.append(el('b', null, title), el('span', null, booking ? `${booking.title} · ${(booking.details || []).join(' · ')}` : `${t.topic || 'Customer question'} · ${sub}`));
  const list = $('.nf-events');
  list.prepend(card);
  while (list.children.length > 4) list.lastChild.remove();
}
function bump(node, v) {
  if (node.textContent === String(v)) return;
  node.textContent = v; node.classList.remove('is-bump'); void node.offsetWidth; node.classList.add('is-bump');
}

/* Helpers */
function showChips(list) {
  chips.replaceChildren();
  list.forEach((c) => { const b = el('button', 'nf-chip', c); b.type = 'button'; b.onclick = () => send(c); chips.appendChild(b); });
}
function clearSlots() { msgs.querySelectorAll('.nf-slots').forEach((s) => s.remove()); }
function addBubble(cls, text) { return append(el('div', `nf-msg ${cls}`, text)); }
function addTyping() { const t = el('div', 'nf-msg bot nf-typing'); t.setAttribute('aria-label', 'Typing'); t.append(el('i'), el('i'), el('i')); return append(t); }
function append(node) { msgs.appendChild(node); msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' }); return node; }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

/* Mock mode (?mock=1): scripted answers, no AI, no cost */
let mockSlots = [];
async function mockReply(text) {
  await new Promise((r) => setTimeout(r, 900));
  const t = text.toLowerCase();
  const tk = (topic, status, sentiment = 'neutral') => ({ topic, status, sentiment });
  if (/complain|queja|cancel|cold|frío|frio|didn.t like|no me gust|refund|celiac|celíac|coeliac/.test(t))
    return { reply: "I'm sorry about that. I'm passing your case to the team and someone will email you today.", ticket: tk('Customer issue', 'escalated', 'negative') };
  if (mockSlots.some((o) => o.toLowerCase() === t)) {
    mockSlots = [];
    return { reply: 'Done! Your booking is confirmed — you’ll get an email in a minute.',
      booking: { title: text, details: ['Fri 5 Dec', '2 people', 'Name: Maria'], total: biz.id === 'hotel' ? '€360' : '' },
      ticket: tk('New booking', 'booked', 'positive') };
  }
  if (/book|reserv|table|mesa|cita|appoint/.test(t)) {
    mockSlots = biz.id === 'hotel' ? ['Classic Double', 'Junior Suite', 'Terrace Room'] : ['Fri 20:30', 'Fri 21:30', 'Sat 11:00'];
    return { reply: 'Of course! These are the options I have available:', slots: mockSlots, ticket: tk('Booking request', 'open') };
  }
  if (/menu|carta|room|habitac|see|ver|work|trabajo|service|servic/.test(t))
    return { reply: 'Here are some of our favourites:', photos: Object.keys(biz.photos), ticket: tk('Browsing options', 'resolved', 'positive') };
  return { reply: '(Mock mode) In the live version the AI answers this using the business facts.', ticket: tk('General question', 'resolved') };
}
