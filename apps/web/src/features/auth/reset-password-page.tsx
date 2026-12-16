import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { PASSWORD_MIN, resetPasswordSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { PasswordField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { SESSION_KEY } from '../../lib/query-client.ts';
import { AuthPage } from './auth-page.tsx';
import { text } from '../../i18n/index.ts';

const t = text.auth.reset;

const passwordSchema = resetPasswordSchema.pick({ password: true });

export function ResetPasswordPage() {
  const token = new URLSearchParams(useLocation().hash.slice(1)).get('token');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '' },
  });
  const { errors } = form.formState;

  if (!token) {
    return (
      <AuthPage title={t.incompleteTitle} intro={t.incomplete}>
        <ButtonLink to="/forgot-password">{t.request}</ButtonLink>
      </AuthPage>
    );
  }

  return (
    <AuthPage
      title={t.title}
      intro={t.intro}
      footer={<TextLink to="/forgot-password">{t.request}</TextLink>}
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit(async ({ password }) => {
          try {
            await api('/auth/reset-password', { method: 'POST', body: { token, password } });
            queryClient.setQueryData(SESSION_KEY, { user: null });
            await navigate('/login', { replace: true, state: { passwordChanged: true } });
          } catch (error) {
            showServerErrors(form, error);
          }
        })}
      >
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <PasswordField
          label={text.auth.newPassword}
          autoComplete="new-password"
          hint={text.auth.passwordHint(PASSWORD_MIN)}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
          {t.submit}
        </Button>
      </form>
    </AuthPage>
  );
}
