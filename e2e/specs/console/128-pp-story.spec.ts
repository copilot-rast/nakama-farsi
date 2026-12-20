import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const CHAPTER = 'e2e-chapter-' + k;
const LEVEL = 'e2e-level-a-' + k;
const LEVEL_B = 'e2e-level-b-' + k;
const MISSION = 'e2e' + k + 'mission';
const SETTINGS = 'e2e' + k + 'mset';
const B = (n: string) => '<' + n + '>k__BackingField';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [CHAPTER, LEVEL, LEVEL_B, MISSION, SETTINGS];

test.describe.configure({ mode: 'serial' });

const settings = () => ({ assetId: SETTINGS, type: 'Missions.MissionVehicleSettingsCard', name: 'MissionSettingsCard_' + k, folder: 'Assets/Common/Config/Mission/Main',
  data: { Mode: 'Capture', TargetOrderType: 'Random', ShowArrowGuidance: true, hideArrowWithin: 0, escapeAlarmSeconds: 10, timeoutWarningSeconds: 10, PlayerSpawnPointSceneRef: { id: 'Start_' + k },
    [B('TargetSetting')]: { timer: 120, reachRadius: 8 }, [B('CaptureSetting')]: { [B('OutOfAreaAlarm')]: true, [B('Timer')]: 90 } } });
const mission = () => ({ assetId: MISSION, type: 'Missions.MissionCard', name: 'MissionCard_' + k, folder: 'Assets/Common/Config/Mission/Main',
  data: { MissionSettings: ref(SETTINGS), MissionId: 'E2E_' + k, Dialogues: [], CutScenes: [{ $object: 'cut' + k + ':1', path: 'Assets/E2E/Cut.asset' }], MissionObjects: [{ keepAtCutscene: 1 }] } });
const level = (id: string, fa: string, coin: number, missions: string[]) => ({ assetId: id, type: 'Levels.LevelCard', name: 'LevelCard_' + id, folder: 'Assets/Common/Config/Mission/Main',
  data: { id, displayName: fa, description: '', missionBrief: '', message: null, missions: missions.map(ref), resultRoute: 'Base', showExperiencePanel: true, showRewardPanel: true,
    reward: { [B('Coin')]: coin, [B('Gem')]: 4, [B('Xp')]: 50, oneStarReward: 0.2, twoStarReward: 0.5, threeStarReward: 1 },
    missionResultCriteria: { threeStarTimeSaved: 0.3, twoStarTimeSaved: 0.1, threeStarHealth: 0.75, twoStarHealth: 0.5, threeStarMaxTimesSeen: 0, twoStarMaxTimesSeen: 2 }, levelObjects: [{ keepAtCutscene: 0 }] } });
const chapter = () => ({ assetId: CHAPTER, type: 'Chapters.ChapterCard', name: 'Chapter_' + k, folder: 'Assets/Common/Config/Chapter Card',
  data: { id: CHAPTER, displayName: 'فصل آزمایشی ' + k, type: 'Main', index: 99, levelNeeded: 3, levels: [ref(LEVEL), ref(LEVEL_B)], chapterProgress: [{ stepId: 1, ProgressPercentage: 50, gem: 20 }, { stepId: 2, ProgressPercentage: 100, gem: 40 }] } });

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

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  trackAssets({ ids: fixed });
  const key = await base.post('/devkit/api-keys', { name: 'e2e story ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([settings(), mission(), level(LEVEL, 'مرحلهٔ اول ' + k, 8000, [MISSION]), level(LEVEL_B, 'مرحلهٔ دوم ' + k, 9000, []), chapter()]);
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

test('the story menu sits under game assets, chapters list their levels in order, and Ctrl K finds a level', async ({ page }) => {
  const el = await openPage(page, '#/pp/story', 'story');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/story"]').first()).toContainText('داستان');
  const ch = el.locator(`[data-ps-chapter="${CHAPTER}"]`);
  await expect(ch).toContainText('فصل آزمایشی');
  await expect(ch).toContainText('باز از سطح ۳');
  await expect(ch.locator('[data-ps-open]')).toHaveText(['مرحلهٔ اول ' + k, 'مرحلهٔ دوم ' + k].map((x) => x.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])));
  await expect(ch.locator('[data-pp-row]').first()).toContainText('۸٬۰۰۰');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill(LEVEL_B);
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toContainText(LEVEL_B);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="story-level"]')).toBeVisible();
  await expect(page.locator('[data-pp-page="story-level"] .gc-title')).toContainText('مرحلهٔ دوم');
});

