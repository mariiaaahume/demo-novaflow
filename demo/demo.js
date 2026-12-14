// NovaFlow live demo: preloader → animated selector (arc wheel) → chat.
// Add ?mock=1 to the URL to try it WITHOUT the AI (scripted answers, free).
import { BUSINESSES, WHEEL, CALL_URL, MAX_USER_MESSAGES, SPECIAL_DAYS } from './businesses.js';
import { ICONS, LOGO_NAV } from './icons.js';
import { initGlass } from './glass.js';
import { UI, WHEEL_ES, BIZ_ES, PHOTO_EN } from './i18n.js';

/* ───────── Language (English / Spanish) ───────── */
let lang = (() => {
  try { const s = localStorage.getItem('nf-lang'); if (s === 'en' || s === 'es') return s; } catch { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
})();
const T = () => UI[lang];
const wl = (w) => (lang === 'es' && WHEEL_ES[w.label]) || w;           // wheel label + word
const bizWelcome = (b) => (lang === 'es' && BIZ_ES[b.id]?.welcome) || b.welcome;
const bizChips = (b) => (lang === 'es' && BIZ_ES[b.id]?.chips) || b.chips;
const mdKey = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const specialOf = (d) => SPECIAL_DAYS[mdKey(d)]?.[lang];
const photoDesc = (b, id) => (lang === 'es' ? BIZ_ES[b.id]?.photos?.[id] : PHOTO_EN[id]) || '';

const MOCK = new URLSearchParams(location.search).has('mock') || window.NF_MOCK === true;
const root = document.querySelector('#demo');
const $ = (s) => root.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap; // loaded from cdnjs (same version as the landing)
const svg = (name) => ICONS[name] || ICONS.lock;
// PostHog (anonymous visitors: posthog-js keeps the generated id). Safe if the snippet is blocked.
const cap = (event, props) => { try { window.posthog?.capture(event, props); } catch { /* analytics must never break the demo */ } };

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
const bgImg = $('.nf-bg-video');
if (reduceMotion) bgImg.pause();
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
function whiteBtn(text, extra = '') {
  const b = el('button', `nf-whitebtn btn ${extra}`.trim());
  b.type = 'button';
  setBtnText(b, text);
  wireButton(b);
  return b;
}
function pillBtn(text, extra = '') {
  const b = el('button', `btn btn-glass ${extra}`.trim());
  b.type = 'button';
  setBtnText(b, text);
  wireButton(b);
  return b;
}
function setBtnText(b, text) {
  b.innerHTML = `<span class="btn__fill"></span><span class="btn__label roll"><span data-t="${text}">${text}</span></span>`;
}
root.querySelectorAll('[data-action="book"]').forEach((a) => { a.href = CALL_URL; a.target = '_blank'; a.rel = 'noopener'; });
root.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || a.getAttribute('href') !== CALL_URL) return;
  const where = a.closest('.nf-header') ? 'header' : a.closest('.nf-end') ? 'demo_end' : a.closest('.nf-rp-summary') ? 'report_summary' : a.closest('.nf-soon') ? 'coming_soon' : 'other';
  cap('book_call_clicked', { location: where, business_id: biz?.id ?? null });
});

/* ───────── Preloader: real progress (fonts + background), at least 1.4 s ───────── */
(function preload() {
  const count = $('.nf-loader-count b');
  const loader = $('.nf-loader');
  const cross = $('.nf-loader-cross');
  let goal = 10, shown = 0;
  // the crosshair follows the cursor with a little lag
  let cx = innerWidth * 0.46, cy = innerHeight * 0.36, tx = cx, ty = cy;
  const onMove = (e) => { tx = e.clientX; ty = e.clientY; };
  addEventListener('pointermove', onMove);
  const tick = () => {
    shown += (goal - shown) * 0.12 + 0.6;
    if (shown > goal) shown = goal;
    count.textContent = Math.floor(shown);
    loader.style.setProperty('--p', `${shown}%`);
    cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
    cross.style.transform = `translate(${cx}px, ${cy}px)`;
    if (shown >= 100) removeEventListener('pointermove', onMove);
    if (shown < 100) requestAnimationFrame(tick);
    else setTimeout(introSequence, 200);
  };
  requestAnimationFrame(tick);
  const bgReady = new Promise((r) => {
    if (bgImg.readyState >= 3) return r();
    bgImg.addEventListener('canplay', r, { once: true });
    bgImg.addEventListener('error', r, { once: true });
    setTimeout(r, 3500); // never wait forever for the video
  });
  bgReady.then(() => (goal = Math.max(goal, 60)));
  const fonts = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
  Promise.all([bgReady, fonts, new Promise((r) => setTimeout(r, reduceMotion ? 0 : 1400))]).then(() => (goal = 100));
})();

/* ───────── Intro: the giant wordmark flies to the logo, the hero reveals from blur in the centre,
   rises, and brings the wheel with it; the header buttons slide in from the corner ───────── */
