import {
  discoverOAuthServerInfo,
  exchangeAuthorization,
  refreshAuthorization,
  registerClient,
  startAuthorization,
  type OAuthTokens
} from '@modelcontextprotocol/client';
import type { TokenSession } from '@/lib/auth/session';
import { metabaseUrl } from '@/lib/metabase/server';

export const SCOPE = 'agent:query:run';

const mcpUrl = () => new URL(`${metabaseUrl()}/api/metabase-mcp`);

export function appOrigin(req: Request): string {
  const configured = (process.env.APP_URL || '').replace(/\/+$/, '');
  return configured || new URL(req.url).origin;
}

export const redirectUri = (req: Request) => `${appOrigin(req)}/api/auth/callback`;

export function safeNext(value: string | null): string {
  if (!value || /[\x00-\x1f\x7f\\]/.test(value)) return '/';
  if (!value.startsWith('/') || value.startsWith('//')) return '/';
  try {
    if (/[\x00-\x1f\x7f\\]/.test(decodeURIComponent(value))) return '/';
    const url = new URL(value, 'http://x');
    if (url.origin !== 'http://x') return '/';
    const { pathname } = url;
    if (pathname.startsWith('//') || pathname === '/api/auth' || pathname.startsWith('/api/auth/')) return '/';
    return pathname + url.search + url.hash;
  } catch {
    return '/';
  }
}

const CACHE_TTL_MS = 60 * 60 * 1000;

type Cached<T> = { value: T; expiresAt: number };

let cachedInfo: Cached<Awaited<ReturnType<typeof discoverOAuthServerInfo>>> | undefined;
const cachedClients = new Map<string, Cached<Awaited<ReturnType<typeof registerClient>>>>();

async function discover() {
  if (cachedInfo && cachedInfo.expiresAt > Date.now()) return cachedInfo.value;
  const value = await discoverOAuthServerInfo(mcpUrl());
  cachedInfo = { value, expiresAt: Date.now() + CACHE_TTL_MS };
  return value;
}

export async function beginAuthorization(req: Request, state: string) {
  const info = await discover();
  const clientKey = redirectUri(req);
  let cachedClient = cachedClients.get(clientKey);
  if (!cachedClient || cachedClient.expiresAt <= Date.now()) {
    const value = await registerClient(info.authorizationServerUrl, {
      metadata: info.authorizationServerMetadata,
      clientMetadata: {
        redirect_uris: [clientKey],
        token_endpoint_auth_method: 'none',
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        client_name: 'Invoice Generator',
        scope: SCOPE
      }
    });
    cachedClient = { value, expiresAt: Date.now() + CACHE_TTL_MS };
    cachedClients.set(clientKey, cachedClient);
  }
  const clientInformation = cachedClient.value;
  const { authorizationUrl, codeVerifier } = await startAuthorization(info.authorizationServerUrl, {
    metadata: info.authorizationServerMetadata,
    clientInformation,
    redirectUrl: redirectUri(req),
    scope: SCOPE,
    state,
    resource: mcpUrl()
  });
  return { authorizationUrl, codeVerifier, clientId: clientInformation.client_id };
}

export async function completeAuthorization(
  req: Request,
  args: { clientId: string; code: string; codeVerifier: string; iss?: string }
): Promise<OAuthTokens> {
  const info = await discover();
  return exchangeAuthorization(info.authorizationServerUrl, {
    metadata: info.authorizationServerMetadata,
    clientInformation: { client_id: args.clientId },
    authorizationCode: args.code,
    iss: args.iss,
    codeVerifier: args.codeVerifier,
    redirectUri: redirectUri(req),
    resource: mcpUrl()
  });
}

export async function refreshTokens(session: TokenSession): Promise<TokenSession> {
  if (!session.refreshToken) throw new Error('No refresh token');
  const info = await discover();
  const tokens = await refreshAuthorization(info.authorizationServerUrl, {
    metadata: info.authorizationServerMetadata,
    clientInformation: { client_id: session.clientId },
    refreshToken: session.refreshToken,
    resource: mcpUrl()
  });
  return {
    ...session,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? session.refreshToken,
    expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000
  };
}

