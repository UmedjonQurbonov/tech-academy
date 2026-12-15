import type { SessionUser } from '@wta/shared';

declare global {
  namespace Express {
    interface Locals {
      /** Set by loadSession. Read it through currentUser() in protected routes. */
      user?: SessionUser;
    }
  }
}
