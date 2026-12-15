import { z } from 'zod';
import { storeAddress } from '../../../../../scripts/lib/media.mjs';
import { uploadKind } from '@/builder/upload';
import { canUseBuilder } from '@/lib/builder-access';
import { refuse, signedOut, uploadedSchema } from '@/lib/builder-api';
import { startRebuild } from '@/lib/rebuild';
import { CannotReplace, exists, replaceFile } from '@/media/registry';

const replacementSchema = uploadedSchema.extend({ name: z.string().max(300) });

/**
 * Use an uploaded file instead of the current version of a name, on every page. The browser has
 * already sent it to a new place in the store, so the old file is still there.
 */
export async function PUT(request: Request) {
  if (!(await canUseBuilder())) return signedOut();

  const replacement = replacementSchema.safeParse(await request.json().catch(() => null));
  if (!replacement.success || !uploadKind(replacement.data.path)) return refuse('That isn’t a replacement.', 400);
  const { name, path, ...size } = replacement.data;

  try {
    if (!(await exists(path))) return refuse('That file isn’t in our file store.', 404);
    await replaceFile(name, { url: storeAddress(path), ...size });
  } catch (error) {
    if (error instanceof CannotReplace) return refuse(error.message, 409);
    console.error('Could not replace a file', error);
    return refuse('The file couldn’t be replaced. Try again.', 503);
  }
  // it has been replaced whatever happens here, so this isn't an error
  return Response.json({ rebuilding: await startRebuild() });
}
