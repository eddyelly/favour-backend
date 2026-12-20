import { expect, test } from '@playwright/test';

const staff = {
  firstName: 'Grace', lastName: 'Mrema', email: 'grace@example.test',
  roles: ['SCHOOL_ADMIN'], mustChangePassword: false,
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('favour_school_active_section', 'all'));
});

test('returns to the requested workspace after staff sign-in', async ({ page }) => {
  let signedIn = false;
  await page.route('**/api/v1/auth/**', (route) => {
    if (route.request().url().endsWith('/login')) signedIn = true;
    return route.fulfill({ status: signedIn ? 200 : 401, json: signedIn ? { user: staff } : { error: { message: 'Authentication required' } } });
  });
  await page.goto('/finance/billing');
  await expect(page).toHaveURL(/\/login\?next=%2Ffinance%2Fbilling$/);
  await page.getByLabel('Work email').fill(staff.email);
  await page.getByLabel('Password', { exact: true }).fill('staff-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/finance\/billing$/);
});

test('preserves navigation through browser history and refresh', async ({ page }) => {
  await page.route('**/api/v1/auth/me', (route) => route.fulfill({ json: { user: staff } }));
  await page.goto('/finance/billing');
  await page.getByRole('button', { name: 'Students', exact: true }).first().click();
  await expect(page).toHaveURL(/\/students$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/finance\/billing$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/students$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Student records', exact: true })).toBeVisible();
});

test('requires a password change before returning to the requested page', async ({ page }) => {
  await page.route('**/api/v1/auth/me', (route) => route.fulfill({ json: { user: { ...staff, mustChangePassword: true } } }));
  await page.route('**/api/v1/auth/change-password', (route) => route.fulfill({ json: {} }));
  await page.goto('/finance/billing');
  await expect(page).toHaveURL(/\/change-password\?next=%2Ffinance%2Fbilling$/);
  await page.getByLabel('New password', { exact: true }).fill('a-secure-new-password');
  await page.getByLabel('Confirm new password').fill('a-secure-new-password');
  await page.getByRole('button', { name: 'Set secure password' }).click();
  await expect(page).toHaveURL(/\/finance\/billing$/);
});
