import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import trailingSlash from './integrations/trailing-slash.mjs';
import { sourcesFor, lastCommitDate } from './scripts/url-sources.mjs';

// Served at the root of the custom domain gitadaily.org.
export default defineConfig({
  site: 'https://gitadaily.org',
  base: '/',
  trailingSlash: 'ignore',
  // Language roots point at the single hub page for that language (no second page competing
  // for "bhagavad gita in hindi / nepali"). Static redirects: meta refresh + canonical + noindex.
  redirects: {
    '/hi': '/gita/hindi/',
    '/ne': '/guides/bhagavad-gita-in-nepali/',
    '/gita/nepali': '/guides/bhagavad-gita-in-nepali/',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(saved|account|offline)\//.test(page) && !/^https:\/\/gitadaily\.org\/(hi|ne|gita\/nepali)\/?$/.test(page),
      // <lastmod> = the last commit that changed the page's own sources (needs full git history in CI).
      serialize(item) {
        const d = lastCommitDate(sourcesFor(new URL(item.url).pathname));
        return d ? { ...item, lastmod: d } : item;
      },
    }),
    trailingSlash(),
  ],
});
