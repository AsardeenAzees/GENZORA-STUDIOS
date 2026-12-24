import { test, expect, type Locator } from '@playwright/test';

async function center(el: Locator) {
  await el.evaluate((node) => node.scrollIntoView({ behavior: 'instant', block: 'center' }));
}

test('headings keep one readable name, prints scrub and the focal plane supports keyboard and drag', async ({
  page,
}) => {
  await page.goto('/');
  // Wait for the initial observer callback before scrolling past the hero in WebKit.
  await expect(page.locator('.hero')).toHaveAttribute('data-in-view', '');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const heading = page.getByRole('heading', { name: 'Selected Frames.' });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeInViewport();
  await expect(heading).toHaveAttribute('data-entered', '');
  await expect(heading.locator('.type-word').first()).toHaveCSS('animation-name', /pull-print/);
  const first = page.locator('.selected .frame').first();
  await center(first);
  const print = first.locator('.print');
  await expect(first).toHaveAttribute('data-in-view', '');
  const before = await print.evaluate((el) => getComputedStyle(el).transform);
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: 'instant' }));
  await expect.poll(() => print.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);
  const deck = page.locator('#focal-plane');
  await center(deck);
  const focus = deck.getByRole('slider');
  await expect(focus).toHaveAttribute('aria-valuetext', 'The last set');
  const side = deck.locator('.negative').nth(2);
  await expect
    .poll(() => side.evaluate((el) => getComputedStyle(el).transform))
    .toContain('matrix3d');
  await focus.press('ArrowRight');
  await expect(focus).toHaveAttribute('aria-valuetext', 'Holi in Kolkata');
  await expect(deck.locator('.readout a:visible')).toHaveAttribute('href', '/portfolio/culture/');
  const rect = (await deck.locator('.rig').boundingBox())!;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(rect.x + rect.width * 0.1, y);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.85, y, { steps: 6 });
  await page.mouse.up();
  await expect(deck).not.toHaveAttribute('data-drag', '');
  await expect(focus).toHaveAttribute('aria-valuetext', 'The last set');
  await expect(deck.locator('.negative.current')).toHaveCount(1);
});

test('touch alternatives, service previews, print rotation and booking', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  try {
    await page.goto('/');
    const stack = page.locator('.finder .stack');
    await page.locator('[data-mood="soft"]').tap();
    await expect(stack).not.toHaveAttribute('aria-busy', 'true');
    await page.locator('[data-turn="1"]').tap();
    await expect(page.locator('.finder .turn')).toContainText('02');
    await page.getByRole('button', { name: 'Next print', exact: true }).tap();
    await expect(page.locator('.readout h3:visible')).toHaveText('Holi in Kolkata');
    await page.getByRole('button', { name: 'Next collection' }).tap();
    await expect(page.locator('.transport [role=status]')).toContainText('2 /');
    await page.locator('#value-r').check();
    await expect(page.locator('#meaning-r')).toBeVisible();
    await expect(page.locator('#meaning-z')).toBeHidden();
    await page.locator('.faq summary').first().tap();
    await expect(page.locator('.faq details[open] p')).toBeVisible();
    for (const id of ['graduation', 'nature', 'culture']) {
      await page.locator('.capture [data-service="' + id + '"]').tap();
      const preview = page.locator('.capture .covers');
      await expect(preview).not.toHaveAttribute('aria-busy', 'true');
      await center(preview);
      await expect
        .poll(() =>
          preview.locator('img:visible').evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      await expect(page.locator('.capture .ask:visible')).toHaveAttribute(
        'href',
        '/contact/?service=' + id,
      );
    }
    await page.locator('.capture .ask:visible').tap();
    await expect(page.locator('#service')).toHaveValue('culture');
  } finally {
    await page.close();
  }
});

test('the exhibition still has photography, captions and direct links without scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/');
    await expect(page.locator('.optical .current img')).toBeVisible();
    await expect(page.locator('.optical .dial')).toBeHidden();
    await expect(page.locator('.optical .readout a:visible')).toHaveAttribute(
      'href',
      '/portfolio/sports/',
    );
    await expect(page.locator('.capture [data-service="weddings"]')).toHaveAttribute(
      'href',
      '/services/weddings/',
    );
    await expect(page.locator('[data-toggle-motion]:visible')).toHaveCount(0);
  } finally {
    await page.close();
  }
});
