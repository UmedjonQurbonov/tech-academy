import { zodResolver } from '@hookform/resolvers/zod';
import type { LoginInput } from '@wta/shared';
import { loginSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { PasswordField, TextField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { AuthPage } from './auth-page.tsx';
import { useSessionMutation } from './session.ts';

export function LoginPage() {
  const state = useLocation().state as { passwordChanged?: boolean } | null;
  const login = useSessionMutation<LoginInput>('POST', '/auth/login');
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;

  return (
    <AuthPage
      title="Welcome back"
      intro="Sign in to continue where you left off."
      footer={
        <>
          New to the academy?{' '}
          <TextLink to="/register" state={state}>
            Create an account
          </TextLink>
        </>
      }
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          login.mutateAsync(values).catch((error: unknown) => showServerErrors(form, error)),
        )}
      >
        {state?.passwordChanged && !errors.root && (
          <Alert tone="success">Your password was changed. Sign in with the new one.</Alert>
        )}
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <p className="text-sm">
          <TextLink to="/forgot-password">Forgot your password?</TextLink>
        </p>
        <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
          Sign in
        </Button>
      </form>
    </AuthPage>
  );
}
