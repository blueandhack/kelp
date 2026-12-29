import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: { outDir: 'build' },
  plugins: [react()],
  server: {
    port: 2021,
    strictPort: true,
    // Same origin as the app, so the refresh cookie works without CORS
    proxy: { '/graphql': process.env.API_PROXY ?? 'http://127.0.0.1:2019' },
  },
  preview: {
    port: 2021,
    proxy: { '/graphql': process.env.API_PROXY ?? 'http://127.0.0.1:2019' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    restoreMocks: true,
  },
});
