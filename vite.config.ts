import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  publicDir: false,
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectRegister: false,
      manifest: false,
      injectManifest: {
        globPatterns: ['index.html', 'assets/**/*.{js,css,svg,woff2}'],
        manifestTransforms: [async entries => ({
          manifest: entries.map(entry => ({
            ...entry,
            integrity: 'sha256-' + createHash('sha256').update(readFileSync('dist/' + entry.url)).digest('base64'),
          })),
        })],
      },
    }),
  ],
})
