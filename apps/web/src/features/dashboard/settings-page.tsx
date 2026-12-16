import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { changePasswordSchema, deleteAccountSchema, PASSWORD_MIN } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Dialog } from '../../components/ui/dialog.tsx';
import { PasswordField } from '../../components/ui/field.tsx';
import { text } from '../../i18n/index.ts';
import { api } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { forgetSession, useSession } from '../auth/session.ts';

const t = text.dashboard.settings;

function PasswordForm() {
  const [saved, setSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '' },
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(async (body) => {
        try {
          await api('/auth/change-password', { method: 'POST', body });
          form.reset();
          setSaved(true);
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <PasswordField
        label={t.password.current}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...form.register('currentPassword')}
      />
      <PasswordField
        label={t.password.next}
        autoComplete="new-password"
        hint={t.password.hint(PASSWORD_MIN)}
        error={errors.password?.message}
        {...form.register('password')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && !isDirty && <Alert tone="success">{t.password.saved}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {t.password.save}
      </Button>
    </form>
  );
}

function DeleteDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { currentPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;
  return (
    <Dialog title={t.remove.question} onCancel={onClose}>
      <p className="mt-4">{t.remove.prompt}</p>
      <form
        noValidate
        className="mt-5 space-y-5"
        onSubmit={form.handleSubmit(async (body) => {
          try {
            await api('/auth/delete-account', { method: 'POST', body });
            await navigate('/', { flushSync: true });
            forgetSession(queryClient);
          } catch (error) {
            showServerErrors(form, error);
          }
        })}
      >
        <PasswordField
          label={t.password.current}
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            {t.remove.cancel}
          </Button>
          <Button type="submit" variant="danger" pending={isSubmitting}>
            {t.remove.confirm}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function SettingsPage() {
  const user = useSession().data?.user;
  const [deleting, setDeleting] = useState(false);
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <Card className="max-w-2xl" aria-labelledby="password-heading">
        <h2 id="password-heading" className="text-h3">
          {t.password.title}
        </h2>
        <p className="mt-2 text-sm wrap-anywhere text-muted">
          {t.email} {user.email}.
        </p>
        <p className="mt-1 mb-6 text-sm text-muted">{t.password.body}</p>
        <PasswordForm />
      </Card>
      <Card className="mt-8 max-w-2xl" aria-labelledby="delete-heading">
        <h2 id="delete-heading" className="text-h3">
          {t.remove.title}
        </h2>
        <p className="mt-2 text-sm text-muted">{t.remove.body}</p>
        {user.role !== 'STUDENT' && <p className="mt-2 text-sm text-muted">{t.remove.teacher}</p>}
        <Button variant="secondary" className="mt-6" onClick={() => setDeleting(true)}>
          {t.remove.open}
        </Button>
        {deleting && <DeleteDialog onClose={() => setDeleting(false)} />}
      </Card>
    </div>
  );
}
