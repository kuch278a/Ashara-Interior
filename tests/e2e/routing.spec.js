import { test, expect } from '@playwright/test';

// Hash-routing: every public page must render its unique content on direct load.
test.describe('Hash routing', () => {
  test('#projects renders the portfolio grid page', async ({ page }) => {
    await page.goto('/#projects');
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  });

  test('#services renders the services page', async ({ page }) => {
    await page.goto('/#services');
    await expect(page.getByRole('heading', { name: 'How We Work' })).toBeVisible();
  });

  test('#about renders the studio narrative', async ({ page }) => {
    await page.goto('/#about');
    await expect(page.getByText('Michael Dessalegn')).toBeVisible();
  });

  test('#contact renders the enquiry form', async ({ page }) => {
    await page.goto('/#contact');
    await expect(page.getByRole('button', { name: 'SUBMIT ENQUIRY' })).toBeVisible();
  });

  test('unknown hash renders the 404 view', async ({ page }) => {
    await page.goto('/#this-page-does-not-exist');
    await expect(page.getByText('404 — Page Not Found')).toBeVisible();
  });

  test('hash-only navigation updates view without reload', async ({ page }) => {
    await page.goto('/#projects');
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
    await page.evaluate(() => { window.location.hash = 'contact'; });
    await expect(page.getByRole('button', { name: 'SUBMIT ENQUIRY' })).toBeVisible();
  });

  test('direct /contact and /project paths render 404', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByText('404 — Page Not Found')).toBeVisible();

    await page.goto('/project');
    await expect(page.getByText('404 — Page Not Found')).toBeVisible();
  });

  test('#about-us alias and About Us navbar button render About page', async ({ page }) => {
    await page.goto('/#about-us');
    await expect(page.getByRole('heading', { name: 'About Us' })).toBeVisible();

    await page.goto('/');
    await page.getByRole('button', { name: 'About Us' }).first().click();
    await expect(page).toHaveURL(/#about$/);
    await expect(page.getByRole('heading', { name: 'About Us' })).toBeVisible();
  });
});
