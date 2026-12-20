import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const WX = 'e2e' + k + 'wx';
const TR = 'e2e' + k + 'traffic';
const CUT = 'e2e' + k + 'cut';
const LIVE = 'e2e' + k + 'live';
const SPARE = 'e2e' + k + 'cutspare';
const MISSION = 'e2e' + k + 'envmission';
const LEVEL = 'e2e-env-level-' + k;
const WX_NAME = 'WeatherConfigCard_E2E_' + k;
const TR_NAME = 'TrafficCard_E2E_' + k;
const CUT_NAME = 'CutSceneCard_E2E_' + k;
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const color = (r: number, g: number, b: number) => ({ r, g, b, a: 1 });
let apiKey = '';
let keyId = '';
const fixed = [WX, TR, CUT, LIVE, SPARE, MISSION, LEVEL];

test.describe.configure({ mode: 'serial' });

const weather = () => ({ assetId: WX, type: 'Modules.GamePlay.Weather.Config.WeatherConfigCard', name: WX_NAME, folder: 'Assets/Common/Config/Weather Card/E2E',
  data: { season: 'Spring', day: 'Night', type: 'Mist', overrideCustomWeather: false,
    look: { lightColor: color(1, 0.96, 0.84), lightIntensity: 1.2, lightEulerAngles: { x: 50, y: -30, z: 0 }, ambientSkyColor: color(0.7, 0.76, 0.8), ambientGroundColor: color(0.3, 0.28, 0.26),
      cloudy: false, CarLight: true, shadowStrength: 0.9, lensFlareIntensity: 0, fogColor: color(0.75, 0.8, 0.85), fogDepth: { x: 40, y: 300 }, fogDisabled: false, futureLook: 7 },
    effect: { intensity: 0.5, startDelay: 0, duration: 0, loop: true, lightingSupport: false }, intro: 40, effectFadingTime: 30 } });
const traffic = (density = 0.7) => ({ assetId: TR, type: 'Missions.TrafficCard', name: TR_NAME, folder: 'Assets/Common/Config/Traffic Card/E2E',
  data: { density, aggressiveness: 0.5, spawnPedestrians: true } });
const live = () => ({ assetId: LIVE, type: 'Missions.CutSceneLiveConfig', name: 'CutSceneLiveConfig_E2E_' + k, folder: 'Assets/Common/Config/CutScene Card/E2E',
  data: { placePlayer: true, playerHasControl: false, playerSpeed: 30, driftAngle: -20, holdSeconds: 0, shots: [], shotSwitchSeconds: { x: 2, y: 3 }, focus: 'Sequential', followAction: true, slowMotionSeconds: 6 } });
const cutscene = () => ({ assetId: CUT, type: 'Missions.CutSceneCard', name: CUT_NAME, folder: 'Assets/Common/Config/CutScene Card/E2E',
  data: { cutSceneType: 'Win', duration: 15, delayStart: 0, skippable: true, skipAfter: 0, liveConfig: ref(LIVE) } });
const spare = () => ({ assetId: SPARE, type: 'Missions.CutSceneCard', name: 'CutSceneCard_Spare_E2E_' + k, folder: 'Assets/Common/Config/CutScene Card/E2E',
  data: { cutSceneType: 'Location', duration: 5, skippable: false, triggerLocation: { id: '' } } });
const mission = () => ({ assetId: MISSION, type: 'Missions.MissionCard', name: 'MissionCard_' + k, folder: 'Assets/Common/Config/Mission/E2E',
  data: { MissionId: 'E2E_Env_' + k, Traffic: ref(TR), weather: ref(WX), CutScenes: [ref(CUT)], Dialogues: [] } });
const level = () => ({ assetId: LEVEL, type: 'Levels.LevelCard', name: 'LevelCard_' + LEVEL, folder: 'Assets/Common/Config/Mission/E2E',
  data: { id: LEVEL, displayName: 'مرحلهٔ محیط ' + k, missions: [ref(MISSION)], resultRoute: 'Base' } });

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
  const key = await base.post('/devkit/api-keys', { name: 'e2e environment ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([weather(), traffic(), live(), cutscene(), spare(), mission(), level()]);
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

test('the weather grid sits under game assets, shows when each card plays, and Ctrl K finds one', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment', 'environment');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  const card = el.locator(`[data-pp-row="${WX}"]`);
  await expect(card).toContainText('بهار، شب، مه');
  await expect(card).toContainText(/از جدول آب‌وهوا|جدول این خانه را ندارد/);
  await expect(card).toContainText('۱ مأموریت');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill(TR_NAME);
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toContainText(TR_NAME);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="environment-item"] .gc-title')).toHaveText(TR_NAME);
});

