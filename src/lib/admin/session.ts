/**
 * Admin session helpers (Web Crypto: works in middleware and in Node).
 * Token format: `<expiresAtMs>.<hmacHex>`
 */

export const ADMIN_COOKIE = 'pccs_admin_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

const encoder = new TextEncoder();

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET is missing or too short (min 32 chars)');
  }
  return secret;
}

async function hmacHex(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = String(expiresAt);
  return `${payload}.${await hmacHex(payload, getSecret())}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  try {
    return safeEqual(sig, await hmacHex(payload, getSecret()));
  } catch {
    return false;
  }
}

/** Constant-time check of user + password against env vars. */
export async function checkCredentials(user: string, password: string): Promise<boolean> {
  const expectedUser = process.env.ADMIN_USER;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword) return false;
  const secret = getSecret();
  const [a, b, c, d] = await Promise.all([
    hmacHex(user, secret),
    hmacHex(expectedUser, secret),
    hmacHex(password, secret),
    hmacHex(expectedPassword, secret),
  ]);
  const userOk = safeEqual(a, b);
  const passOk = safeEqual(c, d);
  return userOk && passOk;
}
