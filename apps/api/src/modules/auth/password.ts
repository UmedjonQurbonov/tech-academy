import { hash, verify } from '@node-rs/argon2';

// Argon2id (the library default) with the OWASP minimum: 19 MiB, 2 iterations, 1 lane.
const options = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string) => hash(password, options);

let decoyHash: Promise<string> | undefined;

/** Does the same work when the account does not exist, so timing does not reveal who is registered. */
export async function verifyPassword(storedHash: string | undefined, password: string) {
  decoyHash ??= hashPassword('no account uses this password');
  const matches = await verify(storedHash ?? (await decoyHash), password);
  return storedHash !== undefined && matches;
}
