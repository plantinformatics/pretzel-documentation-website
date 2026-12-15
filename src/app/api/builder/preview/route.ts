import { z } from 'zod';
import { compilePage } from '@/builder/compile';
import { pageComponents } from '@/components/mdx';
import { recentRegistry } from '@/media/current';

const pageSchema = z.object({ title: z.string().max(500), body: z.string().max(200_000) });

/** Prepare a page for the page builder's preview. This doesn't run anything in the page. */
export async function POST(request: Request) {
  const page = pageSchema.safeParse(await request.json().catch(() => null));
  if (!page.success) return new Response('Not a page', { status: 400 });

  // most of these are names, and it doesn't matter if some aren't
  const names = Array.from(page.data.body.matchAll(/media:([\w/-]+)/g), ([, name]) => name);
  const registry = await recentRegistry(names).catch((error) => {
    console.error(error);
    return undefined;
  });
  return Response.json(await compilePage(page.data, Object.keys(pageComponents), registry));
}
