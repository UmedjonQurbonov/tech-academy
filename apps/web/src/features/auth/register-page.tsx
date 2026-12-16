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
import { language, text } from '../../i18n/index.ts';

const t = text.auth.register;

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
      title={t.title}
      intro={t.intro}
      footer={
        <>
          {t.haveAccount}{' '}
          <TextLink to="/login" state={state}>
            {text.common.signIn}
          </TextLink>
        </>
      }
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          register
            .mutateAsync({ ...values, language })
            .catch((error: unknown) => showServerErrors(form, error)),
        )}
      >
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <TextField
          label={text.auth.name}
          autoComplete="name"
          error={errors.displayName?.message}
          {...form.register('displayName')}
        />
        <TextField
          label={text.auth.email}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label={text.auth.password}
          autoComplete="new-password"
          hint={text.auth.passwordHint(PASSWORD_MIN)}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" className="w-full" pending={form.formState.isSubmitting}>
          {t.submit}
        </Button>
        <p className="text-sm text-muted">
          {t.agreement.split(/(\{terms\}|\{privacy\})/).map((part) =>
            part === '{terms}' ? (
              <TextLink key={part} to="/terms">
                {text.footer.terms}
              </TextLink>
            ) : part === '{privacy}' ? (
              <TextLink key={part} to="/privacy">
                {text.footer.privacy}
              </TextLink>
            ) : (
              part
            ),
          )}
        </p>
      </form>
    </AuthPage>
  );
}
