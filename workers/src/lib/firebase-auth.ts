import type { Env } from '../index';
import type { JwkKey, JwkKeySet, IdTokenHeader, IdTokenPayload } from '../types/google-auth';
import { AuthError } from './errors';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/jwk/securetoken@system.gserviceaccount.com';

let keysCache: { keys: JwkKey[]; expiresAt: number } | null = null;

async function getPublicKeys(): Promise<JwkKey[]> {
  if (keysCache && Date.now() < keysCache.expiresAt) {
    return keysCache.keys;
  }

  const response = await fetch(GOOGLE_CERTS_URL);
  const maxAge = parseInt(
    response.headers.get('Cache-Control')?.match(/max-age=(\d+)/)?.[1] ?? '3600',
  );
  const data: JwkKeySet = await response.json();

  keysCache = { keys: data.keys, expiresAt: Date.now() + maxAge * 1000 };
  return keysCache.keys;
}

function decodeBase64Url(s: string): string {
  const std = s.replace(/-/g, '+').replace(/_/g, '/');
  const padded = std + '='.repeat((4 - (std.length % 4)) % 4);
  return atob(padded);
}

export async function verifyIdToken(token: string, env: Env): Promise<string> {
  const parts = token.split('.');
  if (parts.length !== 3) throw new AuthError('Invalid token format');

  const header: IdTokenHeader = JSON.parse(decodeBase64Url(parts[0]));
  const payload: IdTokenPayload = JSON.parse(decodeBase64Url(parts[1]));

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) throw new AuthError('Token expired');
  if (payload.aud !== env.FIREBASE_PROJECT_ID) throw new AuthError('Invalid audience');
  if (payload.iss !== `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`) {
    throw new AuthError('Invalid issuer');
  }

  const keys = await getPublicKeys();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new AuthError('Unknown key id');

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  const signingInput = `${parts[0]}.${parts[1]}`;
  const signature = Uint8Array.from(decodeBase64Url(parts[2]), (c) => c.charCodeAt(0));

  const valid = await crypto.subtle.verify(
    { name: 'RSASSA-PKCS1-v1_5' },
    cryptoKey,
    signature,
    new TextEncoder().encode(signingInput),
  );

  if (!valid) throw new AuthError('Invalid signature');
  return payload.sub;
}

export function extractToken(request: Request): string {
  const auth = request.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ')) throw new AuthError('Missing Bearer token');
  return auth.slice(7);
}
