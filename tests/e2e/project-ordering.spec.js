import { test, expect } from '@playwright/test';

const CACHE_VERSION = '2024_cpr_v7';

// Verify that admin-assigned displayOrder and heroOrder numbers govern the
// order rendered in the HomePage hero slideshow, Our Works grid, and Projects page.
test.describe('Project numbering and ordering', () => {
  test('orders Hero slides by heroOrder and Projects/Our Works by displayOrder', async ({ page }) => {
    await page.addInitScript((version) => {
      localStorage.setItem('ashara_projects_v', version);
      localStorage.setItem('ashara_projects', JSON.stringify([
        { id: 1, title: 'Prosperity Party Office', isHero: true, heroOrder: 3, isOurWorks: true, displayOrder: 2 },
        { id: 2, title: 'Amhara Messob', isHero: true, heroOrder: 1, isOurWorks: true, displayOrder: 3 },
        { id: 3, title: 'Bahirdar Messob', isHero: true, heroOrder: 2, isOurWorks: true, displayOrder: 1 },
      ]));
    }, CACHE_VERSION);

    await page.goto('/');

    // Hero slide 1 should be the project with heroOrder: 1
    await expect(page.locator('#real-hero h1')).toHaveText('Amhara Messob');

    // Slide dot labels should follow heroOrder: 1 -> 2 -> 3
    const slideDots = page.locator('#real-hero [role="tablist"] button');
    await expect(slideDots.nth(0)).toHaveAttribute('aria-label', /Amhara Messob/);
    await expect(slideDots.nth(1)).toHaveAttribute('aria-label', /Bahirdar Messob/);
    await expect(slideDots.nth(2)).toHaveAttribute('aria-label', /Prosperity Party Office/);

    // HomePage Our Works grid (desktop) should follow displayOrder: 1 -> 2 -> 3
    const ourWorksDesktop = page.locator('section[aria-labelledby="our-works-heading"] .hidden.md\\:grid article h3');
    await expect(ourWorksDesktop.nth(0)).toHaveText('Bahirdar Messob');
    await expect(ourWorksDesktop.nth(1)).toHaveText('Prosperity Party Office');
    await expect(ourWorksDesktop.nth(2)).toHaveText('Amhara Messob');

    // Projects page should follow displayOrder: 1 -> 2 -> 3
    await page.goto('/#projects');
    const projectHeadings = page.locator('section[aria-labelledby="projects-page-heading"] article h3');
    await expect(projectHeadings.nth(0)).toHaveText('Bahirdar Messob');
    await expect(projectHeadings.nth(1)).toHaveText('Prosperity Party Office');
    await expect(projectHeadings.nth(2)).toHaveText('Amhara Messob');
  });

  test('places numbered projects ahead of unnumbered or invalid order values', async ({ page }) => {
    await page.addInitScript((version) => {
      localStorage.setItem('ashara_projects_v', version);
      localStorage.setItem('ashara_projects', JSON.stringify([
        { id: 1, title: 'Prosperity Party Office', isHero: true, heroOrder: 0, displayOrder: -2 },
        { id: 2, title: 'Amhara Messob', isHero: true, heroOrder: '', displayOrder: null },
        { id: 3, title: 'Bahirdar Messob', isHero: true, heroOrder: 1, displayOrder: 1 },
      ]));
    }, CACHE_VERSION);

    await page.goto('/');
    await expect(page.locator('#real-hero h1')).toHaveText('Bahirdar Messob');

    await page.goto('/#projects');
    const projectHeadings = page.locator('section[aria-labelledby="projects-page-heading"] article h3');
    await expect(projectHeadings.nth(0)).toHaveText('Bahirdar Messob');
  });
});
