import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const id = (s: string) => 'e2e' + k + '-' + s;
const CAR = 'E2eA' + k;
const CAR_B = 'E2eB' + k;
const ref = (assetId: string) => ({ $asset: assetId });
let apiKey = '';
let keyId = '';
let started = '';
let newPart = '';

test.describe.configure({ mode: 'serial' });

function fixture() {
  const part = (n: number, price: number) => ({
    assetId: id('engine-' + n), type: 'AssetData.Cards.AssetCard', name: 'Engine-' + n, folder: 'Assets/Common/Config/Asset/Vehicle_' + CAR + '/Engine', data: {
      id: id('engine-' + n), category: ref(id('cat')), title: 'Engine-Lvl:' + n, prices: price ? [{ currency: ref(id('coin')), amount: price }] : [],
      tags: [ref(id('tag-up')), ref(id('tag-engine'))], dependencyUses: n > 1 ? [{ otherAsset: ref(id('engine-' + (n - 1))), type: 'Prerequisite' }] : [],
      parameters: [{ parameter: ref(id('speed')), value: 5 * n }], health: 0, expire: 0,
    },
  });
  return [
    { assetId: id('coin'), type: 'AssetData.Cards.CurrencyCard', name: 'Currency_Coin', data: { id: id('coin'), key: 'coin' } },
    { assetId: id('cat'), type: 'AssetData.Cards.CategoryCard', name: 'Vehicle', data: { id: id('cat'), key: '' } },
    { assetId: id('tag-up'), type: 'AssetData.Cards.TagCard', name: 'Upgrade', data: { id: id('tag-up'), key: 'Upgrade' } },
    { assetId: id('tag-engine'), type: 'AssetData.Cards.TagCard', name: 'Engine', data: { id: id('tag-engine'), key: 'Engine' } },
    { assetId: id('speed'), type: 'AssetData.Cards.AssetParameterKeyCard', name: 'UpgradeSpeed', data: { id: id('speed'), key: 'UpgradeSpeed' } },
    part(1, 0), part(2, 45000),
    { assetId: id('coll-engine'), type: 'AssetData.Cards.AssetCollectionCard', name: 'AssetCollection_' + CAR + '_Upgrade_Engine', folder: 'Assets/Common/Config/AssetCollection/Vehicle_' + CAR,
      data: { id: id('coll-engine'), title: 'موتور', selectionType: 'Single', category: ref(id('cat')), items: [ref(id('engine-1')), ref(id('engine-2'))], tags: [ref(id('tag-up')), ref(id('tag-engine'))] } },
    { assetId: id('coll-active'), type: 'AssetData.Cards.AssetCollectionCard', name: 'AssetCollection_' + CAR + '_ActiveItems', data: { id: id('coll-active'), title: '', selectionType: 'Multiple', items: [ref(id('engine-1'))], tags: [] } },
    { assetId: id('coll-bought'), type: 'AssetData.Cards.AssetCollectionCard', name: 'AssetCollection_' + CAR + '_BoughtItems', data: { id: id('coll-bought'), title: '', selectionType: 'Multiple', items: [], tags: [] } },
    { assetId: id('camera'), type: 'Vehicles.Config.VehicleCameraSettings', name: 'VehicleCameraSettings_' + CAR, data: {
      follow: { bindingMode: 2, followOffset: { x: 0, y: 1.2, z: -4.8 }, lookDamping: { x: 0.5, y: 0.5 }, driftRotationAngle: 30, futureCam: 1 },
      tps: { bindingMode: 1, followOffset: { x: 2.5, y: 0, z: -3 } }, fps: { bindingMode: 1, followOffset: { x: 0, y: 0.6, z: 1.2 } }, reverseSpeedRatio: 0.7, landingMinSpeed: 2, landingMaxSpeed: 12 } },
    { assetId: id('perf'), type: 'VehiclePerformance', name: 'Perf_' + CAR, data: { maxSpeedKmh: 180, maxBrakeTorque: 40000, steerSpeed: 10 } },
    { assetId: id('settings'), type: 'Vehicles.Config.VehicleSettings', name: 'Settings_' + CAR, data: { '<CarName>k__BackingField': CAR, '<CarClassType>k__BackingField': 'SUV', '<PerformanceConfig>k__BackingField': ref(id('perf')), cameraSettings: ref(id('camera')),
      '<EcsVehiclePrefab>k__BackingField': { $object: 'abc' + k + ':1', path: 'Assets/E2E/' + CAR + '.prefab' } } },
    { assetId: id('service'), type: 'Vehicles.Service.VehicleServiceCard', name: 'Service_' + CAR, data: { garageMultiplier: 1.2, fuel: { coin: 250000, gem: 0, seconds: 5 }, repairConfigured: true } },
    { assetId: CAR, type: 'GameData.VehicleCard', name: 'VehicleCard_' + CAR, folder: 'Assets/Common/Config/Vehicle Card', data: { Id: CAR, EnglishName: CAR, Persianname: 'ماشین آزمایشی ' + k, coin: 2350000, unlockGem: 50, unlockLevel: 4, isHidden: false,
      vehicleSettings: ref(id('settings')), serviceCard: ref(id('service')), activeItems: ref(id('coll-active')), boughtItems: ref(id('coll-bought')), categoryUpgradeCustomizeItems: [ref(id('coll-engine'))] } },
  ];
}

