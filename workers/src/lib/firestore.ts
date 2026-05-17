import type { Env } from '../index';
import type {
  FsFields,
  FsValue,
  FirestoreGetResponse,
  FirestoreQueryResult,
} from '../types/firestore';
import type { FirebaseAuthLookupResponse } from '../types/google-auth';
import { getAccessToken } from './service-account';

export type { FsFields };

export function fromFs(fields: FsFields): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    result[k] = fsValueToJs(v);
  }
  return result;
}

function fsValueToJs(v: FsValue): unknown {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(fsValueToJs);
  if ('mapValue' in v) return fromFs(v.mapValue.fields ?? {});
  return undefined;
}

function baseUrl(env: Env): string {
  return `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents`;
}

function docPath(env: Env, collection: string, id: string): string {
  return `projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/${collection}/${id}`;
}

export async function getDoc(env: Env, collection: string, id: string): Promise<FsFields | null> {
  const token = await getAccessToken(env);
  const res = await fetch(`${baseUrl(env)}/${collection}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Firestore GET ${collection}/${id} failed: ${res.status} — ${body}`);
  }
  const data: FirestoreGetResponse = await res.json();
  return data.fields;
}

export async function arrayUnion(
  env: Env,
  collection: string,
  id: string,
  field: string,
  value: string,
): Promise<void> {
  const token = await getAccessToken(env);
  const path = docPath(env, collection, id);

  const commitUrl = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents:commit`;
  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          transform: {
            document: path,
            fieldTransforms: [
              {
                fieldPath: field,
                appendMissingElements: { values: [{ stringValue: value }] },
              },
            ],
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Firestore arrayUnion failed: ${res.status} — ${body}`);
  }
}

export async function getUidByEmail(env: Env, email: string): Promise<string | null> {
  const token = await getAccessToken(env);
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/accounts:lookup`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: [email] }),
    },
  );
  if (!res.ok) return null;
  const data: FirebaseAuthLookupResponse = await res.json();
  return data.users?.[0]?.localId ?? null;
}

export async function queryTaskIdsByList(env: Env, listId: string): Promise<string[]> {
  const token = await getAccessToken(env);
  const res = await fetch(`${baseUrl(env)}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        select: { fields: [{ fieldPath: '__name__' }] },
        from: [{ collectionId: 'tasks' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'listId' },
            op: 'EQUAL',
            value: { stringValue: listId },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`queryTaskIdsByList failed: ${res.status} — ${body}`);
  }

  const raw: unknown = await res.json();
  const results: FirestoreQueryResult[] = Array.isArray(raw) ? raw : [raw];
  return results.filter((r) => r.document?.name).map((r) => r.document!.name.split('/').pop()!);
}

const MAX_NOTIFICATION_WINDOW_HOURS = 168;

export async function queryDeadlineTasks(env: Env): Promise<FsFields[]> {
  const token = await getAccessToken(env);
  const now = new Date().toISOString();
  const upperBound = new Date(
    Date.now() + MAX_NOTIFICATION_WINDOW_HOURS * 60 * 60 * 1000,
  ).toISOString();

  const res = await fetch(`${baseUrl(env)}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'tasks' }],
        where: {
          compositeFilter: {
            op: 'AND',
            filters: [
              {
                fieldFilter: {
                  field: { fieldPath: 'deadline' },
                  op: 'GREATER_THAN_OR_EQUAL',
                  value: { timestampValue: now },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: 'deadline' },
                  op: 'LESS_THAN_OR_EQUAL',
                  value: { timestampValue: upperBound },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: 'completed' },
                  op: 'EQUAL',
                  value: { booleanValue: false },
                },
              },
            ],
          },
        },
      },
    }),
  });

  const raw: unknown = await res.json();
  if (!res.ok) {
    const body = JSON.stringify(raw);
    throw new Error(`queryDeadlineTasks failed: ${res.status} — ${body}`);
  }
  const results: FirestoreQueryResult[] = Array.isArray(raw) ? raw : [raw];
  return results.flatMap((r) => (r.document ? [r.document.fields] : []));
}
