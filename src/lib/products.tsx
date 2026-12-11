import type * as PageTree from 'fumadocs-core/page-tree';
import { getLayoutTabs, type LayoutTab } from 'fumadocs-ui/layouts/shared';
import { products, type ComingSoonProduct, type Product } from '@/products.config';

const available = products.filter((product): product is Product => !('comingSoon' in product));
const upcoming = products.filter(
  (product): product is ComingSoonProduct => 'comingSoon' in product,
);

const colorVariable = (product: Product) => `--${product.name.toLowerCase()}-color`;

/** Give each product its own sidebar, showing only its pages. */
export function groupByProduct(tree: PageTree.Root): PageTree.Root {
  const folderOf = (node: PageTree.Node) =>
    available.find(({ folder }) => folder && node.type === 'folder' && node.$id === folder);

  return {
    ...tree,
    children: available.map((product) => ({
      type: 'folder',
      $id: `product:${product.name}`,
      name: product.name,
      description: product.description,
      icon: <ProductIcon product={product} />,
      root: true,
      children: product.folder
        ? tree.children.flatMap((node) =>
            node.type === 'folder' && folderOf(node) === product
              ? [...(node.index ? [node.index] : []), ...node.children]
              : [],
          )
        : tree.children.filter((node) => !folderOf(node)),
    })),
  };
}

/** The options in the dropdown, given the tree from `groupByProduct`. */
export function getProductTabs(tree: PageTree.Root): LayoutTab[] {
  return [
    ...getLayoutTabs(tree, { transform: (tab) => tab }),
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
  const product =
    available.find(({ folder }) => folder && folder === slugs[0]) ??
    available.find(({ folder }) => !folder);
  if (!product) return null;

  const color = `var(${colorVariable(product)})`;
  return (
    <style>{`:root,.dark{--color-fd-primary:${color};--color-fd-ring:${color};}`}</style>
  );
}
