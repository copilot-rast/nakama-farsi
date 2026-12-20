import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const id = (s: string) => 'e2e' + k + '-h' + s;
const HELI = 'E2eHeliA' + k;
const HELI_2 = 'E2eHeliB' + k;
const HELI_NEW = 'E2eHeliN' + k;
const MISSION = id('mission');
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
let started = '';
const fixed = [
  'coin', 'cat', 'tag-up', 'tag-speed', 'speed', 'speed-1', 'speed-2', 'coll-speed', 'coll-active', 'coll-bought', 'coll-speed-2', 'coll-active-2', 'coll-bought-2', 'perf', 'settings', 'settings-2',
].map(id).concat([HELI, HELI_2, MISSION]);
const made: string[] = [];

test.describe.configure({ mode: 'serial' });

function fixture() {
  const part = (n: number, price: number) => ({
    assetId: id('speed-' + n), type: 'AssetData.Cards.AssetCard', name: HELI + '_Speed_' + n, folder: 'Assets/Common/Config/Asset/Helicopter_' + HELI + '/Speed', data: {
      id: id('speed-' + n), category: ref(id('cat')), title: 'Speed-Lvl:' + n, prices: price ? [{ currency: ref(id('coin')), amount: price }] : [],
      tags: [ref(id('tag-up')), ref(id('tag-speed'))], dependencyUses: n > 1 ? [{ otherAsset: ref(id('speed-' + (n - 1))), type: 'Prerequisite' }] : [],
      parameters: [{ parameter: ref(id('speed')), value: 10 * n }], health: 0, expire: 0,
    },
  });
  const coll = (key: string, name: string, items: string[], tags: string[], sel = 'Multiple', title = '') => ({ assetId: id(key), type: 'AssetData.Cards.AssetCollectionCard', name, folder: 'Assets/Common/Config/AssetCollection/Helicopter_' + HELI,
    data: { id: id(key), title, selectionType: sel, category: ref(id('cat')), items: items.map((x) => ref(id(x))), tags: tags.map((x) => ref(id(x))) } });
  const settings = (key: string, name: string) => ({ assetId: id(key), type: 'Modules.GamePlay.Actor.Vehicles.Helicopter.Scripts.HelicopterSettings', name: 'HelicopterSettings_' + name, folder: 'Assets/Common/Config/Helicopter/Settings',
    data: { helicopterName: name, performance: ref(id('perf')), rotorVolume: 0.8, climbPitch: 1.3, startCamera: 'TPS', gunMountName: 'Chopper_AS-350_Gun',
      arrivalCamera: { bindingMode: 1, rotationDamping: { x: 1, y: 1, z: 1 }, positionDamping: { x: 1, y: 1, z: 1 }, followOffset: { x: 0, y: 4, z: -10 }, lookOffset: { x: 0, y: 1, z: 0 }, lookDamping: { x: 1, y: 1 }, rotateWithFollowTargetDamping: 1, driftRotationAngle: 0, driftLerpStrength: 2, maxCollisionShakeIntensity: 0, handheldVibrationMultiplier: 1 },
      visualPrefab: { $object: 'abc' + k + ':1', path: 'Assets/E2E/' + name + '.prefab' } } });
  const card = (cid: string, fa: string, sfx: string, coin: number, level: number) => ({ assetId: cid, type: 'GameData.HelicopterCard', name: 'HelicopterCard_' + cid, folder: 'Assets/Common/Config/Helicopter/Cards',
    data: { id: cid, englishName: cid, persianName: fa, coin, unlockGem: 30, unlockLevel: level, settings: ref(id('settings' + sfx)), activeItems: ref(id('coll-active' + sfx)), boughtItems: ref(id('coll-bought' + sfx)), categoryUpgradeCustomizeItems: [ref(id('coll-speed' + sfx))] } });
  return [
    { assetId: id('coin'), type: 'AssetData.Cards.CurrencyCard', name: 'Currency_Coin', data: { id: id('coin'), key: 'coin' } },
    { assetId: id('cat'), type: 'AssetData.Cards.CategoryCard', name: 'Helicopter', data: { id: id('cat'), key: 'Helicopter' } },
    { assetId: id('tag-up'), type: 'AssetData.Cards.TagCard', name: 'Upgrade', data: { id: id('tag-up'), key: 'Upgrade' } },
    { assetId: id('tag-speed'), type: 'AssetData.Cards.TagCard', name: 'HelicopterSpeed', data: { id: id('tag-speed'), key: 'HelicopterSpeed' } },
    { assetId: id('speed'), type: 'AssetData.Cards.AssetParameterKeyCard', name: 'UpgradeSpeed', data: { id: id('speed'), key: 'UpgradeSpeed' } },
    part(1, 0), part(2, 60000),
    coll('coll-speed', 'AssetCollection_' + HELI + '_Upgrade_Speed', ['speed-1', 'speed-2'], ['tag-up', 'tag-speed'], 'Single', 'سرعت'),
    coll('coll-active', 'AssetCollection_' + HELI + '_ActiveItems', ['speed-1'], []),
    coll('coll-bought', 'AssetCollection_' + HELI + '_BoughtItems', [], []),
    coll('coll-speed-2', 'AssetCollection_' + HELI_2 + '_Upgrade_Speed', [], ['tag-up', 'tag-speed'], 'Single', 'سرعت'),
    coll('coll-active-2', 'AssetCollection_' + HELI_2 + '_ActiveItems', [], []),
    coll('coll-bought-2', 'AssetCollection_' + HELI_2 + '_BoughtItems', [], []),
    { assetId: id('perf'), type: 'Modules.GamePlay.Actor.Vehicles.Helicopter.Scripts.HelicopterPerformance', name: 'HelicopterPerformance_' + HELI, folder: 'Assets/Common/Config/Helicopter',
      data: { forwardSpeedKmh: 180, backwardSpeedKmh: 40, sideSpeedKmh: 50, acceleration: 10, deceleration: 8, sideDeceleration: 5, maneuverScale: 1, maxHealth: 300 } },
    settings('settings', HELI), settings('settings-2', HELI_2),
    card(HELI, 'هلی آزمایشی ' + k, '', 1500000, 5),
    card(HELI_2, 'هلی دوم ' + k, '-2', 900000, 3),
  ];
}

