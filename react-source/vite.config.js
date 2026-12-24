import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// The build is one plain script, so website/index.html also opens with a double click.
const plainScript = { name: 'plain-script', enforce: 'post', transformIndexHtml: h => h.replace(/<script type="module" crossorigin/g, '<script defer').replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"') }
export default defineConfig({ base: './', plugins: [react(), plainScript], build: { modulePreload: false, chunkSizeWarningLimit: 1500, rollupOptions: { output: { format: 'iife', entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' } } } })
