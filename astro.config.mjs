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
      sizes: [240, 384, 400, 480, 640, 750, 768, 800, 828, 860, 960, 1024, 1080, 1086, 1100, 1200, 1380, 1400, 1920, 2048, 2560, 3840],
      domains: [],
      formats: ['image/avif', 'image/webp'],
    },
  }),
  // Astro 7 entfernt sonst Leerzeichen an Zeilenumbrüchen im Code („Solaranlagefür“).
  compressHTML: true,
  // Stylesheet direkt in die Seite, damit es das erste Anzeigen nicht blockiert.
  build: { inlineStylesheets: 'always' },
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