async function unityPush(items: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items }) });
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

async function typeNumber(page: Page, field: string, value: string) {
  const input = page.locator(`[data-pg-field="${field}"] input`).first();
  await input.fill(value);
  await input.press('Tab');
}

function trackMade() {
  const rows = sql(`SELECT asset_id FROM pp_garage_sync WHERE origin='console' AND created_at >= ${q(started)}`).split('\n').map((s) => s.trim()).filter(Boolean);
  for (const r of rows) if (!made.includes(r) && !fixed.includes(r)) made.push(r);
  trackAssets({ ids: made });
}

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  started = sql(`SELECT now()::text`).trim();
  trackAssets({ ids: fixed.concat([HELI_NEW]) });
  const key = await base.post('/devkit/api-keys', { name: 'e2e heli ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush(fixture());
  const mission = JSON.stringify({ acceptedHelicopters: [ref(HELI)], excludedHelicopters: [], manualControl: true });
  sql(`INSERT INTO assets_entry (asset_id, type, name, folder, data, hash) VALUES (${q(MISSION)}, 'Missions.MissionHelicopterSettingsCard', 'MissionHelicopterSettingsCard_' || ${q(k)}, 'Assets/Common/Config/Mission', ${q(mission)}::jsonb, md5(${q(mission)}))`);
});

