import { z } from 'zod';
import { openBuilder } from '@/lib/builder-access';

const attemptSchema = z.object({ password: z.string().max(200) });

/** Check the page builder's password, and remember that it was right. */
export async function POST(request: Request) {
  const attempt = attemptSchema.safeParse(await request.json().catch(() => null));
  if (!attempt.success) return new Response('Not a password', { status: 400 });

  return new Response(null, { status: (await openBuilder(attempt.data.password)) ? 204 : 401 });
}