test('the top bar names chapter, level and mission pages and links back to the parent', async ({ page }) => {
  const crumbs = page.locator('.pl-crumbs');
  for (const [hash, name, want] of [
    ['#/pp/story-chapter?id=' + CHAPTER, 'story-chapter', ['دارایی‌های بازی', 'داستان', 'فصل‌ها', 'فصل']],
    ['#/pp/story-level?id=' + LEVEL, 'story-level', ['دارایی‌های بازی', 'داستان', 'مرحله‌ها', 'مرحله']],
    ['#/pp/story-mission?id=' + MISSION, 'story-mission', ['دارایی‌های بازی', 'داستان', 'مأموریت‌ها', 'مأموریت']],
  ] as [string, string, string[]][]) {
    await openPage(page, hash, name);
    await expect.poll(async () => (await crumbs.locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(want);
  }
  const el = page.locator('[data-pp-page="story-mission"]');
  await expect(el.locator('.gc-title')).toHaveText('E2E_' + k);
  await el.locator(`[data-ps-parent="${LEVEL}"]`).click();
  await expect(page.locator('[data-pp-page="story-level"] .gc-title')).toContainText('مرحلهٔ اول');
  await expect.poll(() => page.locator('[data-pp-page="story-level"] [data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'rewards', 'missions', 'sync', 'history']);
});

test('the reward tab shows what each star pays and the server checks the shares', async ({ page }) => {
  const el = await openPage(page, '#/pp/story-level?id=' + LEVEL + '&tab=rewards', 'story-level');
  const stars = el.locator('[data-ps-stars]');
  await expect(stars.locator('[data-pp-row="s1"]')).toContainText('۱٬۶۰۰');
  await typeNumber(page, 'reward.' + B('Coin'), '۱۰۰۰۰');
  await expect(stars.locator('[data-pp-row="s1"]')).toContainText('۲٬۰۰۰');
  await expect(stars.locator('[data-pp-row="s3"]')).toContainText('۱۰٬۰۰۰');
  await typeNumber(page, 'reward.oneStarReward', '۱٫۵');
  await page.locator('[data-pg-save]').click();
  await expect(page.locator('[data-pg-field="reward.oneStarReward"]').first()).toHaveClass(/pg-f--error/);
  expect(dataOf(LEVEL).reward[B('Coin')]).toBe(8000);
  await typeNumber(page, 'reward.oneStarReward', '۰٫۲۵');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(LEVEL).reward[B('Coin')]).toBe(10000);
  expect(dataOf(LEVEL).reward.oneStarReward).toBe(0.25);
  expect(dataOf(LEVEL).levelObjects).toEqual([{ keepAtCutscene: 0 }]);
});

test('the mission page puts its own mode first and a mode change shows in the level history', async ({ page }) => {
  const el = await openPage(page, '#/pp/story-mission?id=' + MISSION + '&tab=modes', 'story-mission');
  await expect(el.locator('.gc-sec-title').first()).toContainText('دستگیری، نوع همین مأموریت');
  await openPage(page, '#/pp/story-mission?id=' + MISSION, 'story-mission');
  await page.locator('select[data-pg-path="Mode"]').selectOption('Pursuit', { force: true });
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(SETTINGS).Mode).toBe('Pursuit');
  expect(dataOf(MISSION).MissionObjects).toEqual([{ keepAtCutscene: 1 }]);
  const lv = await openPage(page, '#/pp/story-level?id=' + LEVEL + '&tab=history', 'story-level');
  await expect(lv.locator('[data-pg-hist-field="Mode"]')).toBeVisible();
  await expect(lv.locator('[data-pg-hist-field="reward.' + B('Coin') + '"]')).toBeVisible();
  const ms = await openPage(page, '#/pp/story-level?id=' + LEVEL + '&tab=missions', 'story-level');
  await expect(ms.locator('select[data-pg-path="Mode"]')).toHaveValue('Pursuit');
});

test('a console edit and a Unity change of the same reward: the admin keeps the console value', async ({ page }) => {
  const u = dataOf(LEVEL);
  const out = await unityPush([{ ...level(LEVEL, u.displayName, 12000, [MISSION]), data: { ...u, reward: { ...u.reward, [B('Coin')]: 12000 } } }]);
  expect(JSON.stringify(out)).toContain('conflict');
  const list = await openPage(page, '#/pp/story', 'story');
  await expect(list.locator(`[data-pp-row="${LEVEL}"]`)).toContainText('تعارض');
  const sync = await openPage(page, '#/pp/story-sync', 'story-sync');
  const c = sync.locator('[data-pg-conflict="reward.' + B('Coin') + '"]');
  await expect(c).toBeVisible();
  await c.locator('input[data-pg-pick="console"]').check();
  await c.locator('[data-pg-resolve]').click();
  await expect(sync.locator('[data-pg-conflict="reward.' + B('Coin') + '"]')).toHaveCount(0);
  await expect.poll(() => dataOf(LEVEL).reward[B('Coin')]).toBe(10000);
});

test('the story pages fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/story');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  for (const [hash, name] of [['#/pp/story', 'story'], ['#/pp/story-levels', 'story-levels'], ['#/pp/story-missions', 'story-missions'], ['#/pp/story-sync', 'story-sync'],
    ['#/pp/story-chapter?id=' + CHAPTER + '&tab=progress', 'story-chapter'], ['#/pp/story-level?id=' + LEVEL + '&tab=rewards', 'story-level'], ['#/pp/story-level?id=' + LEVEL + '&tab=missions', 'story-level'],
    ['#/pp/story-mission?id=' + MISSION + '&tab=modes', 'story-mission']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
