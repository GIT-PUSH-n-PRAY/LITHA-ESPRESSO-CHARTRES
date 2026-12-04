import type { LithaLoaderAPI, LoaderOptions } from '../../shared/types';
import { LithaLoaderElement } from './element';

export const TAG = 'litha-loader';

export function define(): void {
  if (typeof customElements !== 'undefined' && !customElements.get(TAG)) {
    customElements.define(TAG, LithaLoaderElement);
  }
}

let instance: LithaLoaderElement | null = null;

function get(): LithaLoaderElement {
  define();
  if (!instance || !instance.isConnected) {
    instance = document.createElement(TAG) as LithaLoaderElement;
    document.body.appendChild(instance);
  }
  return instance;
}

/** Imperative API: one shared loader appended to <body>. */
export const LithaLoader: LithaLoaderAPI & { readonly element: LithaLoaderElement } = {
  start(opts?: LoaderOptions) {
    get().open(opts);
  },
  setProgress(value: number) {
    get().setProgress(value);
  },
  stop() {
    return instance ? instance.finish() : Promise.resolve();
  },
  error(message?: string) {
    get().fail(message);
  },
  get isOpen() {
    return !!instance?.isOpen;
  },
  get element() {
    return get();
  },
};