test.afterAll(async () => {
  if (keyId) {
    await base.post('/devkit/api-keys/' + keyId + '/revoke', {});
    await base.del('/devkit/api-keys/' + keyId);
  }
  trackMade();
  const list = fixed.concat([HELI_NEW], made).map(q).join(',');
  sql(`DELETE FROM pp_garage_conflict WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_change WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_sync WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry_history WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry WHERE asset_id IN (${list})`);
});

test('the helicopter menu sits under game assets, the next section is shown, and Ctrl K finds it', async ({ page }) => {
  const el = await openPage(page, '#/pp/heli', 'heli');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/heli"]').first()).toContainText('هلی‌کوپتر');
  await expect(page.locator('.pl-rail .pl-mode[data-pl-mode="assets"]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('[data-pg-navhead]')).toHaveCount(0);
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/weapon"]').first()).toContainText('سلاح');
  const tile = el.locator(`[data-pg-car="${HELI}"]`);
  await expect(tile).toContainText('هلی آزمایشی');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('تعارض‌های هلی‌کوپتر');
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toHaveText('تعارض‌های هلی‌کوپتر با یونیتی');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="heli-sync"]')).toBeVisible();
});

test('the top bar names the helicopter pages', async ({ page }) => {
  const crumbs = page.locator('.pl-crumbs');
  for (const [hash, name, want] of [
    ['#/pp/heli-item?id=' + HELI, 'heli-item', ['دارایی‌های بازی', 'هلی‌کوپتر', 'هلی‌کوپترها', 'هلی‌کوپتر']],
    ['#/pp/heli-new', 'heli-new', ['دارایی‌های بازی', 'هلی‌کوپتر', 'هلی‌کوپترها', 'هلی‌کوپتر جدید']],
    ['#/pp/heli-part?id=' + id('speed-1'), 'heli-part', ['دارایی‌های بازی', 'هلی‌کوپتر', 'قطعه‌ها', 'قطعه']],
    ['#/pp/heli-new-part?car=' + HELI, 'heli-new-part', ['دارایی‌های بازی', 'هلی‌کوپتر', 'قطعه‌ها', 'قطعهٔ جدید']],
  ] as [string, string, string[]][]) {
    await openPage(page, hash, name);
    await expect.poll(async () => (await crumbs.locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(want);
  }
});

test('the helicopter page shows the real tabs, the shared performance and the mission card', async ({ page }) => {
  const el = await openPage(page, '#/pp/heli-item?id=' + HELI, 'heli-item');
  const tabs = await el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')));
  expect(tabs).toEqual(['spec', 'camera', 'sound', 'slots', 'sale', 'missions', 'sync', 'history']);
  await expect(el.locator(`[data-pg-shared="${id('perf')}"]`)).toContainText('۲');
  await expect(el.locator('[data-pg-field="forwardSpeedKmh"] input')).toHaveValue('۱۸۰');
  await el.locator('[data-pg-tab="camera"]').click();
  await expect(el.locator('[data-pg-field="arrivalCamera.bindingMode"] input')).toHaveValue('۱');
  await expect(el.locator('[data-pg-field="startCamera"] select')).toHaveValue('TPS');
  await el.locator('[data-pg-tab="missions"]').click();
  await expect(el.locator('[data-pg-card="missions"]')).toContainText('MissionHelicopterSettingsCard_' + k);
  await expect(el.locator('[data-pg-card="missions"]')).toContainText('پذیرفته');
});

test('edits are checked like Unity and saved with Persian digits', async ({ page }) => {
  await openPage(page, '#/pp/heli-item?id=' + HELI + '&tab=sale', 'heli-item');
  await expect(page.locator('[data-pg-field="coin"] input').first()).toHaveValue('۱۵۰۰۰۰۰');
  await expect(page.locator('[data-pg-field="isHidden"]')).toHaveCount(0);
  await typeNumber(page, 'unlockLevel', '۰');
  await page.locator('[data-pg-save]').click();
  await expect(page.locator('[data-pg-field="unlockLevel"]').first()).toHaveClass(/pg-f--error/);
  expect(dataOf(HELI).unlockLevel).toBe(5);
  await page.locator('[data-pg-discard]').click();
  await expect(page.locator('[data-pg-field="unlockLevel"] input').first()).toHaveValue('۵');
  await expect(page.locator('[data-pg-field="unlockLevel"]').first()).not.toHaveClass(/pg-f--error/);
  await typeNumber(page, 'coin', '۲۰۰۰۰۰۰');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(HELI).coin).toBe(2000000);
  await openPage(page, '#/pp/heli-item?id=' + HELI + '&tab=sound', 'heli-item');
  await typeNumber(page, 'rotorVolume', '۱٫۵');
  await page.locator('[data-pg-save]').click();
  await expect(page.locator('[data-pg-field="rotorVolume"]').first()).toHaveClass(/pg-f--error/);
  expect(dataOf(id('settings')).rotorVolume).toBe(0.8);
});

test('Unity changes the same field: the admin picks Unity in the sync tab', async ({ page }) => {
  const u = dataOf(HELI);
  const out = await unityPush([{ assetId: HELI, type: 'GameData.HelicopterCard', name: 'HelicopterCard_' + HELI, folder: 'Assets/Common/Config/Helicopter/Cards', data: { ...u, coin: 2500000, unlockGem: 45 } }]);
  expect(JSON.stringify(out)).toContain('conflict');
  expect(dataOf(HELI).coin).toBe(2000000);
  expect(dataOf(HELI).unlockGem).toBe(45);
  const sync = await openPage(page, '#/pp/heli-sync', 'heli-sync');
  await expect(sync.locator('[data-pg-conflict="coin"]')).toBeVisible();
  const el = await openPage(page, '#/pp/heli-item?id=' + HELI + '&tab=sync', 'heli-item');
  const card = el.locator('[data-pg-conflict="coin"]');
  await card.locator('input[data-pg-pick="unity"]').check();
  await card.locator('[data-pg-resolve]').click();
  await expect(el.locator('[data-pg-conflict="coin"]')).toHaveCount(0);
  await expect.poll(() => dataOf(HELI).coin).toBe(2500000);
});

test('history restores the value before a change', async ({ page }) => {
  const change = sql(`SELECT id FROM pp_garage_change WHERE asset_id=${q(HELI)} AND field='coin' AND side='console' ORDER BY id DESC LIMIT 1`).trim();
  const el = await openPage(page, '#/pp/heli-item?id=' + HELI + '&tab=history', 'heli-item');
  const row = el.locator(`[data-pg-change="${change}"]`);
  await expect(row).toHaveAttribute('data-pg-hist-field', 'coin');
  await row.locator(`[data-pg-restore="${change}"]`).click();
  await page.locator('[data-pp-confirm="ok"]').click();
  await expect.poll(() => dataOf(HELI).coin).toBe(1500000);
});

test('a new helicopter is made from a template and stays off until Unity sends the model', async ({ page }) => {
  const el = await openPage(page, '#/pp/heli-new', 'heli-new');
  await el.locator('select[aria-label="هلی‌کوپتر الگو"]').selectOption(HELI, { force: true });
  await el.locator('[data-pg-new-id]').fill(HELI_NEW);
  for (let i = 0; i < 4; i++) await el.locator('[data-pg-next]').click();
  await expect(el.locator('.pg-dl')).toContainText(HELI_NEW);
  await el.locator('[data-pg-create-car]').click();
  const item = page.locator('[data-pp-page="heli-item"]');
  await item.waitFor({ timeout: 20_000 });
  await expect(item).toContainText(HELI_NEW);
  await expect(item.locator('.gc-status--info')).toBeVisible();
  trackMade();
  const d = dataOf(HELI_NEW);
  expect(d.isHidden).toBeUndefined();
  expect(d.categoryUpgradeCustomizeItems.length).toBe(1);
  const st = dataOf(d.settings.$asset);
  expect(st.visualPrefab ?? null).toBeNull();
  expect(st.performance.$asset).not.toBe(id('perf'));
  expect(sql(`SELECT waiting_unity FROM pp_garage_sync WHERE asset_id=${q(HELI_NEW)}`).trim()).toBe('t');
  const pr = await fetch(API_URL + '/v2/pp/garage/editor/pull?limit=500', { headers: { 'X-Api-Key': apiKey } });
  const pull = await pr.json();
  expect(pr.status, JSON.stringify(pull).slice(0, 300)).toBe(200);
  const mine = pull.items.filter((it: any) => made.includes(it.assetId) || it.assetId === HELI_NEW);
  expect(mine.map((it: any) => it.family)).toContain('helicopter');
  expect(pull.families[HELI_NEW]).toBe('helicopter');
  const ar = await fetch(API_URL + '/v2/pp/garage/editor/ack', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items: mine.map((it: any) => ({ assetId: it.assetId, version: it.version, data: it.data })) }) });
  expect(ar.status).toBe(200);
  expect(sql(`SELECT waiting_unity FROM pp_garage_sync WHERE asset_id=${q(HELI_NEW)}`).trim()).toBe('t');
  await unityPush([{ assetId: d.settings.$asset, type: 'Modules.GamePlay.Actor.Vehicles.Helicopter.Scripts.HelicopterSettings', name: 'HelicopterSettings_' + HELI_NEW, data: { ...st, visualPrefab: { $object: 'new' + k + ':1', path: 'Assets/E2E/new.prefab' } } }, { assetId: HELI_NEW, type: 'GameData.HelicopterCard', name: 'HelicopterCard_' + HELI_NEW, data: d }]);
  expect(sql(`SELECT waiting_unity FROM pp_garage_sync WHERE asset_id=${q(HELI_NEW)}`).trim()).toBe('f');
});

