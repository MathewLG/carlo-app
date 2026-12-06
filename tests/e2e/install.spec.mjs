import { expect, test } from '@playwright/test';
import { closeDatabase, resetDatabase, seedUser, signIn } from './helpers.mjs';

const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

test.beforeEach(() => resetDatabase());
test.afterAll(() => closeDatabase());

// Chrome only fires beforeinstallprompt for a real install, so the tests fire
// a stand-in with the same prompt() and userChoice.
const offerInstall = (page, outcome) =>
  page.evaluate((outcome) => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    event.prompt = () => { window.prompted = true; };
    event.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(event);
  }, outcome);

test.describe('on Android', () => {
  test.use({ userAgent: ANDROID, viewport: { width: 412, height: 915 } });

  test.beforeEach(async ({ context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chrome offers to install');
    await signIn(context, await seedUser());
  });

  test('the tip appears when Chrome offers to install, and installing hides it', async ({ page }) => {
    await page.goto('/');
    const tip = page.getByRole('complementary', { name: 'Ten Carlo App en tu teléfono' });
    await expect(page.getByText('Todavía no hay recuerdos')).toBeVisible();
    await expect(tip).toHaveCount(0);

    await offerInstall(page, 'accepted');
    await tip.getByRole('button', { name: 'Agregar a la pantalla de inicio' }).click();
    expect(await page.evaluate(() => window.prompted)).toBe(true);
    await expect(tip).toHaveCount(0);
  });

  test('an offer made on another page waits for the home page', async ({ page }) => {
    await page.goto('/familia');
    await offerInstall(page, 'dismissed');
    await page.getByRole('link', { name: 'Carlo App, inicio' }).click();
    await expect(page.getByRole('button', { name: 'Agregar a la pantalla de inicio' })).toBeVisible();
  });

  test('"Ahora no" hides it for good on this phone', async ({ page }) => {
    await page.goto('/');
    await offerInstall(page, 'dismissed');
    await page.getByRole('button', { name: 'Ahora no' }).click();
    await page.reload();
    await expect(page.getByText('Todavía no hay recuerdos')).toBeVisible();
    await offerInstall(page, 'dismissed');
    await expect(page.getByRole('button', { name: 'Agregar a la pantalla de inicio' })).toHaveCount(0);
  });
});

test('computers get no tip', async ({ page, context }) => {
  await signIn(context, await seedUser());
  await page.goto('/');
  await expect(page.getByText('Todavía no hay recuerdos')).toBeVisible();
  await offerInstall(page, 'dismissed');
  await expect(page.getByRole('complementary', { name: 'Ten Carlo App en tu teléfono' })).toHaveCount(0);
});
