import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { storeAddress } from '../../../../../scripts/lib/media.mjs';
import { uploadKind, uploadLimits } from '@/builder/upload';
import { canUseBuilder } from '@/lib/builder-access';
import { refuse, signedOut, uploadedSchema, uploadSchema } from '@/lib/builder-api';
import { addFile, exists } from '@/media/registry';

/**
 * Let the page builder put one file in our Blob store. The browser sends the file straight
 * to the store, as it can be too big to go through here.
 */
export async function POST(request: Request) {
  if (!(await canUseBuilder())) return signedOut();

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

/** Add a file to the list once the browser has sent it, so that everyone can find it. Gives its permanent name. */
export async function PUT(request: Request) {
  if (!(await canUseBuilder())) return signedOut();

  const uploaded = uploadedSchema.safeParse(await request.json().catch(() => null));
  if (!uploaded.success || !uploadKind(uploaded.data.path)) return refuse('That isn’t an upload.', 400);
  const { path, ...size } = uploaded.data;

  try {
    if (!(await exists(path))) return refuse('That file isn’t in our file store.', 404);
    return Response.json({ name: await addFile({ url: storeAddress(path), ...size }) });
  } catch (error) {
    console.error('Could not add to the list of files', error);
    return refuse('The list of files couldn’t be saved.', 503);
  }
}
