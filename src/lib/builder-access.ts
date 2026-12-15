import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const cookieName = 'page-builder';
const days = 30;

const password = process.env.UPLOAD_PASSWORD;

/** Proof that someone knew the password. It stops working when the password changes. */
const pass = (password: string) => createHmac('sha256', password).update('page-builder').digest('hex');

/** Whether the page builder can be opened at all. It's closed until there's a password, except in development. */
export const isSetUp = !!password || process.env.NODE_ENV === 'development';

/** Whether this visitor has given the page builder's password. */
export async function canUseBuilder() {
  const cookie = (await cookies()).get(cookieName)?.value;
  if (!password) return isSetUp;
  return !!cookie && same(cookie, pass(password));
}

/** Let this visitor in if the password is right. */
export async function openBuilder(attempt: string) {
  if (!password) return isSetUp;
  if (!same(attempt, password)) return false;

  (await cookies()).set(cookieName, pass(password), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: days * 24 * 60 * 60,
  });
  return true;
}

/** Compare without giving away, through the time it takes, how much was right. */
function same(a: string, b: string) {
  const hash = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}
