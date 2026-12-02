import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import trailingSlash from './integrations/trailing-slash.mjs';

// Served at the root of the custom domain gitadaily.org.
export default defineConfig({
  site: 'https://gitadaily.org',
  base: '/',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.includes('/saved') }), trailingSlash()],
});
