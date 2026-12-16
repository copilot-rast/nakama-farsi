import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const POI = 'e2e' + k + 'poi';
const ASSET = 'e2e' + k + 'poiasset';
const TREASURE = 'e2e' + k + 'treasure';
const CHAPTER = 'e2e-poi-chapter-' + k;
const LEVEL = 'e2e-poi-level-' + k;
const KEY = 'POI_E2E_' + k;
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const fa = (s: string) => s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);
let apiKey = '';
let keyId = '';
const fixed = [POI, ASSET, TREASURE, CHAPTER, LEVEL];

test.describe.configure({ mode: 'serial' });

const asset = () => ({ assetId: ASSET, type: 'AssetData.Cards.AssetCard', name: 'POI_' + k, folder: 'Assets/Common/Config/POI/HeliPad',
  data: { id: 'poi-' + k, title: 'بالگردگاه آزمایشی ' + k, description: '', key: KEY, prices: [{ currency: null, amount: 1500 }], contents: [], tags: [] } });
const treasure = () => ({ assetId: TREASURE, type: 'AssetData.Cards.AssetCard', name: 'Treasure_' + k, folder: 'Assets/Common/Config/POI/Treasure',
  data: { id: 'treasure-' + k, title: 'گنج آزمایشی', key: 'T_' + k, prices: [] } });
const level = () => ({ assetId: LEVEL, type: 'Levels.LevelCard', name: 'LevelCard_' + LEVEL, folder: 'Assets/Common/Config/Mission/POI',
  data: { id: LEVEL, displayName: 'مرحلهٔ مکان ' + k, missions: [], resultRoute: 'Base', initialSpawnPoint: { id: 'Start_' + k } } });
const chapter = () => ({ assetId: CHAPTER, type: 'Chapters.ChapterCard', name: 'Chapter_' + k, folder: 'Assets/Common/Config/Chapter Card',
  data: { id: CHAPTER, displayName: 'فصل مکان ' + k, type: 'Main', index: 98, levelNeeded: 0, levels: [ref(LEVEL)] } });
