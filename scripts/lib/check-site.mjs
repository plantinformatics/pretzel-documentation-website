import { parse } from 'node-html-parser';

/**
 * Check a running copy of the site.
 *
 * @param {string} origin where the site is running, e.g. `http://localhost:3000`
 * @param {Record<string, string[]>} previous the addresses that must keep working, with their heading links
 * @returns {Promise<string[]>} a description of each problem
 */
export async function checkSite(origin, previous) {
  const problems = [];
  const visits = new Map();
  const visit = (path) => {
    if (!visits.has(path)) visits.set(path, fetchPage(origin, path));
    return visits.get(path);
  };

  for (const [path, headings] of Object.entries(previous)) {
    const page = await visit(path);
    if (!page.ok) {
      problems.push(`Old address is broken: ${path} (${page.status})`);
      continue;
    }
    for (const id of headings) {
      if (!page.ids.has(id)) problems.push(`Old heading link is broken: ${path}#${id}`);
    }
  }

  // follow links outward from the old addresses to every page
  const queue = [...visits.keys()];
  for (const path of queue) {
    const page = await visit(path);
    if (!page.ok || page.path !== path) continue;

    for (const href of page.links) {
      const target = new URL(href, new URL(path, origin));
      if (target.origin !== origin) continue;

      if (!visits.has(target.pathname)) queue.push(target.pathname);
      const linked = await visit(target.pathname);
      const id = decodeURIComponent(target.hash.slice(1));

      if (!linked.ok) {
        problems.push(`Broken link on ${path}: ${target.pathname} (${linked.status})`);
      } else if (id && !linked.ids.has(id)) {
        problems.push(`Broken link on ${path}: ${target.pathname}#${id} (no such heading)`);
      }
    }
  }

  return [...new Set(problems)];
}

async function fetchPage(origin, path) {
  const response = await fetch(new URL(path, origin));
  const html = parse(await response.text());

  return {
    ok: response.ok,
    status: response.status,
    path: new URL(response.url).pathname,
    ids: new Set(html.querySelectorAll('[id]').map((element) => element.id)),
    links: [...new Set(html.querySelectorAll('a[href]').map((a) => a.getAttribute('href')))],
  };
}
