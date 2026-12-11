import { createMDX } from 'fumadocs-mdx/next';
import { redirects } from './redirects.mjs';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // the MkDocs site's URLs ended in a slash, and other sites link to them
  trailingSlash: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'kyn4xxfhnpebbs3t.public.blob.vercel-storage.com' }],
  },
  redirects: () => redirects,
};

export default withMDX(config);
