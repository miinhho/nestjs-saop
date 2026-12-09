import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: {
    // Keep the constructor metadata Nest uses for dependency injection.
    decorator: { legacy: true, emitDecoratorMetadata: true },
  },
  test: {
    globals: true,
    include: ['{src,test}/**/*.{spec,test,e2e-spec,e2e-test}.ts'],
    setupFiles: ['reflect-metadata'],
    mockReset: true,
    restoreMocks: true,
    bail: 1,
    maxWorkers: '50%',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,js}'],
      exclude: [
        'src/**/*.interface.ts',
        'src/**/*.index.ts',
        'src/**/*.{spec,test}.ts',
        'src/**/*.d.ts',
        'src/index.ts',
      ],
      reporter: ['text', 'lcov'],
      thresholds: { branches: 80, functions: 85, lines: 90, statements: 90 },
    },
  },
});
