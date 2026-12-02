import { test, expect } from '@playwright/test';

test.describe('Responsive Design & Viewport Ergonomics', () => {
  const viewports = [
    { name: 'Mobile', width: 390, height: 844 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Desktop', width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test(`Verify ${vp.name} (${vp.width}x${vp.height}) layout integrity and zero horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // 1. Login Page
      await page.goto('/login');
      await expect(page.locator('h1')).toContainText('BookMyPlay');

      // Verify no horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll).toBe(false);

      // Verify touch targets / button sizes
      const submitBtn = page.locator('button[type="submit"]');
      const box = await submitBtn.boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(44);
      }

      // 2. Player Feed Page (using demo auto fill)
      const exploreDemo = page.locator('button:has-text("Explore demo accounts")');
      if (await exploreDemo.isVisible()) {
        await exploreDemo.click();
      }
      await page.click('button:has-text("Player: Rahul Sharma")');
      await page.click('button:has-text("Log in"), button:has-text("Sign In")');
      await expect(page).toHaveURL(/\/player/);

      const playerScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(playerScroll).toBe(false);

      // Verify 3 top service pills
      await expect(page.locator('button:has-text("Rent Gear"):visible')).toBeVisible();
      await expect(page.locator('button:has-text("Book Court"):visible')).toBeVisible();
      await expect(page.locator('button:has-text("Assemble"):visible')).toBeVisible();

      // 3. Turf Details View
      await page.click('a[href*="/player/turfs/"] >> nth=0');
      await expect(page).toHaveURL(/\/player\/turfs\//);

      const detailScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(detailScroll).toBe(false);

      // Verify date selector and slots are visible
      await expect(page.locator('button:has-text("Today")')).toBeVisible();
      await expect(page.locator('text=Payable at Venue')).toBeVisible();
    });
  }
});
