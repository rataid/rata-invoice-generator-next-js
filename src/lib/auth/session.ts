export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 60 * 60 * 12;

const encoder = new TextEncoder();

export function loginCredentials(): { username: string; password: string } | null {
  const username = process.env.APP_USERNAME;
  const password = process.env.APP_PASSWORD;
  return username && password ? { username, password } : null;
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// The key is derived from the credentials, so changing either one ends every open session
const secretOf = (c: { username: string; password: string }) => `${c.username}\n${c.password}`;

export async function credentialsMatch(username: string, password: string): Promise<boolean> {
  const expected = loginCredentials();
  if (!expected) return false;
  const [a, b, c, d] = await Promise.all([
    hmac(username, 'user'), hmac(expected.username, 'user'), hmac(password, 'password'), hmac(expected.password, 'password'),
  ]);
  return sameText(a, b) && sameText(c, d);
}

export async function createSession(): Promise<string | null> {
  const credentials = loginCredentials();
  if (!credentials) return null;
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${expires}.${await hmac(expires, secretOf(credentials))}`;
}

export async function hasSession(token: string | undefined): Promise<boolean> {
  const credentials = loginCredentials();
  if (!credentials || !token) return false;
  const [expires, signature] = token.split('.');
  if (!expires || !signature || Number(expires) < Date.now() / 1000) return false;
  return sameText(signature, await hmac(expires, secretOf(credentials)));
}
