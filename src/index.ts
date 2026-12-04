export { LithaLoader, define, TAG } from './core/api';
export { LithaLoaderElement } from './core/element';
export { PHASES, LOOP, phaseFor, frameFor, timeFor, progressAt, clamp } from './core/phases';
export { setMediaBase, setSpriteBase, preloadDrinks, CDN_BASE } from './render/media';
export { VERSION } from './version';
export type {
  Drink,
  Phase,
  LoaderOptions,
  LoaderTheme,
  LithaLoaderAPI,
  LoaderEventDetail,
  MediaManifest,
  MediaClip,
  MediaStill,
} from '../shared/types';

import { define } from './core/api';

// Registers <litha-loader> as soon as the module loads in a browser.
define();
