// ───────── NovaFlow · product metrics (PostHog) ─────────
// 1. Create a free PostHog project (EU cloud) and copy its "Project API key" (starts with phc_).
// 2. Paste it between the quotes below, commit and push. That's all.
// This key is PUBLIC by design: it can only SEND events, never read your data.
// (It is not like the Anthropic key, which must stay secret in Vercel.)
const POSTHOG_KEY = 'phc_ypeTV4iAf36JSuF5hhei3LLAqFjGsrWzxDy5M559EVro';
const HOST = 'https://eu.i.posthog.com';

// No cookies and no personal data: a random id that lives only while the tab is open.
const id = (() => {
  try {
    let v = sessionStorage.getItem('nf-sid');
    if (!v) { v = crypto.randomUUID(); sessionStorage.setItem('nf-sid', v); }
    return v;
  } catch { return 'anon-' + Math.random().toString(36).slice(2); }
})();

// Never count my own tests: local server, the mock mode, or ?notrack in the URL.
// Visiting once with ?notrack excludes this browser for good (?track undoes it).
const OFF = !POSTHOG_KEY || window.NF_MOCK || window.NF_NOTRACK || /[?&]mock/.test(location.search) || /^(localhost|127\.|192\.168\.)/.test(location.hostname);

export function track(event, props = {}) {
  if (OFF) return;
  const body = {
    api_key: POSTHOG_KEY,
    event,
    distinct_id: id,
    timestamp: new Date().toISOString(),
    properties: {
      $process_person_profile: false,           // anonymous events only
      $current_url: location.href,
      $referrer: document.referrer || '$direct',
      device: matchMedia('(max-width: 640px)').matches ? 'mobile' : matchMedia('(max-width: 1023px)').matches ? 'tablet' : 'desktop',
      lang: document.documentElement.lang || '',
      ...props,
    },
  };
  try { fetch(`${HOST}/i/v0/e/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {}); } catch { /* never break the demo */ }
}
