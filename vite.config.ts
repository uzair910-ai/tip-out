import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Vite settings for Tip Out!
// - base './' lets the built app work from any web address (e.g. GitHub Pages)
// - host true lets a phone on the same Wi-Fi open the dev preview
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: true },
})
