import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '@/shared/api';
import { text } from '@/shared/i18n';
import { showServerErrors } from '@/shared/lib';
import { Alert, Button, TextField, TextLink } from '@/shared/ui';
import { AuthPage } from './auth-page.tsx';

const t = text.auth.forgot;

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('');
  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const { errors } = form.formState;

  return (
    <AuthPage title={t.title} intro={t.intro} footer={<TextLink to="/login">{t.back}</TextLink>}>
      {sentTo ? (
        <Alert tone="success">{t.sent(sentTo)}</Alert>
      ) : (
        <form
          noValidate
          className="space-y-5"
          onSubmit={form.handleSubmit((values) =>
            api('/auth/forgot-password', { method: 'POST', body: values })
              .then(() => setSentTo(values.email))
              .catch((error: unknown) => showServerErrors(form, error)),
          )}
        >
          {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
          <TextField
            label={text.auth.email}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...form.register('email')}
          />
          <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
            {t.submit}
          </Button>
        </form>
      )}
    </AuthPage>
  );
}
