// Shared contracts. Announce any change to the team before merging.

export type Drink = 'espresso' | 'ristretto' | 'latte-macchiato' | 'cappuccino' | 'cafe-creme';

export type Phase =
  | 'idle'
  | 'preinfusion'
  | 'extraction'
  | 'blonding'
  | 'milk'
  | 'rest'
  | 'art'
  | 'ready'
  | 'error';

export interface LoaderTheme {
  primary: string;
  bg: string;
  text: string;
  crema: string;
}

export interface LoaderOptions {
  /** Drink preset. Default 'espresso'. */
  drink?: Drink;
  /** Initial progress 0-100, or null for an indeterminate load. Default null. */
  progress?: number | null;
  /** Custom status messages, or false to hide them. */
  messages?: string[] | false;
  /** Procedural sound, muted by default. */
  sound?: boolean;
  /** Close automatically once the drink is ready. Default true. */
  closeOnDone?: boolean;
  /** Accessible name of the dialog. Default 'Chargement en cours'. */
  label?: string;
  theme?: Partial<LoaderTheme>;
}

export interface LithaLoaderAPI {
  start(opts?: LoaderOptions): void;
  /** Clamped to 0-100. Switches the loader to determinate mode. */
  setProgress(value: number): void;
  /** Plays the "ready" state, then closes. Resolves once closed. */
  stop(): Promise<void>;
  /** Channeling state with a retry/close button. */
  error(message?: string): void;
  readonly isOpen: boolean;
}

/** One phase range per drink, in progress percent. */
export type PhaseRange = [Phase, number, number];

/** Sprite sheet description, produced by scripts/build-sprites.mjs. */
export interface SpriteSheet {
  src: string;
  frames: number;
  /** Size of one frame in px. */
  w: number;
  h: number;
}

export type SpriteManifest = Partial<Record<Drink | 'error', SpriteSheet>>;

export interface LoaderEventDetail {
  value: number | null;
  phase: Phase;
  drink: Drink;
}
