import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.xn--grncheck-75a.de',
  output: 'server',
  adapter: vercel({
    imageService: true,
    maxDuration: 60,
    // Feinere Bildbreiten fürs Handy und AVIF als kleineres Format.
    imagesConfig: {
      sizes: [384, 480, 640, 750, 828, 960, 1080, 1200, 1380, 1920, 2048, 2560, 3840],
      domains: [],
      formats: ['image/avif', 'image/webp'],
    },
  }),
  // Stylesheet direkt in die Seite, damit es das erste Anzeigen nicht blockiert.
  build: { inlineStylesheets: 'always' },
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
