import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Relativne putanje: aplikacija radi i na korijenu adrese i u podfolderu.
  base: './',
  plugins: [
    react(),
    VitePWA({
      // Nova verzija čeka da je korisnik prihvati. Registraciju radi src/utils/pwa.js.
      registerType: 'prompt',
      injectRegister: false,
      workbox: {
        // Sve što aplikacija koristi, da poslije prvog otvaranja radi bez interneta.
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
      manifest: {
        id: './',
        name: 'Moje ovce',
        short_name: 'Moje ovce',
        description: 'Evidencija ovaca',
        lang: 'bs',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f3f6f2',
        theme_color: '#f3f6f2',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 700 },
})