function splitChars(node) {
  const text = node.textContent;
  node.textContent = '';
  const chars = [];
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { node.appendChild(document.createTextNode(' ')); return; }
    const w = el('span', 'nf-split');
    [...part].forEach((ch) => { const c = el('span', 'nf-split', ch); w.appendChild(c); chars.push(c); });
    node.appendChild(w);
  });
  node.setAttribute('aria-label', text);
  return chars;
}
function introSequence() {
  if (!gsap || reduceMotion) { root.dataset.state = 'ready'; setTimeout(() => (root.dataset.intro = 'done'), 2200); return; }
  root.dataset.intro = 'gsap';
  root.dataset.state = 'ready';
  const loader = $('.nf-loader'), word = $('.nf-loader-word'), base = $('.nf-lw-base');
  const brandText = $('.nf-brand span'), logo = $('.nf-logo');
  const live = $('.nf-live'), h1 = $('.nf-hero h1'), sub = $('.nf-sub');
  const heroWrap = $('.nf-hero'); // animate the wrapper: the texts inside use CSS translate for centring
  const right = [$('.nf-lang'), $('.nf-header .btn-nav')];
  const wheelWrap = $('.nf-wheel-wrap'), qAsk = $('.nf-q-ask');

  // FLIP: where the big word is → where the header word is
  const sR = base.getBoundingClientRect(), tR = brandText.getBoundingClientRect(), eR = word.getBoundingClientRect();
  const sc = parseFloat(getComputedStyle(brandText).fontSize) / parseFloat(getComputedStyle(word).fontSize);
  gsap.set(word, { transformOrigin: `${sR.left - eR.left}px ${sR.top - eR.top}px` });
  const dx = tR.left - sR.left, dy = (tR.top + tR.height / 2) - (sR.top + (sR.height * sc) / 2);

  // hero starts in the middle of the screen
  const top = live.getBoundingClientRect().top, bottom = sub.getBoundingClientRect().bottom;
  const toCentre = innerHeight / 2 - (top + bottom) / 2;
  const h1Chars = splitChars(h1), subChars = splitChars(sub), qChars = splitChars(qAsk);

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    onComplete: () => {
      loader.style.display = 'none';
      gsap.set([heroWrap, wheelWrap, ...right, logo, brandText, word, live], { clearProps: 'transform,opacity,filter' });
      root.dataset.intro = 'done';
    },
  });
  gsap.set(brandText, { opacity: 0 });
  gsap.set(heroWrap, { y: toCentre });
  tl.to('.nf-loader-count, .nf-loader-cross', { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0)
    .to(word, { x: dx, y: dy, scale: sc, duration: 1.2, ease: 'expo.inOut' }, 0.05)
    .to('.nf-loader-bg', { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, 0.3)
    .to(word, { opacity: 0, duration: 0.4, ease: 'power1.inOut' }, 1.0)
    .to(brandText, { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, 1.0)
    .from(logo, { opacity: 0, filter: 'blur(6px)', duration: 0.8, ease: 'power2.out' }, 0.95)
    .from(live, { opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 0.75)
    .from(h1Chars, { opacity: 0, filter: 'blur(12px)', y: 16, duration: 1, stagger: 0.018, ease: 'power3.out' }, 0.85)
    .from(subChars, { opacity: 0, filter: 'blur(8px)', duration: 0.8, stagger: 0.005, ease: 'power2.out' }, 1.2)
    .from(right, { x: 48, opacity: 0, duration: 1, stagger: 0.1 }, 1.3)
    .to(heroWrap, { y: 0, duration: 1.2, ease: 'expo.inOut' }, 2.15)
    .from(wheelWrap, { y: 280, opacity: 0, duration: 1.4 }, 2.45)
    .from(qChars, { opacity: 0, filter: 'blur(10px)', y: 8, duration: 0.8, stagger: 0.02, ease: 'power3.out' }, 2.7);
}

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
  item.setAttribute('aria-label', wl(w).label);
  item.tabIndex = -1;
  const tile = el('span', 'nf-tile gstroke');
  tile.innerHTML = svg(w.locked ? 'lock' : w.icon);
  item.append(el('span', 'nf-item-label gstroke', wl(w).label), tile);
  item.onclick = () => (i === current && Math.abs(pos - i) < 0.15 ? press(i) : goTo(i));
  spoke.appendChild(item);
  wheel.appendChild(spoke);
  return spoke;
});

const stepDeg = () => 13.5; // Figma: Hotel/Peluquería sit ~14° from the centre, the locked ones ~28°
const clamp = (v) => Math.min(N - 1, Math.max(0, v));

function draw() {
  const s = stepDeg();
  spokes.forEach((spoke, i) => {
    const off = i - pos;
    const d = Math.abs(off);
    spoke.style.setProperty('--a', `${off * s}deg`);
    // Every item sinks into the gradient the further it is from the centre (enabled or locked alike)
    const o = Math.max(0, 1 - Math.max(0, d - 1) * 0.3) * (WHEEL[i].locked && d > 0.5 ? 0.62 : 1);
    spoke.style.setProperty('--o', o.toFixed(3)); // enabled neighbours stay clear, locked ones fade more
    spoke.style.setProperty('--b', `${Math.min(Math.max(0, d - 0.6) * 0.7, 1.8).toFixed(2)}px`);
    spoke.classList.toggle('is-far', d > 3.2);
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
  setHint();
  if (prev === -1) { setWord(wl(w).word, 0); return; } // first draw: nothing to animate yet
  const firstMove = !('moved' in root.dataset);
  root.dataset.moved = '';
  setWord(wl(w).word, firstMove ? 0 : lastDir);
  toggleSoon(!!w.locked, WHEEL[prev]?.locked, lastDir);
}

function setHint() {
  const w = WHEEL[current]; if (!w) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  hint.textContent = w.locked ? (touch ? T().swipe : T().scroll) : T().toStart(touch ? T().tap : T().click, wl(w).label);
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
const app = $('.nf-app');
const homeVid = $('.nf-bg-home');
const chatVid = $('.nf-bg-chatvid');

// A short "press" (squeeze + ring) on the icon, then the chat opens
function press(i) {
  const w = WHEEL[i];
  if (!w || w.locked || !w.business) return;
  const tile = spokes[i].querySelector('.nf-tile');
  tile.classList.remove('is-pressed'); void tile.offsetWidth; tile.classList.add('is-pressed');
  setTimeout(() => { tile.classList.remove('is-pressed'); choose(); }, reduceMotion ? 0 : 280);
}

function choose() {
  const w = WHEEL[current];
  if (!w || w.locked || !w.business) return;
  target = pos = current;
  cap('business_selected', { business_id: w.business, language: lang, mock_mode: MOCK });
  root.dataset.state = 'chat';
  app.hidden = false;
  if (!reduceMotion) { chatVid.play().catch(() => {}); homeVid.pause(); }
  enter(current);
}

function enter(wheelIndex) {
  app.classList.remove('is-leaving', 'is-entering'); void app.offsetWidth; app.classList.add('is-entering');
  clearTimeout(enter.t); enter.t = setTimeout(() => app.classList.remove('is-entering'), 2700); // the glass needs the entrance to be over
  start(wheelIndex);
  followHead(); setTimeout(followHead, 1200);
}

function backToSelector() {
  closeReport(); closeSide(); setReportShown(false);
  app.classList.remove('is-entering');
  app.classList.add('is-leaving');
  if (!reduceMotion) { homeVid.play().catch(() => {}); }
  setTimeout(() => {
    app.hidden = true;
    app.classList.remove('is-leaving');
    chatVid.pause();
    delete root.dataset.intro;            // replay the staggered entrance of the selector
    root.dataset.state = 'reenter';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.dataset.state = 'ready';
      setTimeout(() => (root.dataset.intro = 'done'), 1600);
    }));
  }, 420);
}

/* ───────── Chat ───────── */
const scroller = $('.nf-ch-scroll');
const msgs = $('.nf-msgs');
const chips = $('.nf-chips');
const form = $('.nf-ch-input');
const input = form.querySelector('textarea');
const sendBtn = form.querySelector('button');
const report = $('.nf-report');
const reportBody = $('.nf-report-body');
root.querySelectorAll('.nf-iconbtn').forEach((b) => {
  b.classList.add('btn', 'btn-glass');
  b.innerHTML = '<span class="btn__fill"></span>' + svg({ back: 'back', report: 'report', 'toggle-report': 'report', 'close-report': 'close' }[b.dataset.action]);
  wireButton(b);
});
sendBtn.classList.add('btn');
sendBtn.innerHTML = '<span class="btn__fill"></span>' + svg('send');
wireButton(sendBtn);
paintDots($('.nf-ch-logo'), LOGO_NAV, 1).classList.add('nf-logo-spin');

let lastPicked = null, lastOrder = null;
let biz = null, bizIndex = -1, history = [], userCount = 0, busy = false, session = 0, ended = false;
// One id per chat conversation (groups its turns into one PostHog AI session); the PostHog distinct id lets the server tie its LLM events to this visitor
let conversationId = '';
const newConversationId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
const apiHeaders = () => {
  const h = { 'content-type': 'application/json' };
  try { const id = window.posthog?.get_distinct_id?.(); if (id) h['x-posthog-distinct-id'] = id; } catch { /* analytics must never break the demo */ }
  return h;
};
let stats, lastTicket, requests, alerts, activity, questions;

const WAIT = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function start(wheelIndex) {
  closeSide();
  const w = WHEEL[wheelIndex];
  biz = BUSINESSES[w.business];
  bizIndex = wheelIndex;
  session++;
  conversationId = newConversationId();
  history = []; userCount = 0; busy = false; ended = false; questions = 0; mockStep = ''; mockPeople = ''; mockSaid = null; mockRoom = ''; lastPicked = null; lastOrder = null;
  stats = { resolved: 0, escalated: 0, requests: 0, minutes: 0 };
  lastTicket = null; requests = []; alerts = []; activity = [];

  const avatar = $('.nf-ch-avatar');
  avatar.replaceChildren();
  if (biz.logo) { const img = el('img'); img.src = biz.logo; img.alt = ''; avatar.appendChild(img); }
  else avatar.innerHTML = svg(w.icon);
  $('.nf-ch-name').textContent = biz.name;
  $('.nf-ch-sub').textContent = T().chattingAs(biz.name);
  $('.nf-disclaimer').textContent = biz.real ? T().notAffiliated(biz.name) : T().fictional;
  msgs.replaceChildren();
  chips.replaceChildren();
  input.value = ''; autosize();
  form.parentElement.hidden = false; sendBtn.disabled = false;
  renderReport();

  const mine = session;
  (async () => {
    const t = addThinking();
    await WAIT(900);
    if (mine !== session) return;
    t.remove();
    addMsg('bot', bizWelcome(biz));
    history.push({ role: 'assistant', content: bizWelcome(biz) });
    showChips(bizChips(biz));
  })();
}

$('[data-action="back"]').onclick = backToSelector;
$('[data-action="change"]').onclick = backToSelector;
{ const c = $('[data-action="change"]'); c.classList.add('btn', 'btn-glass'); c.insertAdjacentHTML('afterbegin', '<span class="btn__fill"></span>'); wireButton(c); }
const isDesktop = () => matchMedia('(min-width: 1024px)').matches;
// the app is exactly as tall as what you can see (keyboard open or not): no page jump on iOS
let lastVV = '';
function fitViewport() {
  const vv = window.visualViewport;
  const h = Math.round(vv ? vv.height : innerHeight), t = Math.round(vv ? Math.max(0, vv.offsetTop) : 0);
  const key = h + '|' + t; if (key === lastVV) return; lastVV = key;
  const de = document.documentElement.style;
  de.setProperty('--app-h', `${h}px`); de.setProperty('--app-top', `${t}px`);
  const kb = !isDesktop() && document.activeElement?.tagName === 'TEXTAREA' && (screen.height - h > 220 || innerHeight - h > 120);
  if (kb !== root.classList.contains('kb-open')) {
    root.classList.toggle('kb-open', kb);
    if (kb) requestAnimationFrame(() => { scroller.scrollTop = scroller.scrollHeight; });
  }
}
let kbRaf = 0;
function trackViewport(ms = 1400) {
  cancelAnimationFrame(kbRaf); const end = performance.now() + ms;
  const step = () => { fitViewport(); if (performance.now() < end) kbRaf = requestAnimationFrame(step); };
  step();
}
(window.visualViewport || window).addEventListener('resize', fitViewport);
window.visualViewport?.addEventListener('scroll', fitViewport);
addEventListener('focusin', () => { lastVV = ''; trackViewport(); });
addEventListener('focusout', () => { setTimeout(() => { window.scrollTo(0, 0); lastVV = ''; trackViewport(800); }, 60); });
fitViewport();
const rpToggle = $('[data-action="toggle-report"]');
$('.nf-brand').addEventListener('click', (e) => { e.preventDefault(); if (root.dataset.state === 'chat') backToSelector(); });
function setReportShown(on) { app.classList.toggle('rp-show', on); rpToggle.classList.toggle('is-on', on); rpToggle.setAttribute('aria-pressed', on); }
rpToggle.onclick = () => { const on = !app.classList.contains('rp-show'); setReportShown(on); if (on) cap('report_opened', { business_id: biz?.id ?? null, surface: 'desktop_panel' }); followHead(); };

// desktop title bar sits exactly over the chat column (and always ends before the report button)
const headEl = $('.nf-ch-head');
function placeHead() {
  if (!isDesktop() || root.dataset.state !== 'chat') return;
  const r = scroller.getBoundingClientRect();
  const t = rpToggle.getBoundingClientRect();
  const w = Math.max(200, Math.min(r.width, (t.width ? t.left : innerWidth) - 16 - r.left));
  headEl.style.setProperty('--hl', `${Math.round(r.left)}px`);
  headEl.style.setProperty('--hw', `${Math.round(w)}px`);
}
function followHead() { const end = performance.now() + 900; const step = () => { placeHead(); if (performance.now() < end) requestAnimationFrame(step); }; requestAnimationFrame(step); }
addEventListener('resize', placeHead);
root.addEventListener('wheel', (e) => {
  if (root.dataset.state !== 'chat' || !isDesktop()) return;
  if (e.target.closest('.nf-ch-scroll, .nf-report, .nf-side, .nf-order-list')) return;
  const ta = e.target.closest('textarea'); if (ta && ta.scrollHeight > ta.clientHeight) return;
  scroller.scrollBy({ top: e.deltaY, behavior: 'auto' });
}, { passive: true });

// desktop: the calendar opens as a panel on the left, under the logo, and closes once a day is chosen
const side = $('.nf-side');
function openSide(node) { side.replaceChildren(node); side.classList.add('is-open'); app.classList.add('side-open'); followHead(); }
function closeSide() { side.classList.remove('is-open'); app.classList.remove('side-open'); followHead(); setTimeout(() => { if (!side.classList.contains('is-open')) side.replaceChildren(); }, 600); }

// footer: inside the chat on phones; on desktop it spans the screen (credit left, demo note right)
const foot = $('.nf-ch-foot'), chatcol = $('.nf-chatcol');
function placeFoot() {
  (isDesktop() ? app : chatcol).appendChild(foot);
  // switching from desktop to a phone size: the open calendar moves into the chat
  if (!isDesktop() && side.firstElementChild) {
    const cal = side.firstElementChild;
    const hint = msgs.querySelector('.nf-side-hint:last-of-type');
    (hint || msgs.lastElementChild).after(cal); hint?.remove();
    side.classList.remove('is-open'); app.classList.remove('side-open');
  }
  placeHead();
}
matchMedia('(min-width: 1024px)').addEventListener('change', placeFoot);
placeFoot();

// composer: grows with the text; Enter sends, Shift+Enter adds a line
function autosize() { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; const lh = parseFloat(getComputedStyle(input).lineHeight) || 20; form.classList.toggle('is-tall', input.scrollHeight > lh * 1.8 + 16); }
input.addEventListener('input', autosize);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); } });
form.onsubmit = (e) => { e.preventDefault(); send(input.value); };

