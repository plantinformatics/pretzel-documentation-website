import type * as PageTree from 'fumadocs-core/page-tree';
import type { LayoutTab } from 'fumadocs-ui/layouts/shared';

/**
 * Give each product its own sidebar. A product is a folder with `"root": true` in its `meta.json`.
 * Everything else is Pretzel's, which stays at the top of `content/docs` to keep its addresses.
 */
export function groupByProduct(tree: PageTree.Root): PageTree.Root {
  const isProduct = (node: PageTree.Node) => node.type === 'folder' && node.root === true;

  return {
    ...tree,
    children: [
      ...tree.children.filter(isProduct),
      {
        type: 'folder',
        $id: 'pretzel',
        name: 'Pretzel',
        root: true,
        children: tree.children.filter((node) => !isProduct(node)),
      },
    ],
  };
}

/** products in the dropdown that have no documentation yet */
export const comingSoon: LayoutTab[] = [
  {
    title: 'Fairybread',
    description: 'Coming soon',
    url: '#',
    urls: new Set(), // never the selected product
    props: {
      'aria-disabled': true,
      tabIndex: -1,
      className: 'pointer-events-none opacity-50',
    },
  },
];
