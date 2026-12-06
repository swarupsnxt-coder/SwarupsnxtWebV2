// Server-side Cloudflare Turnstile check, shared by the Pages Functions in functions/api/.
// Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

export type TurnstileAction = 'chat' | 'lead';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048; // Cloudflare's documented maximum
const TIMEOUT_MS = 10000;

// Cloudflare's dummy secret keys (local dev) don't return our hostname or action.
const isTestSecret = (secret: string) => /^\dx0+AA$/.test(secret);

// True only if the token is valid, was solved on the host that sent this request, and was
// issued for this form (`action`), so a token can't be reused across forms or sites.
export async function verifyTurnstile(
  token: string,
  secret: string,
  request: Request,
  action: TurnstileAction,
): Promise<boolean> {
  if (!token || token.length > MAX_TOKEN_LENGTH) return false;

  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.append('remoteip', ip);

  const res = await fetch(SITEVERIFY_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const data = await res.json() as { success?: boolean; hostname?: string; action?: string; 'error-codes'?: string[] };
  if (data.success !== true) return false;
  if (isTestSecret(secret)) return true;

  const host = new URL(request.url).hostname;
  if (data.hostname !== host || data.action !== action) {
    console.warn(`Turnstile mismatch: hostname ${data.hostname} (expected ${host}), action ${data.action} (expected ${action})`);
    return false;
  }
  return true;
}