const poi = (extra: Record<string, unknown> = {}) => ({ assetId: POI, type: 'POIs.POICard', name: 'POI Card_' + k, folder: 'Assets/Common/Config/POI/HeliPad',
  data: { asset: ref(ASSET), type: 'HeliPad', showOnMap: true, canPathFind: true, hiddenDistance: 0, hiddenBehavior: 'HiddenUntilDiscovered', discoveryKey: '', revealOnPlayerEntry: true,
    uiInfoDistance: 0, chapter: ref(CHAPTER), progressionMode: 'Sequential', missionStartMode: 'Trigger', levelTriggerRadius: 4,
    treasureEntries: [{ asset: ref(TREASURE), locationPoint: { id: 'TP_' + k } }], treasureRequiresDiscovery: false,
    poiSceneReference: { id: 'POI_' + k }, poiTriggerSceneReference: { id: 'Trigger_' + k }, playerSpawnPositionSceneReference: { id: 'Spawn_' + k },
    helipadTriggerSceneReference: { id: '' }, helipadCarSpawnDelay: 3, futureField: [1, 2], ...extra } });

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

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  trackAssets({ ids: fixed });
  const key = await base.post('/devkit/api-keys', { name: 'e2e poi ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([asset(), treasure(), level(), chapter(), poi()]);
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

test('the POI list sits under game assets, flags problems, filters by type, and Ctrl K finds a place', async ({ page }) => {
  const el = await openPage(page, '#/pp/poi', 'poi');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/poi"]').first()).toContainText('مکان‌های ویژه');
  const row = el.locator(`[data-pp-row="${POI}"]`);
  await expect(row).toContainText('بالگردگاه آزمایشی');
  await expect(row).toContainText('فصل مکان');
  await expect(row).toContainText('پنهان تا کشف');
  await expect(row.locator('[data-po-problems]')).toHaveAttribute('data-po-problems', 'discoveryKey,helipad');
  await el.locator('[data-po-type="HeliPad"]').click();
  await expect(el.locator('[data-pp-row]').filter({ hasText: 'پمپ بنزین' })).toHaveCount(0);
  await expect(row).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill(KEY);
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toContainText(KEY);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="poi-item"] .gc-title')).toContainText('بالگردگاه آزمایشی');
});

test('the POI page names itself in the top bar, links to its chapter and lists levels and treasures', async ({ page }) => {
  const el = await openPage(page, '#/pp/poi-item?id=' + POI, 'poi-item');
  await expect.poll(async () => (await page.locator('.pl-crumbs').locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(['دارایی‌های بازی', 'مکان‌های ویژه', 'مکان‌ها', 'مکان ویژه']);
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'chapter', 'treasures', 'scene', 'sync', 'history']);
  await expect(el.locator('[data-po-problem-list]')).toContainText('پنهان است ولی کلید کشف ندارد');
  await expect(el.locator('.gc-kpis')).toContainText(fa('1,500').replace(',', '٬'));
  const ch = await openPage(page, '#/pp/poi-item?id=' + POI + '&tab=chapter', 'poi-item');
  await expect(ch.locator('[data-pg-card="poi-levels"]')).toContainText('Start_' + k);
  const tr = await openPage(page, '#/pp/poi-item?id=' + POI + '&tab=treasures', 'poi-item');
  await expect(tr.locator('[data-pg-card="poi-treasures"]')).toContainText('گنج آزمایشی');
  await expect(tr.locator('[data-pg-card="poi-treasures"]')).toContainText('TP_' + k);
  await tr.locator(`[data-po-chapter="${CHAPTER}"]`).click();
  await expect(page.locator('[data-pp-page="story-chapter"] .gc-title')).toContainText('فصل مکان');
});

test('fixing the discovery key and the landing zone clears the problems and keeps unknown fields', async ({ page }) => {
  await openPage(page, '#/pp/poi-item?id=' + POI, 'poi-item');
  await page.locator('input[data-pg-path="discoveryKey"]').fill('found_' + k);
  await page.locator('input[data-pg-path="title"]').fill('بالگردگاه تازه ' + k);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(POI).discoveryKey).toBe('found_' + k);
  expect(dataOf(ASSET).title).toBe('بالگردگاه تازه ' + k);
  const sc = await openPage(page, '#/pp/poi-item?id=' + POI + '&tab=scene', 'poi-item');
  await expect(sc.locator('input[data-pg-path="poiTriggerSceneReference"]')).toHaveValue('Trigger_' + k);
  await sc.locator('input[data-pg-path="helipadTriggerSceneReference"]').fill('Land_' + k);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(POI).helipadTriggerSceneReference).toEqual({ id: 'Land_' + k });
  expect(dataOf(POI).futureField).toEqual([1, 2]);
  const el = await openPage(page, '#/pp/poi-item?id=' + POI, 'poi-item');
  await expect(el.locator('[data-po-problem-list]')).toHaveCount(0);
  await expect(el.locator('.gc-title')).toContainText('بالگردگاه تازه');
  const hist = await openPage(page, '#/pp/poi-item?id=' + POI + '&tab=history', 'poi-item');
  await expect(hist.locator('[data-pg-hist-field="discoveryKey"]')).toBeVisible();
  await expect(hist.locator('[data-pg-hist-field="title"]')).toBeVisible();
});

test('a console edit and a Unity change of the same field: the admin keeps the console value', async ({ page }) => {
  const out = await unityPush([poi({ discoveryKey: 'unity_' + k, helipadTriggerSceneReference: { id: 'Land_' + k } })]);
  expect(JSON.stringify(out)).toContain('conflict');
  const list = await openPage(page, '#/pp/poi', 'poi');
  await expect(list.locator(`[data-pp-row="${POI}"]`)).toContainText('تعارض');
  const sync = await openPage(page, '#/pp/poi-sync', 'poi-sync');
  const c = sync.locator('[data-pg-conflict="discoveryKey"]');
  await expect(c).toBeVisible();
  await c.locator('input[data-pg-pick="console"]').check();
  await c.locator('[data-pg-resolve]').click();
  await expect(sync.locator('[data-pg-conflict="discoveryKey"]')).toHaveCount(0);
  await expect.poll(() => dataOf(POI).discoveryKey).toBe('found_' + k);
});

test('the POI pages fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/poi');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  for (const [hash, name] of [['#/pp/poi', 'poi'], ['#/pp/poi-sync', 'poi-sync'], ['#/pp/poi-item?id=' + POI, 'poi-item'], ['#/pp/poi-item?id=' + POI + '&tab=chapter', 'poi-item'],
    ['#/pp/poi-item?id=' + POI + '&tab=treasures', 'poi-item'], ['#/pp/poi-item?id=' + POI + '&tab=scene', 'poi-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
