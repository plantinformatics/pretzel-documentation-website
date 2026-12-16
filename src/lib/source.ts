import { loader } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import { z } from 'zod';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      /** for a page that has its own top heading, different from its name in the sidebar */
      hideTitle: z.boolean().optional(),
    }),
  },
  meta: { schema: metaSchema },
});

export const source = loader({
  baseUrl: '/',
  source: docs.toFumadocsSource(),
});

/** Pages with their own layout outside the docs, so they aren't in the sidebar or search. */
export const standalonePages = new Set(['plantinformatics', 'strategic-partnership']);
