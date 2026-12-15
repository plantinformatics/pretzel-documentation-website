import { findMedia, mediaProblem } from '../../scripts/lib/find-media.mjs';
import { isInStore, nameIn } from '../../scripts/lib/media.mjs';

/**
 * Turn names such as `media:search-tab/search-results` into the current address of each file.
 * An address in our store is refused, as the size of its image wouldn't be known.
 *
 * @param {{ loadRegistry: (names: string[]) => Promise<import('../media/types').Registry> }} options
 */
export function remarkMediaNames({ loadRegistry }) {
  return async (tree, file) => {
    const used = findMedia(tree).filter(({ url }) => nameIn(url) !== undefined || isInStore(url));
    if (used.length === 0) return;

    const { files } = await loadRegistry(used.flatMap(({ url }) => nameIn(url) ?? []));
    const sizes = {};
    for (const { url: address, line, replace } of used) {
      const problem = mediaProblem(address, files);
      if (problem) file.fail(problem, line && { line, column: 1 });
      const { url, ...size } = files[nameIn(address)].versions.at(-1);
      replace(url);
      sizes[url] = size;
    }
    file.data.mediaSizes = sizes;
  };
}