async function send(text) {
  text = (text || '').trim();
  if (!text || busy || !biz || ended) return;
  const mine = session;
  busy = true; userCount++; questions++;
  showChips([]); lockInteractive();
  input.value = ''; autosize();
  addMsg('user', text);
  history.push({ role: 'user', content: text });
  cap('chat_message_sent', { business_id: biz.id, message_number: userCount, message_length: text.length, language: lang, mock_mode: MOCK });
  sendBtn.disabled = true;
  let thinking = addThinking();
  try {
    const data = MOCK ? await mockReply(text) : await callApi();
    if (mine !== session) return;
    const parts = data.replies && data.replies.length ? data.replies : [data.reply];
    const productsFirst = (data.photos || []).length > 0 && parts.length > 1;
    for (let k = 0; k < parts.length; k++) {
      if (k > 0) {
        if (productsFirst && k === parts.length - 1) { renderTools({ photos: data.photos }); await WAIT(1400); if (mine !== session) return; }
        thinking = addThinking(); await WAIT(800); if (mine !== session) return;
      }
      thinking.remove();
      if (parts[k]) addMsg('bot', parts[k]);
    }
    renderTools(productsFirst ? { ...data, photos: [] } : data);
    history.push({ role: 'assistant', content: data.memory || data.reply });
    cap('assistant_reply_received', {
      business_id: biz.id, message_number: userCount, mock_mode: MOCK,
      ticket_status: data.ticket?.status ?? null, ticket_sentiment: data.ticket?.sentiment ?? null, ticket_topic: data.ticket?.topic ?? null,
      shown_photos: (data.photos || []).length, shown_calendar: !!data.calendar, shown_map: !!data.map, shown_order_builder: !!data.order,
    });
    if (data.booking) cap('booking_request_created', { business_id: biz.id, booking_title: data.booking.title ?? null, item_count: (data.booking.items || []).length, detail_count: (data.booking.details || []).length, has_total: !!data.booking.total, ticket_status: data.ticket?.status ?? null, mock_mode: MOCK });
    if (data.ticket) track(data.ticket, data.booking);
  } catch (err) {
    if (mine !== session) return;
    cap('chat_reply_failed', { business_id: biz.id, reason: String(err?.reason || err?.message || 'unknown').slice(0, 120), mock_mode: MOCK });
    thinking.remove(); history.pop(); userCount--; questions--;
    const b = addMsg('bot error', T().sorry);
    if (err?.reason) b.appendChild(el('small', 'nf-err-reason', err.reason));
    const retry = el('button', 'nf-link', T().retry);
    retry.onclick = () => { b.remove(); msgs.lastElementChild?.remove(); send(text); };
    b.appendChild(retry);
  } finally {
    if (mine === session) {
      busy = false; sendBtn.disabled = false;
      if (userCount >= MAX_USER_MESSAGES) endDemo();
      else if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    }
  }
}

async function callApi() {
  const r = await fetch('/api/chat', {
    method: 'POST', headers: apiHeaders(),
    body: JSON.stringify({ business: biz.id, messages: history, lang, conversationId }),
  });
  const data = await r.json().catch(() => ({ reason: `HTTP ${r.status}` }));
  if (!r.ok) { const e = new Error(data.error || 'Error'); e.reason = data.reason || `HTTP ${r.status}`; throw e; }
  return data;
}

function renderTools({ photos = [], slots = [], booking, calendar, map, order }) {
  if (photos.length) {
    const row = el('div', 'nf-photos');
    photos.forEach((id) => {
      const p = biz.photos[id];
      if (!p) return;
      const fig = el('figure', 'nf-photo');
      const img = el('img'); img.src = p.img; img.alt = p.title; img.loading = 'lazy';
      const desc = photoDesc(biz, id);
      fig.append(img, el('figcaption', null, p.title), ...(desc ? [el('p', null, desc)] : []), el('span', null, p.price));
      row.appendChild(fig);
    });
    append(build(row));
  }
  if (map && biz.address) append(build(mapCard()));
  if (order && biz.menu) append(build(orderCard()));
  if (calendar) {
    if (isDesktop()) { openSide(build(calendarCard())); append(el('div', 'nf-msg bot nf-side-hint', T().sideCal)); }
    else append(build(calendarCard()));
  }
  if (booking) append(build(bookingCard(booking)));
  if (slots.length) {
    const row = el('div', 'nf-slots');
    slots.forEach((s) => { const b = pillBtn(s, 'nf-slot'); b.onclick = () => send(s); row.appendChild(b); });
    append(row);
  }
}

