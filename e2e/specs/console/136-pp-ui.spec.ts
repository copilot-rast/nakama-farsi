import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const POPUP = 'e2e' + k + 'popup';
const MAP = 'e2e' + k + 'map';
const PAGE = 'e2e' + k + 'page';
const ICON = 'e2e' + k + 'icon';
const GARAGE = 'e2e' + k + 'garage';
const CARD = 'e2e' + k + 'gcard';
const CARD_GUID = 'e2eguid' + k + 'gcard';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [POPUP, MAP, PAGE, ICON, GARAGE, CARD];

test.describe.configure({ mode: 'serial' });

const T = 'Assets/Common/Config/UI Toolkit';
const items = () => [
  { assetId: POPUP, type: 'GeneralPopupConfig', name: 'GeneralPopupConfig_E2E_' + k, folder: T, data: { missionQuestionFormat: 'شروع شود؟', okButtonLabel: 'تایید', messageAutoScrollSpeed: 32 } },
  { assetId: PAGE, type: 'MapPageCard', name: 'MapPageCard_E2E_' + k, folder: 'Assets/UI/Cards', data: { levelMarkers: [{ name: 'Chapter 1', levelIndex: 0, position: { x: 3900, y: 0, z: 6900 } }], filterButtonNames: ['map-filter-all-button'] } },
  { assetId: MAP, type: 'MapReferenceConfig', name: 'MapConfig_E2E_' + k, folder: T, data: { mapPageCard: ref(PAGE), mapUiSoundVolume: 0.7, mapPanXOffsetRange: { x: -5000, y: 5000 }, futureMap: 3 } },
  { assetId: ICON, type: 'MapItemIconPreset', name: 'MapIconConfig_E2E_' + k, folder: 'Assets/Common/Config/MapIconPreset', data: { itemType: 6, iconSize: { x: 110, y: 110 } } },
  { assetId: CARD, sourceGuid: CARD_GUID, type: 'GarageCard', name: 'GarageCard_E2E_' + k, folder: 'Assets/Common/Config/CarGalleryGarage', data: { consumptionEmergencyThreshold: 10 } },
  { assetId: GARAGE, type: 'GarageReferenceConfig', name: 'GarageConfig_E2E_' + k, folder: T, data: { speedMax: 300, garageStatValuePulseHoldMilliseconds: 144, garageCard: { $object: CARD_GUID + ':11400000', path: 'Assets/Common/Config/CarGalleryGarage/GarageCard_E2E.asset' } } },
];

async function unityPush(list: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items: list }) });
  const data = await r.json();
  expect(r.status, JSON.stringify(data).slice(0, 300)).toBe(200);
  return data;
}

const dataOf = (a: string) => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id=${q(a)}`));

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
  const key = await base.post('/devkit/api-keys', { name: 'e2e ui ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush(items());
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

test('the screens list flags a popup question without a name slot and the fix saves', async ({ page }) => {
  const el = await openPage(page, '#/pp/ui', 'ui');
  const row = el.locator(`[data-pu-open="${POPUP}"]`).locator('xpath=ancestor::tr');
  await expect(row.locator('[data-pu-problems]')).toHaveAttribute('data-pu-problems', 'format');
  const it = await openPage(page, '#/pp/ui-item?id=' + POPUP, 'ui-item');
  const q = it.locator('textarea[data-pg-path="missionQuestionFormat"], input[data-pg-path="missionQuestionFormat"]').first();
  await q.fill('مأموریت «{0}» را شروع می‌کنید؟');
  await q.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(POPUP).missionQuestionFormat).toBe('مأموریت «{0}» را شروع می‌کنید؟');
  const again = await openPage(page, '#/pp/ui-item?id=' + POPUP, 'ui-item');
  await expect(again.locator('[data-pu-problems]')).toHaveCount(0);
});

test('the map page card shows where it is used and map edits keep unknown fields', async ({ page }) => {
  const list = await openPage(page, '#/pp/ui-map', 'ui-map');
  await expect(list.locator(`[data-pu-open="${PAGE}"]`).locator('xpath=ancestor::tr')).toContainText('۱ نشان فصل');
  await expect(list.locator(`[data-pu-open="${ICON}"]`).locator('xpath=ancestor::tr')).toContainText('دشمن');
  const pg = await openPage(page, '#/pp/ui-item?id=' + PAGE, 'ui-item');
  await expect(pg.locator('.pu-uses a')).toHaveText('MapConfig_E2E_' + k);
  const map = await openPage(page, '#/pp/ui-item?id=' + MAP, 'ui-item');
  const vol = map.locator('input[data-pg-path="mapUiSoundVolume"]');
  await vol.fill('0.4');
  await vol.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(MAP).mapUiSoundVolume).toBe(0.4);
  expect(dataOf(MAP).futureMap).toBe(3);
});

test('an old Unity file link to the garage card shows as a link and still saves', async ({ page }) => {
  const el = await openPage(page, '#/pp/ui-item?id=' + GARAGE, 'ui-item');
  const f = el.locator('[data-pg-field="garageCard"]');
  await expect(f.locator('select option:checked')).toHaveText('GarageCard_E2E_' + k);
  await expect(f.locator('a.gc-ref-open')).toHaveAttribute('href', '#/pp/core-item?id=' + encodeURIComponent(CARD));
  const sp = el.locator('input[data-pg-path="speedMax"]');
  await sp.fill('320');
  await sp.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(GARAGE).speedMax).toBe(320);
  expect(dataOf(GARAGE).garageCard).toEqual({ $object: CARD_GUID + ':11400000', path: 'Assets/Common/Config/CarGalleryGarage/GarageCard_E2E.asset' });
  await f.locator('a.gc-ref-open').click();
  await expect(page.locator('[data-pp-page="core-item"] .gc-title')).toContainText('GarageCard_E2E_' + k);
});

test('the user interface pages sit in game assets', async ({ page }) => {
  const el = await openPage(page, '#/pp/ui-garage', 'ui-garage');
  await expect(el.locator(`[data-pu-open="${GARAGE}"]`)).toBeVisible();
  await expect.poll(async () => (await page.locator('.pl-crumbs').locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(['دارایی‌های بازی', 'رابط کاربری', 'گاراژ']);
});

test('the user interface pages fit a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, name] of [['#/pp/ui', 'ui'], ['#/pp/ui-map', 'ui-map'], ['#/pp/ui-item?id=' + PAGE, 'ui-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
});
