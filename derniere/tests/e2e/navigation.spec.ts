import { test, expect, dismissCookies } from './fixtures';

test('navigation : le logo ramène à l\'accueil', async ({ page }) => {
  await page.goto('/contact/');
  await dismissCookies(page);
  await page.getByRole('link', { name: /accueil/i }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('navigation desktop OU mobile vers « Vendre »', async ({ page }, testInfo) => {
  await page.goto('/');
  await dismissCookies(page);
  const width = page.viewportSize()?.width ?? 1280;

  if (width >= 1024) {
    // Méga-menu desktop : ouvrir « Vendre » et cliquer un sous-lien
    const vendreBtn = page.getByRole('button', { name: /^Vendre/ });
    await vendreBtn.click();
    const sub = page.getByRole('link', { name: 'Bijoux en or', exact: true }).first();
    await expect(sub).toBeVisible();
    await sub.click();
    await expect(page).toHaveURL(/\/vendre\/or\/bijoux\//);
  } else {
    // Drawer mobile : ouvrir le hamburger, déplier « Vendre »
    await page.getByRole('button', { name: /ouvrir le menu/i }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toBeVisible();
    const vendreAcc = drawer.getByRole('button', { name: /^Vendre/ });
    await expect(vendreAcc).toBeVisible();
    await vendreAcc.click();
    const sub = drawer.getByRole('link', { name: 'Bijoux en or', exact: true }).first();
    await expect(sub).toBeVisible(); // attend l'expansion de l'accordéon
    await sub.click();
    await expect(page).toHaveURL(/\/vendre\/or\/bijoux\//);
  }
});

test('menu mobile : verrouille le défilement puis se ferme via Échap', async ({ page }) => {
  await page.goto('/');
  await dismissCookies(page);
  const width = page.viewportSize()?.width ?? 1280;
  test.skip(width >= 1024, 'Test spécifique mobile/tablette');

  await page.getByRole('button', { name: /ouvrir le menu/i }).click();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  const overflow = await page.evaluate(() => document.body.style.overflow);
  expect(overflow).toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
  const overflowAfter = await page.evaluate(() => document.body.style.overflow);
  expect(overflowAfter).not.toBe('hidden');
});
