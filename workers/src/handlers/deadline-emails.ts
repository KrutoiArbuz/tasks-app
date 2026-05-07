import type { Env } from '../index';
import { queryDeadlineTasks, getDoc, fromFs } from '../lib/firestore';
import { sendEmail } from '../lib/resend';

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

  const emailByUid = new Map<string, string>();
  await Promise.all(
    [...userIds].map(async (uid) => {
      const fields = await getDoc(env, 'users', uid);
      if (!fields) return;
      const user = fromFs(fields);
      if (typeof user['email'] === 'string') emailByUid.set(uid, user['email']);
    }),
  );

  await Promise.all(
    tasks.map(async (task) => {
      const title = typeof task['title'] === 'string' ? task['title'] : 'Задача';
      const deadline =
        typeof task['deadline'] === 'string'
          ? new Date(task['deadline']).toLocaleString('ru-RU')
          : '';

      const recipients = [
        task['ownerId'],
        ...(Array.isArray(task['sharedWith']) ? task['sharedWith'] : []),
      ].filter((uid): uid is string => typeof uid === 'string');

      await Promise.all(
        recipients.map(async (uid) => {
          const email = emailByUid.get(uid);
          if (!email) return;

          try {
            await sendEmail(
              env,
              email,
              `Дедлайн через час: ${title}`,
              `
                <h2>Напоминание о дедлайне</h2>
                <p>Задача <strong>${title}</strong> должна быть выполнена к ${deadline}.</p>
                <p>Откройте приложение, чтобы отметить задачу как выполненную.</p>
              `,
            );
          } catch (err) {
            console.error(
              `Failed to send email to ${email}:`,
              err instanceof Error ? err.message : err,
            );
          }
        }),
      );
    }),
  );
}
