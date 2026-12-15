import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { AuthPage } from './auth-page.tsx';

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('');
  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const { errors } = form.formState;

  return (
    <AuthPage
      title="Reset your password"
      intro="Enter the email you registered with and we will send you a link."
      footer={<TextLink to="/login">Back to login</TextLink>}
    >
      {sentTo ? (
        <Alert tone="success">
          If {sentTo} has an account, a reset link is on its way. It works for 30 minutes. Check
          your spam folder if you do not see it.
        </Alert>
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
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...form.register('email')}
          />
          <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthPage>
  );
}
