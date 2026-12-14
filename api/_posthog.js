// PostHog server client (posthog-node): one shared instance per serverless function instance.
// The leading underscore keeps Vercel from exposing this file as a route (same as _kb.js).
// Usage in a handler:
//   import { posthog } from './_posthog.js';
//   posthog?.capture({ distinctId, event: 'something_happened', properties: {} });
//   await posthog?.flush().catch(() => {}); // before returning: the function may freeze after the response

import { PostHog } from 'posthog-node';

const token = process.env.POSTHOG_PROJECT_TOKEN;
const host = process.env.POSTHOG_HOST;

if (!token || !host) {
  if (process.env.NODE_ENV !== 'production') {
    const missing = !token ? 'POSTHOG_PROJECT_TOKEN' : 'POSTHOG_HOST';
    console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
  }
}

// null when PostHog is not configured, so the app keeps working without it: call sites use `posthog?.`
export const posthog = token && host
  ? new PostHog(token, {
      host,
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      captureAiRequestTimeoutMs: 2000, // AI events use their own timeout (default 30s): keep the wait short
      privacyMode: false, // AI Observability: capture prompt and completion content (set true to exclude $ai_input / $ai_output_choices)
      fetchRetryCount: 0,
      enableExceptionAutocapture: true,
      // PostHog Logs: only lines emitted through posthog.logger are exported (no existing logger is attached)
      logs: { serviceName: 'novaflow-chat-api' },
    })
  : null;
