import { test, expect, assertClean, dismissCookies } from './fixtures';

test('workflow rendez-vous : parcours complet du début à la confirmation', async ({ page, clean }) => {
  await page.goto('/planifiez-votre-rendez-vous/');
  await dismissCookies(page);

  // Étape 1 — service + lieu + créneau
  await page.getByText('Je souhaite vendre quelque chose').click();
  await page.locator('#bureau').selectOption({ index: 1 });
  // la date se remplit après sélection du bureau
  await expect(page.locator('#date')).toBeEnabled();
  await page.locator('#date').selectOption({ index: 1 });
  await expect(page.locator('#time')).toBeEnabled();
  await page.locator('#time').selectOption({ index: 1 });
  await page.getByRole('button', { name: /Continuer/i }).click();

  // Étape 2 — coordonnées
  await expect(page.getByText('Coordonnées')).toBeVisible();
  await page.getByText('Madame', { exact: true }).click();
  await page.locator('#firstName').fill('Marie');
  await page.locator('#lastName').fill('Martin');
  await page.locator('#email').fill('marie.martin@example.com');
  await page.locator('#phone').fill('0470 12 34 56');
  await page.getByRole('button', { name: /Confirmer le rendez-vous/i }).click();

  // Étape 3 — confirmation
  await expect(page.getByText(/rendez-vous est confirmé/i)).toBeVisible();
  await expect(page.getByText(/DEMO-/)).toBeVisible();
  assertClean(clean);
});

test('workflow rendez-vous : impossible d\'avancer sans compléter l\'étape 1', async ({ page }) => {
  await page.goto('/planifiez-votre-rendez-vous/');
  await dismissCookies(page);
  await page.getByRole('button', { name: /Continuer/i }).click();
  // reste à l'étape 1 : messages d'erreur, pas d'étape « Coordonnées »
  await expect(page.getByText(/Sélectionnez un service/i)).toBeVisible();
  await expect(page.locator('#firstName')).toHaveCount(0);
});

test('workflow rendez-vous : préremplissage du bureau via ?bureau=', async ({ page }) => {
  await page.goto('/planifiez-votre-rendez-vous/?bureau=aarschot');
  await dismissCookies(page);
  await expect(page.locator('#bureau')).toHaveValue('aarschot');
});
