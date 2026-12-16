import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const DB = 'e2e' + k + 'db';
const GUNS = 'e2e' + k + 'guns';
const QUIZ = 'e2e' + k + 'quiz';
const STREAM = 'e2e' + k + 'stream';
const CARD = 'e2e' + k + 'card';
const grad = { mode: 0, colorKeys: [{ color: { r: 1, g: 0.23, b: 0.23, a: 1 }, time: 0 }, { color: { r: 1, g: 0.8, b: 0.2, a: 1 }, time: 0.5000076 }, { color: { r: 0.15, g: 0.75, b: 1, a: 1 }, time: 1 }], alphaKeys: [{ alpha: 1, time: 0 }, { alpha: 0, time: 1 }] };
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [DB, GUNS, QUIZ, STREAM, CARD];

test.describe.configure({ mode: 'serial' });

const xp = '<XpThresholds>k__BackingField';
const items = () => [
  { assetId: DB, type: 'GameData.GameDatabaseCard', name: 'GameDatabaseCard_E2E_' + k, folder: 'Assets/Common/Config/Database/Resources',
    data: { introCoin: 500, introGem: 110, vehicles: [{ $object: 'e2e0car:11400000', path: 'Assets/x.asset' }], chapters: [{ $object: 'e2e0ch:11400000', path: 'Assets/y.asset' }], progression: { [xp]: [0, 1000, 800] }, futureDb: 7 } },
  { assetId: GUNS, type: 'GunGalleryConfig', name: 'GunGalleryConfig_E2E_' + k, folder: 'Assets/Scripts/UI/References/GunGallery/Data', data: { buyMessage: 'خرید {0}؟', unlockMessage: 'باز شود {0} با {1}؟', filterNames: ['کلت', 'مسلسل'] } },
  { assetId: QUIZ, type: 'UI.InstituteQuiz.InstituteQuizCatalog', name: 'InstituteQuizCatalog_E2E_' + k, folder: 'Assets/Common/Config/InstituteQuiz',
    data: { questions: [{ id: 'q1', text: 'سؤال', answers: [{ id: 'a', text: 'بله', isCorrect: true }, { id: 'b', text: 'نه', isCorrect: false }] }], repositories: [{ id: 'r1', questionIds: ['q1'] }],
      levels: [{ id: 'l1', repositoryId: 'r1', questionCount: 1, requiredCorrectAnswers: 1 }], missions: [{ id: 'm1', levelIds: ['l1'] }], institutes: [{ id: 'i1', name: 'آموزشگاه', missionIds: ['m1'] }], contentPacks: [] } },
  { assetId: CARD, type: 'GarageCard', name: 'GarageCard_E2E_' + k, folder: 'Assets/Common/Config/CarGalleryGarage', data: { consumptionEmergencyThreshold: 10, consumptionFillGradient: grad } },
  { assetId: STREAM, type: 'WorldStreaming.PointConfig', name: 'PointConfig_E2E_' + k, folder: 'Assets/Modules/World/World Streaming/Config', data: { playerOccupationRange: 1500, lodLevels: 3, lodScoreThresholds: [0.5, 0.3, 0.1] } },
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
  const key = await base.post('/devkit/api-keys', { name: 'e2e core ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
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

test('the game settings list flags bad level xp and the fix saves without losing unknown fields', async ({ page }) => {
  const el = await openPage(page, '#/pp/core', 'core');
  const row = el.locator(`[data-pc-open="${DB}"]`).locator('xpath=ancestor::tr');
  await expect(row.locator('[data-pc-problems]')).toHaveAttribute('data-pc-problems', 'xp');
  await expect(el.locator(`[data-pc-open="${STREAM}"]`).locator('xpath=ancestor::tr')).toContainText(/۱.?۵۰۰ متر/);
  const it = await openPage(page, '#/pp/core-item?id=' + DB, 'core-item');
  const coin = it.locator('input[data-pg-path="introCoin"]');
  await coin.fill('750');
  await coin.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(DB).introCoin).toBe(750);
  expect(dataOf(DB).futureDb).toBe(7);
});

test('the gun gallery asks for both price slots', async ({ page }) => {
  const el = await openPage(page, '#/pp/core-garage', 'core-garage');
  await expect(el.locator(`[data-pc-open="${GUNS}"]`).locator('xpath=ancestor::tr').locator('[data-pc-problems]')).toHaveAttribute('data-pc-problems', 'format');
  const it = await openPage(page, '#/pp/core-item?id=' + GUNS, 'core-item');
  const m = it.locator('textarea[data-pg-path="buyMessage"]');
  await m.fill('اسلحهٔ «{0}» با {1} سکه خریداری شود؟');
  await m.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(GUNS).buyMessage).toBe('اسلحهٔ «{0}» با {1} سکه خریداری شود؟');
  const again = await openPage(page, '#/pp/core-item?id=' + GUNS, 'core-item');
  await expect(again.locator('[data-pc-problems]')).toHaveCount(0);
});

test('the garage card edits its fuel bar gradient and keeps the other stops exact', async ({ page }) => {
  const it = await openPage(page, '#/pp/core-item?id=' + CARD, 'core-item');
  const g = it.locator('[data-pg-path="consumptionFillGradient"]');
  await expect(g.locator('[data-pg-grad-bar] .pg-grad-fill')).toHaveAttribute('style', /linear-gradient/);
  await expect(g.locator('[data-pg-grad-key="color"]')).toHaveCount(3);
  await expect(g.locator('[data-pg-grad-key="alpha"]')).toHaveCount(2);
  const t = g.locator('input[data-pg-path="consumptionFillGradient.colorKeys[1].time"]');
  await expect(t).toHaveValue('۵۰');
  await t.fill('40');
  await t.press('Tab');
  await g.locator('[data-pg-grad-color="2"]').evaluate((x: HTMLInputElement) => { x.value = '#00ff00'; x.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(CARD).consumptionFillGradient.colorKeys[1].time).toBe(0.4);
  const saved = dataOf(CARD).consumptionFillGradient;
  expect(saved.colorKeys[0]).toEqual(grad.colorKeys[0]);
  expect(saved.colorKeys[2].color).toEqual({ r: 0, g: 1, b: 0, a: 1 });
  expect(saved.alphaKeys).toEqual(grad.alphaKeys);
  expect(saved.mode).toBe(0);
});

test('the institute page sits in game assets and shows the quiz', async ({ page }) => {
  const el = await openPage(page, '#/pp/core-institute', 'core-institute');
  await expect(el.locator(`[data-pc-open="${QUIZ}"]`).locator('xpath=ancestor::tr')).toContainText('۱ سؤال');
  await expect.poll(async () => (await page.locator('.pl-crumbs').locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(['دارایی‌های بازی', 'تنظیمات کلی بازی', 'آموزشگاه']);
});

test('the game settings pages fit a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, name] of [['#/pp/core', 'core'], ['#/pp/core-institute', 'core-institute'], ['#/pp/core-item?id=' + QUIZ, 'core-item'], ['#/pp/core-item?id=' + DB, 'core-item'], ['#/pp/core-item?id=' + CARD, 'core-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
});
