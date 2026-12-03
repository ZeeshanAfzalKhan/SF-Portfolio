import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// To test the contact form locally, run `npx netlify dev` instead of `npm run dev`:
// it serves the site and netlify/functions together and applies public/_redirects.
export default defineConfig({
  plugins: [react()],
});
