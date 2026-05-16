import type { Env } from '../index';
import { queryDeadlineTasks, getDoc, fromFs } from '../lib/firestore';
import { sendEmail } from '../lib/resend';

interface UserNotificationPrefs {
  email: string;
  deadlineNotifications: boolean;
  hoursBeforeDeadline: number;
}

const DEFAULT_HOURS = 24;

export async function handleDeadlineEmails(env: Env): Promise<void> {
  const taskFields = await queryDeadlineTasks(env);
  console.log(`Deadline check: found ${taskFields.length} tasks`);

  if (taskFields.length === 0) return;

  const tasks = taskFields.map(fromFs);

  const userIds = new Set<string>();
  for (const task of tasks) {
    if (typeof task['ownerId'] === 'string') userIds.add(task['ownerId']);
    if (Array.isArray(task['sharedWith'])) {
      for (const uid of task['sharedWith']) {
        if (typeof uid === 'string') userIds.add(uid);
      }
    }
  }

  const prefsByUid = new Map<string, UserNotificationPrefs>();
  await Promise.allSettled(
    [...userIds].map(async (uid) => {
      const fields = await getDoc(env, 'users', uid);
      if (!fields) return;
      const user = fromFs(fields);
      const email = typeof user['email'] === 'string' ? user['email'] : null;
      if (!email) return;
      prefsByUid.set(uid, {
        email,
        deadlineNotifications:
          typeof user['deadlineNotifications'] === 'boolean' ? user['deadlineNotifications'] : true,
        hoursBeforeDeadline:
          typeof user['hoursBeforeDeadline'] === 'number'
            ? user['hoursBeforeDeadline']
            : DEFAULT_HOURS,
      });
    }),
  );

  const now = Date.now();

  await Promise.allSettled(
    tasks.map(async (task) => {
      const title = typeof task['title'] === 'string' ? task['title'] : 'Задача';
      const deadlineRaw = typeof task['deadline'] === 'string' ? task['deadline'] : null;
      if (!deadlineRaw) return;

      const deadlineMs = new Date(deadlineRaw).getTime();
      const hoursUntil = (deadlineMs - now) / 3_600_000;
      const deadlineLabel = new Date(deadlineRaw).toLocaleString('ru-RU');

      const recipients = [
        task['ownerId'],
        ...(Array.isArray(task['sharedWith']) ? task['sharedWith'] : []),
      ].filter((uid): uid is string => typeof uid === 'string');

      await Promise.all(
        recipients.map(async (uid) => {
          const prefs = prefsByUid.get(uid);
          if (!prefs || !prefs.deadlineNotifications) return;

          if (
            hoursUntil > prefs.hoursBeforeDeadline ||
            hoursUntil <= prefs.hoursBeforeDeadline - 1
          ) {
            return;
          }

          try {
            await sendEmail(
              env,
              prefs.email,
              `Дедлайн через ${prefs.hoursBeforeDeadline} ч.: ${title}`,
              `
                <h2>Напоминание о дедлайне</h2>
                <p>Задача <strong>${title}</strong> должна быть выполнена к ${deadlineLabel}.</p>
                <p>Откройте приложение, чтобы отметить задачу как выполненную.</p>
              `,
            );
          } catch (err) {
            console.error(
              `Failed to send email to ${prefs.email}:`,
              err instanceof Error ? err.message : err,
            );
          }
        }),
      );
    }),
  );
}
