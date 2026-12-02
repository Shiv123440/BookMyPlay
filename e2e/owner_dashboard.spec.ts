import { test, expect } from '@playwright/test';

test.describe('Turf Owner Dashboard & Booking Management Workflow', () => {
  test('Complete Owner & Player End-to-End Workflow', async ({ browser }) => {
    // Unique credentials per test invocation
    const rand = Math.floor(10000000 + Math.random() * 80000000);
    const ownerPhone = `96${rand}`;
    const ownerPassword = 'OwnerPass123!';
    const playerPhone = `97${rand}`;
    const playerPassword = 'PlayerPass123!';
    const turfName = `Grand Champions Arena #${rand.toString().slice(-4)}`;

    // Context 1: Turf Owner
    const ownerContext = await browser.newContext();
    const ownerPage = await ownerContext.newPage();

    // 1. Register Owner
    await ownerPage.goto('/login');
    await ownerPage.click('button:has-text("Create account")');
    await ownerPage.click('button:has-text("Turf Owner")');
    await ownerPage.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Karan Turf Owner');
    await ownerPage.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', ownerPhone);
    await ownerPage.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', ownerPassword);
    await ownerPage.click('button:has-text("Complete Registration")');
    await expect(ownerPage).toHaveURL(/\/owner/);

    // 2. Add New Turf
    await ownerPage.click('a:has-text("Add New Turf"), a:has-text("Add Turf")');
    await expect(ownerPage).toHaveURL(/\/owner\/turfs\/new/);

    await ownerPage.fill('input[placeholder="e.g. Raipur Super Turf Arena"]', turfName);
    await ownerPage.fill('input[placeholder="e.g. Plot 12, VIP Road, Near Magneto Mall"]', 'VIP Road, Sector 8');
    await ownerPage.fill('input[value="Raipur"]', 'Raipur');
    await ownerPage.fill('input[type="number"]', '800');

    // Ensure photo preview is loaded
    await expect(ownerPage.locator('img[alt="Photo 1"]')).toBeVisible();

    // Submit turf listing
    await ownerPage.click('button:has-text("Publish Turf Listing")');
    await expect(ownerPage).toHaveURL(/\/owner/);

    // Verify turf is listed under "My Listed Facilities"
    await expect(ownerPage.locator(`text=${turfName}`)).toBeVisible();
    await expect(ownerPage.locator('text=₹800/hr')).toBeVisible();
    await expect(ownerPage.getByText('ACTIVE', { exact: true })).toBeVisible();

    // Context 2: Player Discovery & Booking
    const playerContext = await browser.newContext();
    const playerPage = await playerContext.newPage();

    // 3. Register Player
    await playerPage.goto('/login');
    await playerPage.click('button:has-text("Create account")');
    await playerPage.click('button:has-text("Player")');
    await playerPage.fill('input[placeholder="Enter your full name"], input[placeholder="e.g. Aman Sharma"]', 'Rohan Player');
    await playerPage.fill('input[placeholder="Enter mobile number"], input[placeholder="9876543210"]', playerPhone);
    await playerPage.fill('input[placeholder="Create a password"], input[placeholder="••••••••"]', playerPassword);
    await playerPage.click('button:has-text("Complete Registration")');
    await expect(playerPage).toHaveURL(/\/player/);

    // 4. Discover newly created turf
    const turfCard = playerPage.locator(`a:has-text("${turfName}")`);
    await expect(turfCard).toBeVisible();
    await turfCard.click();
    await expect(playerPage).toHaveURL(/\/player\/turfs\/trf_/);

    // 5. Select Tomorrow's date
    await playerPage.click('button:has-text("Tomorrow")');

    // 6. Select 18:00 - 19:00 slot
    const slotBtn = playerPage.locator('button:has-text("18:00 - 19:00")');
    await expect(slotBtn).toBeVisible();
    await slotBtn.click();

    // 7. Submit Booking Request
    await playerPage.click('button:has-text("Request Booking Slot")');

    // Should redirect to My Bookings with success notification
    await expect(playerPage).toHaveURL(/\/player\/bookings/);
    await expect(playerPage.locator('article span:has-text("Pending")')).toBeVisible();
    await expect(playerPage.locator(`text=${turfName}`)).toBeVisible();
    await expect(playerPage.getByText('₹800', { exact: true })).toBeVisible();

    // 8. Owner switches to Booking Requests
    await ownerPage.goto('/owner/requests');
    await expect(ownerPage.locator(`text=${turfName}`)).toBeVisible();
    await expect(ownerPage.locator('text=Rohan Player')).toBeVisible();
    await expect(ownerPage.locator('text=18:00 - 19:00')).toBeVisible();
    await expect(ownerPage.locator('button:has-text("Accept")')).toBeVisible();

    // 9. Owner accepts request
    const acceptResponsePromise = ownerPage.waitForResponse(
      (res) => res.url().includes('/api/bookings') && res.status() === 200
    );
    await ownerPage.click('button:has-text("Accept")');
    await acceptResponsePromise;
    await expect(ownerPage.locator('span:has-text("ACCEPTED")')).toBeVisible();

    // 10. Player navigates to /player/bookings and verifies status is "Accepted" under Upcoming
    await playerPage.goto('/player/bookings');
    await expect(playerPage.locator('article span:has-text("Accepted")')).toBeVisible();

    // 11. Check that the 18:00 - 19:00 slot is now disabled / marked Booked
    await playerPage.goto(`/player`);
    await playerPage.click(`a:has-text("${turfName}")`);
    await playerPage.click('button:has-text("Tomorrow")');
    const bookedSlot = playerPage.locator('button:has-text("18:00 - 19:00")');
    await expect(bookedSlot).toBeDisabled();
    await expect(bookedSlot).toContainText('Booked');

    await ownerContext.close();
    await playerContext.close();
  });
});
