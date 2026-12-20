import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const TABLE = '000e2e' + k + 'wtable';
const FX = '000e2e' + k + 'wfx';
const WX = 'e2e' + k + 'wtcard';
const GARAGE = 'e2e' + k + 'wtgarage';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const color = (r: number, g: number, b: number) => ({ r, g, b, a: 1 });
let apiKey = '';
let keyId = '';
const fixed = [TABLE, FX, WX, GARAGE];

test.describe.configure({ mode: 'serial' });

const look = (sky: number) => ({ lightColor: color(1, 0.9, 0.8), lightIntensity: 1.5, lightEulerAngles: { x: 30, y: 150, z: 0 }, cloudy: false, CarLight: false,
  ambientSkyColor: color(sky, sky, sky), ambientGroundColor: color(0.1, 0.1, 0.1), fogColor: color(0.8, 0.8, 0.8), fogDepth: { x: 300, y: 700 }, fogDisabled: false, lensFlareIntensity: 0.2, shadowStrength: 0.9, futureLook: 3 });
const slot = (type: string, weight: number, sky: number) => ({ type, weight, intro: 40, effectFadingTime: 30, duration: 120, look: look(sky), option: { effect: { intensity: 0, startDelay: 0, duration: 0, loop: true, lightingSupport: false } } });
const table = () => ({ assetId: TABLE, type: 'Modules.GamePlay.Weather.Config.WeatherCard', name: 'WeatherConfig', folder: 'Assets/Common/Config/Weather Card/Resources',
  data: { startingSeason: 'Spring', startingDayTime: 'Morning', garageWeather: ref(GARAGE), weathers: [
    { season: 'Spring', day: 'Night', slots: [slot('Clear', 0.6, 0.1), slot('Mist', 0.2, 0.3)] },
    { season: 'Summer', day: 'Noon', slots: [slot('Clear', 1, 0.7)] }] } });
const fx = () => ({ assetId: FX, type: 'Modules.GamePlay.Weather.Config.WeatherEffectCard', name: 'WeatherEffectConfig', folder: 'Assets/Common/Config/Weather Card/Resources',
  data: { effectPrefabs: [{ type: 'Rain', prefab: { $object: 'rain' + k + ':100', path: 'Assets/Weather/WeatherEffect_Rain.prefab' } }] } });
const card = (assetId: string, name: string, own: boolean) => ({ assetId, type: 'Modules.GamePlay.Weather.Config.WeatherConfigCard', name, folder: 'Assets/Common/Config/Weather Card/E2E',
  data: { season: 'Spring', day: 'Night', type: 'Clear', overrideCustomWeather: own, look: look(0.9), effect: { intensity: 0.5 }, intro: 40, effectFadingTime: 30 } });

async function unityPush(items: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items }) });
  const data = await r.json();
  expect(r.status, JSON.stringify(data).slice(0, 300)).toBe(200);
  return data;
}

