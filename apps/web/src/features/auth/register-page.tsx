import { zodResolver } from '@hookform/resolvers/zod';
import type { RegisterInput } from '@wta/shared';
import { PASSWORD_MIN, registerSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { PasswordField, TextField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { AuthPage } from './auth-page.tsx';
import { useSessionMutation } from './session.ts';

export function RegisterPage() {
  const state: unknown = useLocation().state;
  const register = useSessionMutation<RegisterInput>('POST', '/auth/register');
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '' },
  });
  const { errors } = form.formState;

  return (
    <AuthPage
      title="Create your account"
      intro="It takes a minute. You can change your name later."
      footer={
        <>
          Already have an account?{' '}
          <TextLink to="/login" state={state}>
            Sign in
          </TextLink>
        </>
      }
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          register.mutateAsync(values).catch((error: unknown) => showServerErrors(form, error)),
        )}
      >
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <TextField
          label="Your name"
          autoComplete="name"
          error={errors.displayName?.message}
          {...form.register('displayName')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN} characters. A few random words work well.`}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
          Create account
        </Button>
        <p className="text-sm text-muted">
          By creating an account you accept the <TextLink to="/terms">Terms of Service</TextLink>.
          The <TextLink to="/privacy">Privacy Policy</TextLink> explains how we use your data.
        </p>
      </form>
    </AuthPage>
  );
}
