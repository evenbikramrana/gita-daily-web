import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import trailingSlash from './integrations/trailing-slash.mjs';
import { sourcesFor, lastCommitDate } from './scripts/url-sources.mjs';

// Served at the root of the custom domain gitadaily.org.
export default defineConfig({
  site: 'https://gitadaily.org',
  base: '/',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/saved') && !page.includes('/account'),
      // <lastmod> = the last commit that changed the page's own sources (needs full git history in CI).
      serialize(item) {
        const d = lastCommitDate(sourcesFor(new URL(item.url).pathname));
        return d ? { ...item, lastmod: d } : item;
      },
    }),
    trailingSlash(),
  ],
});
