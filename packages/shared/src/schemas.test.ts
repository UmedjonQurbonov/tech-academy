import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, updateProfileSchema } from './index.ts';

const valid = { displayName: 'Amina', email: 'amina@example.com', password: 'long-enough-1' };

describe('registerSchema', () => {
  it('normalises the email and name', () => {
    expect(
      registerSchema.parse({ ...valid, displayName: '  Amina ', email: ' Amina@Example.COM ' }),
    ).toEqual(valid);
  });

  it('accepts names in any script', () => {
    expect(registerSchema.safeParse({ ...valid, displayName: 'Зарина' }).success).toBe(true);
  });

  it.each([
    ['displayName', 'A'],
    ['displayName', '<b>Amina</b>'],
    ['email', 'not-an-email'],
    ['email', ''],
    ['password', 'short'],
    ['password', 'x'.repeat(129)],
  ])('rejects %s = %j', (field, value) => {
    const result = registerSchema.safeParse({ ...valid, [field]: value });
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });

  it('drops fields a client must not control', () => {
    expect(registerSchema.parse({ ...valid, role: 'ADMIN' })).not.toHaveProperty('role');
  });
});

it('login does not reveal password rules', () => {
  expect(loginSchema.safeParse({ email: valid.email, password: 'x' }).success).toBe(true);
});

it('allows clearing the bio but limits its length', () => {
  expect(updateProfileSchema.safeParse({ displayName: 'Amina', bio: '' }).success).toBe(true);
  expect(
    updateProfileSchema.safeParse({ displayName: 'Amina', bio: 'x'.repeat(501) }).success,
  ).toBe(false);
});
