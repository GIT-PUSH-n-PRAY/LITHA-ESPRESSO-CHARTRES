import { defineConfig } from 'vite';

// Library build: ESM + UMD. Drink clips in media/ are copied next to the bundle.
export default defineConfig({
  publicDir: 'media',
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'LithaBaristaLoader',
      fileName: 'litha-barista-loader',
      formats: ['es', 'umd'],
    },
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
  },
});
