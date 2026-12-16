import type { Language, LanguageInput } from '@wta/shared';
import { useSession, useSessionMutation } from '../../features/auth/session.ts';
import { changeLanguage, language, text } from '../../i18n/index.ts';
import { Alert } from '../ui/alert.tsx';

/** The country code is what people here know Tajik by. The language itself is "tg". */
const choices: [Language, string, string][] = [
  ['en', 'EN', 'English'],
  ['ru', 'RU', 'Русский'],
  ['tg', 'TJ', 'Тоҷикӣ'],
];

export function LanguageSwitch() {
  const user = useSession().data?.user;
  const save = useSessionMutation<LanguageInput>('PATCH', '/me/language');

  const choose = (next: Language) => {
    if (next === language && next === (user?.language ?? next)) return;
    // Emails follow the same choice, so it has to reach the account first.
    if (user) save.mutate({ language: next }, { onSuccess: () => changeLanguage(next) });
    else changeLanguage(next);
  };

  return (
    <div className="relative">
      <div
        role="group"
        aria-label={text.common.language}
        className="flex rounded-control border border-line bg-white p-0.5"
      >
        {choices.map(([code, label, name]) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-label={`${label}, ${name}`}
            aria-pressed={code === language}
            disabled={save.isPending}
            onClick={() => choose(code)}
            className="min-h-10 min-w-9 cursor-pointer rounded px-1.5 text-xs font-semibold text-muted transition-colors hover:text-ink aria-pressed:bg-lilac aria-pressed:text-ink nav:min-h-8 nav:min-w-8"
          >
            {label}
          </button>
        ))}
      </div>
      {save.isError && (
        <div className="absolute top-full right-0 z-10 mt-2 w-64">
          <Alert tone="error">{save.error.message}</Alert>
        </div>
      )}
    </div>
  );
}
