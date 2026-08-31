import { setWorkerUrl } from 'maplibre-gl'
// Vite copies the worker into the build output and hands us its final URL.
// Without this, maplibre resolves the worker relative to the bundle, where the
// file does not exist — it 404s, no error surfaces, and every GeoJSON layer
// silently disappears while raster tiles keep working.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

setWorkerUrl(workerUrl)
