import type * as PageTree from 'fumadocs-core/page-tree';
import { getLayoutTabs, type LayoutTab } from 'fumadocs-ui/layouts/shared';
import { products, type ComingSoonProduct, type Product } from '@/products.config';

export const available = products.filter((product): product is Product => !('comingSoon' in product));
const upcoming = products.filter(
  (product): product is ComingSoonProduct => 'comingSoon' in product,
);

export const colorVariable = (product: Product) => `--${product.name.toLowerCase()}-color`;

/** The product whose pages are in a folder, or the main product. */
export function findProduct(folder?: string): Product {
  const product =
    available.find((product) => product.folder && product.folder === folder) ??
    available.find((product) => !product.folder);
  if (!product) throw new Error('One product in products.config.ts must have no folder');
  return product;
}

export function findProductByName(name: string | null): Product | undefined {
  return available.find((product) => product.name === name);
}

/** Give each product its own sidebar, showing only its pages. */
export function groupByProduct(tree: PageTree.Root): PageTree.Root {
  const folderOf = (node: PageTree.Node) =>
    available.find(({ folder }) => folder && node.type === 'folder' && node.$id === folder);

  const groups = available.map((product): PageTree.Folder => {
    const children = product.folder
      ? tree.children.flatMap((node) =>
          node.type === 'folder' && folderOf(node) === product
            ? [...(node.index ? [node.index] : []), ...node.children]
            : [],
        )
      : tree.children.filter((node) => !folderOf(node));

    return {
      type: 'folder',
      $id: `product:${product.name}`,
      name: product.name,
      description: product.description,
      icon: <product.icon style={{ color: `var(${colorVariable(product)})` }} />,
      root: true,
      index: children.find((node) => node.type === 'page'),
      children,
    };
  });

  return { ...tree, children: groups };
}

/** The options in the dropdown, given the tree from `groupByProduct`. */
export function getProductTabs(tree: PageTree.Root): LayoutTab[] {
  return [
    ...getLayoutTabs(tree, {
      transform(tab, group) {
        const product = available.find(({ name }) => name === group.name);
        return product ? { ...tab, icon: <ProductIcon product={product} /> } : tab;
      },
    }),
    ...upcoming.map(({ name }) => ({
      title: name,
      description: 'Coming soon',
      url: `#${name.toLowerCase()}`,
      urls: new Set<string>(), // never the selected product
      props: {
        'aria-disabled': true,
        tabIndex: -1,
        className: 'pointer-events-none opacity-50',
      },
    })),
  ];
}

/** A product's icon in the dropdown. */
function ProductIcon({ product }: { product: Product }) {
  const color = `var(${colorVariable(product)})`;

  return (
    <div
      className="size-full rounded-lg max-md:border max-md:bg-(--tab-color)/10 max-md:p-1.5 [&_svg]:size-full"
      style={{ color, '--tab-color': color } as React.CSSProperties}
    >
      <product.icon />
    </div>
  );
}

/** Define every product's colour, as `--<name>-color`. */
export function ProductColors() {
  const define = (theme: 'light' | 'dark') =>
    available.map((product) => `${colorVariable(product)}:${product.color[theme]};`).join('');

  return <style>{`:root{${define('light')}}.dark{${define('dark')}}`}</style>;
}

/** Use a product's colour for the page it's on. */
export function ProductHighlight({ slugs }: { slugs: string[] }) {
  const color = `var(${colorVariable(findProduct(slugs[0]))})`;
  return (
    <style>{`:root,.dark{--color-fd-primary:${color};--color-fd-ring:${color};}`}</style>
  );
}
