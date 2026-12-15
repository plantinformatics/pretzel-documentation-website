import { source } from '@/lib/source';
import { listUses } from '@/media/uses';

/** The published pages that use each image and download, for checking them before replacing one. */
export async function GET() {
  const pages = source.getPages().map(async ({ data, url }) => ({
    title: data.title,
    url: url === '/' ? url : `${url}/`,
    text: await data.getText('raw'),
  }));
  return Response.json(listUses(await Promise.all(pages)));
}

export const dynamic = 'force-static';