const dataOf = (a: string) => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id=${q(a)}`));
const cellOf = (season: string, day: string) => dataOf(TABLE).weathers.find((c: any) => c.season === season && c.day === day);

async function openPage(page: Page, hash: string, name: string) {
  await page.goto(CONSOLE_URL + '/' + hash);
  const el = page.locator(`[data-pp-page="${name}"]`);
  await el.waitFor({ timeout: 20_000 });
  await expect(el.locator('.animate-pulse, .pg-skel')).toHaveCount(0, { timeout: 15_000 });
  return el;
}

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  trackAssets({ ids: fixed });
  const key = await base.post('/devkit/api-keys', { name: 'e2e weather table ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([card(WX, 'WeatherConfigCard_E2E_' + k, false), card(GARAGE, 'WeatherConfigCard_Garage_E2E_' + k, true), table(), fx()]);
});

test.afterAll(async () => {
  if (keyId) {
    await base.post('/devkit/api-keys/' + keyId + '/revoke', {});
    await base.del('/devkit/api-keys/' + keyId);
  }
  const list = fixed.map(q).join(',');
  sql(`DELETE FROM pp_garage_conflict WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_change WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_sync WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry_history WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry WHERE asset_id IN (${list})`);
});

test('the table flags a cell whose shares are not 100% and fixes it in one click', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-table', 'environment-table');
  await expect(el.locator('[data-pe-problem="weights"]')).toContainText('بهار، شب');
  await expect(el.locator('[data-pe-problem="prefab"]').first()).toBeVisible();
  const cell = el.locator('[data-pe-cell="Spring/Night"]');
  await expect(cell).toContainText('صاف ۶۰٪');
  await expect(cell.locator('.pe-cell-warn')).toBeVisible();
  await cell.click();
  await expect(page).toHaveURL(/cell=Spring%2FNight/);
  await expect(el.locator('[data-pe-sum]')).toHaveAttribute('data-pe-sum', '80');
  await el.locator('[data-pe-fix]').click();
  await expect(el.locator('[data-pe-sum]')).toHaveAttribute('data-pe-sum', '100');
  await expect(cell.locator('.pe-cell-warn')).toHaveCount(0);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => cellOf('Spring', 'Night').slots.map((s: any) => s.weight)).toEqual([0.75, 0.25]);
  expect(cellOf('Spring', 'Night').slots[0].look.futureLook).toBe(3);
});

test('a slot can change weather, share and sky colour, and a new weather can be added', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-table?cell=Spring/Night', 'environment-table');
  await el.locator('select[data-pg-path="slot-type-1"]').selectOption('Storm', { force: true });
  await el.locator('[data-pe-weight="1"]').fill('40');
  await el.locator('[data-pe-weight="0"]').fill('60');
  await el.locator('[data-pe-slot="0"] summary').click();
  await el.locator('[data-pe-slot="0"] input[type="color"][data-pg-path="look.ambientSkyColor"]').fill('#336699');
  await el.locator('[data-pe-add]').click();
  await expect(el.locator('[data-pe-slot]')).toHaveCount(3);
  await expect(el.locator('select[data-pg-path="slot-type-2"]')).toHaveValue('Rain');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => cellOf('Spring', 'Night').slots.length).toBe(3);
  const slots = cellOf('Spring', 'Night').slots;
  expect(slots.map((s: any) => s.type)).toEqual(['Clear', 'Storm', 'Rain']);
  expect(slots.map((s: any) => s.weight)).toEqual([0.6, 0.4, 0]);
  expect(slots[0].look.ambientSkyColor).toEqual({ r: 0.2, g: 0.4, b: 0.6, a: 1 });
});

test('an empty cell can be created', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-table?cell=Winter/Noon', 'environment-table');
  await expect(el.locator('[data-pe-cell="Winter/Noon"]')).toHaveClass(/pe-cell--none/);
  await el.locator('[data-pe-create]').click();
  await expect(el.locator('[data-pe-slot]')).toHaveCount(1);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => cellOf('Winter', 'Noon')?.slots?.[0]?.weight).toBe(1);
});

test('weather cards take their look from the table and the garage sky is named', async ({ page }) => {
  const list = await openPage(page, '#/pp/environment', 'environment');
  await expect(list.locator(`[data-pp-row="${WX}"]`)).toContainText('از جدول آب‌وهوا');
  await expect(list.locator(`[data-pp-row="${GARAGE}"]`)).toContainText('آسمان گاراژ');
  const item = await openPage(page, '#/pp/environment-item?id=' + WX, 'environment-item');
  const link = item.locator('[data-pe-tablelink]');
  await expect(link).toHaveAttribute('href', /cell=Spring%2FNight/);
  await link.click();
  await expect(page.locator('[data-pe-cell="Spring/Night"]')).toHaveAttribute('aria-pressed', 'true');
});

test('the effects tab shows prefabs and the ones that are missing', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-table?tab=effects', 'environment-table');
  await expect(el.locator('[data-pp-row="Rain"]')).toContainText('WeatherEffect_Rain.prefab');
  await expect(el.locator('[data-pe-noprefab="Snow"]')).toBeVisible();
});

test('the weather table fits a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/environment-table');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  for (const hash of ['#/pp/environment-table', '#/pp/environment-table?tab=start', '#/pp/environment-table?tab=effects', '#/pp/environment-table?tab=history']) {
    await openPage(page, hash, 'environment-table');
    await noHorizontalScroll(page);
  }
  const el = await openPage(page, '#/pp/environment-table?cell=Spring/Night', 'environment-table');
  await el.locator('[data-pe-slot="0"] summary').click();
  await noHorizontalScroll(page);
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
