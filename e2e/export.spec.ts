import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const base = 'docs/datos/escenarios/S02/base/';
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

async function download(page: Page, format: 'csv' | 'json') {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: format === 'csv' ? /completo CSV/ : /comparación JSON/ }).click();
  const file = await event;
  expect(file.suggestedFilename()).toBe(format === 'csv' ? 'metricscope-detail.csv' : 'metricscope-comparison.json');
  return readFileSync(await file.path());
}

test('S02: descargas completas, huellas, repetición e invalidación', async ({ page }) => {
  await page.goto('/');
  const buttons = page.getByRole('button', { name: /Descargar/ });
  await expect(buttons).toHaveCount(0);
  await page.getByText('Usar demostración').click();
  await page.getByLabel('Archivo CSV').setInputFiles(base + 'pedidos.csv');
  await page.getByText('Comparar', { exact: true }).click();
  await page.getByRole('button', { name: /Salida · Devolución/ }).click();
  await expect(page.locator('.order')).toHaveCount(12);
  const csv = await download(page, 'csv');
  const json = await download(page, 'json');
  const data = JSON.parse(json.toString());
  const original = readFileSync(base + 'pedidos.csv');
  expect(data.source).toEqual({ name: 'pedidos.csv', size_bytes: original.length, sha256: hash(original) });
  expect(data.detail.sha256).toBe(hash(csv));
  expect(data.detail.row_count).toBe(120);
  expect(csv.toString().trimEnd().split('\n')).toHaveLength(121);
  const { status, ...summary } = JSON.parse(readFileSync(base + 'esperado-resumen.json', 'utf8'));
  expect(data.summary).toEqual(summary);
  await expect(page.locator('.totals dd')).toHaveText([summary.total_A, summary.total_B, summary.delta].map(String));
  if (process.env.CI || data.engine.commit) {
    expect(data.engine.commit).toBe(execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim());
  }
  await page.reload();
  await page.getByLabel('Archivo CSV').setInputFiles(base + 'pedidos.csv');
  const { cutoff, period, definitions } = data.configuration;
  await page.getByLabel('Fecha de corte').fill(cutoff);
  await page.getByLabel('Desde').fill(period.start);
  await page.getByLabel('Hasta').fill(period.end);
  for (const side of ['A', 'B']) {
    const fields = page.getByRole('group', { name: 'Definición ' + side });
    const rule = definitions[side];
    await fields.getByLabel('Nombre').fill(rule.name);
    await fields.getByLabel('Fecha de inclusión').selectOption(rule.date_field);
    await fields.getByLabel('Devoluciones').selectOption(rule.returns);
    await fields.getByLabel('Atribución').selectOption(rule.attribution);
  }
  await page.getByText('Comparar', { exact: true }).click();
  expect((await download(page, 'json')).equals(json)).toBe(true);
  expect((await download(page, 'csv')).equals(csv)).toBe(true);
  await page.getByLabel('Hasta').fill('2026-11-29');
  await expect(buttons).toHaveCount(0);
});

test('OP-006 permite reintentar sin repetir la comparación', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Usar demostración').click();
  await page.getByText('Comparar', { exact: true }).click();
  await expect(page.getByText('Comparación vigente')).toBeVisible();
  await page.evaluate(() => {
    const original = URL.createObjectURL;
    URL.createObjectURL = () => {
      URL.createObjectURL = original;
      throw new Error('test');
    };
  });
  await page.getByRole('button', { name: /comparación JSON/ }).click();
  await expect(page.getByRole('alert')).toContainText('OP-006');
  const data = JSON.parse((await download(page, 'json')).toString());
  expect(Object.keys(data.configuration)).toEqual(['cutoff', 'period', 'definitions']);
  await expect(page.getByRole('alert')).toHaveCount(0);
});
