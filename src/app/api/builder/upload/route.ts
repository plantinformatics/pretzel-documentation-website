import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { z } from 'zod';
import { uploadKind, uploadLimits } from '@/builder/upload';
import { canUseBuilder } from '@/lib/builder-access';

const uploadSchema = z.object({ path: z.string().max(300) });

/**
 * Let the page builder put one file in our Blob store. The browser sends the file straight
 * to the store, as it can be too big to go through here.
 */
export async function POST(request: Request) {
  if (!(await canUseBuilder())) {
    return refuse('You need to enter the password again. Reload this page. Your draft is saved in this browser.', 401);
  }

  const upload = uploadSchema.safeParse(await request.json().catch(() => null));
  if (!upload.success) return refuse('That isn’t an upload.', 400);
  const { path } = upload.data;

  const kind = uploadKind(path);
  if (!kind) return refuse('That file name or type can’t be used.', 400);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return refuse('This site isn’t connected to our file store.', 503);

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
