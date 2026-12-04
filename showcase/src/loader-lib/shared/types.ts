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

/** One drink clip, produced by scripts/build-media.mjs (<src>.webm and <src>.mp4). */
export interface MediaClip {
  /** Base name of the files, without extension. */
  src: string;
  /** Size in px. */
  w: number;
  h: number;
  /** Length in seconds. */
  duration: number;
}

/** A single image (error state). */
export interface MediaStill {
  src: string;
  w: number;
  h: number;
}

export interface MediaManifest {
  clips: Partial<Record<Drink, MediaClip>>;
  stills: Partial<Record<Drink | 'error', MediaStill>>;
}

export interface LoaderEventDetail {
  value: number | null;
  phase: Phase;
  drink: Drink;
}
