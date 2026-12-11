import { parse } from 'node-html-parser';

/**
 * Check a running copy of the site.
 *
 * @param {string} origin where the site is running, e.g. `http://localhost:3000`
 * @param {Record<string, string[] | string>} previous the addresses that must keep working, each with
 *   its heading links, or the address it should lead to if the page has moved
 * @returns {Promise<string[]>} a description of each problem
 */
export async function checkSite(origin, previous) {
  const problems = [];
  const visits = new Map();
  const visit = (path) => {
    if (!visits.has(path)) visits.set(path, fetchPage(origin, path));
    return visits.get(path);
  };

  for (const [path, expected] of Object.entries(previous)) {
    const page = await visit(path);
    if (!page.ok) {
      problems.push(`Old address is broken: ${path} (${page.status})`);
      continue;
    }
    if (typeof expected === 'string') {
      if (page.path !== expected) {
        problems.push(
          `Old address leads to the wrong page: ${path} goes to ${page.path}, not ${expected}`,
        );
      }
      continue;
    }
    for (const id of expected) {
      if (!page.ids.has(id)) problems.push(`Old heading link is broken: ${path}#${id}`);
    }
  }

  // follow links outward from the old addresses to every page
  const queue = [...visits.keys()];
  for (const path of queue) {
    const page = await visit(path);
    if (!page.ok) continue;
    if (page.path !== path) {
      if (!queue.includes(page.path)) queue.push(page.path);
      continue;
    }

    for (const href of page.links) {
      if (!URL.canParse(href, new URL(path, origin))) {
        problems.push(`Broken link on ${path}: ${href} (not a valid address)`);
        continue;
      }
      const target = new URL(href, new URL(path, origin));
      if (target.origin !== origin) continue;

      if (!queue.includes(target.pathname)) queue.push(target.pathname);
      const linked = await visit(target.pathname);
      const id = decode(target.hash.slice(1));

      if (!linked.ok) {
        problems.push(`Broken link on ${path}: ${target.pathname} (${linked.status})`);
      } else if (id && !linked.ids.has(id)) {
        problems.push(`Broken link on ${path}: ${target.pathname}#${id} (no such heading)`);
      }
    }
  }

  return [...new Set(problems)];
}

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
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
