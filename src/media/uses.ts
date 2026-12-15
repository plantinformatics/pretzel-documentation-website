import { findNames } from '../../scripts/lib/find-media.mjs';

/** The photo behind the title in `src/app/strategic-partnership/opengraph-image.tsx`. */
export const linkPreviewPhoto = 'home/wheat-field';

/** Where the site's own code uses a file, as a page's text doesn't say so. */
const usesInCode: Record<string, string> = {
  [linkPreviewPhoto]:
    'It’s also in the picture that appears when someone shares a link to the Strategic Partnership page, such as in Teams. That changes too.',
  // `FunderLogos` in `src/components/shared.tsx`
  'home/agriculture-victoria-and-grdc-logos':
    'The same logos are at the bottom of most pages and in the “Funder logos” block. Those won’t change, so ask a developer to change them too.',
};

/** Where a file is used on the published site. */
export interface Uses {
  pages: { title: string; url: string }[];
  /** what else to know before replacing it */
  note?: string;
}

/** The uses of each file that has any, by its name. */
export function listUses(pages: { title: string; url: string; text: string }[]): Record<string, Uses> {
  const uses: Record<string, Uses> = Object.fromEntries(Object.entries(usesInCode).map(([name, note]) => [name, { pages: [], note }]));
  for (const { title, url, text } of pages) {
    for (const name of findNames(text)) (uses[name] ??= { pages: [] }).pages.push({ title, url });
  }
  return uses;
}
