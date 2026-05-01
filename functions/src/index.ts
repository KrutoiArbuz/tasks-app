import { setGlobalOptions } from 'firebase-functions';
import { onCall } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentDeleted } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import * as logger from 'firebase-functions/logger';

setGlobalOptions({ maxInstances: 10, region: 'europe-west3' });

export const shareTask = onCall(async (request) => {
  logger.info('shareTask', { taskId: request.data.taskId, email: request.data.email });
  return null;
});

export const shareList = onCall(async (request) => {
  logger.info('shareList', { listId: request.data.listId, email: request.data.email });
  return null;
});

export const onCommentCreate = onDocumentCreated(
  'tasks/{taskId}/comments/{commentId}',
  async (event) => {
    logger.info('onCommentCreate', { taskId: event.params.taskId });
    return null;
  },
);

export const onCommentDelete = onDocumentDeleted(
  'tasks/{taskId}/comments/{commentId}',
  async (event) => {
    logger.info('onCommentDelete', { taskId: event.params.taskId });
    return null;
  },
);

export const sendDeadlineEmail = onSchedule(
  { schedule: 'every 60 minutes', region: 'europe-west3' },
  async () => {
    logger.info('sendDeadlineEmail');
  },
);
