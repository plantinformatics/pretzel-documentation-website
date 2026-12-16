/**
 * Other domains this project answers on, and the docs page each one's home page shows.
 * The docs address stays the canonical one: anything else asked of these domains is sent to the docs site.
 * Each domain also has to be added to the Vercel project, with its DNS record in Cloudflare.
 */
const homePages = {
  'plantinformatics.io': '/plantinformatics/',
  'strategic-partnership.plantinformatics.io': '/strategic-partnership/',
};

const docs = 'https://docs.plantinformatics.io';

// files a page needs to work, which must be served on the domain the page is shown on
const pageFiles = '_next/|_vercel/|api/|icon\\.svg';

const on = (host) => [{ type: 'host', value: host }];

export const hostRewrites = Object.entries(homePages).map(([host, page]) => ({
  source: '/',
  has: on(host),
  destination: page,
}));

export const hostRedirects = Object.keys(homePages).map((host) => ({
  source: `/:path((?!${pageFiles}).+)`,
  has: on(host),
  destination: `${docs}/:path`,
  permanent: true,
}));
