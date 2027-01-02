import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * The store reads the width once, as it loads.
 * @param width
 */
async function openOn(width: number) {
  vi.resetModules();
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
  return (await import('./ui.store')).useUIStore.getState().sidebarOpen;
}

describe('the menu', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('starts closed on a screen it would cover', async () => {
    expect(await openOn(360)).toBe(false);
  });

  it('starts open where it stands beside the page', async () => {
    expect(await openOn(1024)).toBe(true);
  });
});
