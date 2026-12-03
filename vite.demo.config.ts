import { defineConfig } from 'vite';

// Demo site. Relative base so it works on GitHub Pages and any static host.
export default defineConfig({
  root: 'demo',
  base: './',
  publicDir: '../sprites',
  build: { outDir: '../demo-dist', emptyOutDir: true },
});
