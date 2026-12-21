export const SESSION_COOKIE = 'ig_session';

const MAX_AGE_SECONDS = 14 * 24 * 60 * 60;

const toBase64Url = (bytes: Uint8Array) =>
  Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (text: string) => new Uint8Array(Buffer.from(text, 'base64url'));

async function sessionKey(): Promise<CryptoKey | null> {
  const secret = process.env.SESSION_SECRET || '';
  if (secret.length < 32) return null;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

function cookieAttributes(maxAge: number) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; ${cookieAttributes(0)}`;
}

export const OAUTH_COOKIE = 'ig_oauth';

const OAUTH_MAX_AGE_SECONDS = 10 * 60;

export interface TokenSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  clientId: string;
  name?: string;
}

export interface OAuthPending {
  codeVerifier: string;
  state: string;
  next: string;
  clientId: string;
  issuedAt: number;
}

async function seal(value: unknown): Promise<string | null> {
  const key = await sessionKey();
  if (!key) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(value));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  const packed = new Uint8Array(iv.length + cipher.length);
  packed.set(iv);
  packed.set(cipher, iv.length);
  return toBase64Url(packed);
}

async function unseal(req: Request, cookieName: string): Promise<unknown> {
  let value: string | null = null;
  for (const part of (req.headers.get('cookie') || '').split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === cookieName) value = rest.join('=');
  }
  const key = await sessionKey();
  if (!value || !key) return null;
  try {
    const packed = fromBase64Url(value);
    if (packed.length < 29) return null;
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packed.slice(0, 12) }, key, packed.slice(12));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return null;
  }
}

export async function createTokenSessionCookie(session: TokenSession): Promise<string | null> {
  const sealed = await seal(session);
  return sealed && `${SESSION_COOKIE}=${sealed}; ${cookieAttributes(MAX_AGE_SECONDS)}`;
}

export async function readTokenSession(req: Request): Promise<TokenSession | null> {
  const s = (await unseal(req, SESSION_COOKIE)) as Partial<TokenSession> | null;
  if (!s || typeof s.accessToken !== 'string' || !s.accessToken) return null;
  if (typeof s.expiresAt !== 'number' || typeof s.clientId !== 'string' || !s.clientId) return null;
  if (s.refreshToken !== undefined && typeof s.refreshToken !== 'string') return null;
  if (s.name !== undefined && typeof s.name !== 'string') return null;
  return s as TokenSession;
}

export async function createOAuthCookie(pending: Omit<OAuthPending, 'issuedAt'>): Promise<string | null> {
  const sealed = await seal({ ...pending, issuedAt: Date.now() });
  return sealed && `${OAUTH_COOKIE}=${sealed}; ${cookieAttributes(OAUTH_MAX_AGE_SECONDS)}`;
}

export async function readOAuthCookie(req: Request): Promise<OAuthPending | null> {
  const p = (await unseal(req, OAUTH_COOKIE)) as Partial<OAuthPending> | null;
  if (!p || typeof p.codeVerifier !== 'string' || typeof p.state !== 'string') return null;
  if (typeof p.next !== 'string' || typeof p.clientId !== 'string' || typeof p.issuedAt !== 'number') return null;
  if (!p.codeVerifier || !p.state || !p.clientId) return null;
  if (Date.now() - p.issuedAt > OAUTH_MAX_AGE_SECONDS * 1000) return null;
  return p as OAuthPending;
}

export function clearOAuthCookie(): string {
  return `${OAUTH_COOKIE}=; ${cookieAttributes(0)}`;
}
