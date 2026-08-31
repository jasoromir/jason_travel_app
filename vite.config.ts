import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Deployed as a GitHub Pages *project* site → assets live under /jason_travel_app/
// Override with BASE_PATH=/ for local previews of the production build.
const base = process.env.BASE_PATH ?? '/jason_travel_app/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  // maplibre spawns its worker via `new URL('maplibre-gl-worker.mjs', import.meta.url)`.
  // Vite's dep pre-bundling rewrites the module but does not copy the worker
  // sibling, so the worker 404s and every GeoJSON layer silently stops rendering.
  optimizeDeps: { exclude: ['maplibre-gl'] },
  // maplibre's worker is an ES module and imports its shared chunk.
  worker: { format: 'es' },
  build: {
    chunkSizeWarningLimit: 1200,
  },
})
