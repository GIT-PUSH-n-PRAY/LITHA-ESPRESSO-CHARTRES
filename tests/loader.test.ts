import { afterEach, describe, expect, it, vi } from 'vitest';
import { LithaLoader, clamp, frameFor, phaseFor, progressAt, timeFor } from '../src/index';

function mockReducedMotion(on: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: on && q.includes('reduce'),
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
}

afterEach(async () => {
  vi.useRealTimers();
  if (LithaLoader.isOpen) LithaLoader.element.close();
});

describe('phases', () => {
  it('clamps progress to 0-100', () => {
    expect(clamp(-5)).toBe(0);
    expect(clamp(140)).toBe(100);
    expect(clamp(Number.NaN)).toBe(0);
  });

  it('maps espresso progress to barista phases', () => {
    expect(phaseFor('espresso', 5)).toBe('preinfusion');
    expect(phaseFor('espresso', 40)).toBe('extraction');
    expect(phaseFor('espresso', 80)).toBe('blonding');
    expect(phaseFor('espresso', 100)).toBe('ready');
  });

  it('maps milk drinks to milk and latte art', () => {
    expect(phaseFor('cappuccino', 40)).toBe('milk');
    expect(phaseFor('cappuccino', 80)).toBe('art');
    expect(phaseFor('latte-macchiato', 40)).toBe('rest');
  });

  it('stops ristretto before the blonding frames', () => {
    expect(frameFor('espresso', 100, 11)).toBe(10);
    expect(frameFor('ristretto', 100, 11)).toBe(6);
  });

  it('maps progress to clip time and back', () => {
    expect(timeFor('espresso', 50, 5)).toBeCloseTo(2.5);
    expect(timeFor('ristretto', 100, 5)).toBeCloseTo(3);
    expect(progressAt('espresso', 2.5, 5)).toBeCloseTo(50);
    expect(progressAt('ristretto', 3, 5)).toBeCloseTo(100);
  });
});

describe('LithaLoader', () => {
  it('opens an accessible dialog and closes', () => {
    mockReducedMotion(false);
    LithaLoader.start();
    expect(LithaLoader.isOpen).toBe(true);
    const dialog = LithaLoader.element.shadowRoot!.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-busy')).toBe('true');
    LithaLoader.element.close();
    expect(LithaLoader.isOpen).toBe(false);
  });

  it('is indeterminate until a progress value arrives', () => {
    mockReducedMotion(false);
    LithaLoader.start();
    expect(LithaLoader.element.hasAttribute('indeterminate')).toBe(true);
    LithaLoader.setProgress(150);
    expect(LithaLoader.element.hasAttribute('indeterminate')).toBe(false);
    const bar = LithaLoader.element.shadowRoot!.querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
  });

  it('switches drinks', () => {
    mockReducedMotion(false);
    LithaLoader.start({ drink: 'cappuccino', progress: 40 });
    expect(LithaLoader.element.currentPhase).toBe('milk');
    LithaLoader.start({ drink: 'espresso', progress: 40 });
    expect(LithaLoader.element.currentPhase).toBe('extraction');
  });

  it('stop() serves the drink then closes', async () => {
    mockReducedMotion(true);
    LithaLoader.start({ progress: 50 });
    await LithaLoader.stop();
    expect(LithaLoader.isOpen).toBe(false);
  });

  it('error() shows the channeling state with retry and close', () => {
    mockReducedMotion(false);
    LithaLoader.start();
    LithaLoader.error();
    expect(LithaLoader.element.getAttribute('phase')).toBe('error');
    const status = LithaLoader.element.shadowRoot!.querySelector('.status')!.textContent;
    expect(status).toMatch(/Channeling/);
  });

  it('jumps straight to the real value under prefers-reduced-motion', () => {
    mockReducedMotion(true);
    LithaLoader.start({ progress: 0 });
    LithaLoader.setProgress(80);
    expect(LithaLoader.element.currentPhase).toBe('blonding');
  });
});
