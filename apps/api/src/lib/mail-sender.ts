import type { KeepAlive } from './keep-alive.ts';
import type { Logger } from './logger.ts';
import type { Mail, Mailer } from './mailer.ts';

/**
 * Sends mail that a request does not wait for. One failed address does not stop the others, and
 * failures go to the log together with `context`.
 */
export const createMailSender =
  ({ mailer, logger, keepAlive }: { mailer: Mailer; logger: Logger; keepAlive: KeepAlive }) =>
  (context: Record<string, string>, load: () => Promise<Mail[]> | Mail[]): void => {
    const report = (error: unknown) => logger.error({ err: error, ...context }, 'Mail not sent');
    const send = async () => {
      for (const mail of await load()) await mailer.send(mail).catch(report);
    };
    keepAlive(send().catch(report));
  };

export type SendLater = ReturnType<typeof createMailSender>;
