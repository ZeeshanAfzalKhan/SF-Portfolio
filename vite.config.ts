import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { CONTENT_PATH } from './content.config';

// Content is imported as `@content` (see content.config.ts): ../portfolio_data.json when
// it exists, so the dev server must be allowed to serve one folder up; else the local copy.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@content': CONTENT_PATH } },
  server: { fs: { allow: ['..'] } },
  // The lazy Scene chunk (three.js, R3F, drei, postprocessing) is about 1 MB on
  // purpose; the main chunk stays small. Warn only if the Scene chunk grows past that.
  build: { chunkSizeWarningLimit: 1200 },
});
