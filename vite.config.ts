import { defineConfig } from 'vite';

// Library build: ESM + UMD, everything inlined (sprites included as data URLs when small).
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'LithaBaristaLoader',
      fileName: 'litha-barista-loader',
      formats: ['es', 'umd'],
    },
    assetsInlineLimit: 200_000,
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
  },
});
