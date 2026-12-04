#!/usr/bin/env node
// Generates high-DPI assets for the isolated showcase/ site using the exact
// recipes from ../assets/media.json and raw clips in ../assets/raw/video/.
//
// Outputs:
//   showcase/public/media/*                - exact copy of ../media/* for <litha-loader>
//   showcase/public/frames/espresso/*.webp - 72 frames (540x722) for Apple-style scroll scrubbing
//   showcase/public/studio/*.webm|.mp4     - 640px wide studio clips for the inline playground
//   showcase/public/studio/error.webp      - 640px wide error still
//   showcase/src/data/studio-manifest.ts   - exact byte & dimension telemetry for UI readouts

import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SHOWCASE_DIR = resolve(__dirname, '..');
const REPO_ROOT = resolve(SHOWCASE_DIR, '..');

const RAW_VIDEO_DIR = join(REPO_ROOT, 'assets', 'raw', 'video');
const RECIPES_PATH = join(REPO_ROOT, 'assets', 'media.json');
const ROOT_MEDIA_DIR = join(REPO_ROOT, 'media');

const PUBLIC_MEDIA_DIR = join(SHOWCASE_DIR, 'public', 'media');
const PUBLIC_FRAMES_DIR = join(SHOWCASE_DIR, 'public', 'frames', 'espresso');
const PUBLIC_STUDIO_DIR = join(SHOWCASE_DIR, 'public', 'studio');
const MANIFEST_OUT = join(SHOWCASE_DIR, 'src', 'data', 'studio-manifest.ts');

const STUDIO_WIDTH = 640;
const STUDIO_FPS = 60;
const STUDIO_GOP = 30;
const HERO_FRAME_COUNT = 72;
const HERO_WIDTH = 540;

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const even = (n) => Math.round(n / 2) * 2;

function probe(file) {
  const out = run('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height:format=duration',
    '-of', 'json',
    file,
  ]);
  const j = JSON.parse(out);
  return {
    w: j.streams[0].width,
    h: j.streams[0].height,
    duration: Number(j.format.duration || 0),
  };
}

async function copyModalMedia() {
  await mkdir(PUBLIC_MEDIA_DIR, { recursive: true });
  const files = await readdir(ROOT_MEDIA_DIR);
  for (const file of files) {
    await copyFile(join(ROOT_MEDIA_DIR, file), join(PUBLIC_MEDIA_DIR, file));
  }
  console.log(`[media] copied ${files.length} modal assets to public/media/`);
}

async function buildHeroFrames() {
  await rm(PUBLIC_FRAMES_DIR, { recursive: true, force: true });
  await mkdir(PUBLIC_FRAMES_DIR, { recursive: true });

  const espressoSrc = join(RAW_VIDEO_DIR, 'espresso.mp4');
  const info = probe(espressoSrc);
  const h = even((HERO_WIDTH * info.h) / info.w);
  const fpsFilter = (HERO_FRAME_COUNT - 0.5) / info.duration;

  const outPattern = join(PUBLIC_FRAMES_DIR, 'f_%03d.webp');
  run('ffmpeg', [
    '-y', '-v', 'error',
    '-i', espressoSrc,
    '-vf', `fps=${fpsFilter.toFixed(6)},scale=${HERO_WIDTH}:${h}:flags=lanczos`,
    '-start_number', '0',
    '-frames:v', String(HERO_FRAME_COUNT),
    '-c:v', 'libwebp',
    '-quality', '76',
    outPattern,
  ]);

  const generated = (await readdir(PUBLIC_FRAMES_DIR)).filter((f) => f.endsWith('.webp')).sort();
  let totalBytes = 0;
  for (const f of generated) {
    totalBytes += (await stat(join(PUBLIC_FRAMES_DIR, f))).size;
  }
  const kbTotal = Math.round((totalBytes / 1024) * 10) / 10;
  console.log(`[frames] generated ${generated.length} frames (${HERO_WIDTH}x${h}) = ${kbTotal} KB total`);
  return { count: generated.length, w: HERO_WIDTH, h, totalKb: kbTotal };
}

