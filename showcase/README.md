# Litha Atelier — Showcase, Playground & Developer Documentation

An interactive editorial showcase and developer playground for **`litha-barista-loader`**, isolated inside `showcase/` so it can be previewed, deployed independently to Vercel, or removed in a single command (`rm -rf showcase`) without touching the main package.

## Preview Locally

From the repository root (reusing root `node_modules`):

```sh
./node_modules/.bin/vite showcase --config showcase/vite.config.ts --port 5174
```

Then open [http://localhost:5174](http://localhost:5174).

## Build & Typecheck

```sh
./node_modules/.bin/tsc -p showcase/tsconfig.json --noEmit
./node_modules/.bin/vite build showcase --config showcase/vite.config.ts
```

## Deploy to Vercel

Because `showcase/` bundles its own `package.json`, `vercel.json`, `public/`, and vendored `src/loader-lib/`, it deploys standalone:

- **Vercel CLI**:
  ```sh
  cd showcase
  npx vercel --prod
  ```
- **Vercel Dashboard (Git)**: Set **Root Directory** to `showcase`, Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`.

## Undo / Remove

```sh
rm -rf showcase
```
