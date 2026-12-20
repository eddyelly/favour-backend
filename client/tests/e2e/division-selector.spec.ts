import { expect, test } from '@playwright/test';

test('requires staff sign-in before showing school data', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Favour Schools' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sign in to your workspace' })).toBeVisible();
  await expect(page.getByLabel('School code')).toHaveValue('FAVOUR');
  await expect(page.getByLabel('Work email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pre-Primary' })).toHaveCount(0);
});