async function unityPush(items: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items }) });
  const data = await r.json();
  expect(r.status, JSON.stringify(data).slice(0, 300)).toBe(200);
  return data;
}

const cardData = () => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id='${CAR}'`));

async function openPage(page: Page, hash: string, name: string) {
  await page.goto(CONSOLE_URL + '/' + hash);
  const el = page.locator(`[data-pp-page="${name}"]`);
  await el.waitFor({ timeout: 20_000 });
  await expect(el.locator('.animate-pulse, .pg-skel')).toHaveCount(0, { timeout: 15_000 });
  return el;
}

async function typeNumber(page: Page, field: string, value: string) {
  const input = page.locator(`[data-pg-field="${field}"] input`).first();
  await input.fill(value);
  await input.press('Tab');
}

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  started = sql(`SELECT now()::text`).trim();
  trackAssets({ prefix: id(''), ids: [CAR, CAR_B] });
  const made = await base.post('/devkit/api-keys', { name: 'e2e garage ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = made.key;
  keyId = made.item.id;
  await unityPush(fixture());
});

test.afterAll(async () => {
  if (keyId) {
    await base.post('/devkit/api-keys/' + keyId + '/revoke', {});
    await base.del('/devkit/api-keys/' + keyId);
  }
  const mine = `SELECT asset_id FROM pp_garage_sync WHERE asset_id LIKE 'e2e${k}%' OR asset_id IN ('${CAR}', '${CAR_B}') OR (origin='console' AND created_at >= '${started}')`;
  const ids = sql(mine).split('\n').map((s) => s.trim()).filter(Boolean);
  const list = ids.concat([CAR, CAR_B]).map((s) => `'${s.replace(/'/g, "''")}'`).join(',');
  sql(`DELETE FROM pp_garage_conflict WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_change WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_sync WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry_history WHERE asset_id IN (${list}) OR asset_id LIKE 'e2e${k}%'`);
  sql(`DELETE FROM assets_entry WHERE asset_id IN (${list}) OR asset_id LIKE 'e2e${k}%'`);
  const items = `SELECT id FROM economy_item WHERE key LIKE 'e2e${k}%' OR key IN ('${CAR.toLowerCase()}', '${CAR_B.toLowerCase()}')`;
  sql(`DELETE FROM inventoryx_item WHERE item_id IN (${items})`);
  sql(`DELETE FROM economy_user_item WHERE item_id IN (${items})`);
  sql(`DELETE FROM economy_item WHERE id IN (${items})`);
});

