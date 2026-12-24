import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { CONTENT_PATH } from './content.config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@content': CONTENT_PATH } },
  // styles.css is processed (not stubbed) so a test can read it with ?raw and check
  // the panel geometry against camera.ts.
  test: { environment: 'jsdom', css: { include: [/styles\.css/] } },
  server: { fs: { allow: ['..'] } },
});
