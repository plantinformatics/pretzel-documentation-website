/**
 * Heading links that match the ones the previous MkDocs site published.
 *
 * The Pretzel app and other sites deep-link to these, so this must stay
 * compatible with Python-Markdown's `slugify` and `unique`.
 */
export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-');
}

/** A `slug` function for Fumadocs' `remarkHeading`, numbering repeats per page. */
export function createHeadingSlug() {
  const usedByPage = new WeakMap();

  return (page, _heading, text) => {
    let used = usedByPage.get(page);
    if (!used) {
      // the page's title is its first heading
      used = new Set(page.data?.title ? [slugify(page.data.title)] : []);
      usedByPage.set(page, used);
    }

    let id = slugify(text);
    while (used.has(id) || !id) {
      const numbered = /^(.*)_(\d+)$/.exec(id);
      id = numbered ? `${numbered[1]}_${Number(numbered[2]) + 1}` : `${id}_1`;
    }
    used.add(id);
    return id;
  };
}

/** Tell the slug function the title of the page. Runs before `remarkHeading`. */
export function remarkPageTitle() {
  return (page, file) => {
    page.data = { ...page.data, title: file.data.frontmatter?.title };
  };
}