test('the car menu sits under game assets, with the helicopter, the next family and Ctrl K entries', async ({ page }) => {
  const el = await openPage(page, '#/pp/garage', 'garage');
  const nav = page.locator('.pl-nav[data-pl-href^="#/pp/garage"]').first();
  await expect(nav).toContainText('ماشین');
  const modes = await page.locator('.pl-rail .pl-mode').evaluateAll((els) => els.map((e) => e.getAttribute('data-pl-mode')));
  expect(modes.slice(0, 4)).toEqual(['game', 'players', 'assets', 'economy']);
  await expect(page.locator('.pl-rail .pl-mode[data-pl-mode="assets"]')).toHaveAttribute('aria-label', 'دارایی‌های بازی');
  await expect(page.locator('.pl-rail .pl-mode[data-pl-mode="assets"]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('[data-pg-navhead]')).toHaveCount(0);
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/heli"]').first()).toContainText('هلی‌کوپتر');
  await expect(el.locator(`[data-pg-car="${CAR}"]`)).toContainText('ماشین آزمایشی');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('تعارض‌های ماشین');
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toHaveText('تعارض‌های ماشین با یونیتی');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="garage-sync"]')).toBeVisible();
});

test('the top bar names the car and part pages, and the cars list has one way to sync', async ({ page }) => {
  const list = await openPage(page, '#/pp/garage', 'garage');
  await expect(list.locator('a[href="#/pp/garage-sync"][class*="pq-btn"]')).toHaveCount(0);
  await expect(page.locator('[data-hub-foreign] a[href="#/pp/garage-sync"]')).toBeVisible();
  const crumbs = page.locator('.pl-crumbs');
  for (const [hash, name, want] of [
    ['#/pp/garage-car?id=' + CAR, 'garage-car', ['دارایی‌های بازی', 'ماشین', 'ماشین‌ها', 'ماشین']],
    ['#/pp/garage-new-car', 'garage-new-car', ['دارایی‌های بازی', 'ماشین', 'ماشین‌ها', 'ماشین جدید']],
    ['#/pp/garage-part?id=' + id('engine-1'), 'garage-part', ['دارایی‌های بازی', 'ماشین', 'قطعه‌ها', 'قطعه']],
    ['#/pp/garage-new-part?car=' + CAR, 'garage-new-part', ['دارایی‌های بازی', 'ماشین', 'قطعه‌ها', 'قطعهٔ جدید']],
  ] as [string, string, string[]][]) {
    await openPage(page, hash, name);
    await expect.poll(async () => (await crumbs.locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(want);
    await expect(crumbs.locator('.pl-crumb-current')).toHaveText(want[3]);
  }
});

test('an edit is checked like Unity and saved with Persian digits', async ({ page }) => {
  await openPage(page, '#/pp/garage-car?id=' + CAR + '&tab=sale', 'garage-car');
  await expect(page.locator('[data-pg-field="coin"] input').first()).toHaveValue('۲۳۵۰۰۰۰');
  await typeNumber(page, 'unlockLevel', '۰');
  await page.locator('[data-pg-save]').click();
  await expect(page.locator('[data-pg-field="unlockLevel"]').first()).toHaveClass(/pg-f--error/);
  expect(cardData().unlockLevel).toBe(4);
  await page.locator('[data-pg-discard]').click();
  await expect(page.locator('[data-pg-field="unlockLevel"] input').first()).toHaveValue('۴');
  await expect(page.locator('[data-pg-field="unlockLevel"]').first()).not.toHaveClass(/pg-f--error/);
  await typeNumber(page, 'coin', '۳۰۰۰۰۰۰');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => cardData().coin).toBe(3000000);
  expect(cardData().unlockLevel).toBe(4);
  const pending = sql(`SELECT count(*) FROM pp_garage_change WHERE asset_id='${CAR}' AND field='coin' AND side='console'`).trim();
  expect(pending).toBe('1');
});

test('the camera tab edits the car camera card and keeps unknown fields', async ({ page }) => {
  const el = await openPage(page, '#/pp/garage-car?id=' + CAR + '&tab=camera', 'garage-car');
  await expect(el.locator('[data-pg-tab="camera"]')).toHaveAttribute('aria-selected', 'true');
  const rev = el.locator('input[data-pg-path="reverseSpeedRatio"]');
  await expect(rev).toHaveValue('۰٫۷');
  await rev.fill('2');
  await rev.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect(el.locator('[data-pg-field="reverseSpeedRatio"]').first()).toHaveClass(/pg-f--error/);
  await rev.fill('0.5');
  await rev.press('Tab');
  await page.locator('[data-pg-save]').click();
  const cam = () => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id='${id('camera')}'`));
  await expect.poll(() => cam().reverseSpeedRatio).toBe(0.5);
  expect(cam().follow.futureCam).toBe(1);
  expect(cam().follow.followOffset.z).toBe(-4.8);
});

test('Unity changes the same field: the admin picks Unity in the sync tab', async ({ page }) => {
  const u = cardData();
  u.coin = 4000000;
  u.unlockGem = 70;
  const out = await unityPush([{ assetId: CAR, type: 'GameData.VehicleCard', name: 'VehicleCard_' + CAR, folder: 'Assets/Common/Config/Vehicle Card', data: { ...u, coin: 4000000 } }]);
  expect(JSON.stringify(out)).toContain('conflict');
  expect(cardData().coin).toBe(3000000);
  expect(cardData().unlockGem).toBe(70);
  const el = await openPage(page, '#/pp/garage-car?id=' + CAR + '&tab=sync', 'garage-car');
  const card = el.locator('[data-pg-conflict="coin"]');
  await expect(card).toBeVisible();
  await card.locator('input[data-pg-pick="unity"]').check();
  await card.locator('[data-pg-resolve]').click();
  await expect(el.locator('[data-pg-conflict="coin"]')).toHaveCount(0);
  await expect.poll(() => cardData().coin).toBe(4000000);
});

test('history restores the value before a change', async ({ page }) => {
  const change = sql(`SELECT id FROM pp_garage_change WHERE asset_id='${CAR}' AND field='coin' AND side='console' ORDER BY id DESC LIMIT 1`).trim();
  const el = await openPage(page, '#/pp/garage-car?id=' + CAR + '&tab=history', 'garage-car');
  const row = el.locator(`[data-pg-change="${change}"]`);
  await expect(row).toHaveAttribute('data-pg-hist-field', 'coin');
  await row.locator(`[data-pg-restore="${change}"]`).click();
  await page.locator('[data-pp-confirm="ok"]').click();
  await expect.poll(() => cardData().coin).toBe(2350000);
  expect(sql(`SELECT count(*) FROM pp_garage_change WHERE asset_id='${CAR}' AND side='restore' AND restored_from=${change}`).trim()).toBe('1');
});

test('a new car is made from a template and waits hidden for Unity', async ({ page }) => {
  const el = await openPage(page, '#/pp/garage-new-car', 'garage-new-car');
  await el.locator('select[aria-label="ماشین الگو"]').selectOption(CAR, { force: true });
  await el.locator('[data-pg-new-id]').fill(CAR_B);
  for (let i = 0; i < 4; i++) await el.locator('[data-pg-next]').click();
  await expect(el.locator('.pg-dl')).toContainText(CAR_B);
  await el.locator('[data-pg-create-car]').click();
  const car = page.locator('[data-pp-page="garage-car"]');
  await car.waitFor({ timeout: 20_000 });
  await expect(car).toContainText(CAR_B);
  const d = JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE type='GameData.VehicleCard' AND data->>'Id'='${CAR_B}'`));
  expect(d.isHidden).toBe(true);
  expect(d.categoryUpgradeCustomizeItems.length).toBe(1);
  expect(sql(`SELECT waiting_unity FROM pp_garage_sync s JOIN assets_entry e ON e.asset_id=s.asset_id WHERE e.type='GameData.VehicleCard' AND e.data->>'Id'='${CAR_B}'`).trim()).toBe('t');
});

