import { findMedia } from '../../scripts/lib/find-media.mjs';
import { nameIn } from '../../scripts/lib/media.mjs';

/**
 * Turn names such as `media:search-tab/search-results` into the current address of each file.
 *
 * @param {{ loadRegistry: (names: string[]) => Promise<import('../media/types').Registry> }} options
 */
export function remarkMediaNames({ loadRegistry }) {
  return async (tree, file) => {
    const used = findMedia(tree).flatMap((media) => {
      const name = nameIn(media.url);
      return name === undefined ? [] : [{ ...media, name }];
    });
    if (used.length === 0) return;

    const { files } = await loadRegistry(used.map(({ name }) => name));
    const sizes = {};
    for (const { name, line, replace } of used) {
      if (!Object.hasOwn(files, name)) file.fail(unknownName(name), line && { line, column: 1 });
      const { url, ...size } = files[name].versions.at(-1);
      replace(url);
      sizes[url] = size;
    }
    file.data.mediaSizes = sizes;
  };
}

export const unknownName = (name) => `There’s no image or file called “${name}”. Check its spelling, or find it with the Image or Download button in the page builder.`;
