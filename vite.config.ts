import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH wird beim Veröffentlichen auf GitHub Pages gesetzt (z. B. "/bienchen/").
const base = process.env.BASE_PATH || '/';

const d = new Date();
const version = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(version) },
  build: {
    // Auch ältere iPads (ab iOS 12) sollen die App ausführen können.
    target: ['es2017', 'safari12'],
    cssTarget: ['safari12'],
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['wach.mp4', 'icons/*.png', 'tiere/**/*'],
      manifest: {
        name: 'bee-relax',
        short_name: 'bee-relax',
        description: 'Routine-Board für kleine Kinder',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#FFF6E3',
        theme_color: '#F5B82E',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,jpg,jpeg,webp,mp3,m4a,mp4,json}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // /wichteln/, /altersvorsorge/ und /sparen/ sind eigene kleine Apps mit eigenem Service Worker.
        globIgnores: ['**/node_modules/**/*', 'wichteln/**', 'altersvorsorge/**', 'sparen/**'],
        navigateFallbackDenylist: [/\/(wichteln|altersvorsorge|sparen)(\/|$)/],
      },
    }),
  ],
});
