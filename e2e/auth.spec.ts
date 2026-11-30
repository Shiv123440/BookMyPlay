import { test, expect } from '@playwright/test';

test.describe('Authentication & Access Control', () => {
  test('1. Successful turf owner registration and redirect to /owner', async ({ page }) => {
    const rand = Math.floor(10000000 + Math.random() * 80000000);
    const ownerPhone = `95${rand}`;
    const ownerPassword = 'OwnerPassword123!';

    await page.goto('/login');
    await expect(page).toHaveTitle(/BookMyPlay/);

    // Switch to Register
    await page.click('button:has-text("Create account")');

    // Select Turf Owner role
    await page.click('button:has-text("Turf Owner")');

    // Fill form
    await page.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Test Owner ' + rand);
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', ownerPhone);
    await page.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', ownerPassword);

    // Submit
    await page.click('button:has-text("Complete Registration")');

    // Should redirect to /owner
    await expect(page).toHaveURL(/\/owner/);
    await expect(page.locator('h1')).toContainText('Welcome, Test Owner');
  });

  test('2. Session persistence after page reload', async ({ page }) => {
    const rand = Math.floor(10000000 + Math.random() * 80000000);
    const ownerPhone = `95${rand}`;
    const ownerPassword = 'OwnerPassword123!';

    // Register first
    await page.goto('/login');
    await page.click('button:has-text("Create account")');
    await page.click('button:has-text("Turf Owner")');
    await page.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Persist Owner ' + rand);
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', ownerPhone);
    await page.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', ownerPassword);
    await page.click('button:has-text("Complete Registration")');
    await expect(page).toHaveURL(/\/owner/);

    // Reload page
    await page.reload();
    await expect(page).toHaveURL(/\/owner/);
    await expect(page.locator('h1')).toContainText('Welcome, Persist Owner');
  });

  test('3. Login with incorrect credentials fails gracefully', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', '9876500001');
    await page.fill('input[placeholder="Enter password"], input[placeholder="••••••••"]', 'WrongPassword999!');
    await page.click('button:has-text("Log in"), button:has-text("Sign In")');

    // Expect error banner specifically
    const errorBanner = page.locator('.bg-rose-50');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toContainText('Invalid phone number or password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('4. Registration with duplicate phone number fails gracefully', async ({ page }) => {
    await page.goto('/login');
    await page.click('button:has-text("Create account")');
    await page.click('button:has-text("Turf Owner")');

    // Pre-seeded owner phone
    await page.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Duplicate Owner');
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', '9876500001');
    await page.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', 'AnotherPass123!');
    await page.click('button:has-text("Complete Registration")');

    // Expect 409 conflict error message banner
    const errorBanner = page.locator('.bg-rose-50');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toContainText('already exists');
  });

  test('5. Logout functionality clears session and redirects to /login', async ({ page }) => {
    const rand = Math.floor(10000000 + Math.random() * 80000000);
    const ownerPhone = `95${rand}`;
    const ownerPassword = 'OwnerPassword123!';

    // Register
    await page.goto('/login');
    await page.click('button:has-text("Create account")');
    await page.click('button:has-text("Turf Owner")');
    await page.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Logout Owner ' + rand);
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', ownerPhone);
    await page.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', ownerPassword);
    await page.click('button:has-text("Complete Registration")');
    await expect(page).toHaveURL(/\/owner/);

    // Click logout
    await page.click('button[title="Logout"]');
    await expect(page).toHaveURL(/\/login/);

    // Try navigating back to /owner -> should redirect to /login
    await page.goto('/owner');
    await expect(page).toHaveURL(/\/login/);
  });

  test('6. Protected routes redirect unauthenticated users', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/owner');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/player');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/coach');
    await expect(page).toHaveURL(/\/login/);
  });

  test('7. Role isolation: Player is redirected away from /owner', async ({ page }) => {
    const rand = Math.floor(10000000 + Math.random() * 80000000);
    const playerPhone = `94${rand}`;
    const playerPassword = 'PlayerPassword123!';

    // Register as Player
    await page.goto('/login');
    await page.click('button:has-text("Create account")');
    await page.click('button:has-text("Player")');

    await page.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Isolation Player ' + rand);
    await page.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', playerPhone);
    await page.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', playerPassword);
    await page.click('button:has-text("Complete Registration")');

    await expect(page).toHaveURL(/\/player/);

    // Attempt navigating to /owner -> should redirect away from /owner
    await page.goto('/owner');
    await expect(page).not.toHaveURL(/\/owner/);
  });
});
