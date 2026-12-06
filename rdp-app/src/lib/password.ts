import bcrypt from "bcryptjs";

// Account password hashing (bcrypt, cost 12), as required by the spec.
// bcrypt ignores bytes beyond 72: the auth config caps passwords at 72.

const COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}

export function verifyPassword({ hash, password }: { hash: string; password: string }): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
