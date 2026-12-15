import { visit } from 'unist-util-visit';

/** Give images their size up front, so linked headings don't move as images load. */
export function rehypeMediaSize() {
  return (tree, file) => {
    visit(tree, { tagName: 'img' }, (node) => {
      const size = file.data.mediaSizes?.[node.properties.src];
      if (!size?.width) return;
      node.properties.width = size.width;
      node.properties.height = size.height;
    });
  };
}
