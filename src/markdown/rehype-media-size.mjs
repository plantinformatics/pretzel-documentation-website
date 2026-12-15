import { visit } from 'unist-util-visit';
import { sizeInAddress } from '../../scripts/lib/media.mjs';

/** Give images their size up front, so linked headings don't move as images load. */
export function rehypeMediaSize({ media }) {
  return (tree, file) => {
    visit(tree, { tagName: 'img' }, (node) => {
      const { src } = node.properties;
      const size = file.data.mediaSizes?.[src] ?? media[src] ?? sizeInAddress(String(src));
      if (!size?.width) return;
      node.properties.src = String(src).replace(/#.*$/, '');
      node.properties.width = size.width;
      node.properties.height = size.height;
    });
  };
}
