import { z } from 'zod';
import { compilePage } from '@/builder/compile';
import { pageComponents } from '@/components/mdx';

const pageSchema = z.object({ title: z.string().max(500), body: z.string().max(200_000) });

/** Prepare a page for the page builder's preview. This doesn't run anything in the page. */
export async function POST(request: Request) {
  const page = pageSchema.safeParse(await request.json().catch(() => null));
  if (!page.success) return new Response('Not a page', { status: 400 });

  return Response.json(await compilePage(page.data, Object.keys(pageComponents)));
}
