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
      <AuthPage
        title="This link is incomplete"
        intro="Open the link from your email again, or request a new one."
      >
        <ButtonLink to="/forgot-password">Request a new link</ButtonLink>
      </AuthPage>
    );
  }

  return (
    <AuthPage
      title="Choose a new password"
      intro="You will be signed out on every device and can sign in with the new password."
      footer={<TextLink to="/forgot-password">Request a new link</TextLink>}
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
          label="New password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN} characters. A few random words work well.`}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
          Save new password
        </Button>
      </form>
    </AuthPage>
  );
}