function build(node) {
  if (reduceMotion) return node;
  const cards = node.classList.contains('nf-photos') ? [...node.children] : [node];
  cards.forEach((card, ci) => {
    card.classList.add('nf-build');
    card.style.setProperty('--d0', `${ci * 0.12}s`);
    const draw = el('i', 'nf-draw'); draw.setAttribute('aria-hidden', 'true');
    card.appendChild(draw);
    let k = 0;
    [...card.children].forEach((c) => {
      if (c === draw) return;
      if (c.classList.contains('nf-cal-grid') || c.classList.contains('nf-bk-cells')) [...c.children].forEach((g, gi) => g.style.setProperty('--k', k + Math.floor(gi / 7) * 0.6 + (gi % 7) * 0.06));
      c.style.setProperty('--k', k);
      k += c.classList.contains('nf-cal-grid') ? 4 : 1;
    });
    setTimeout(() => { card.classList.remove('nf-build'); draw.remove(); }, 2400 + ci * 120);
  });
  return node;
}

function invoice(items, total) {
  const box = el('div', 'nf-invoice');
  items.forEach((it) => { const r = el('div', 'nf-inv-row'); r.append(el('span', null, `${it.n} × ${it.name}`), el('b', null, euro(it.n * it.price))); box.appendChild(r); });
  if (total) { const r = el('div', 'nf-inv-row is-total'); r.append(el('span', null, T().total), el('b', null, total)); box.appendChild(r); }
  return box;
}
function detailCells(details = []) {
  const grid = el('div', 'nf-bk-cells');
  details.forEach((d) => {
    const i = String(d).indexOf(':');
    const cell = el('div', 'nf-bk-cell');
    const label = i > 0 && i < 24 ? d.slice(0, i).trim() : '';
    const value = label ? d.slice(i + 1).trim() : String(d);
    if (label) cell.appendChild(el('small', null, label));
    const parts = splitProducts(value);
    if (parts.length > 1 || value.length > 34) {
      cell.classList.add('is-full');
      const list = el('b', 'nf-bk-list');
      parts.forEach((p) => list.appendChild(el('span', null, p)));
      cell.appendChild(list);
    } else cell.appendChild(el('b', null, value));
    grid.appendChild(cell);
  });
  return grid;
}
const PROD_RE = /(?<![\d,.])\s*[,;·\n]?\s*(?=\d+\s*[×x]\s)/;
function splitProducts(value) { return String(value).split(PROD_RE).map((p) => p.replace(/^[,;·\s]+|[,;·\s]+$/g, '')).filter(Boolean); }
function parseItem(txt) {
  const m = txt.match(/^(\d+)\s*[×x]\s*(.+?)\s*(?:\(\s*([^)]*\d[^)]*)\)|[–—:-]\s*(\d[\d.,]*\s*€))?\s*$/);
  return m ? { q: m[1], n: m[2], p: (m[3] || m[4] || '').trim() } : { q: '', n: txt, p: '' };
}
function bookingCard(booking) {
  const card = el('div', 'nf-card nf-wide nf-bk');
  const seed = [...String((booking.title || '') + (booking.total || '') + (booking.details || []).join())].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9000, 7);
  const top = el('div', 'nf-bk-top');
  top.append(el('span', 'nf-booking-ok', T().requestSent), el('span', 'nf-bk-ref', `#NF-${1000 + seed}`));
  card.append(top, el('div', 'nf-booking-title', booking.title || T().request));
  // products → invoice lines
  let items = (booking.items || []).map((it) => ({ q: String(it.n), n: it.name, p: euro(it.n * it.price) }));
  const meta = [];
  (booking.details || []).forEach((d) => {
    const str = String(d); const i = str.indexOf(':');
    const label = i > 0 && i < 24 ? str.slice(0, i).trim() : '';
    const value = label ? str.slice(i + 1).trim() : str;
    const parts = splitProducts(value);
    if (/\d+\s*[×x]\s/.test(value) && (parts.length > 1 || /^\d+\s*[×x]/.test(value))) items = items.concat(parts.map(parseItem));
    else meta.push([label, value]);
  });
  if (items.length) {
    const box = el('div', 'nf-bk-items');
    items.forEach((it) => { const r = el('div', 'nf-bk-item'); r.append(el('span', 'q', it.q ? `${it.q}×` : ''), el('span', 'n', it.n), el('b', 'p', it.p)); box.appendChild(r); });
    card.appendChild(box);
  }
  if (meta.length) {
    const box = el('div', 'nf-bk-meta');
    meta.forEach(([l, v]) => { const r = el('div', 'nf-bk-row'); if (l) r.appendChild(el('span', null, l)); r.appendChild(el('b', null, v)); box.appendChild(r); });
    card.appendChild(box);
  }
  if (booking.total) { const t = el('div', 'nf-bk-sum'); t.append(el('span', null, T().total), el('b', null, booking.total)); card.appendChild(t); }
  card.appendChild(el('small', 'nf-bk-note', biz.real ? T().pendingReal : T().pending));
  return card;
}

/* Google Maps card */
function mapCard() {
  const q = encodeURIComponent(`${biz.name}, ${biz.address}`);
  const card = el('div', 'nf-card nf-wide nf-map');
  const frame = el('div', 'nf-map-frame');
  const ifr = document.createElement('iframe');
  ifr.src = `https://maps.google.com/maps?q=${q}&z=16&output=embed&hl=${lang}`;
  ifr.loading = 'lazy'; ifr.title = biz.address; ifr.referrerPolicy = 'no-referrer-when-downgrade';
  frame.append(el('i', 'nf-map-pin'), ifr);
  const info = el('div', 'nf-map-info');
  info.append(el('b', null, biz.name), el('span', null, biz.address));
  const a = el('a', 'btn nf-whitebtn nf-map-link'); a.href = `https://www.google.com/maps/search/?api=1&query=${q}`; a.target = '_blank'; a.rel = 'noopener';
  setBtnText(a, T().openMaps); wireButton(a);
  card.append(frame, info, a);
  return card;
}

/* Order builder (pizzeria): quantities, live total, minimum online order */
const euro = (n) => n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { style: 'currency', currency: 'EUR' });
function orderCard() {
  const qty = {};
  const setters = {};
  const card = el('div', 'nf-card nf-wide nf-order');
  card.append(el('div', 'nf-order-title', T().yourOrder), el('small', 'nf-order-min', T().minInfo(biz.minOrder)));
  const list = el('div', 'nf-order-list');
  let lastCat = '';
  biz.menu.forEach((it) => {
    if (it.cat !== lastCat) { list.appendChild(el('p', 'nf-order-cat', T().cats[it.cat] || it.cat)); lastCat = it.cat; }
    const row = el('div', 'nf-order-row');
    const minus = pillBtn('−', 'nf-qty'); const plus = pillBtn('+', 'nf-qty'); const n = el('span', 'nf-qty-n', '0');
    minus.disabled = true;
    minus.setAttribute('aria-label', `− ${it.name}`); plus.setAttribute('aria-label', `+ ${it.name}`);
    const set = (v) => { qty[it.id] = Math.max(0, v); n.textContent = qty[it.id]; minus.disabled = !qty[it.id]; row.classList.toggle('is-on', !!qty[it.id]); update(); };
    setters[it.name] = set;
    minus.onclick = () => set((qty[it.id] || 0) - 1);
    plus.onclick = () => set((qty[it.id] || 0) + 1);
    const name = el('div', 'nf-order-name'); name.append(el('b', null, it.name), el('span', null, euro(it.price)));
    const ctl = el('div', 'nf-order-ctl'); ctl.append(minus, n, plus);
    row.append(name, ctl);
    list.appendChild(row);
  });
  const foot = el('div', 'nf-order-foot');
  const bar = el('div', 'nf-order-bar'); const fill = el('i'); bar.appendChild(fill);
  const note = el('small', 'nf-order-note');
  const tot = el('div', 'nf-order-total');
  const go = whiteBtn(T().sendOrder); go.disabled = true;
  foot.append(bar, note, tot, go);
  card.append(list, foot);
  const totalOf = () => biz.menu.reduce((a, it) => a + (qty[it.id] || 0) * it.price, 0);
  function update() {
    const t = totalOf();
    fill.style.width = `${Math.min(100, (t / biz.minOrder) * 100)}%`;
    bar.classList.toggle('is-ok', t >= biz.minOrder);
    note.textContent = t >= biz.minOrder ? T().minOk : T().minLeft(euro(biz.minOrder - t));
    tot.replaceChildren(el('span', null, T().total), el('b', null, euro(t)));
    go.disabled = t < biz.minOrder;
  }
  update();
  // reopening the menu keeps what was already chosen
  (lastOrder || []).forEach((o) => setters[o.name]?.(o.n));
  go.onclick = () => {
    const items = biz.menu.filter((it) => qty[it.id]).map((it) => `${qty[it.id]} × ${it.name}`).join(', ');
    lastOrder = biz.menu.filter((it) => qty[it.id]).map((it) => ({ name: it.name, n: qty[it.id], price: it.price }));
    card.querySelectorAll('button').forEach((b) => (b.disabled = true));
    cap('order_submitted', { business_id: biz.id, item_count: lastOrder.reduce((a, o) => a + o.n, 0), distinct_items: lastOrder.length, order_total_eur: totalOf() });
    send(T().orderText(items, euro(totalOf())));
  };
  return card;
}

