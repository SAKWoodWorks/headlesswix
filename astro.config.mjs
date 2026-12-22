import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { siteMetadata } from './scripts/site-metadata.mjs';

export default defineConfig({
  integrations: [react(), siteMetadata],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: { entries: ['src/pages/**/*.astro'] },
    server: { watch: { ignored: ['**/tmp/**'] } },
  },
});
