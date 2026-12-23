import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Content is read straight from ../portfolio_data.json (the single source of truth),
// so the dev server must be allowed to serve one folder up.
export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: ['..'] } },
  // The lazy Scene chunk (three.js, R3F, drei, postprocessing) is about 1 MB on
  // purpose; the main chunk stays small. Warn only if the Scene chunk grows past that.
  build: { chunkSizeWarningLimit: 1200 },
});
