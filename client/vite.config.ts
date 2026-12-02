import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // In dev, forward /api calls to the Express server so the client can use relative URLs.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
