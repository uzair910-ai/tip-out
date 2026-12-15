import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Vite settings for Tip Out!
// - base './' lets the built app work from any web address (e.g. GitHub Pages)
// - host true lets a phone on the same Wi-Fi open the dev preview
// - VitePWA makes it installable and lets it open offline: every file the app
//   needs is saved on the device the first time it is opened online.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: './',
        name: 'Tip Out!',
        short_name: 'Tip Out!',
        description: 'Tip out, blow, and take off! Practise the "th" sounds with your wau kite.',
        lang: 'en-GB',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0F4C5C',
        background_color: '#E6F4F1',
        categories: ['education', 'kids'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: { host: true },
})
