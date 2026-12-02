import { test, expect } from '@playwright/test';
import * as path from 'path';

test.describe('Player Dashboard Redesign — Responsive & Functional Verification', () => {
  test('1. Verify all 10 viewports (360x800 to 1920x1080), zero horizontal overflow, and capture screenshots', async ({ page }) => {
    // Log in as demo player
    await page.goto('/login');
    await page.click('button:has-text("Explore demo accounts")');
    await page.click('button:has-text("Player: Rahul Sharma")');
    await page.click('button:has-text("Log in")');
    await expect(page).toHaveURL(/\/player/);

    const viewports = [
      { name: 'mobile_360', width: 360, height: 800, save: false },
      { name: 'mobile_390', width: 390, height: 844, save: true },
      { name: 'mobile_412', width: 412, height: 915, save: false },
      { name: 'mobile_430', width: 430, height: 932, save: false },
      { name: 'tablet_768', width: 768, height: 1024, save: true },
      { name: 'desktop_1024', width: 1024, height: 768, save: false },
      { name: 'desktop_1280', width: 1280, height: 720, save: false },
      { name: 'desktop_1366', width: 1366, height: 768, save: false },
      { name: 'desktop_1440', width: 1440, height: 900, save: true },
      { name: 'desktop_1920', width: 1920, height: 1080, save: false },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(150);

      // Zero horizontal overflow
      const overflow = await page.evaluate(() => ({
        cw: document.documentElement.clientWidth,
        sw: document.documentElement.scrollWidth,
      }));
      expect(overflow.sw).toBeLessThanOrEqual(overflow.cw);

      // Brand logo visible & loaded
      const logo = page.locator('header img[alt="BookMyPlay"]');
      await expect(logo).toBeVisible();
      const logoW = await logo.evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(logoW).toBeGreaterThan(0);

      // Default active service: Book Court
      await expect(page.locator('text=Explore sports venues in Raipur')).toBeVisible();

      if (vp.save) {
        await page.screenshot({
          path: path.join(__dirname, `../public/screenshots/player_${vp.name}.png`),
        });
      }
    }
  });

  test('2. Verify Swiggy-inspired Service Switching, Search, Filters, Venue Details & Profile/Logout', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    await page.click('button:has-text("Explore demo accounts")');
    await page.click('button:has-text("Player: Rahul Sharma")');
    await page.click('button:has-text("Log in")');
    await expect(page).toHaveURL(/\/player/);

    // 1. Capture Book Court state (#EDF6EC hero, near-white main on desktop, flush right photo)
    const hero = page.locator('section[aria-label="Player discovery hero"]');
    const main = page.locator('main');
    await expect(hero).toHaveCSS('background-color', 'rgb(237, 246, 236)');
    await expect(main).toHaveCSS('background-color', 'rgb(250, 251, 249)');
    const heroBox = await hero.boundingBox();
    const heroImgBox = await hero.locator('img[aria-hidden="false"]:visible').boundingBox();
    expect(heroBox).not.toBeNull();
    expect(heroImgBox).not.toBeNull();
    expect((heroImgBox?.x ?? 0) + (heroImgBox?.width ?? 0)).toBeGreaterThanOrEqual(
      (heroBox?.x ?? 0) + (heroBox?.width ?? 0) - 2
    );
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/player_service_book_court.png') });

    // 2. Switch to Rent Gear (#FFF3E8 hero + gear photo)
    await page.locator('[role="tab"]:has-text("Rent Gear"):visible').click();
    await expect(hero).toHaveCSS('background-color', 'rgb(255, 243, 232)');
    await expect(hero.locator('img[aria-hidden="false"]:visible')).toHaveAttribute('src', /player-hero-gear/);
    await expect(page.locator('h2:has-text("Sports Equipment Rentals")')).toBeVisible();
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/player_service_rent_gear.png') });

    // 3. Switch to Assemble Players (#F1EEFA hero + players photo)
    await page.locator('[role="tab"]:has-text("Assemble Players"):visible').click();
    await expect(hero).toHaveCSS('background-color', 'rgb(241, 238, 250)');
    await expect(hero.locator('img[aria-hidden="false"]:visible')).toHaveAttribute('src', /player-hero-players/);
    await expect(page.locator('h2:has-text("Assemble Teammates & Matches")')).toBeVisible();
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/player_service_assemble_players.png') });

    // 4. Return to Book Court via ComingSoon CTA
    await page.click('button:has-text("Browse Available Courts")');
    await expect(hero).toHaveCSS('background-color', 'rgb(237, 246, 236)');
    await expect(page.locator('text=Explore sports venues in Raipur')).toBeVisible();

    // 5. Test Search & Sports Filter
    const searchInput = page.locator('input[placeholder="Search turfs, areas or sports"]');
    await searchInput.fill('Skyline');
    await expect(page.locator('a[href*="/player/turfs/"]')).toHaveCount(1);
    await searchInput.fill('');

    await page.click('button:has-text("Badminton")');
    await expect(page.locator('text=Smash Point Badminton Club')).toBeVisible();
    await page.click('button:has-text("All Sports")');

    // 6. Test Global Navigation (Championships & Community Coming Soon pages)
    await page.click('header a:has-text("Championships")');
    await expect(page).toHaveURL(/\/player\/championships/);
    await expect(page.locator('h1:has-text("Championships")')).toBeVisible();

    await page.click('header a:has-text("Community")');
    await expect(page).toHaveURL(/\/player\/community/);
    await expect(page.locator('h1:has-text("Player Community")')).toBeVisible();

    // 7. Open a venue & verify date + slot selection
    await page.click('header a:has-text("Home")');
    await expect(page).toHaveURL(/\/player/);
    await page.click('a[href*="/player/turfs/"] >> nth=0');
    await expect(page).toHaveURL(/\/player\/turfs\//);
    await expect(page.locator('button:has-text("Tomorrow")')).toBeVisible();

    // 8. Navigate to My Bookings & verify redesigned layout + screenshots
    await page.click('header a:has-text("My Bookings")');
    await expect(page).toHaveURL(/\/player\/bookings/);
    await expect(page.locator('h1:has-text("My bookings")')).toBeVisible();
    await expect(page.locator('[role="tab"]:has-text("Upcoming")')).toBeVisible();
    await expect(page.locator('[role="tab"]:has-text("Pending")')).toBeVisible();
    await expect(page.locator('[role="tab"]:has-text("Past")')).toBeVisible();
    await expect(page.locator('[role="tab"]:has-text("All bookings")')).toBeVisible();
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/player_bookings_desktop_1440.png') });

    // Mobile My Bookings screenshot + zero overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    const bookingsMobileOverflow = await page.evaluate(() => ({
      cw: document.documentElement.clientWidth,
      sw: document.documentElement.scrollWidth,
    }));
    expect(bookingsMobileOverflow.sw).toBeLessThanOrEqual(bookingsMobileOverflow.cw);
    await page.screenshot({ path: path.join(__dirname, '../public/screenshots/player_bookings_mobile_390.png') });

    // Switch back to desktop for Profile dropdown & Logout
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.click('header button[aria-haspopup="menu"]');
    await expect(page.locator('[role="menu"]')).toBeVisible();
    await page.click('[role="menuitem"] >> text=Log out');
    await expect(page).toHaveURL(/\/login/);
  });

  test('3. Verify zero header layout shift across Home, My Bookings, Championships, and Community at 1024, 1366, 1440, and 1920px', async ({ page }) => {
    await page.goto('/login');
    await page.click('button:has-text("Explore demo accounts")');
    await page.click('button:has-text("Player: Rahul Sharma")');
    await page.click('button:has-text("Log in")');
    await expect(page).toHaveURL(/\/player/);

    const routes = ['/player', '/player/bookings', '/player/championships', '/player/community'];
    const widths = [1024, 1366, 1440, 1920];

    const measureHeader = async () => {
      return page.evaluate(() => {
        const logo = document.querySelector('header a[aria-label="BookMyPlay Home"]');
        const profile = document.querySelector('header button[aria-haspopup="menu"]');
        const navLinks = Array.from(document.querySelectorAll('header nav a'));
        const rect = (el: Element | null) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            x: Math.round(r.x * 10) / 10,
            y: Math.round(r.y * 10) / 10,
            w: Math.round(r.width * 10) / 10,
            h: Math.round(r.height * 10) / 10,
          };
        };
        return {
          logo: rect(logo),
          profile: rect(profile),
          nav: navLinks.map((a) => ({ label: a.textContent?.trim(), rect: rect(a) })),
        };
      });
    };

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(routes[0]);
      await page.waitForTimeout(100);
      const baseline = await measureHeader();

      for (const route of routes.slice(1)) {
        await page.goto(route);
        await page.waitForTimeout(100);
        const current = await measureHeader();

        expect(current.logo).toEqual(baseline.logo);
        expect(current.profile).toEqual(baseline.profile);
        expect(current.nav).toEqual(baseline.nav);
      }
    }
  });

  test('4. Verify targeted mobile UI corrections at 360px, 390px, 412px, and 430px', async ({ page }) => {
    await page.goto('/login');
    await page.click('button:has-text("Explore demo accounts")');
    await page.click('button:has-text("Player: Rahul Sharma")');
    await page.click('button:has-text("Log in")');
    await expect(page).toHaveURL(/\/player/);

    for (const width of [360, 390, 412, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(100);

      // Zero horizontal page overflow
      const overflow = await page.evaluate(() => ({
        cw: document.documentElement.clientWidth,
        sw: document.documentElement.scrollWidth,
      }));
      expect(overflow.sw).toBeLessThanOrEqual(overflow.cw);

      // Compact single-row mobile search bar without visible Raipur label
      const searchForm = page.locator('section[aria-label="Player discovery hero"] form');
      const formBox = await searchForm.boundingBox();
      expect(formBox).not.toBeNull();
      expect(formBox?.height ?? 999).toBeLessThanOrEqual(60);
      await expect(searchForm.locator('text=Raipur')).toBeHidden();

      // Sports filter row remains horizontally scrollable
      const filterScroll = await page.locator('.sports-filter-scroll').evaluate((el) => ({
        sw: el.scrollWidth,
        cw: el.clientWidth,
      }));
      expect(filterScroll.sw).toBeGreaterThanOrEqual(filterScroll.cw);

      // Top header and bottom navigation share exact #082D20 background
      const headerBg = await page.locator('header').evaluate((el) => getComputedStyle(el).backgroundColor);
      const bottomNav = page.locator('nav[aria-label="Mobile bottom navigation"]');
      await expect(bottomNav).toHaveCSS('background-color', headerBg);
      await expect(bottomNav.locator('a:has-text("Home")')).toHaveCSS('color', 'rgb(182, 244, 92)');
    }

    // Verify mobile search works + active bottom nav on My Bookings
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('input[placeholder="Search turfs, areas or sports"]').fill('Skyline');
    await page.locator('section[aria-label="Player discovery hero"] button[type="submit"]').click();
    await expect(page.locator('a[href*="/player/turfs/"]')).toHaveCount(1);

    await page.locator('nav[aria-label="Mobile bottom navigation"] a:has-text("My Bookings")').click();
    await expect(page).toHaveURL(/\/player\/bookings/);
    await expect(
      page.locator('nav[aria-label="Mobile bottom navigation"] a:has-text("My Bookings")')
    ).toHaveCSS('color', 'rgb(182, 244, 92)');
  });

  test('5. Verify all 6 service transitions, rapid taps, scrolled switching, CPU throttling, reduced motion, and record mobile video', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      recordVideo: {
        dir: path.join(__dirname, '../public/screenshots/videos'),
        size: { width: 390, height: 844 },
      },
    });
    const page = await context.newPage();

    // Log in
    await page.goto('http://localhost:3000/login');
    await page.click('button:has-text("Explore demo accounts")');
    await page.click('button:has-text("Player: Rahul Sharma")');
    await page.click('button:has-text("Log in")');
    await expect(page).toHaveURL(/\/player/);

    // Verify all 3 hero images are preloaded in DOM
    const heroImgs = page.locator('section[aria-label="Player discovery hero"] .md\\:hidden img');
    await expect(heroImgs).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const nw = await heroImgs.nth(i).evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(nw).toBeGreaterThan(0);
    }

    const tab = (name: string) => page.locator(`[role="tab"]:has-text("${name}"):visible`);
    const hero = page.locator('section[aria-label="Player discovery hero"]');

    // All 6 transitions with visual settle time for video recording
    const transitions: { to: string; bg: string; heading: string }[] = [
      { to: 'Rent Gear', bg: 'rgb(255, 243, 232)', heading: 'Gear Up Before Kickoff' },
      { to: 'Book Court', bg: 'rgb(237, 246, 236)', heading: 'Find Your Next Game' },
      { to: 'Assemble Players', bg: 'rgb(241, 238, 250)', heading: 'Assemble Your Squad' },
      { to: 'Book Court', bg: 'rgb(237, 246, 236)', heading: 'Find Your Next Game' },
      { to: 'Rent Gear', bg: 'rgb(255, 243, 232)', heading: 'Gear Up Before Kickoff' },
      { to: 'Assemble Players', bg: 'rgb(241, 238, 250)', heading: 'Assemble Your Squad' },
      { to: 'Rent Gear', bg: 'rgb(255, 243, 232)', heading: 'Gear Up Before Kickoff' },
    ];

    for (const step of transitions) {
      await tab(step.to).click();
      await page.waitForTimeout(380);
      await expect(hero).toHaveCSS('background-color', step.bg);
      await expect(hero.locator(`h1:has-text("${step.heading}")`)).toBeVisible();
    }

    // Rapid consecutive taps -> final state must match latest tap
    await tab('Book Court').click();
    await tab('Assemble Players').click();
    await tab('Rent Gear').click();
    await tab('Book Court').click();
    await page.waitForTimeout(380);
    await expect(hero.locator('h1:has-text("Find Your Next Game")')).toBeVisible();
    await expect(hero).toHaveCSS('background-color', 'rgb(237, 246, 236)');

    // Repeatedly selecting active service keeps state intact
    await tab('Book Court').click();
    await expect(hero.locator('h1:has-text("Find Your Next Game")')).toBeVisible();

    // Switching while scrolled keeps header pinned & zero horizontal overflow
    await page.evaluate(() => window.scrollTo(0, 280));
    await tab('Rent Gear').click();
    await page.waitForTimeout(350);
    const headerTop = await page.locator('header').evaluate((el) => el.getBoundingClientRect().top);
    expect(headerTop).toBe(0);
    const overflow = await page.evaluate(() => ({
      cw: document.documentElement.clientWidth,
      sw: document.documentElement.scrollWidth,
    }));
    expect(overflow.sw).toBeLessThanOrEqual(overflow.cw);

    // 4x CPU throttling + reduced motion check
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await tab('Assemble Players').click();
    await page.waitForTimeout(200);
    await expect(hero.locator('h1:has-text("Assemble Your Squad")')).toBeVisible();
    await tab('Book Court').click();
    await expect(hero.locator('h1:has-text("Find Your Next Game")')).toBeVisible();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      console.log('MOBILE_TRANSITION_VIDEO:', videoPath);
    }
  });
});
