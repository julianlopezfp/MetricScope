import { expect, test } from '@playwright/test';

test('S02 con exploración y exportación sin red, sin persistencia y con descargas locales', async ({ page, context }) => {
  await page.goto('/');
  await page.getByText('Usar demostración').click();
  const requests: string[] = [];
  page.on('request', request => {
    if (!request.url().startsWith('blob:')) requests.push(request.method() + ' ' + request.url());
  });
  // The worker is a separate static asset. Load it once before going offline.
  await page.getByText('Comparar', { exact: true }).click();
  await expect(page.getByText('Comparación vigente')).toBeVisible();
  expect(requests.every(url => /^GET http:\/\/localhost:4173\/assets\/comparison.worker-[\w-]+\.js$/.test(url))).toBe(true);
  await context.setOffline(true);
  await page.getByRole('button', { name: /Salida · Devolución/ }).click();
  await expect(page.locator('.order')).toHaveCount(12);
  for (const format of ['CSV', 'JSON']) {
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: new RegExp('Descargar.*' + format) }).click();
    expect(await (await event).failure()).toBeNull();
  }
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
  expect(await page.evaluate(() => indexedDB.databases())).toEqual([]);
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByText('Comparar', { exact: true })).toBeDisabled();
  await expect(page.getByText('Comparación vigente')).toHaveCount(0);
});

test('archivo vacío bloquea la comparación y permite volver a la demo', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Usar demostración').click();
  await page.getByLabel('Archivo CSV').setInputFiles({ name: 'empty.csv', mimeType: 'text/csv', buffer: Buffer.alloc(0) });
  await page.getByText('Comparar', { exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('CSV-001');
  await expect(page.getByRole('button', { name: /Descargar/ })).toHaveCount(0);
  await page.getByText('Usar demostración').click();
  await page.getByText('Comparar', { exact: true }).click();
  await expect(page.locator('.totals dd')).toHaveText(['120', '103', '-17']);
});
