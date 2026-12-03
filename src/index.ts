export { LithaLoader, define, TAG } from './core/api';
export { LithaLoaderElement } from './core/element';
export { PHASES, LOOP, phaseFor, frameFor, clamp } from './core/phases';
export { setSpriteBase, preloadDrinks } from './render/sheets';
export type {
  Drink,
  Phase,
  LoaderOptions,
  LoaderTheme,
  LithaLoaderAPI,
  LoaderEventDetail,
  SpriteManifest,
  SpriteSheet,
} from '../shared/types';

import { define } from './core/api';

// Registers <litha-loader> as soon as the module loads in a browser.
define();