test('a new part goes in a slot, then a copy is added to the other car', async ({ page }) => {
  const el = await openPage(page, '#/pp/garage-new-part?car=' + CAR, 'garage-new-part');
  await expect(el.locator('[data-pg-new-title]')).toHaveValue(/Lvl:3$/);
  await el.locator('[data-pg-path="new-part-price"]').fill('۹۰۰۰۰');
  await el.locator('[data-pg-path="new-part-price"]').press('Tab');
  await el.locator('[data-pg-create-part]').click();
  const part = page.locator('[data-pp-page="garage-part"]');
  await part.waitFor({ timeout: 20_000 });
  newPart = decodeURIComponent(new URL(page.url()).hash.split('id=')[1] || '');
  expect(newPart).not.toBe('');
  const items = sql(`SELECT data->'items'::text FROM assets_entry WHERE asset_id='${id('coll-engine')}'`);
  expect(items).toContain(newPart);
  expect(JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id='${newPart}'`)).prices[0].amount).toBe(90000);
  await part.locator('[data-pg-copy]').click();
  const dialog = page.locator('[data-pg-dialog="copy"]');
  await dialog.locator(`[data-pg-copy-car="${CAR_B}"]`).check();
  await dialog.locator('[data-pg-copy-go]').click();
  await expect(dialog).toHaveCount(0);
  const bCard = JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE type='GameData.VehicleCard' AND data->>'Id'='${CAR_B}'`));
  const slot = bCard.categoryUpgradeCustomizeItems[0].$asset;
  const copies = JSON.parse(sql(`SELECT data->'items' FROM assets_entry WHERE asset_id='${slot}'`)).map((r: any) => r.$asset);
  const titles = copies.map((a: string) => sql(`SELECT data->>'title' FROM assets_entry WHERE asset_id='${a}'`).trim());
  expect(titles).toContain('Engine-Lvl:3');
  expect(copies).not.toContain(newPart);
});

