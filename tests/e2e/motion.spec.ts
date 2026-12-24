import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });
// A thumbnail responds immediately, while the active full-size image waits for network and decode.
const decoded = { timeout: 15_000 };

async function home(page: Page, cores = 8) {
  await page.addInitScript((value) => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { value });
  }, cores);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero')).toHaveAttribute('data-in-view', '');
}

test('the iris turns and each recurring wordmark gesture reaches a distinct pose', async ({
  page,
}) => {
  await home(page);
  const logo = page.locator('.site-head .wordmark');
  const iris = logo.locator('.iris');
  await expect(iris).toHaveCSS('animation-play-state', 'running');
  const rotation = () => iris.evaluate((el) => getComputedStyle(el).transform);
  const first = await rotation();
  await expect.poll(rotation).not.toBe(first);

  // Scrub each real infinite animation to its accent, avoiding twelve seconds of wall-clock waits.
  const poses = await logo.evaluate((mark) => {
    const accents = {
      '.gen': 0.04,
      '.zeal': 0.09,
      '.iris circle': 0.16,
      '.rhythm': 0.21,
      '.art': 0.31,
    };
    return Object.entries(accents).map(([selector, fraction]) => {
      const el = mark.querySelector(selector)!;
      const animation = el.getAnimations()[0];
      const timing = animation.effect!.getComputedTiming();
      animation.pause();
      animation.currentTime = 0;
      const start = getComputedStyle(el).transform;
      animation.currentTime = Number(timing.duration) * fraction;
      const peak = getComputedStyle(el).transform;
      return { selector, moved: start !== peak, repeats: timing.iterations === Infinity };
    });
  });
  for (const pose of poses) {
    expect(pose.moved, pose.selector).toBe(true);
    expect(pose.repeats, pose.selector).toBe(true);
  }
});

test('the camera and light drift, the aperture opens and the finder tracks a pointer', async ({
  page,
}) => {
  await home(page);
  const hero = page.locator('.hero');
  const sample = () =>
    hero.evaluate((el) => [
      getComputedStyle(el.querySelector('.slide.active picture')!).transform,
      getComputedStyle(el.querySelector('.spill')!).opacity,
    ]);
  const initial = await sample();
  await expect
    .poll(async () => (await sample()).every((value, i) => value !== initial[i]))
    .toBe(true);

  // Sample the clip as the newly decoded frame becomes active, even on a busy CI worker.
  await hero.evaluate((el) => {
    const observer = new MutationObserver(() => {
      const next = el.querySelector('.slide.active.exposing');
      if (!next) return;
      el.dataset.sampledClip = getComputedStyle(next).clipPath;
      observer.disconnect();
    });
    observer.observe(el.querySelector('.stage')!, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  });
  await hero.locator('.next').press('Enter');
  await expect(hero).toHaveAttribute('data-sampled-clip', /^polygon\(/, decoded);
  await expect(hero.locator('.slide.active')).toHaveCSS('clip-path', 'none');
  await expect(hero.locator('.slide.active img')).toBeVisible();
  const finder = () => hero.locator('.gate').evaluate((el) => getComputedStyle(el).translate);
  const resting = await finder();
  await page.mouse.move(1140, 360);
  await expect.poll(finder).not.toBe(resting);
});

test('visibility, gallery and offscreen pauses leave the hero ready to resume', async ({
  page,
}) => {
  await home(page);
  const camera = page.locator('.hero .slide.active picture');
  const state = (value: string) => expect(camera).toHaveCSS('animation-play-state', value);
  await state('running');
  // Headless browser tabs may all be foreground tabs. Simulate the visibility API signal.
  const hidden = (value: boolean) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    }, value);
  await hidden(true);
  await state('paused');
  await hidden(false);
  await state('running');

  // Open the real viewer without scrolling the hero out of view first.
  await page
    .locator('#selected .frame')
    .first()
    .evaluate((link) => (link as HTMLElement).click());
  await expect(page.getByRole('dialog')).toBeVisible();
  await state('paused');
  await page.keyboard.press('Escape');
  await state('running');
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 2, behavior: 'instant' }));
  await expect(page.locator('.hero')).not.toHaveAttribute('data-in-view', '');
  await state('paused');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await state('running');
});

test('motion choice survives navigation and history while OS reduction takes priority', async ({
  page,
}) => {
  await home(page);
  const toggle = page.locator('.site-head [data-toggle-motion]');
  const iris = page.locator('.site-head .iris');
  await toggle.click();
  await expect(iris).toHaveCSS('animation-name', 'none');
  await page.locator('#navigation').getByText('About').click();
  await expect(page).toHaveURL(/about\//);
  await expect(toggle).toHaveAccessibleName(/expressive motion/i);
  await expect(iris).toHaveCSS('animation-name', 'none');
  await toggle.click();
  await expect(iris).toHaveCSS('animation-name', 'lens');
  await page.goBack();
  await expect(page.locator('.hero')).toHaveAttribute('data-in-view', '');
  await expect(iris).toHaveCSS('animation-play-state', 'running');
  await expect(iris).toHaveCSS('animation-name', 'lens');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(toggle).toHaveAttribute('aria-disabled', 'true');
  await expect(iris).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.hero .slide.active picture')).toHaveCSS('animation-name', 'none');
  await page.locator('.hero .next').click();
  await expect(page.locator('.hero .slide').nth(1)).toHaveClass(/active/, decoded);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(iris).toHaveCSS('animation-name', 'lens');
});

test('low-power mode keeps manual photography navigation without continuous camera motion', async ({
  page,
}) => {
  await home(page, 2);
  await expect(page.locator('html')).toHaveAttribute('data-lite', '');
  await expect(page.locator('.hero .slide.active picture')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.hero .spill')).toHaveCSS('animation-name', 'none');
  await page.locator('.thumbs button').first().press('ArrowRight');
  await expect(page.locator('.thumbs button').nth(1)).toBeFocused();
  await expect(page.locator('.hero .slide').nth(1)).toHaveClass(/active/, decoded);
  await expect(page.locator('.hero a[href="/contact/"]')).toBeVisible();
});
