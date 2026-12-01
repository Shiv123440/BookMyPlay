import { test, expect } from '@playwright/test';
import * as path from 'path';

test.describe('AuthHero Component & Authentication Pages Visual Verification', () => {
  test('1. Verify Clean Turf Hero & Relocated Branding on Login Page', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/BookMyPlay/);

    // Hero banner verification: clean photo with ZERO text overlay
    const hero = page.getByTestId('auth-hero');
    await expect(hero).toBeVisible();
    const heroText = (await hero.innerText()).trim();
    expect(heroText).toBe('');

    // Verify background image is auth-turf.webp and loaded
    const heroImage = hero.locator('img[src*="auth-turf.webp"]');
    await expect(heroImage).toBeVisible();
    const naturalWidth = await heroImage.evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    // Verify branding logo & text are inside dark content section above Welcome back
    const content = page.getByTestId('auth-content');
    const brandLogo = content.locator('img[alt="BookMyPlay"][src*="logo-horizontal.png"]');
    await expect(brandLogo).toBeVisible();
    const logoWidth = await brandLogo.evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(logoWidth).toBeGreaterThan(0);
    await expect(content.locator('text=Your next game awaits.')).toBeVisible();
    await expect(content.locator('text=Play. Connect. Learn. Earn.')).toBeVisible();

    // Verify Login form elements
    await expect(page.locator('text=Welcome back')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter mobile number"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Log in")')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_login.png') });
  });

  test('2. Verify Clean Turf Hero & Branding on Role Selection (Create Account Step 1)', async ({ page }) => {
    await page.goto('/login?mode=register');

    const hero = page.getByTestId('auth-hero');
    await expect(hero).toBeVisible();
    expect((await hero.innerText()).trim()).toBe('');
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();

    const content = page.getByTestId('auth-content');
    await expect(content.locator('img[alt="BookMyPlay"][src*="logo-horizontal.png"]')).toBeVisible();
    await expect(content.locator('text=Your next game awaits.')).toBeVisible();

    // Verify Step 1 items
    await expect(page.locator('text=Step 1 of 2')).toBeVisible();
    await expect(page.locator('text=Create your account')).toBeVisible();
    await expect(page.locator('button:has(p:text-is("Player"))')).toBeVisible();
    await expect(page.locator('button:has-text("Turf / Equipment Owner")')).toBeVisible();
    await expect(page.locator('button:has(p:text-is("Coach"))')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_register_step1.png') });
  });

  test('3. Verify Clean Turf Hero & Branding on Registration Step 2 (Player & Turf Owner)', async ({ page }) => {
    await page.goto('/login?mode=register');

    // Select Turf / Equipment Owner
    await page.click('button:has-text("Turf Owner")');

    const hero = page.getByTestId('auth-hero');
    await expect(hero).toBeVisible();
    expect((await hero.innerText()).trim()).toBe('');
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();

    const content = page.getByTestId('auth-content');
    await expect(content.locator('img[alt="BookMyPlay"][src*="logo-horizontal.png"]')).toBeVisible();

    // Verify Step 2 items
    await expect(page.locator('text=Step 2 of 2')).toBeVisible();
    await expect(page.locator('text=Set up your account')).toBeVisible();
    await expect(page.locator('text=Registering as Turf / Equipment Owner')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter your full name"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter mobile number"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Create a password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Complete Registration")')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_register_step2_owner.png') });

    // Navigate back to step 1 and select Player
    await page.click('button:has-text("Back")');
    await page.click('button:has(p:text-is("Player"))');
    await expect(page.locator('text=Registering as Player')).toBeVisible();
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_register_step2_player.png') });
  });

  test('4. Verify Clean Turf Hero & Branding on Forgot Password Page', async ({ page }) => {
    await page.goto('/forgot-password');

    const hero = page.getByTestId('auth-hero');
    await expect(hero).toBeVisible();
    expect((await hero.innerText()).trim()).toBe('');
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();

    const content = page.getByTestId('auth-content');
    await expect(content.locator('img[alt="BookMyPlay"][src*="logo-horizontal.png"]')).toBeVisible();
    await expect(content.locator('text=Your next game awaits.')).toBeVisible();

    // Form items
    await expect(page.locator('text=Reset your password')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter mobile number"]')).toBeVisible();
    await expect(page.locator('button:has-text("Send Verification Code")')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_forgot_password.png') });
  });

  test('5. Verify All 9 Responsive Viewports (360x800 to 1920x1080)', async ({ page }) => {
    const viewports = [
      { name: 'mobile_360', width: 360, height: 800, mode: 'mobile' },
      { name: 'mobile_390', width: 390, height: 844, mode: 'mobile' },
      { name: 'mobile_430', width: 430, height: 932, mode: 'mobile' },
      { name: 'tablet_768', width: 768, height: 1024, mode: 'tablet' },
      { name: 'desktop_1024', width: 1024, height: 768, mode: 'desktop' },
      { name: 'desktop_1280', width: 1280, height: 720, mode: 'desktop' },
      { name: 'desktop_1366', width: 1366, height: 768, mode: 'desktop' },
      { name: 'desktop_1440', width: 1440, height: 900, mode: 'desktop' },
      { name: 'desktop_1920', width: 1920, height: 1080, mode: 'desktop' },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/login');

      // Zero horizontal overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow).toBe(false);

      const heroBox = await page.getByTestId('auth-hero').boundingBox();
      const contentBox = await page.getByTestId('auth-content').boundingBox();
      expect(heroBox).not.toBeNull();
      expect(contentBox).not.toBeNull();

      if (vp.mode === 'mobile' && heroBox) {
        expect(heroBox.y).toBeLessThanOrEqual(4);
        expect(heroBox.width).toBe(vp.width);
        expect(heroBox.height).toBeGreaterThanOrEqual(190);
        expect(heroBox.height).toBeLessThanOrEqual(vp.height * 0.32);
      }

      if (vp.mode === 'desktop' && heroBox && contentBox) {
        // Full-bleed split screen: zero white side margins
        expect(heroBox.x).toBe(0);
        expect(heroBox.width).toBeGreaterThanOrEqual(vp.width * 0.48);
        expect(heroBox.width + contentBox.width).toBeGreaterThanOrEqual(vp.width - 2);
      }

      // Check submit button >= 48px
      const btnBox = await page.locator('button[type="submit"]').boundingBox();
      expect(btnBox).not.toBeNull();
      if (btnBox) {
        expect(btnBox.height).toBeGreaterThanOrEqual(48);
      }

      await page.screenshot({ path: path.join(__dirname, `../public/screenshots/auth_${vp.name}.png`) });
    }
  });
});