test('a new part goes in a helicopter slot with the Helicopter category', async ({ page }) => {
  const el = await openPage(page, '#/pp/heli-new-part?car=' + HELI, 'heli-new-part');
  await expect(el.locator('[data-pg-new-title]')).toHaveValue(/Lvl:3$/);
  await el.locator('[data-pg-path="new-part-price"]').fill('۷۰۰۰۰');
  await el.locator('[data-pg-path="new-part-price"]').press('Tab');
  await el.locator('[data-pg-create-part]').click();
  const part = page.locator('[data-pp-page="heli-part"]');
  await part.waitFor({ timeout: 20_000 });
  const newPart = decodeURIComponent(new URL(page.url()).hash.split('id=')[1] || '');
  expect(newPart).not.toBe('');
  made.push(newPart);
  trackAssets({ ids: [newPart] });
  expect(sql(`SELECT data->'items'::text FROM assets_entry WHERE asset_id=${q(id('coll-speed'))}`)).toContain(newPart);
  const p = dataOf(newPart);
  expect(p.category.$asset).toBe(id('cat'));
  expect(p.prices[0].amount).toBe(70000);
  expect(sql(`SELECT folder FROM assets_entry WHERE asset_id=${q(newPart)}`).trim()).toContain('Assets/Common/Config/Asset/Helicopter_' + HELI);
});

test('the helicopter list and page fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/heli');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  const el = await openPage(page, '#/pp/heli', 'heli');
  await expect(el.locator(`[data-pg-car="${HELI}"]`)).toBeVisible();
  await noHorizontalScroll(page);
  for (const tab of ['spec', 'camera', 'slots', 'missions']) {
    await openPage(page, '#/pp/heli-item?id=' + HELI + '&tab=' + tab, 'heli-item');
    await noHorizontalScroll(page);
  }
  await openPage(page, '#/pp/heli-parts', 'heli-parts');
  await noHorizontalScroll(page);
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