test('the traffic and cutscene tables show density, the mission and problems', async ({ page }) => {
  const tr = await openPage(page, '#/pp/environment-traffic', 'environment-traffic');
  const row = tr.locator(`[data-pp-row="${TR}"]`);
  await expect(row.locator('[role="meter"]').first()).toHaveAttribute('aria-valuenow', '70');
  await expect(row.locator(`[data-pd-use="${MISSION}"]`)).toHaveText('E2E_Env_' + k);
  const cs = await openPage(page, '#/pp/environment-cutscenes', 'environment-cutscenes');
  await expect(cs.locator(`[data-pp-row="${CUT}"]`)).toContainText('برد');
  await expect(cs.locator(`[data-pp-row="${CUT}"]`)).toContainText('روی صحنهٔ زنده');
  await expect(cs.locator(`[data-pp-row="${SPARE}"] [data-pe-problems="trigger"]`)).toBeVisible();
  await page.locator('select[data-pg-path="filter-state"]').selectOption('unused', { force: true });
  await expect(cs.locator(`[data-pp-row="${CUT}"]`)).toHaveCount(0);
  await expect(cs.locator(`[data-pp-row="${SPARE}"]`)).toBeVisible();
});

test('a weather colour edit saves as Unity numbers and keeps unknown fields', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-item?id=' + WX, 'environment-item');
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'uses', 'sync', 'history']);
  await expect(el.locator('.pe-note')).toBeVisible();
  await expect(el.locator('[data-pe-sky]')).toBeVisible();
  await el.locator('input[type="color"][data-pg-path="look.ambientSkyColor"]').fill('#336699');
  await expect(el.locator('input[type="color"][data-pg-path="look.ambientSkyColor"] + .pg-color-hex')).toHaveText('#336699');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(WX).look.ambientSkyColor).toEqual({ r: 0.2, g: 0.4, b: 0.6, a: 1 });
  expect(dataOf(WX).look.futureLook).toBe(7);
  expect(dataOf(WX).look.lightColor).toEqual(color(1, 0.96, 0.84));
  const hist = await openPage(page, '#/pp/environment-item?id=' + WX + '&tab=history', 'environment-item');
  await expect(hist.locator('[data-pg-hist-field^="look"]').first()).toBeVisible();
});

test('a cutscene shows its live scene in its own tab and links to the mission', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-item?id=' + CUT, 'environment-item');
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'live', 'uses', 'sync', 'history']);
  const lv = await openPage(page, '#/pp/environment-item?id=' + CUT + '&tab=live', 'environment-item');
  const focus = lv.locator('select[data-pg-path="focus"]');
  await expect(focus.locator('option:checked')).toContainText('به نوبت');
  await focus.selectOption('Hostile', { force: true });
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(LIVE).focus).toBe('Hostile');
  expect(dataOf(LIVE).playerSpeed).toBe(30);
  await lv.locator(`[data-pe-mission="${MISSION}"]`).click();
  const ms = page.locator('[data-pp-page="story-mission"]');
  await expect(ms.locator('.gc-title')).toHaveText('E2E_Env_' + k);
});

test('a console edit and a Unity change of the same field: the admin keeps the console value', async ({ page }) => {
  const el = await openPage(page, '#/pp/environment-item?id=' + TR, 'environment-item');
  await el.locator('input[data-pg-path="density"]').fill('0.9');
  await el.locator('input[data-pg-path="density"]').press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(TR).density).toBe(0.9);
  const out = await unityPush([traffic(0.3)]);
  expect(JSON.stringify(out)).toContain('conflict');
  const sync = await openPage(page, '#/pp/environment-sync', 'environment-sync');
  const c = sync.locator('[data-pg-conflict="density"]');
  await expect(c).toBeVisible();
  await c.locator('input[data-pg-pick="console"]').check();
  await c.locator('[data-pg-resolve]').click();
  await expect(sync.locator('[data-pg-conflict="density"]')).toHaveCount(0);
  await expect.poll(() => dataOf(TR).density).toBe(0.9);
});

test('the environment pages fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/environment');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  for (const [hash, name] of [['#/pp/environment', 'environment'], ['#/pp/environment-traffic', 'environment-traffic'], ['#/pp/environment-cutscenes', 'environment-cutscenes'],
    ['#/pp/environment-sync', 'environment-sync'], ['#/pp/environment-item?id=' + WX, 'environment-item'], ['#/pp/environment-item?id=' + CUT + '&tab=live', 'environment-item'],
    ['#/pp/environment-item?id=' + TR + '&tab=uses', 'environment-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
