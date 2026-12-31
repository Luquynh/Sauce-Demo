import type { LoginData } from './types';

/**
 * Credentials live only in the environment (local .env or CI variables/secrets), never
 * in code:
 *   SAUCE_USERS            comma-separated usernames that must log in and check out
 *   SAUCE_PASSWORD         password shared by those users (secret)
 *   SAUCE_LOCKED_OUT_USER  optional: a user the site must refuse (negative login case)
 * An empty variable counts as unset (CI often passes "" for a missing variable).
 */
export interface Accounts {
  users: LoginData[];
  lockedOut: LoginData | undefined;
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`Missing env ${name}. Copy .env.example to .env, or set it on CI.`);
  }
  return value;
}

export function accountsFromEnv(env: NodeJS.ProcessEnv = process.env): Accounts {
  const password = required(env, 'SAUCE_PASSWORD');
  const users = required(env, 'SAUCE_USERS')
    .split(',')
    .map((username) => username.trim())
    .filter((username) => username.length > 0)
    .map((username) => ({ username, password }));
  const lockedOutName = env.SAUCE_LOCKED_OUT_USER?.trim();
  return {
    users,
    lockedOut: lockedOutName ? { username: lockedOutName, password } : undefined,
  };
}

/** Saved session of one account (written by auth.setup.ts, git-ignored). */
export function authFileFor(username: string): string {
  return `.auth/${username}.json`;
}
