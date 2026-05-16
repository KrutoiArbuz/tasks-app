import type { Env } from '../index';
import { verifyIdToken, extractToken } from '../lib/firebase-auth';
import { getDoc, getUidByEmail, arrayUnion, queryTaskIdsByList, fromFs } from '../lib/firestore';
import { AuthError } from '../lib/errors';

type Target = 'task' | 'list';

interface ShareBody {
  id?: string;
  email?: string;
}

export async function handleShare(request: Request, env: Env, target: Target): Promise<Response> {
  try {
    const token = extractToken(request);
    const callerUid = await verifyIdToken(token, env);

    const body: ShareBody = await request.json();
    const { id, email } = body;
    if (!id || !email) return json({ error: 'Missing id or email' }, 400);

    const collection = target === 'task' ? 'tasks' : 'lists';

    const fields = await getDoc(env, collection, id);
    if (!fields) return json({ error: 'Not found' }, 404);

    const doc = fromFs(fields);
    const sharedWith = Array.isArray(doc['sharedWith']) ? doc['sharedWith'] : [];
    const canShare = doc['ownerId'] === callerUid || sharedWith.includes(callerUid);
    if (!canShare) return json({ error: 'Forbidden' }, 403);

    const targetUid = await getUidByEmail(env, email);
    if (!targetUid) return json({ error: 'User not found' }, 404);

    await arrayUnion(env, collection, id, 'sharedWith', targetUid);

    if (target === 'list') {
      const taskIds = await queryTaskIdsByList(env, id);
      await Promise.allSettled(
        taskIds.map((taskId) => arrayUnion(env, 'tasks', taskId, 'sharedWith', targetUid)),
      );
    }

    return json({ success: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return json({ error: err.message }, 401);
    }
    console.error('handleShare error:', err instanceof Error ? err.message : err);
    return json({ error: 'Internal server error' }, 500);
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
