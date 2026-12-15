import { loadCurrentFiles } from '@/media/registry';

export const dynamic = 'force-dynamic';

/** The current list of images and downloads, for anyone to read. */
export async function GET() {
  // a kept copy would hide the files that were just uploaded
  const headers = { 'Cache-Control': 'no-store' };
  try {
    return Response.json(await loadCurrentFiles(), { headers });
  } catch (error) {
    console.error('Could not load the list of files', error);
    return Response.json({ error: 'The list of files couldn’t be loaded.' }, { status: 503, headers });
  }
}
