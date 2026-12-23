import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // styles.css is processed (not stubbed) so a test can read it with ?raw and check
  // the panel geometry against camera.ts.
  test: { environment: 'jsdom', css: { include: [/styles\.css/] } },
  server: { fs: { allow: ['..'] } },
});
