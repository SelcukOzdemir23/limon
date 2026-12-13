// The site is built locally and pushed to the gh-pages branch (no CI quota used).
// SITE_BASE must match the GitHub repository name.
import { defineConfig } from 'astro/config';

const base = process.env.SITE_BASE ?? '/mihenk/';

export default defineConfig({
  site: 'https://selcukozdemir23.github.io',
  base,
  trailingSlash: 'always',
  build: { assets: 'assets' },
});
