import { test, expect } from '@playwright/test';

test('S02, cambios de definición y periodo inválido', async ({ page }) => {
  await page.goto('/');
  const compare = page.getByRole('button', { name: 'Comparar' });
  await expect(compare).toBeDisabled();
  await page.getByRole('button', { name: 'Usar demostración' }).click();
  await expect(page.getByLabel('Fecha de corte')).toHaveValue('2026-12-10');
  const definition = page.getByRole('group', { name: 'Definición B' });
  await expect(definition.getByLabel('Fecha de inclusión')).toHaveValue('fulfilled_on');
  await compare.click();
  const result = page.getByRole('region', { name: 'Comparación vigente' });
  await expect(result.getByText('120', { exact: true })).toBeVisible();
  await expect(result.getByText('103', { exact: true })).toBeVisible();
  await expect(result.getByText('-17', { exact: true })).toBeVisible();

  await definition.getByLabel('Nombre').fill('Entregados');
  await expect(result).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Vuelve a comparar');
  await definition.getByLabel('Devoluciones').selectOption('include');
  await definition.getByLabel('Atribución').selectOption('fulfillment_store_id');
  await page.getByLabel('Hasta').fill('2026-10-01');
  await expect(compare).toBeDisabled();
  await expect(page.getByLabel('Errores de configuración')).toContainText('El inicio');
  await page.getByLabel('Hasta').fill('2026-11-30');
  await compare.click();
  await expect(result).toContainText('Entregados');
  await expect(result.getByText('115', { exact: true })).toBeVisible();
});

test('archivo local válido y sustitución por un CSV inválido', async ({ page }) => {
  const unexpectedRequests: string[] = [];
  page.on('request', request => {
    if (request.method() !== 'GET' || new URL(request.url()).origin !== 'http://localhost:4173') {
      unexpectedRequests.push(request.url());
    }
  });
  await page.goto('/');
  const input = page.getByLabel('Archivo CSV');
  await input.setInputFiles('docs/datos/ejemplos/validos/minimo.csv');
  const compare = page.getByRole('button', { name: 'Comparar' });
  await expect(compare).toBeDisabled();
  await page.getByLabel('Fecha de corte').fill('2026-12-10');
  await page.getByLabel('Desde').fill('2026-11-01');
  await page.getByLabel('Hasta').fill('2026-11-30');
  await compare.click();
  const result = page.getByRole('region', { name: 'Comparación vigente' });
  await expect(result).toContainText('Diferencia');
  await input.setInputFiles('docs/datos/ejemplos/invalidos/duplicate-id.csv');
  await expect(result).toHaveCount(0);
  await compare.click();
  await expect(page.getByRole('alert')).toContainText('VAL-003 · Registro 2 · Línea 3 · order_id');
  await expect(result).toHaveCount(0);
  expect(unexpectedRequests).toEqual([]);
});
