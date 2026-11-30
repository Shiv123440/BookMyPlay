import { test, expect } from '@playwright/test';
import * as path from 'path';

test.describe('AuthHero Component & Authentication Pages Visual Verification', () => {
  test('1. Verify Hero Banner on Login Page', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/BookMyPlay/);

    // Hero banner verification
    const hero = page.locator('div[class*="overflow-hidden rounded-t-3xl"]');
    await expect(hero).toBeVisible();

    // Verify background image is auth-turf.webp
    const heroImage = hero.locator('img[src*="auth-turf.webp"]');
    await expect(heroImage).toBeVisible();

    // Verify branding text at bottom-left
    await expect(hero.getByText('BookMyPlay', { exact: true })).toBeVisible();
    await expect(hero.locator('text=Your next game awaits.')).toBeVisible();
    await expect(hero.locator('text=Play. Connect. Learn. Earn.')).toBeVisible();

    // Verify Login form elements
    await expect(page.locator('text=Welcome back')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter mobile number"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Log in")')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_login.png') });
  });

  test('2. Verify Hero Banner on Role Selection (Create Account Step 1)', async ({ page }) => {
    await page.goto('/login?mode=register');

    // Hero banner verification
    const hero = page.locator('div[class*="overflow-hidden rounded-t-3xl"]');
    await expect(hero).toBeVisible();
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();
    await expect(hero.getByText('BookMyPlay', { exact: true })).toBeVisible();
    await expect(hero.locator('text=Your next game awaits.')).toBeVisible();

    // Verify Step 1 items
    await expect(page.locator('text=Step 1 of 2')).toBeVisible();
    await expect(page.locator('text=Create your account')).toBeVisible();
    await expect(page.locator('button:has(p:text-is("Player"))')).toBeVisible();
    await expect(page.locator('button:has-text("Turf / Equipment Owner")')).toBeVisible();
    await expect(page.locator('button:has(p:text-is("Coach"))')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_register_step1.png') });
  });

  test('3. Verify Hero Banner on Registration Step 2 (Player & Turf Owner)', async ({ page }) => {
    await page.goto('/login?mode=register');

    // Select Turf / Equipment Owner
    await page.click('button:has-text("Turf Owner")');

    // Hero banner verification in Step 2
    const hero = page.locator('div[class*="overflow-hidden rounded-t-3xl"]');
    await expect(hero).toBeVisible();
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();
    await expect(hero.getByText('BookMyPlay', { exact: true })).toBeVisible();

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
    await page.click('button:has-text("Player")');
    await expect(page.locator('text=Registering as Player')).toBeVisible();
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_register_step2_player.png') });
  });

  test('4. Verify Hero Banner on Forgot Password Page', async ({ page }) => {
    await page.goto('/forgot-password');

    // Hero banner verification
    const hero = page.locator('div[class*="overflow-hidden rounded-t-3xl"]');
    await expect(hero).toBeVisible();
    await expect(hero.locator('img[src*="auth-turf.webp"]')).toBeVisible();
    await expect(hero.getByText('BookMyPlay', { exact: true })).toBeVisible();
    await expect(hero.locator('text=Your next game awaits.')).toBeVisible();

    // Form items
    await expect(page.locator('text=Reset your password')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter mobile number"]')).toBeVisible();
    await expect(page.locator('button:has-text("Send Verification Code")')).toBeVisible();

    // Capture screenshot
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/auth_forgot_password.png') });
  });
});