/* Calendar (Figma: Weekly / Monthly, month + day, week row, "+ Appointment") */
function calendarCard() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekStart = (d) => { const x = new Date(d); x.setDate(x.getDate() - x.getDay()); return x; };
  let mode = 'weekly';
  let view = weekStart(today);        // weekly: first day of the week shown · monthly: 1st of the month shown
  let picked = null;
  const card = el('div', 'nf-card gstroke nf-cal');
  const tabs = el('div', 'nf-tabs2');
  const wk = pillBtn(T().weekly); const mo = pillBtn(T().monthly);
  tabs.append(wk, mo);
  const title = el('div', 'nf-cal-title');
  const grid = el('div', 'nf-cal-grid');
  const foot = el('div', 'nf-cal-foot');
  const nav = el('span', 'nf-cal-nav');
  const prev = pillBtn('‹', 'nf-cal-arrow'); const next = pillBtn('›', 'nf-cal-arrow');
  prev.setAttribute('aria-label', T().prev); next.setAttribute('aria-label', T().next);
  nav.append(prev, next);
  const label = { pizzeria: T().addTable, hotel: T().addStay }[biz.id] || T().addAppt;
  const go = whiteBtn(label); go.disabled = true;
  foot.append(nav, go);
  const open = biz.openDays || [0, 1, 2, 3, 4, 5, 6];
  const closedNames = [1, 2, 3, 4, 5, 6, 0].filter((i) => !open.includes(i)).map((i) => T().dayShort[i]);
  const legend = el('div', 'nf-cal-legend');
  if (closedNames.length) legend.append(el('span', 'is-closed-key', T().closedOn(closedNames.join(', '))));
  card.append(tabs, title, grid, ...(closedNames.length ? [legend] : []), foot);

  const shownDays = () => {
    const days = [];
    if (mode === 'weekly') {
      for (let k = 0; k < 7; k++) { const d = new Date(view); d.setDate(view.getDate() + k); days.push(d); }
    } else {
      const first = new Date(view.getFullYear(), view.getMonth(), 1);
      for (let k = 0; k < first.getDay(); k++) days.push(null);
      const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (let k = 1; k <= n; k++) days.push(new Date(view.getFullYear(), view.getMonth(), k));
    }
    return days;
  };

  const draw = () => {
    wk.classList.toggle('is-on', mode === 'weekly'); mo.classList.toggle('is-on', mode === 'monthly');
    const days = shownDays();
    const real = days.filter(Boolean);
    const inView = (d) => real.some((x) => x.getTime() === d.getTime());
    // title: the month you are looking at; the big number is your chosen day (or today) and greys out when it isn't on screen
    const ref = mode === 'weekly' ? real[3] : view;
    const focus = picked || today;
    const num = el('span', inView(focus) ? 'nf-cal-day' : 'nf-cal-day is-off', String(focus.getDate()));
    title.replaceChildren(el('span', null, T().months[ref.getMonth()]), num);
    // you can't go back to weeks/months that are already over
    prev.disabled = real[0] <= today;
    grid.replaceChildren(...T().dow.split('').map((d) => el('span', 'dow', d)));
    days.forEach((d) => {
      if (!d) { grid.appendChild(el('span')); return; }
      const isClosed = !open.includes(d.getDay());
      const sp = specialOf(d);
      const cls = [picked && d.getTime() === picked.getTime() ? 'is-on' : '', d.getTime() === today.getTime() ? 'is-today' : '', isClosed && d >= today ? 'is-closed' : '', sp ? 'is-special' : ''].filter(Boolean).join(' ');
      const b = el('button', cls || null, String(d.getDate()));
      b.type = 'button'; b.disabled = d < today || isClosed;
      b.title = [isClosed ? T().closed : '', sp || ''].filter(Boolean).join(' · ');
      b.onclick = () => { picked = d; go.disabled = false; draw(); };
      grid.appendChild(b);
    });
    requestAnimationFrame(reveal);
  };
  // Monthly makes the card taller: glide the chat so the whole calendar is in view
  const reveal = () => {
    if (!card.isConnected || !card.closest('.nf-ch-scroll')) return;
    const c = card.getBoundingClientRect(), v = scroller.getBoundingClientRect();
    const fits = c.height + 40 <= v.height;
    const d = fits ? c.bottom - v.bottom + 16 : c.top - v.top - 24; // too tall? show it from the top
    if (fits ? d > 0 : Math.abs(d) > 2) scroller.scrollBy({ top: d, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  prev.onclick = () => { if (prev.disabled) return; view = new Date(view); mode === 'weekly' ? view.setDate(view.getDate() - 7) : view.setMonth(view.getMonth() - 1, 1); draw(); };
  next.onclick = () => { view = new Date(view); mode === 'weekly' ? view.setDate(view.getDate() + 7) : view.setMonth(view.getMonth() + 1, 1); draw(); };
  wk.onclick = () => {
    if (mode === 'weekly') return;
    mode = 'weekly';
    // back to the week of your chosen day, or this week (never a week that is already over)
    const sameMonth = view.getMonth() === today.getMonth() && view.getFullYear() === today.getFullYear();
    const anchor = picked || (sameMonth ? today : view);
    view = weekStart(anchor < today ? today : anchor);
    draw();
  };
  mo.onclick = () => {
    if (mode === 'monthly') return;
    mode = 'monthly';
    const anchor = picked || (view < today ? today : view);
    view = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    draw();
  };
  go.onclick = () => { if (picked) { if (card.closest('.nf-side')) closeSide(); lastPicked = picked; cap('calendar_date_selected', { business_id: biz.id, calendar_mode: mode, days_ahead: Math.round((picked - today) / 864e5), is_special_day: !!specialOf(picked) }); send(T().dateText(picked.getDate(), T().months[picked.getMonth()], T().days[picked.getDay()])); } };
  draw();
  return card;
}

// old calendars / slots stop being clickable once the conversation moves on
function lockInteractive() {
  msgs.querySelectorAll('.nf-slots').forEach((s) => s.remove());
  msgs.querySelectorAll('.nf-cal button, .nf-order button').forEach((b) => (b.disabled = true));
}

function endDemo() {
  ended = true;
  cap('demo_limit_reached', { business_id: biz.id, message_count: userCount, resolved_count: stats.resolved, escalated_count: stats.escalated, request_count: stats.requests });
  form.parentElement.hidden = true;
  const end = el('div', 'nf-card nf-end');
  const a = el('a', 'btn btn-nav'); a.href = CALL_URL; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = `<span class="btn__fill"></span><span class="btn__label roll"><span data-t="${T().bookCall}">${T().bookCall}</span></span>`;
  wireButton(a);
  end.append(el('b', null, T().endTitle), el('p', null, T().endText), a);
  append(end);
  renderReport();
}

/* ───────── Report ───────── */
function track(t, booking) {
  lastTicket = t;
  if (t.status === 'resolved') { stats.resolved++; stats.minutes += 2; }
  if (t.status === 'escalated') { stats.escalated++; alerts.unshift({ topic: t.topic || T().customerIssue, at: clock() }); }
  if (booking) { stats.requests++; stats.minutes += 4; requests.unshift({ ...booking, at: clock(), state: 'new' }); }
  const what = booking ? T().actBooked(booking.title, biz.name) : t.status === 'escalated' ? T().actEsc(t.topic) : t.status === 'resolved' ? T().actRes(t.topic) : T().actOpen(t.topic);
  activity.unshift({ at: clock(), text: what });
  activity = activity.slice(0, 6);
  renderReport();
}

let lastShown = {};
function renderReport() {
  if (!biz) return;
  updateBadge();
  const b = reportBody;
  b.replaceChildren();
  const head = el('div', 'nf-rp-head');
  const live = el('span', 'nf-rp-live gstroke'); live.append(el('i'), el('span', null, lang === 'es' ? 'En vivo' : 'Live'));
  head.append(live, el('h3', null, T().sees(biz.name)), el('p', null, lastTicket ? T().updated(clock()) : T().emptyHead));
  b.appendChild(head);

  if (ended) {
    const sum = el('div', 'nf-card nf-rp-card nf-rp-summary');
    sum.append(el('b', null, T().handled(stats.resolved, questions)), el('p', null, T().summary(stats.requests, stats.escalated, stats.minutes)));
    const a = el('a', 'btn btn-nav'); a.href = CALL_URL; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = `<span class="btn__fill"></span><span class="btn__label roll"><span data-t="${T().bookCall}">${T().bookCall}</span></span>`;
    wireButton(a); sum.appendChild(a);
    b.appendChild(sum);
  }

  const metrics = el('div', 'nf-rp-metrics');
  const tile = (key, label, value, unit) => {
    const t = el('div', 'nf-rp-tile');
    const v = el('b', null, String(value));
    if (unit) v.appendChild(el('sub', null, unit));
    if (lastShown[key] !== undefined && lastShown[key] !== value) requestAnimationFrame(() => v.classList.add('is-bump'));
    lastShown[key] = value;
    t.append(el('small', null, label), v);
    return t;
  };
  metrics.append(tile('r', T().resolvedAI, stats.resolved), tile('e', T().sentTeam, stats.escalated),
    tile('q', T().requests, stats.requests), tile('m', T().timeSaved, stats.minutes, 'min'));
  b.append(el('p', 'nf-rp-label', T().today), metrics);

  if (!lastTicket) {
    b.appendChild(el('div', 'nf-rp-empty', T().empty));
    return;
  }

  b.appendChild(el('p', 'nf-rp-label', T().thisConv));
  const tags = el('div', 'nf-rp-tags');
  const pill = (txt, cls) => el('span', `nf-pill${cls ? ' ' + cls : ''}`, txt);
  tags.append(pill(lastTicket.topic || '—'),
    pill(T().mood[lastTicket.sentiment] || '—', lastTicket.sentiment === 'positive' ? 'is-good' : lastTicket.sentiment === 'negative' ? 'is-bad' : ''),
    pill(T().status[lastTicket.status] || '—', lastTicket.status === 'escalated' ? 'is-bad' : lastTicket.status === 'resolved' || lastTicket.status === 'booked' ? 'is-good' : ''),
    pill(`🌐 ${(lastTicket.lang || 'ES').toUpperCase()}`));
  b.appendChild(tags);

  const openReq = requests.filter((r) => r.state !== 'confirmed').length;
  const openAl = alerts.filter((a) => !a.done).length;
  if (requests.length || alerts.length) {
    const lab = el('p', 'nf-rp-label', T().requestsL);
    if (openReq + openAl) lab.appendChild(el('span', 'nf-badge', String(openReq + openAl)));
    b.appendChild(lab);
    if (openReq) b.appendChild(el('p', 'nf-rp-notice', T().pendingNotice(openReq)));
    if (openAl) b.appendChild(el('p', 'nf-rp-notice is-bad', T().alertNotice(openAl)));
  }

  alerts.slice(0, 2).forEach((al) => {
    const c = el('div', 'nf-card nf-rp-card is-alert');
    c.append(el('span', 'nf-booking-ok', T().needsPerson(al.at)), el('div', 'nf-booking-title', al.topic));
    const acts = el('div', 'nf-rp-actions'); const cb = whiteBtn(al.done ? T().markedCall : T().callBack);
    cb.disabled = !!al.done;
    cb.onclick = () => { al.done = true; cap('report_call_back_requested', { business_id: biz.id, source: 'alert' }); renderReport(); };
    acts.appendChild(cb); c.appendChild(acts);
    b.appendChild(c);
  });

  requests.slice(0, 3).forEach((rq) => {
    const c = el('div', 'nf-card nf-rp-card');
    c.append(el('span', 'nf-booking-ok', rq.state === 'confirmed' ? T().confirmed : T().newReq(rq.at)), el('div', 'nf-booking-title', rq.title));
    c.appendChild(detailCells(rq.details));
    if (rq.total) c.appendChild(el('div', 'nf-booking-total', rq.total));
    if (rq.state !== 'confirmed') {
      const acts = el('div', 'nf-rp-actions');
      const ok = whiteBtn(T().confirm); const call = pillBtn(rq.called ? T().callScheduled : T().callBack, 'nf-glassbtn');
      call.disabled = !!rq.called;
      ok.onclick = () => { rq.state = 'confirmed'; cap('report_request_confirmed', { business_id: biz.id }); renderReport(); };
      call.onclick = () => { rq.called = true; cap('report_call_back_requested', { business_id: biz.id, source: 'request' }); renderReport(); };
      acts.append(ok, call); c.appendChild(acts);
    }
    b.appendChild(c);
  });

  b.appendChild(el('p', 'nf-rp-label', T().activityL));
  const tl = el('ul', 'nf-rp-timeline');
  activity.forEach((ev) => { const li = el('li'); li.append(el('time', null, ev.at), document.createTextNode(ev.text)); tl.appendChild(li); });
  b.appendChild(tl);
}

// red notification bubble on the report icon (requests to confirm + people to call)
let lastBadge = 0;
function updateBadge() {
  const n = biz ? requests.filter((r) => r.state !== 'confirmed').length + alerts.filter((a) => !a.done).length : 0;
  const head = $('.nf-ch-head');
  let badge = head.querySelector(':scope > .nf-badge');
  let tb = rpToggle.parentElement.querySelector(':scope > .nf-hb');
  if (!n) { badge?.remove(); tb?.remove(); lastBadge = 0; return; }
  if (!badge) { badge = el('span', 'nf-badge'); head.appendChild(badge); }
  if (!tb) { tb = el('span', 'nf-badge nf-hb'); rpToggle.after(tb); }
  badge.textContent = tb.textContent = String(n);
  if (n > lastBadge) { tb.classList.remove('is-pop'); void tb.offsetWidth; tb.classList.add('is-pop'); }
  if (n > lastBadge) { badge.classList.remove('is-pop'); void badge.offsetWidth; badge.classList.add('is-pop'); }
  lastBadge = n;
}

const closeBtn = $('[data-action="close-report"]');
app.appendChild(closeBtn); // outside the scrolling report, so it never moves
function placeClose() {
  const r = $('[data-action="report"]').getBoundingClientRect(), a = app.getBoundingClientRect();
  closeBtn.style.left = `${r.left - a.left}px`; closeBtn.style.top = `${r.top - a.top}px`;
  closeBtn.style.width = `${r.width}px`; closeBtn.style.height = `${r.height}px`;
}
addEventListener('resize', placeClose);
function openReport() { placeClose(); report.classList.add('is-open'); app.classList.add('rp-open'); cap('report_opened', { business_id: biz?.id ?? null, surface: 'mobile_sheet' }); }
function closeReport() { report.classList.remove('is-open'); app.classList.remove('rp-open'); }
$('[data-action="report"]').onclick = openReport;
$('[data-action="close-report"]').onclick = closeReport;

initGlass(root);

// the browser's top (clock) and bottom bars take the colour of the screen
const themeMeta = document.querySelector('meta[name="theme-color"]');
function syncBars() {
  const chat = root.dataset.state === 'chat';
  const top = chat ? '#7b7cc0' : '#96a1e4', bottom = chat ? '#5d5ca8' : '#3d4186';
  document.documentElement.style.setProperty('--bar-top', top);
  document.documentElement.style.setProperty('--bar-bottom', bottom);
  if (themeMeta) themeMeta.content = top;
}
new MutationObserver(syncBars).observe(root, { attributes: true, attributeFilter: ['data-state'] });
syncBars();

/* ───────── Helpers ───────── */
function showChips(list) {
  chips.replaceChildren();
  list.forEach((c) => { const b = pillBtn(c, 'nf-chip'); b.onclick = () => send(c); chips.appendChild(b); });
}
function addMsg(cls, text) {
  const m = append(el('div', `nf-msg ${cls}`, text));
  if (cls === 'user') requestAnimationFrame(() => {
    m.classList.add('is-clamp');
    if (m.scrollHeight <= m.clientHeight + 2) { m.classList.remove('is-clamp'); return; }
    const more = el('button', 'nf-more', T().more); more.type = 'button';
    more.onclick = () => { const open = m.classList.toggle('is-open'); more.textContent = open ? T().less : T().more; };
    m.after(more);
  });
  return m;
}
function addThinking() { return append(el('div', 'nf-msg thinking', T().thinking)); }
function append(node) { msgs.appendChild(node); requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' })); return node; }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

/* Mock mode (?mock=1): scripted answers, no AI, no cost */
let mockStep = '', mockPeople = '', mockDate = '', mockSaid = null, mockRoom = '';
async function mockReply(text) {
  await new Promise((r) => setTimeout(r, 900));
  const es = lang === 'es';
  const L = (en, sp) => (es ? sp : en);
  const u = T();
  const t = text.toLowerCase();
  const tk = (topicEn, topicEs, status, sentiment = 'neutral') => ({ topic: L(topicEn, topicEs), status, sentiment, lang: es || /[¿¡ñáéíóú]|hola|quiero|tienes|teneis|tenéis|mesa|cita/.test(t) ? 'es' : 'en' });
  const ids = Object.keys(biz.photos);
  const open = biz.openDays || [0, 1, 2, 3, 4, 5, 6];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fmt = (d) => u.dateText(d.getDate(), u.months[d.getMonth()], u.days[d.getDay()]);
  const nextOpen = (d) => { const x = new Date(d); while (!open.includes(x.getDay())) x.setDate(x.getDate() + 1); return x; };
  const specialLine = (d) => { const n = specialOf(d); return n ? L(`${n}! Thanks for choosing us for such a special day ✨ Holiday hours may change.`, `¡${n[0].toUpperCase() + n.slice(1)}! Gracias por elegirnos para un día tan especial ✨ En festivos el horario puede cambiar.`) : ''; };
  const askTime = (d) => { mockStep = 'time'; return { replies: [...(specialLine(d) ? [specialLine(d)] : [L('Great choice.', '¡Buena elección!')]), L('What time would you prefer?', '¿A qué hora prefieres?')], slots: biz.times || ['10:00', '12:00', '17:00'], ticket: tk('Booking request', 'Solicitud de reserva', 'open') }; };
  // "today / tonight / tomorrow" → no calendar, the date is already known
  const said = /\b(today|tonight|hoy|esta noche)\b/.test(t) ? 0 : /\b(tomorrow|mañana)\b/.test(t) && !/por la mañana|morning/.test(t) ? 1 : null;
  const saidDate = said == null ? null : (() => { const d = new Date(today); d.setDate(d.getDate() + said); return d; })();

  if (mockStep === 'call' && (u.callSlots.includes(text) || /now|ahora|tarde|afternoon|morning|mañana|\d/.test(t)) && !/table|mesa|book|reserv/.test(t)) {
    mockStep = '';
    return { replies: [L(`Done: the team will call you ${text.toLowerCase()}.`, `Hecho: el equipo te llamará ${text.toLowerCase()}.`)], booking: { title: L('Call back', 'Llamada pendiente'), details: [`${u.lCall}: ${text}`], total: '' }, ticket: tk('Call back', 'Llamada pendiente', 'booked') };
  }
  if (/complain|queja|cancel|cold|frío|frio|didn.t like|no me gust|refund|celiac|celíac|coeliac|allerg|alerg|pain|dolor|duele|toothache/.test(t)) {
    mockStep = 'call';
    return { replies: [L("I'm sorry about that, I'm passing it to the team.", 'Siento mucho lo ocurrido, se lo paso al equipo.'), L('When is a good time for us to call you?', '¿Cuándo te viene bien que te llamemos?')], slots: u.callSlots, ticket: tk('Needs attention', 'Necesita atención', 'escalated', 'negative') };
  }
  // asking about products always shows them, whatever step a booking was in
  // address → Google Maps card
  if (biz.address && /dónde|donde est|direcci|address|where are|ubicaci|cómo llego|como llego|how do i get there|llegar|location/.test(t)) {
    mockStep = '';
    return { replies: [L(`We're at ${biz.address}.`, `Estamos en ${biz.address}.`), L('Anything else I can help with?', '¿Te ayudo con algo más?')], map: true, slots: biz.menu ? [L('Place an order', 'Hacer un pedido'), L('Book a table', 'Reservar mesa')] : [L('Request an appointment', 'Pedir una cita')], ticket: tk('Location', 'Ubicación', 'resolved', 'positive') };
  }
  // online order (pizzeria): menu with quantities and automatic total
  if (biz.menu && /pedido|order|para llevar|take ?away|recoger|pick ?up/.test(t) && !/^(mi pedido|my order)/.test(t)) {
    mockStep = '';
    return { replies: [L('Of course! Choose what you fancy:', '¡Claro! Elige lo que te apetezca:')], order: true, ticket: tk('Takeaway order', 'Pedido para llevar', 'open') };
  }
  if (/^(mi pedido|my order)/.test(t)) {
    mockStep = 'pickup';
    return { replies: [L('Great choice!', '¡Buena elección!'), L('What time will you pick it up?', '¿A qué hora pasas a recogerlo?')], slots: biz.times, ticket: tk('Takeaway order', 'Pedido para llevar', 'open') };
  }
  if (mockStep === 'pickup') {
    mockStep = '';
    const items = lastOrder || [];
    const total = items.reduce((a, it) => a + it.n * it.price, 0);
    return { replies: [L('Done! Your order is ready to be sent.', '¡Listo! Tu pedido está preparado para enviar.')],
      booking: { title: L('Pick-up order', 'Pedido para recoger'), items, total: euro(total), details: [`${u.lTime}: ${text}`, L(`Pick-up: ${biz.address.split(',')[0]}`, `Recogida: ${biz.address.split(',')[0]}`)] },
      ticket: tk('Takeaway order', 'Pedido para llevar', 'booked', 'positive') };
  }
  if (ids.length && /menu|carta|room|habitac|show|enseña|ver |pizza|dessert|postre|dulce|sweet|económic|cheap|presupuesto|budget|opciones|options/.test(t) && !/book|reserv/.test(t)) {
    mockStep = '';
    const sweet = /dessert|postre|dulce|sweet/.test(t);
    const cheap = /económic|cheap/.test(t), up = /presupuesto|budget|subir|raise/.test(t);
    const hotel = biz.id === 'hotel';
    const pick = hotel ? (cheap ? ['classic'] : up ? ['terrace', 'suite'] : ids.slice(0, 3))
      : sweet ? ids.filter((i) => /tiramisu|pannacotta/.test(i)) : ids.filter((i) => !/tiramisu|pannacotta/.test(i)).slice(0, 3);
    const intro = hotel ? (cheap ? L('Our most affordable option:', 'Nuestra opción más económica:') : up ? L('Our most special rooms:', 'Nuestras habitaciones más especiales:') : L('Here are our rooms:', 'Estas son nuestras habitaciones:'))
      : sweet ? L('Yes! All our desserts are homemade. Two favourites:', '¡Sí! Todos nuestros postres son caseros. Dos de los favoritos:') : L('Here are some of our favourites:', 'Aquí tienes algunas de nuestras favoritas:');
    const follow = hotel ? L('Would you like to see other options? Looking for something cheaper, or happy to raise the budget?', '¿Te interesaría ver otras opciones? ¿Buscas algo más económico o prefieres subir tu presupuesto?')
      : sweet ? L('Fancy placing an order? Pick one, or we can look at the pizzas.', '¿Te apetece hacer un pedido? Elige uno o vemos las pizzas.') : L('Would you like to order, or book a table?', '¿Quieres hacer un pedido o reservar mesa?');
    const slotsF = hotel ? [L('Cheaper options', 'Más económicas'), L('Raise the budget', 'Subir presupuesto'), L('Book a room', 'Reservar una habitación')]
      : sweet ? [L('Place an order', 'Hacer un pedido'), L('See the pizzas', 'Ver las pizzas'), L('Book a table', 'Reservar mesa')] : [L('Place an order', 'Hacer un pedido'), L('See desserts', 'Ver postres'), L('Book a table', 'Reservar mesa')];
    return { replies: [intro, follow], photos: pick, slots: slotsF, ticket: tk(sweet ? 'Desserts' : hotel ? 'Rooms' : 'Browsing the menu', sweet ? 'Postres' : hotel ? 'Habitaciones' : 'Consulta de la carta', 'resolved', 'positive') };
  }
  if (mockStep === 'time' && /\d|check|now|ahora/i.test(t)) {
    mockStep = '';
    const n = (mockPeople.match(/\d+\+?/) || [''])[0];
    const details = [`${u.lDay}: ${mockDate || text}`, `${u.lTime}: ${text}`, ...(n ? [`${biz.id === 'hotel' ? L('Guests', 'Huéspedes') : u.lPeople}: ${n}`] : []), ...(mockRoom ? [L(`Room: ${mockRoom.split(' · ')[0]}`, `Habitación: ${mockRoom.split(' · ')[0]}`)] : [])];
    mockRoom = '';
    return { replies: [L('Perfect, I have everything I need.', 'Perfecto, ya tengo todo lo que necesito.')],
      booking: { title: biz.id === 'pizzeria' ? L(`Table for ${n || 2}`, `Mesa para ${n || 2}`) : biz.id === 'hotel' ? L('Room request', 'Solicitud de habitación') : L('Appointment', 'Cita'), details, total: '' },
      ticket: tk('New request', 'Nueva solicitud', 'booked', 'positive') };
  }
  const goDay = () => {
    // date already given ("today") → straight to the time, unless the business is closed that day
    const sd = saidDate || mockSaid;
    mockSaid = null;
    if (sd) {
      const tomorrow = sd.getTime() !== today.getTime();
      if (!open.includes(sd.getDay())) {
        const n = nextOpen(sd);
        mockStep = 'day';
        return { replies: [L(`We're closed ${tomorrow ? 'tomorrow' : 'today'}, sorry.`, `${tomorrow ? 'Mañana' : 'Hoy'} estamos cerrados, lo siento.`), L(`The next open day is ${fmt(n)}. Pick a day that suits you:`, `El próximo día que abrimos es el ${fmt(n)}. Elige el día que te venga bien:`)], calendar: true, ticket: tk('Booking request', 'Solicitud de reserva', 'open') };
      }
      mockDate = fmt(sd);
      const r = askTime(sd);
      r.replies[0] = specialLine(sd) || L(`${tomorrow ? 'Tomorrow' : 'Today'}, ${mockDate}. Perfect.`, `${tomorrow ? 'Mañana' : 'Hoy'}, ${mockDate}. Perfecto.`);
      return r;
    }
    mockStep = 'day';
    return { replies: [L('Which day suits you best?', '¿Qué día te viene mejor?')], calendar: true, ticket: tk('Booking request', 'Solicitud de reserva', 'open') };
  };
  if (mockStep === 'people') {
    mockPeople = text;
    const r = goDay();
    r.replies.unshift(L(`Perfect, ${text}.`, `Perfecto, ${text}.`));
    r.replies = r.replies.slice(0, 2);
    return r;
  }
  if (mockStep === 'room') { mockRoom = text; return askTime(lastPicked || today); }
  if (mockStep === 'day') {
    mockDate = lastPicked ? fmt(lastPicked) : text;
    if (biz.id === 'hotel') {
      mockStep = 'room';
      return { replies: [specialLine(lastPicked || today) || L('Great.', '¡Genial!'), L('Which room would you like?', '¿Qué habitación prefieres?')], slots: Object.values(biz.photos).map((p) => `${p.title} · ${p.price.replace(' / night', '')}`), ticket: tk('Booking request', 'Solicitud de reserva', 'open') };
    }
    return askTime(lastPicked || today);
  }
  if (/book|reserv|table|mesa|cita|appoint|today|hoy|tonight|esta noche/.test(t)) {
    mockDate = ''; mockPeople = ''; lastPicked = null;
    if (biz.id === 'pizzeria' || biz.id === 'hotel') {
      mockStep = 'people';
      mockSaid = saidDate;
      const p = es ? ['2 personas', '3 personas', '4 personas', '5+ personas'] : ['2 people', '3 people', '4 people', '5+ people'];
      return { replies: [L('Of course!', '¡Claro!'), biz.id === 'hotel' ? L('How many guests?', '¿Cuántos huéspedes seréis?') : L('How many people will you be?', '¿Cuántas personas vais a ser?')], slots: p, ticket: tk('Booking request', 'Solicitud de reserva', 'open') };
    }
    const r = goDay();
    r.replies.unshift(L('Of course!', '¡Claro!'));
    r.replies = r.replies.slice(0, 2);
    return r;
  }
  mockStep = '';
  return { replies: [L('(Preview mode) The live version answers this with the business knowledge base.', '(Modo vista previa) La versión real responde esto con la base de conocimiento del negocio.')], ticket: tk('General question', 'Pregunta general', 'resolved') };
}

/* ───────── Language switch: translates the whole page; inside a chat it restarts it in the new language ───────── */
function applyLang() {
  const u = T();
  document.documentElement.lang = lang;
  root.querySelectorAll('.nf-header [data-action="book"] .roll span').forEach((sp) => { sp.textContent = u.getStarted; sp.dataset.t = u.getStarted; });
  $('.nf-live').firstChild.textContent = `${u.live} `;
  $('.nf-hero h1').textContent = u.title;
  $('.nf-sub').textContent = u.sub;
  $('.nf-q-ask').textContent = u.question;
  $('.nf-q-run').firstChild.textContent = `${u.iRun} `;
  $('.nf-soon b').textContent = u.soonTitle;
  $('.nf-soon p').textContent = u.soonText;
  root.querySelectorAll('.nf-soon .roll span').forEach((sp) => { sp.textContent = u.bookCall; sp.dataset.t = u.bookCall; });
  input.placeholder = u.ask; input.setAttribute('aria-label', u.message);
  sendBtn.setAttribute('aria-label', u.send);
  $('[data-action="back"]').setAttribute('aria-label', u.back);
  $('.nf-change-t').textContent = u.change;
  rpToggle.setAttribute('aria-label', u.reportBtn); rpToggle.title = u.reportBtn;
  $('[data-action="report"]').setAttribute('aria-label', u.openReport);
  $('[data-action="close-report"]').setAttribute('aria-label', u.closeReport);
  $('.nf-ch-foot').lastElementChild.textContent = u.credit;
  spokes.forEach((sp, i) => {
    const w = WHEEL[i];
    sp.querySelector('.nf-item-label').textContent = wl(w).label;
    sp.firstChild.setAttribute('aria-label', wl(w).label);
  });
  if (current >= 0) { setWord(wl(WHEEL[current]).word, 0); setHint(); }
  root.querySelectorAll('.nf-lang button').forEach((b) => { const on = b.dataset.lang === lang; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
}
// switching language translates the whole conversation (live version)
async function translateConversation() {
  const items = [...msgs.querySelectorAll('.nf-msg.bot:not(.thinking):not(.error):not(.nf-side-hint), .nf-msg.user')];
  if (!items.length) return;
  const first = items[0];
  if (first.classList.contains('bot')) first.textContent = bizWelcome(biz);
  if (MOCK) return; // preview: no AI to translate with
  const mine = session;
  msgs.classList.add('is-translating');
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: apiHeaders(),
      body: JSON.stringify({ mode: 'translate', lang, conversationId, texts: items.map((m) => m.textContent) }) });
    const data = await r.json();
    if (mine !== session || !r.ok || !Array.isArray(data.texts)) return;
    items.forEach((m, i) => { m.textContent = data.texts[i]; });
    history = items.map((m) => ({ role: m.classList.contains('user') ? 'user' : 'assistant', content: m.textContent }));
  } catch { /* keep the original texts */ } finally { msgs.classList.remove('is-translating'); }
}
function setLang(l) {
  if (l === lang) return;
  cap('language_changed', { from_language: lang, to_language: l, in_chat: !!biz });
  lang = l;
  try { localStorage.setItem('nf-lang', l); } catch { /* storage blocked */ }
  applyLang();
  if (biz) {
    // keep the conversation: only the interface changes; if nothing was asked yet, the welcome changes too
    $('.nf-ch-sub').textContent = T().chattingAs(biz.name);
    $('.nf-disclaimer').textContent = biz.real ? T().notAffiliated(biz.name) : T().fictional;
    if (!userCount) {
      const w = msgs.querySelector('.nf-msg.bot');
      if (w) { w.textContent = bizWelcome(biz); history[0] = { role: 'assistant', content: bizWelcome(biz) }; }
    } else translateConversation();
    if (chips.children.length) showChips(bizChips(biz));
    msgs.querySelectorAll('.nf-side-hint').forEach((h) => (h.textContent = T().sideCal));
    msgs.querySelectorAll('.nf-more').forEach((b) => { b.textContent = b.previousElementSibling?.classList.contains('is-open') ? T().less : T().more; });
    renderReport();
  }
}
root.querySelectorAll('.nf-lang button').forEach((b) => { b.onclick = () => setLang(b.dataset.lang); });
wireButton($('.nf-lang'));
applyLang();
