import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/__tests__/**'],
      reporter: ['text', 'lcov'],
      thresholds: {
        branches: 75,
        functions: 65,
        lines: 75,
        statements: 75,
      },
    },
  },
});