test('the cars list and a car page fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/garage');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  const el = await openPage(page, '#/pp/garage', 'garage');
  await expect(el.locator(`[data-pg-car="${CAR}"]`)).toBeVisible();
  await noHorizontalScroll(page);
  await openPage(page, '#/pp/garage-car?id=' + CAR + '&tab=slots', 'garage-car');
  await noHorizontalScroll(page);
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});

test('the settings page edits sections and slot groups with real fields', async ({ page }) => {
  const before = sql(`SELECT row_to_json(t)::text FROM pp_garage_settings t`).trim();
  try {
    const el = await openPage(page, '#/pp/garage-settings', 'garage-settings');
    const first = el.locator('[data-pg-path="partSections"] .gc-rows-row').first().locator('input').first();
    await first.fill('بخش آزمایشی');
    const tag = el.locator('[data-pg-path="slotGroups"] .gc-tag-in');
    await tag.fill('e2eGroup');
    await tag.press('Enter');
    await expect(el.locator('[data-pg-path="slotGroups"] .gc-tag', { hasText: 'e2eGroup' })).toBeVisible();
    await el.locator('[data-pg-settings-save]').click();
    await expect.poll(() => sql(`SELECT value->'partSections'->0->'label'->>'fa' FROM pp_garage_settings`).trim()).toBe('بخش آزمایشی');
    expect(JSON.parse(sql(`SELECT value->'slotGroups' FROM pp_garage_settings`))).toContain('e2eGroup');
  } finally {
    sql(`DELETE FROM pp_garage_settings`);
    if (before) sql(`INSERT INTO pp_garage_settings SELECT * FROM json_populate_record(null::pp_garage_settings, '${before.replace(/'/g, "''")}'::json)`);
  }
});
