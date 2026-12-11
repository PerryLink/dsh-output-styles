import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'node',
    pool: 'forks',
    // The composition suite mounts a real Cordis Loader and takes ~4s alone;
    // under a loaded CI runner the default 5s budget produced false reds.
    testTimeout: 30_000,
  },
})
