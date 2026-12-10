'use client';

import Link from 'fumadocs-core/link';
import { useMovedHeadings } from './moved-headings';

interface Heading {
  id: string;
  title: string;
}

interface GuidePage {
  /** a heading that used to be on this page, and is now the whole of the linked page */
  id?: string;
  title: string;
  href: string;
  headings?: Heading[];
}

/**
 * The contents of a guide that used to be one page. Old links to its headings
 * go on to wherever the heading is now.
 */
export function GuideContents({ pages }: { pages: GuidePage[] }) {
  useMovedHeadings(
    Object.fromEntries(
      pages.flatMap(({ id, href, headings = [] }) => [
        ...(id ? [[id, href]] : []),
        ...headings.map((heading) => [heading.id, `${href}#${heading.id}`]),
      ]),
    ),
  );

  return (
    <ul>
      {pages.map(({ id, title, href, headings = [] }) => (
        <li key={href} id={id}>
          <Link href={href}>{title}</Link>
          {headings.length > 0 && (
            <ul>
              {headings.map((heading) => (
                <li key={heading.id} id={heading.id}>
                  <Link href={`${href}#${heading.id}`}>{heading.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
