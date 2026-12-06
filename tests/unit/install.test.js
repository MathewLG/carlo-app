import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import manifest from '@/app/manifest';
import { ICONS } from '@/scripts/icons.mjs';
import { installPlatform } from '@utils/install';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('installPlatform', () => {
  it('suggests nothing once opened from the home screen', () => {
    expect(installPlatform({ userAgent: IPHONE, standalone: true })).toBe('installed');
    expect(installPlatform({ userAgent: ANDROID, standalone: true })).toBe('installed');
  });

  it('knows an iPhone, and an iPad that presents itself as a Mac', () => {
    expect(installPlatform({ userAgent: IPHONE })).toBe('ios');
    expect(installPlatform({ userAgent: IPAD, platform: 'MacIntel', maxTouchPoints: 5 })).toBe('ios');
  });

  it('knows Android', () => {
    expect(installPlatform({ userAgent: ANDROID })).toBe('android');
  });

  it('leaves computers alone, a Mac without a touch screen included', () => {
    expect(installPlatform({ userAgent: IPAD, platform: 'MacIntel', maxTouchPoints: 0 })).toBe('other');
    expect(installPlatform({ userAgent: WINDOWS, platform: 'Win32' })).toBe('other');
    expect(installPlatform()).toBe('other');
  });
});

describe('the web app manifest', () => {
  const m = manifest();

  it('opens the home page full screen, in Spanish', () => {
    expect(m).toMatchObject({ name: 'Carlo App', start_url: '/', scope: '/', display: 'standalone', lang: 'es' });
  });

  it('has the icons Android needs to install, a maskable one included', () => {
    const sizes = m.icons.filter((i) => i.purpose === 'any').map((i) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(m.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  it('points at icon files that exist at the size it says', async () => {
    for (const icon of m.icons) {
      const { width, height, format } = await sharp(`public${icon.src}`).metadata();
      expect(`${width}x${height}`).toBe(icon.sizes);
      expect(format).toBe('png');
    }
  });
});

describe('the icon files', () => {
  it('exist at the sizes scripts/icons.mjs makes', async () => {
    for (const { file, size } of ICONS) {
      const { width, height } = await sharp(file).metadata();
      expect([width, height]).toEqual([size, size]);
    }
  });

  it('fill the whole square where the system crops them (maskable and Apple)', async () => {
    for (const { file } of ICONS.filter((i) => !i.rounded)) {
      const { data } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect(data[3]).toBe(255); // top-left corner pixel is opaque
    }
  });
});
