import { expect, test } from '@playwright/test';

test.describe('Navigation Portal', () => {
  test('searches the homepage with multilingual aliases', async ({ page }) => {
    await page.goto('/en/');

    const search = page.locator('[data-search-input]');
    await search.fill('visual studio code');

    const visibleCards = await page.locator('[data-search-item]:not([hidden])').evaluateAll((nodes) =>
      nodes.map((node) => ({
        kind: node.getAttribute('data-kind'),
        siteId: node.getAttribute('data-site-id'),
      })),
    );

    expect(visibleCards.length).toBeGreaterThan(0);
    expect(new Set(visibleCards.map((card) => `${card.kind}:${card.siteId ?? ''}`))).toEqual(new Set(['site:vscode']));
  });

  test('switches language and preserves the active locale', async ({ page }) => {
    await page.goto('/');

    await page.locator('[data-locale-switch][data-locale="es"]').first().click();

    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('[data-search-input]')).toHaveAttribute('placeholder', /Buscar/);
    await expect(page.locator('body')).toContainText('Descubre herramientas globales más rápido');
    expect(await page.evaluate(() => window.localStorage.getItem('navigation-portal:locale'))).toBe('"es"');
  });

  test('stores favorites locally and shows them on the favorites page', async ({ page }) => {
    await page.goto('/en/');

    const chatgptCard = page.locator('[data-site-id="chatgpt"]').first();
    await expect(chatgptCard).toBeVisible();
    await chatgptCard.getByRole('button', { name: /Save ChatGPT/ }).click();

    await expect(page.locator('[data-favorite-count]')).toHaveText('1');
    await expect(chatgptCard.getByRole('button', { name: /Saved ChatGPT/ })).toBeVisible();

    await page.goto('/en/favorites/');

    await expect(page.locator('[data-favorite-count]')).toHaveText('1');
    await expect(page.locator('[data-favorites-empty]')).toBeHidden();
    await expect(page.locator('[data-favorite-target="chatgpt"]')).toBeVisible();
  });
});
