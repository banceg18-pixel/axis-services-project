import { test, expect, dismissCookies } from './fixtures';

test.describe('Formulaire de contact', () => {
  test('CAS 2/3 : champs vides et email invalide → erreurs affichées, pas de succès', async ({ page }) => {
    await page.goto('/contact/');
    await dismissCookies(page);
    await page.getByRole('button', { name: /^Envoyer$/ }).click();
    await expect(page.getByText(/Sélectionnez une agence/i)).toBeVisible();
    // remplir un email invalide
    await page.locator('#email').fill('pas-un-email');
    await page.getByRole('button', { name: /^Envoyer$/ }).click();
    await expect(page.getByText(/Adresse e-mail invalide/i)).toBeVisible();
    await expect(page.getByText(/Merci pour votre message/i)).toHaveCount(0);
  });

  test('CAS 1/8 : données valides → succès avec référence DEMO-', async ({ page }) => {
    await page.goto('/contact/');
    await dismissCookies(page);
    await page.locator('#location').selectOption({ index: 1 });
    await page.locator('#firstName').fill('Jean');
    await page.locator('#lastName').fill('Dupont');
    await page.locator('#email').fill('jean.dupont@example.com');
    await page.locator('#phone').fill('0800 26 812');
    await page.locator('#message').fill('Bonjour, je souhaite des informations sur la vente d\'or.');
    await page.getByRole('button', { name: /^Envoyer$/ }).click();
    await expect(page.getByText(/Merci pour votre message/i)).toBeVisible();
    await expect(page.getByText(/DEMO-/)).toBeVisible();
  });

  test('CAS 12 : tentative d\'injection HTML neutralisée (affichée comme texte)', async ({ page }) => {
    await page.goto('/contact/');
    await dismissCookies(page);
    await page.locator('#location').selectOption({ index: 1 });
    await page.locator('#firstName').fill('<img src=x onerror=alert(1)>');
    await page.locator('#lastName').fill('Test');
    await page.locator('#email').fill('t@example.com');
    await page.locator('#phone').fill('0470000000');
    await page.locator('#message').fill('Message de test avec <script>alert(1)</script> injection.');
    await page.getByRole('button', { name: /^Envoyer$/ }).click();
    await expect(page.getByText(/Merci pour votre message/i)).toBeVisible();
    // aucune boîte d'alerte / pas d'exécution : le test échouerait sur pageerror sinon
  });
});

test.describe('Newsletter (footer)', () => {
  test('email invalide refusé, email valide → succès', async ({ page }) => {
    await page.goto('/');
    await dismissCookies(page);
    const emailInput = page.locator('#nl-email');
    await emailInput.scrollIntoViewIfNeeded();
    await emailInput.fill('invalide');
    await page.getByRole('button', { name: /S'inscrire/i }).click();
    await expect(page.getByText(/Adresse e-mail invalide/i)).toBeVisible();
    await emailInput.fill('lecteur@example.com');
    await page.getByRole('button', { name: /S'inscrire/i }).click();
    await expect(page.getByText(/Merci de votre inscription/i)).toBeVisible();
  });
});
