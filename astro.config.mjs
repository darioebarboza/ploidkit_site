import { defineConfig } from 'astro/config';
import { rename, rmdir } from 'node:fs/promises';

// Astro writes src/pages/es/404.astro as es/404/index.html; hosts look for
// es/404.html to answer a missing address under /es/.
const spanishNotFound = {
  name: 'spanish-404',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await rename(new URL('es/404/index.html', dir), new URL('es/404.html', dir));
      await rmdir(new URL('es/404/', dir));
    },
  },
};

export default defineConfig({
  site: 'https://ploidkit.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [spanishNotFound],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
    },
  },
});
