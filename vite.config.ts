import { defineConfig } from 'vite';

// Library build: ESM + UMD. Sprite sheets in sprites/ are copied next to the bundle.
export default defineConfig({
  publicDir: 'sprites',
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
