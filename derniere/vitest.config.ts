import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/unit/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', '.next', '.source-snapshots', 'tests/e2e', 'tests/visual', 'tests/a11y'],
    coverage: {
      provider: 'v8',
      include: ['services/**', 'lib/**', 'features/**'],
      reporter: ['text', 'html'],
    },
  },
});
