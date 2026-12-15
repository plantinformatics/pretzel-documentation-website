import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { uploadKind, uploadLimits } from '@/builder/upload';

const uploadSchema = z.object({ path: z.string().max(300), password: z.string().max(200) });

/**
 * Let the page builder put one file in our Blob store. The browser sends the file straight
 * to the store, as it can be too big to go through here.
 */
export async function POST(request: Request) {
  const upload = uploadSchema.safeParse(await request.json().catch(() => null));
  if (!upload.success) return refuse('That isn’t an upload.', 400);
  const { path, password } = upload.data;

  const expected = process.env.UPLOAD_PASSWORD;
  // anyone can open the page builder, so uploads stay off until there's a password
  if ((!expected && process.env.NODE_ENV !== 'development') || !process.env.BLOB_READ_WRITE_TOKEN) {
    return refuse('Uploads aren’t set up on this site yet. Ask a developer to set UPLOAD_PASSWORD.', 503);
  }
  if (expected && !same(password, expected)) {
    return refuse(password ? 'That password isn’t right.' : 'Enter the upload password. Ask the docs team if you don’t have it.', 401);
  }

  const kind = uploadKind(path);
  if (!kind) return refuse('That file name or type can’t be used.', 400);

  const token = await generateClientTokenFromReadWriteToken({
    pathname: path,
    addRandomSuffix: false,
    // browsers keep files for 30 days, so one is never replaced
    allowOverwrite: false,
    maximumSizeInBytes: uploadLimits[kind] * 1_000_000,
    validUntil: Date.now() + 60 * 60 * 1000,
  });
  return Response.json({ token });
}

const refuse = (error: string, status: number) => Response.json({ error }, { status });

/** Compare without giving away, through the time it takes, how much was right. */
function same(a: string, b: string) {
  const hash = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}
