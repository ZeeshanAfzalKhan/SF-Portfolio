import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Content is read straight from ../portfolio_data.json (the single source of truth),
// so the dev server must be allowed to serve one folder up.
export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: ['..'] } },
});
