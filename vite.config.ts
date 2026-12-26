import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    react(),
    {
      // Lets the deployment check and the Product Owner tell which commit is being served.
      name: 'version-meta',
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { name: 'version', content: process.env.VITE_VERSION ?? 'dev' }, injectTo: 'head' },
      ],
    },
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Hojas de personaje',
        short_name: 'Hojas',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#f6f1e7',
        theme_color: '#6b1f1f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Firebase Hosting serves its auth handler and config under /__/.
        navigateFallbackDenylist: [/^\/__\//],
      },
    }),
  ],
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts'] } },
      {
        extends: true,
        test: { name: 'rules', include: ['tests/rules/**/*.test.ts'], fileParallelism: false },
      },
    ],
  },
});
