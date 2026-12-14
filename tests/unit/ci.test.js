import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CI runs the browser tests in Playwright's image, which has its browsers
// built in. The image must be the same version as @playwright/test, or the
// tests look for browsers that are not there. Dependabot bumps the package
// alone, so this fails until the image tag is bumped too.
const installed = JSON.parse(readFileSync('node_modules/@playwright/test/package.json', 'utf8')).version;

describe('the Playwright image in CI', () => {
  it.each(['.github/workflows/ci.yml', '.github/workflows/smoke.yml'])('%s uses the installed Playwright version', (file) => {
    const tags = [...readFileSync(file, 'utf8').matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g)].map((m) => m[1]);
    expect(tags.length).toBeGreaterThan(0);
    expect(new Set(tags)).toEqual(new Set([installed]));
  });

  // Installing system packages with apt took 8 minutes, so no job does it.
  it('no job installs system packages for the browsers', () => {
    for (const file of ['.github/workflows/ci.yml', '.github/workflows/smoke.yml']) {
      const text = readFileSync(file, 'utf8');
      expect(text).not.toContain('--with-deps');
      expect(text).not.toContain('install-deps');
    }
  });

  it('ci.yml uses the browsers in the image and downloads none', () => {
    expect(readFileSync('.github/workflows/ci.yml', 'utf8')).not.toContain('playwright install');
  });

  // smoke.yml runs main's tests in the image of the deployed commit. While a
  // Playwright update waits in a PR the two differ, so it downloads the one
  // browser main's Playwright expects, and nothing else.
  it('smoke.yml downloads only the chromium browser', () => {
    const installs = [...readFileSync('.github/workflows/smoke.yml', 'utf8').matchAll(/playwright install.*/g)].map((m) => m[0].trim());
    expect(installs).toEqual(['playwright install chromium']);
  });
});
