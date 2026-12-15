import { z } from 'zod';
import { storeAddress } from '../../../../../scripts/lib/media.mjs';
import { canUseBuilder } from '@/lib/builder-access';
import { refuse, signedOut, uploadSchema } from '@/lib/builder-api';
import { startRebuild } from '@/lib/rebuild';
import { blobFiles, hasPassed } from '@/media/files';
import { CannotSave, loadCurrentFiles, restoreVersion } from '@/media/registry';
import { listVersions } from '@/media/versions';

const versionSchema = uploadSchema.extend({ name: z.string().max(300) });

/** The versions of one image or file, with when each was added. */
export async function GET(request: Request) {
  if (!(await canUseBuilder())) return signedOut();

  const name = new URL(request.url).searchParams.get('name') ?? '';
  try {
    const { files } = await loadCurrentFiles();
    if (!Object.hasOwn(files, name)) return refuse('There’s no image or file with that name.', 404);
    return Response.json(await listVersions(files[name], uploadedAt), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Could not load the versions of a file', error);
    return refuse('The versions couldn’t be loaded.', 503);
  }
}

/** When a file was uploaded, unless it's gone or about to be deleted. */
async function uploadedAt(path: string) {
  const file = await blobFiles.find(path);
  return file && !hasPassed(file.expires, new Date()) ? file.uploaded : undefined;
}

/** Use another version of a file again, on every page. */
export async function PUT(request: Request) {
  if (!(await canUseBuilder())) return signedOut();

  const version = versionSchema.safeParse(await request.json().catch(() => null));
  if (!version.success) return refuse('That isn’t a version of a file.', 400);
  const { name, path } = version.data;

  try {
    await restoreVersion(name, storeAddress(path));
  } catch (error) {
    if (error instanceof CannotSave) return refuse(error.message, 409);
    console.error('Could not put back a version', error);
    return refuse('The version couldn’t be put back. Try again.', 503);
  }
  // it has been put back whatever happens here, so this isn't an error
  return Response.json({ rebuilding: await startRebuild() });
}
