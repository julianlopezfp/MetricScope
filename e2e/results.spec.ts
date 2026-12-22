import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

async function scenario(page: Page, id: string) {
  const dir = 'docs/datos/escenarios/' + id + '/base/';
  const config = JSON.parse(readFileSync(dir + 'configuracion.json', 'utf8'));
  await page.goto('/');
  await page.getByLabel('Archivo CSV').setInputFiles(dir + 'pedidos.csv');
  await page.getByLabel('Fecha de corte').fill(config.cutoff);
  await page.getByLabel('Desde').fill(config.period.start);
  await page.getByLabel('Hasta').fill(config.period.end);
  for (const side of ['A', 'B']) {
    const rule = config.definitions[side];
    const fields = page.getByRole('group', { name: 'Definición ' + side });
    await fields.getByLabel('Fecha de inclusión').selectOption(rule.date_field);
    await fields.getByLabel('Devoluciones').selectOption(rule.returns);
    await fields.getByLabel('Atribución').selectOption(rule.attribution);
  }
  await page.getByRole('button', { name: 'Comparar' }).click();
  await expect(page.getByRole('heading', { name: 'Comparación vigente' })).toBeVisible();
}

test('S02 con teclado a 320 px: motivos, evidencia y paginación', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Usar demostración' })).toBeVisible();
  const key = (name: string) => page.keyboard.press(name);
  await key('Tab');
  await key('Tab');
  await expect(page.getByText('Usar demostración')).toBeFocused();
  await key('Enter');
  const compare = page.getByRole('button', { name: 'Comparar' });
  for (let i = 0; i < 30 && !await compare.evaluate(el => el === document.activeElement); i++) await key('Tab');
  await expect(compare).toBeFocused();
  await key('Enter');
  await expect(page.getByText('Comparación vigente')).toBeFocused();
  await key('Tab');
  await key('Enter');
  await expect(page.getByText(/[a-f0-9]{64}/)).toBeVisible();
  await key('Tab');
  const table = page.getByRole('region', { name: 'Motivos' });
  await expect(table).toBeFocused();
  await key('ArrowRight');
  await expect.poll(() => table.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await key('Tab');
  await expect(page.getByRole('button', { name: /Salida · Fecha/ })).toBeFocused();
  await key('Tab');
  await key('Enter');
  await expect(page.getByText('Pedidos · Salida · Devolución')).toBeFocused();
  const orders = page.locator('.order');
  await expect(orders).toHaveCount(12);
  await key('Tab');
  await key('Tab');
  await key('Enter');
  await expect(orders.first()).toContainText('S02-104');
  await expect(orders.first().getByText(/Devolución 2026-11-03/)).toBeVisible();
  await expect(orders.first().getByText('Cumple política de devolución: no')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await key('Shift+Tab');
  await key('Enter');
  await expect(orders).toHaveCount(50);
  await page.getByText('Siguiente').click();
  await expect(orders.first()).toContainText('S02-051');
  await page.getByText('Siguiente').click();
  await expect(orders).toHaveCount(20);
  await page.getByRole('button', { name: /Salida · Fecha/ }).click();
  await expect(orders).toHaveCount(5);
  await expect(orders.first()).toContainText('S02-116');
});

test('S04 y S05: motivo combinado y saldo compensado', async ({ page }) => {
  await scenario(page, 'S04');
  const motives = page.getByRole('table', { name: 'Motivos' });
  await expect(motives.locator('tbody tr')).toHaveCount(1);
  await expect(motives).toContainText('Fecha y devolución');
  await scenario(page, 'S05');
  await expect(page.locator('.totals dd').last()).toHaveText('0');
  await expect(page.getByText(/Entradas 1 · Salidas 1/)).toBeVisible();
  for (const [direction, id] of [['Entrada', '001'], ['Salida', '002']]) {
    await motives.getByRole('button', { name: new RegExp(direction) }).click();
    await expect(page.locator('.order')).toHaveCount(1);
    await expect(page.locator('.order')).toContainText('S05-' + id);
  }
});

test('S06 y S09: traslados sin entradas y tienda ausente', async ({ page }) => {
  await scenario(page, 'S06');
  await expect(page.getByText('Entradas 0 · Salidas 0 · Traslados 1')).toBeVisible();
  const categories = page.getByRole('table', { name: 'Totales por categoría' });
  await expect(categories.locator('tbody tr')).toHaveText(['Canal: online10-1', 'Tienda: A01+1', 'Total110']);
  await page.getByRole('button', { name: /Canal: online → Tienda: A/ }).click();
  await expect(page.locator('.order summary')).toContainText('S06-001');
  await scenario(page, 'S09');
  await expect(categories).toContainText('Sin tienda de recogida');
});

test('S01, S10 y S13: igualdad, cero y exclusiones distintas', async ({ page }) => {
  await scenario(page, 'S01');
  await expect(page.getByText(/No hay diferencias/)).toBeVisible();
  await scenario(page, 'S10');
  await expect(page.getByText(/Ningún pedido cumple/)).toBeVisible();
  await expect(page.locator('.order summary').filter({ hasText: 'Ninguna' })).toHaveCount(2);
  await scenario(page, 'S13');
  await page.locator('.order summary').click();
  const sides = page.locator('.order .definitions > div');
  await expect(sides.first()).toContainText('Fecha en periodo: no');
  await expect(sides.last()).toContainText('Cumple política de devolución: no');
});
