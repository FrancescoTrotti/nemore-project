import { defineConfig } from 'astro/config';
// For GitHub project pages use BASE_PATH=/repo-name/ and SITE_URL=https://username.github.io
// For a custom domain, use BASE_PATH=/ and SITE_URL=https://domain.example
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.org',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  trailingSlash: 'always',
});
