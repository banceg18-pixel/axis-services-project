// Utilise le test de base (sans pré-consentement) pour tester la bannière elle-même.
import { test, expect } from '@playwright/test';

test('bannière cookies : refuser, puis persistance du choix', async ({ page }) => {
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: /cookies/i });
  await expect(banner).toBeVisible();
  await page.getByRole('button', { name: /refuser tout/i }).click();
  await expect(banner).toBeHidden();
  // persiste après rechargement
  await page.reload();
  await expect(page.getByRole('dialog', { name: /cookies/i })).toHaveCount(0);
});

test('bannière cookies : accepter tout la masque', async ({ page, context }) => {
  await context.clearCookies();
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: /cookies/i });
  await expect(banner).toBeVisible();
  await page.getByRole('button', { name: /accepter tout/i }).click();
  await expect(banner).toBeHidden();
});
