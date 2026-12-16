import type { MentorProvider, MentorSettings } from '@wta/shared';
import { MENTOR_KEEP_DAYS } from '@wta/shared';
import { useState } from 'react';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { CheckboxField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { useSaveSettings } from './queries.ts';

const t = text.mentor.consent;
// The shorter choices come first, and nothing personal is shared unless the student asks for it.
const initial: MentorSettings = { keepDays: 30, shareProfile: false };

export function SettingsForm({
  provider,
  settings = initial,
  action,
  onSaved,
}: {
  provider: MentorProvider;
  settings?: MentorSettings;
  action: string;
  onSaved?: () => void;
}) {
  const [values, setValues] = useState(settings);
  const save = useSaveSettings();
  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(values, { onSuccess: onSaved });
      }}
    >
      <SelectField
        label={t.keep}
        options={MENTOR_KEEP_DAYS.map((days) => ({ value: String(days), label: t.keepDays[days] }))}
        value={values.keepDays}
        onChange={({ target }) => {
          const keepDays = MENTOR_KEEP_DAYS.find((days) => String(days) === target.value);
          if (keepDays) setValues({ ...values, keepDays });
        }}
      />
      <CheckboxField
        label={t.share}
        hint={t.shareHint(provider)}
        checked={values.shareProfile}
        onChange={({ target }) => setValues({ ...values, shareProfile: target.checked })}
      />
      {save.isError && <Alert tone="error">{save.error.message}</Alert>}
      <Button type="submit" pending={save.isPending}>
        {action}
      </Button>
    </form>
  );
}
