import { test, expect } from '@playwright/test';
import { serviceById, services } from '../../src/config/services';
import { moods } from '../../src/config/moods';

test('a ceremony and style transfer from the service page and can be changed', async ({ page }) => {
  const wedding = serviceById('weddings');
  test.skip(!wedding, 'Weddings are not open for inquiry');
  const occasion =
    wedding!.occasions.find((value) => value === 'Poruwa ceremony') || wedding!.occasions[0];
  const mood = wedding!.moods[0];
  await page.goto('/services/');
  for (const item of services.filter((service) => !serviceById(service.id))) {
    await expect(page.locator('main a[href="/services/' + item.id + '/"]')).toHaveCount(0);
  }
  await page.locator('main a[href="/services/weddings/"]').first().click();
  await expect(page.locator('h1')).toHaveText(wedding!.name);
  await page.locator('#occasion').selectOption(occasion);
  await page.locator('#mood').selectOption(mood);
  await page.getByRole('button', { name: 'Start an inquiry' }).click();
  await expect(page.locator('#inquiry')).toBeVisible();
  await expect(page.locator('#service')).toHaveValue('weddings');
  await expect(page.locator('#occasion')).toHaveValue(occasion);
  await expect(page.locator('#mood')).toHaveValue(mood);
  await expect(page.locator('#requirements')).toBeVisible();
  await page.locator('#occasion').selectOption('other');
  await expect(page.locator('#custom')).toBeVisible();
  await page.locator('#service').selectOption('undecided');
  await expect(page.locator('#requirements')).toBeHidden();
  await expect(page.locator('#custom')).toBeHidden();
  await page.locator('#mood').selectOption('');
  await page.goto('/contact/');
  await expect(page.locator('#inquiry')).toBeVisible();
  await expect(page.locator('#service')).toHaveValue('');
  await expect(page.locator('#mood')).toHaveValue('');
});

test('invalid inputs are announced, custom requests copy locally, and no personal data is persisted', async ({
  page,
}) => {
  test.skip(!serviceById('custom'), 'Custom requests are hidden');
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (message: string) => {
          document.body.dataset.clipboard = message;
        },
      },
    });
  });
  await page.goto('/contact/?service=custom&mood=' + moods[0].id);
  const copy = page.getByRole('button', { name: 'Copy inquiry message' });
  await copy.click();
  await expect(page.locator('#name')).toBeFocused();
  await expect(page.locator('#custom')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#name').fill('PrivateContactTest');
  await page.locator('#custom').fill('Dawn & dusk');
  await page.locator('#date').fill('2000-01-01');
  await copy.click();
  await expect(page.locator('#date-error')).toContainText('today');
  await page.locator('#date').fill('');
  await page.locator('summary').filter({ hasText: 'More details' }).click();
  await page.locator('#budget').fill('LKR');
  await page.locator('#notes').fill('A+B, #1?');
  await copy.click();
  await expect(page.locator('#form-status')).toContainText('Inquiry copied');
  const message = await page.locator('body').getAttribute('data-clipboard');
  for (const snippet of [
    'Dawn & dusk',
    'PrivateContactTest',
    moods[0].name,
    'LKR',
    'A+B, #1?',
    'Not decided yet',
  ]) {
    expect(message).toContain(snippet);
  }
  expect(
    await page.evaluate(() => JSON.stringify([sessionStorage, localStorage, location.href])),
  ).not.toContain('PrivateContactTest');
});

test('invalid deep links fall back to an empty selection and a denied clipboard leaves a selectable draft', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto('/contact/?service=unknown&mood=unknown&occasion=%3Cscript%3E');
  await expect(page.locator('#inquiry')).toBeVisible();
  await expect(page.locator('#service')).toHaveValue('');
  await expect(page.locator('#mood')).toHaveValue('');
  await expect(page.locator('#occasion')).toBeHidden();
  await page.locator('#name').fill('Ada');
  await page.locator('#service').selectOption('undecided');
  await page.getByRole('button', { name: 'Copy inquiry message' }).click();
  await expect(page.locator('#draft')).toBeFocused();
  await expect(page.locator('#draft')).toHaveValue(/Name: Ada/);
  await page.locator('#location').fill('Courtyard');
  await expect(page.locator('#draft')).toBeHidden();
});

test('WhatsApp prepares a draft without sending or claiming a booking', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('#inquiry')).toBeVisible();
  await page.locator('#name').fill('A & B');
  await page.locator('#service').selectOption('undecided');
  await page.evaluate(() => {
    // Exercise enabled behavior even in preview. Never open an external service.
    const form = document.querySelector<HTMLFormElement>('#inquiry')!;
    form.dataset.whatsapp = '+1 202 555 0111';
    if (!form.querySelector('[value="whatsapp"]')) {
      const button = document.createElement('button');
      button.textContent = 'Continue to WhatsApp';
      button.value = 'whatsapp';
      form.append(button);
    }
    window.open = (url) => {
      document.body.dataset.opened = String(url);
      return null;
    };
  });
  await page.getByRole('button', { name: 'Continue to WhatsApp' }).click();
  const url = new URL((await page.locator('body').getAttribute('data-opened'))!);
  expect(url.origin).toBe('https://wa.me');
  expect(url.pathname).toBe('/12025550111');
  expect(url.searchParams.get('text')).toContain('Name: A & B');
  await expect(page.locator('#form-status')).toContainText('before sending');
});
