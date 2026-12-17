import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { collections } from '../../src/config/collections';
import { services, isVisibleService } from '../../src/config/services';
import manifest from '../../src/config/photos.json' with { type: 'json' };

const paths = [
  '/',
  '/portfolio/',
  '/services/',
  '/contact/',
  '/about/',
  '/privacy/',
  '/credits/',
  ...collections
    .filter((c) => manifest.some((p) => p.published && p.collection === c.slug))
    .map((c) => '/portfolio/' + c.slug + '/'),
  ...services.filter(isVisibleService).map((s) => '/services/' + s.slug + '/'),
];
test('all published routes, unique SEO and custom 404', async ({ request }) => {
  const titles = new Set<string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    const title = html.match(/<title>(.+?)<\/title>/)?.[1] || '';
    expect(title).toContain('Genzora Studios');
    titles.add(title);
    expect(html).toContain('name="description"');
    expect(html).toContain('name="robots" content="noindex,nofollow"');
  }
  expect(titles.size).toEqual(paths.length);
  const missing = await request.get('/services/not-a-shoot/');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Out of');
});
test('home identity, slideshow, navigation and reduced motion', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8 }));
  await page.goto('/');
  await expect(page.locator('.brand svg').first()).toHaveAccessibleName('Genzora Studios');
  await expect(page.locator('.sequence .iris')).toHaveCSS('animation-name', 'lens');
  await page.locator('.hero .next').click();
  await expect(page.locator('.now')).toHaveText('02');
  await page.locator('.thumbs button').last().click();
  await expect(page.locator('.thumbs button').last()).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.sequence .iris')).toHaveCSS('animation-name', 'none');
  await page.locator('#navigation').getByText('About').click();
  await expect(page).toHaveURL(/about\//);
  await page.locator('.site-head .brand').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-intro', '');
  await expect(page.locator('audio')).toHaveCount(0);
  await expect(page.locator('footer a[href=""]')).toHaveCount(0);
});
test('select, retain, clear and hand off a mood', async ({ page }) => {
  await page.goto('/#find-your-frame');
  await page.locator('[data-mood="soft"]').click();
  await expect(page.locator('.results article:visible h3')).toHaveText('Soft & Dreamy');
  await page.getByText('Book this style').filter({ visible: true }).click();
  await expect(page.locator('#mood')).toHaveValue('soft');
  await page.goto('/#find-your-frame');
  await expect(page.locator('[data-mood="soft"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.clear').click();
  expect(await page.evaluate(() => sessionStorage.getItem('genzora-mood'))).toBeNull();
});
test('intersect filters, history and keyboard viewer with focus restoration', async ({ page }) => {
  await page.goto('/portfolio/?mood=invalid');
  const frames = page.locator('.frame:visible');
  const count = await frames.count();
  await page.locator('[name=service]').selectOption('weddings');
  await page.locator('[name=occasion]').selectOption('Wedding');
  await page.locator('[name=mood]').selectOption('flash');
  await expect(page.locator('.empty')).toBeVisible();
  await page.goBack();
  await expect(frames.first()).toBeVisible();
  await page.locator('.reset').click();
  await expect(frames).toHaveCount(count);
  for (let i = 0; i < 2; i++) {
    await frames.first().press('Enter');
    const viewer = page.getByRole('dialog');
    await expect(viewer).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('.count')).toContainText('2 /');
    await page.keyboard.press('ArrowLeft');
    await viewer.locator('.zoom').click();
    await expect(viewer.locator('.zoom')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(viewer).not.toBeVisible();
    await expect(frames.first()).toBeFocused();
  }
});
test('deep link and sharing fallback', async ({ page }) => {
  await page.addInitScript(() => {
    for (const k of ['share', 'clipboard']) Object.defineProperty(navigator, k, { value: undefined });
  });
  await page.goto('/portfolio/weddings/');
  await page.getByText('Share collection').click();
  await expect(page.locator('.share [role=status]')).toContainText('/portfolio/weddings/');
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByText('Portfolio').click();
  await expect(page).toHaveURL(/portfolio\/$/);
});
test('touch navigation, swipe and close', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  await page.locator('#navigation a[href="/portfolio/"]').tap();
  await page.locator('.frame').first().tap();
  await expect(page.locator('dialog')).toBeVisible();
  await page.locator('.viewport').evaluate((el) => {
    for (const [name, x] of [
      ['touchstart', 260],
      ['touchend', 55],
    ] as const) {
      const event = new Event(name, { bubbles: true });
      Object.assign(event, {
        touches: [{ clientX: x, clientY: 200 }],
        changedTouches: [{ clientX: x, clientY: 200 }],
      });
      el.dispatchEvent(event);
    }
  });
  await expect(page.locator('dialog .count')).toContainText('2 /');
  await page.locator('.exit').tap();
  await expect(page.locator('dialog')).not.toBeVisible();
  await page.close();
});
test('handles unavailable images and rapid input', async ({ page }) => {
  await page.route('**/images/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('.slide.active .failed')).toBeVisible();
  await page.locator('.hero .next').evaluate((btn) => {
    for (let i = 0; i < 12; i++) (btn as HTMLButtonElement).click();
  });
  await expect(page.locator('.thumbs [aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('h1')).toBeVisible();
});
test('music enhancement needs user action and survives playback failure', async ({ page }) => {
  // Exercise the shipped controller without enabling an unlicensed recording or contacting a host.
  await page.route('**/privacy/', async route => {
    const response = await route.fetch();
    const fixture = '<div id="sound"><audio data-file="/audio/mock.mp3" preload="none"></audio>' +
      '<button id="play">Play music</button><button id="mute" hidden>Mute</button><span></span></div>';
    const html = await response.text();
    await route.fulfill({ response, body: html.replace('</footer>', fixture + '</footer>') });
  });
  await page.route('**/audio/mock.mp3', route => route.abort());
  await page.addInitScript(() => {
    let paused = true;
    Object.defineProperty(HTMLMediaElement.prototype, 'paused', { get: () => paused });
    HTMLMediaElement.prototype.play = async function () {
      if (this.dataset.blocked) throw new Error('Playback unavailable');
      paused = false;
    };
    HTMLMediaElement.prototype.pause = function () {
      paused = true;
      this.dispatchEvent(new Event('pause'));
    };
  });
  await page.goto('/privacy/');
  const audio = page.locator('#sound audio');
  expect(await audio.getAttribute('src')).toBeNull();
  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveText('Pause music');
  await page.locator('#mute').click();
  await expect(audio).toHaveJSProperty('muted', true);
  await page.locator('#play').click();
  await audio.evaluate(el => el.setAttribute('data-blocked', 'true'));
  await page.locator('#play').click();
  await expect(page.locator('#sound span')).toHaveText('Music unavailable.');
});
test('core content and direct image links without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.locator('#navigation a[href="/portfolio/"]').click();
  await expect(page.locator('.frame').first()).toHaveAttribute('href', /webp$/);
  await page.close();
});
test('filtered portfolio transfers the selected style, category and occasion', async ({ page }) => {
  await page.goto('/portfolio/?service=weddings&occasion=Wedding&mood=warm');
  await page.getByText('Inquire about this selection').click();
  await expect(page.locator('#service')).toHaveValue('weddings');
  await expect(page.locator('#mood')).toHaveValue('warm');
  await expect(page.locator('#occasion')).toHaveValue('Wedding');
});
test('a slow full image keeps controls and announces loading', async ({ page }) => {
  await page.goto('/portfolio/');
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {release=resolve});
  await page.route('**/*.webp', async (route) => {
    await ready;
    await route.continue();
  });
  const first = page.locator('.frame').first();
  await first.click();
  try {
    await expect(page.locator('.bad')).toHaveText('Loading photograph…');
    await expect(page.locator('dialog .exit')).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator('.viewport img')).toBeVisible();
  await page.keyboard.press('Escape');
  await first.click();
  await expect(page.locator('.viewport img')).toBeVisible();
});
test('responsive widths and landscape', async ({ page }) => {
  test.setTimeout(210000);
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    for (const path of [
      '/',
      '/portfolio/',
      '/portfolio/weddings/',
      '/about/',
      '/services/',
      '/contact/',
      '/credits/',
      '/privacy/',
    ]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' ' + width,
      ).toBeLessThanOrEqual(width);
    }
  }
});
test('axe on primary pages and open viewer', async ({ page }) => {
  test.setTimeout(210000);
  for (const path of [
    '/',
    '/portfolio/',
    '/portfolio/weddings/',
    '/services/',
    '/services/weddings/',
    '/contact/',
    '/about/',
    '/privacy/',
    '/credits/',
    '/missing/',
    '/portfolio/nature/',
  ]) {
    await page.goto(path);
    if (path === '/portfolio/nature/') await page.locator('.frame').first().click();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [v.id, v.nodes.slice(0, 2).map((n) => n.target)]),
        path,
      )
      .toEqual([]);
  }
});