async function buildStudioClip(name, recipe) {
  const segments = Array.isArray(recipe) ? recipe : recipe.segments;
  const first = probe(join(RAW_VIDEO_DIR, segments[0].file));
  const w = STUDIO_WIDTH;
  const h = even((STUDIO_WIDTH * first.h) / first.w);

  const inputs = segments.flatMap((s) => ['-i', join(RAW_VIDEO_DIR, s.file)]);
  const parts = segments.map((s, i) => {
    const trim = [s.from != null ? `start=${s.from}` : '', s.to != null ? `end=${s.to}` : '']
      .filter(Boolean)
      .join(':');
    return `[${i}:v]${trim ? `trim=${trim},` : ''}setpts=PTS-STARTPTS,fps=${STUDIO_FPS},scale=${w}:${h}:flags=lanczos,setsar=1[v${i}]`;
  });
  const concat = segments.map((_, i) => `[v${i}]`).join('') + `concat=n=${segments.length}:v=1:a=0,format=yuv420p[out]`;
  const graph = [...parts, concat].join(';');
  const common = ['-y', '-v', 'error', ...inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-g', String(STUDIO_GOP)];

  const webm = join(PUBLIC_STUDIO_DIR, `${name}.webm`);
  run('ffmpeg', [
    ...common,
    '-c:v', 'libvpx-vp9',
    '-b:v', '0',
    '-crf', '35',
    '-row-mt', '1',
    '-deadline', 'good',
    webm,
  ]);

  const mp4 = join(PUBLIC_STUDIO_DIR, `${name}.mp4`);
  run('ffmpeg', [
    ...common,
    '-c:v', 'libx264',
    '-profile:v', 'main',
    '-preset', 'slow',
    '-crf', '26',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    mp4,
  ]);

  const { duration } = probe(mp4);

  // Poster frame: iOS Safari leaves a <video> black until playback starts, so the
  // playground shows this still (the bench's default 38 % progress) until then.
  const poster = join(PUBLIC_STUDIO_DIR, `${name}.poster.webp`);
  run('ffmpeg', [
    '-y', '-v', 'error',
    '-ss', String(Math.round(duration * 0.38 * 1000) / 1000),
    '-i', mp4,
    '-frames:v', '1',
    '-c:v', 'libwebp',
    '-quality', '80',
    poster,
  ]);
  const kbWebm = Math.round(((await stat(webm)).size / 1024) * 10) / 10;
  const kbMp4 = Math.round(((await stat(mp4)).size / 1024) * 10) / 10;
  console.log(`[studio] ${name}: ${w}x${h}, ${duration.toFixed(2)}s, webm ${kbWebm} KB, mp4 ${kbMp4} KB`);

  return {
    src: name,
    w,
    h,
    duration: Math.round(duration * 1000) / 1000,
    kbWebm,
    kbMp4,
  };
}

async function buildStudioStill(name, file) {
  const src = join(RAW_VIDEO_DIR, file);
  const info = probe(src);
  const w = STUDIO_WIDTH;
  const h = even((STUDIO_WIDTH * info.h) / info.w);
  const out = join(PUBLIC_STUDIO_DIR, `${name}.webp`);

  run('ffmpeg', [
    '-y', '-v', 'error',
    '-i', src,
    '-vf', `scale=${w}:${h}:flags=lanczos`,
    '-c:v', 'libwebp',
    '-quality', '80',
    out,
  ]);

  const kb = Math.round(((await stat(out)).size / 1024) * 10) / 10;
  console.log(`[studio] ${name} still: ${w}x${h}, ${kb} KB`);
  return { src: `${name}.webp`, w, h, kb };
}

async function main() {
  await mkdir(PUBLIC_STUDIO_DIR, { recursive: true });
  await mkdir(dirname(MANIFEST_OUT), { recursive: true });

  await copyModalMedia();
  const frames = await buildHeroFrames();

  const recipes = JSON.parse(await readFile(RECIPES_PATH, 'utf8'));
  const clips = {};
  const stills = {};

  for (const [name, recipe] of Object.entries(recipes)) {
    if (recipe.still) stills[name] = await buildStudioStill(name, recipe.still);
    else clips[name] = await buildStudioClip(name, recipe);
  }

  const ts = `// Generated by scripts/build-showcase-assets.mjs. Do not edit manually.
export interface StudioClipMeta {
  src: string;
  w: number;
  h: number;
  duration: number;
  kbWebm: number;
  kbMp4: number;
}

export interface StudioStillMeta {
  src: string;
  w: number;
  h: number;
  kb: number;
}

export const HERO_FRAMES = ${JSON.stringify(frames, null, 2)} as const;

export const STUDIO_MEDIA: {
  clips: Record<'espresso' | 'cappuccino' | 'cafe-creme' | 'latte-macchiato', StudioClipMeta>;
  stills: Record<'error', StudioStillMeta>;
} = ${JSON.stringify({ clips, stills }, null, 2)};
`;

  await writeFile(MANIFEST_OUT, ts, 'utf8');
  console.log('[manifest] wrote src/data/studio-manifest.ts');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
