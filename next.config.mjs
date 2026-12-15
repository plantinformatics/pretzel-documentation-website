import { createMDX } from 'fumadocs-mdx/next';
import { hostRedirects, hostRewrites } from './hosts.mjs';
import { redirects } from './redirects.mjs';
import { storeHost } from './scripts/lib/media.mjs';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // the MkDocs site's URLs ended in a slash, and other sites link to them
  trailingSlash: true,
  // pages contain the addresses of images, which can change without the page changing
  experimental: { turbopackFileSystemCacheForBuild: false },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: storeHost }],
  },
  // other domains go first, so their old addresses are sent straight to the docs site
  redirects: () => [...hostRedirects, ...redirects],
  rewrites: () => ({ beforeFiles: hostRewrites }),
};

export default withMDX(config);
