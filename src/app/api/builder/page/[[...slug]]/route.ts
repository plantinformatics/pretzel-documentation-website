import { source } from '@/lib/source';

/** A page's text, for editing it in the page builder. */
export async function GET(_: Request, { params }: RouteContext<'/api/builder/page/[[...slug]]'>) {
  const page = source.getPage((await params).slug);
  if (!page) return new Response('Not found', { status: 404 });

  return new Response(await page.data.getText('raw'));
}

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return source.generateParams();
}
