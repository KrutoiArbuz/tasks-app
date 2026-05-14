import { handleShare } from './handlers/share';
import { handleDeadlineEmails } from './handlers/deadline-emails';

export interface Env {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_API_KEY: string;
  FIREBASE_SERVICE_ACCOUNT_EMAIL: string;
  FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY: string;
  RESEND_API_KEY: string;
  ALLOWED_ORIGIN: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return cors(new Response(null, { status: 204 }), env.ALLOWED_ORIGIN);
    }

    if (request.method === 'POST' && url.pathname === '/share-task') {
      return cors(await handleShare(request, env, 'task'), env.ALLOWED_ORIGIN);
    }

    if (request.method === 'POST' && url.pathname === '/share-list') {
      return cors(await handleShare(request, env, 'list'), env.ALLOWED_ORIGIN);
    }

    return cors(new Response('Not Found', { status: 404 }), env.ALLOWED_ORIGIN);
  },

  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    await handleDeadlineEmails(env);
  },
};

function cors(response: Response, allowedOrigin: string): Response {
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', allowedOrigin);
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  return new Response(response.body, { status: response.status, headers });
}
