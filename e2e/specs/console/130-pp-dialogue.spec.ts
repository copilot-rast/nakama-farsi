import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const DLG = 'e2e' + k + 'dlg';
const SPARE = 'e2e' + k + 'dlgspare';
const MISSION = 'e2e' + k + 'dlgmission';
const LEVEL = 'e2e-dlg-level-' + k;
const GUID = 'e2eguid' + k;
const NAME = 'MissionDialogueCard_E2E_' + k;
const B = (n: string) => '<' + n + '>k__BackingField';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [DLG, SPARE, MISSION, LEVEL];

test.describe.configure({ mode: 'serial' });

const line = (who: string, text: string, clip: boolean) => ({ [B('CharactorName')]: who, [B('Decription')]: text,
  [B('Clip')]: clip ? { $object: 'clip' + k + who + ':8300000', path: 'Assets/Audio/Dialogue_' + who + '_' + k + '.mp3' } : null,
  [B('SpriteImage')]: { $object: 'pic' + k + who + ':2800000', path: 'Assets/UI/UI_Character_' + who + '.png' }, duaration: 3 });
const dialogue = (extra: Record<string, unknown> = {}) => ({ assetId: DLG, sourceGuid: GUID, type: 'Missions.MissionDialogueCard', name: NAME, folder: 'Assets/Common/Config/Dialogue Card/E2E',
  data: { [B('Type')]: 'Scheduled', poiType: 'PoliceStation', weatherType: 'Clear', time: 3,
    [B('Lines')]: [line('Dispatcher', 'خطر انفجار در پست برق ' + k, true), line('Arash', 'موقعیت؟', true)],
    triggerLocationRef: { id: null }, triggerDistance: 20, repeatAfterMin: 0, repeatAfterMax: 0, remainingTimeShare: 0.1, futureField: { a: 1 }, ...extra } });
const spare = () => ({ assetId: SPARE, type: 'Missions.MissionDialogueCard', name: 'Capture_SeenZone_E2E_' + k, folder: 'Assets/Common/Config/Dialogue Card/E2E',
  data: { [B('Type')]: 'SeenState', [B('Lines')]: [line('Farhad', 'دیدمش ' + k, true)], triggerLocationRef: { id: null }, triggerDistance: 20, repeatAfterMin: 10, repeatAfterMax: 20, remainingTimeShare: 0.1 } });
const mission = () => ({ assetId: MISSION, type: 'Missions.MissionCard', name: 'MissionCard_' + k, folder: 'Assets/Common/Config/Mission/E2E',
  data: { MissionId: 'E2E_Dlg_' + k, Dialogues: [{ $object: GUID + ':11400000', path: 'Assets/Common/Config/Dialogue Card/E2E/' + NAME + '.asset' }], CutScenes: [] } });
const level = () => ({ assetId: LEVEL, type: 'Levels.LevelCard', name: 'LevelCard_' + LEVEL, folder: 'Assets/Common/Config/Mission/E2E',
  data: { id: LEVEL, displayName: 'مرحلهٔ گفت‌وگو ' + k, missions: [ref(MISSION)], resultRoute: 'Base' } });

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
  const key = await base.post('/devkit/api-keys', { name: 'e2e dialogue ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([dialogue(), spare(), mission(), level()]);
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

test('the dialogue list sits under game assets, shows the mission that plays it, and Ctrl K finds one', async ({ page }) => {
  const el = await openPage(page, '#/pp/dialogue', 'dialogue');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/dialogue"]').first()).toContainText('گفت‌وگوها');
  const row = el.locator(`[data-pp-row="${DLG}"]`);
  await expect(row).toContainText('مرکز: خطر انفجار');
  await expect(row).toContainText('زمان‌بندی‌شده');
  await expect(row.locator(`[data-pd-use="${MISSION}"]`)).toHaveText('E2E_Dlg_' + k);
  await expect(row).toContainText('مرحلهٔ گفت‌وگو');
  await expect(el.locator(`[data-pp-row="${SPARE}"]`)).toContainText('در هیچ مأموریتی نیست');
  await page.locator('select[data-pg-path="filter-state"]').selectOption('unused', { force: true });
  await expect(el.locator(`[data-pp-row="${DLG}"]`)).toHaveCount(0);
  await expect(el.locator(`[data-pp-row="${SPARE}"]`)).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill(NAME);
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toContainText(NAME);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="dialogue-item"] .gc-title')).toHaveText(NAME);
});

test('the dialogue page names itself in the top bar and the mission page lists it by name', async ({ page }) => {
  const el = await openPage(page, '#/pp/dialogue-item?id=' + DLG, 'dialogue-item');
  await expect.poll(async () => (await page.locator('.pl-crumbs').locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(['دارایی‌های بازی', 'گفت‌وگوها', 'گفت‌وگو']);
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['lines', 'settings', 'uses', 'sync', 'history']);
  await expect(el.locator('[data-pd-line]')).toHaveCount(2);
  await expect(el.locator('[data-pd-line="0"]')).toContainText('Dialogue_Dispatcher_' + k + '.mp3');
  await el.locator(`[data-pd-mission="${MISSION}"]`).click();
  const ms = page.locator('[data-pp-page="story-mission"]');
  await expect(ms.locator('.gc-title')).toHaveText('E2E_Dlg_' + k);
  await expect(ms.locator('[data-pg-path="Dialogues"] select').first().locator('option:checked')).toHaveText(NAME);
});

test('editing, adding and reordering lines saves them and keeps audio and unknown fields', async ({ page }) => {
  const el = await openPage(page, '#/pp/dialogue-item?id=' + DLG, 'dialogue-item');
  await el.locator('[data-pd-text="1"]').fill('موقعیت دقیق؟');
  await el.locator('[data-pd-add]').click();
  await el.locator('[data-pd-text="2"]').fill('شرق روستا ' + k);
  await el.locator('select[data-pg-path="line-who-2"]').selectOption('Farhad', { force: true });
  await el.locator('[data-pd-line="2"] input').fill('۴');
  await el.locator('[data-pd-line="1"] button[title="بالا"]').click();
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(DLG)[B('Lines')].length).toBe(3);
  const lines = dataOf(DLG)[B('Lines')];
  expect(lines.map((l: any) => l[B('CharactorName')])).toEqual(['Arash', 'Dispatcher', 'Farhad']);
  expect(lines[0][B('Decription')]).toBe('موقعیت دقیق؟');
  expect(lines[1][B('Clip')].path).toBe('Assets/Audio/Dialogue_Dispatcher_' + k + '.mp3');
  expect(lines[2][B('Decription')]).toBe('شرق روستا ' + k);
  expect(lines[2].duaration).toBe(4);
  expect(dataOf(DLG).futureField).toEqual({ a: 1 });
  const hist = await openPage(page, '#/pp/dialogue-item?id=' + DLG + '&tab=history', 'dialogue-item');
  await expect(hist.locator('[data-pg-hist-field^="' + B('Lines') + '"]').first()).toBeVisible();
});

test('the settings tab shows only what the chosen type uses', async ({ page }) => {
  await openPage(page, '#/pp/dialogue-item?id=' + DLG + '&tab=settings', 'dialogue-item');
  await expect(page.locator('input[data-pg-path="time"]')).toBeVisible();
  await expect(page.locator('input[data-pg-path="triggerLocationRef"]')).toHaveCount(0);
  await page.locator('select[data-pg-path="' + B('Type') + '"]').selectOption('Triggered', { force: true });
  await expect(page.locator('input[data-pg-path="time"]')).toHaveCount(0);
  await page.locator('input[data-pg-path="triggerLocationRef"]').fill('Trigger_' + k);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(DLG)[B('Type')]).toBe('Triggered');
  expect(dataOf(DLG).triggerLocationRef).toEqual({ id: 'Trigger_' + k });
});

test('a console edit and a Unity change of the same field: the admin keeps the console value', async ({ page }) => {
  const out = await unityPush([dialogue({ [B('Type')]: 'Intro', triggerLocationRef: { id: 'Trigger_' + k } })]);
  expect(JSON.stringify(out)).toContain('conflict');
  const sync = await openPage(page, '#/pp/dialogue-sync', 'dialogue-sync');
  const c = sync.locator('[data-pg-conflict="' + B('Type') + '"]');
  await expect(c).toBeVisible();
  await c.locator('input[data-pg-pick="console"]').check();
  await c.locator('[data-pg-resolve]').click();
  await expect(sync.locator('[data-pg-conflict="' + B('Type') + '"]')).toHaveCount(0);
  await expect.poll(() => dataOf(DLG)[B('Type')]).toBe('Triggered');
});

test('the dialogue pages fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/dialogue');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  for (const [hash, name] of [['#/pp/dialogue', 'dialogue'], ['#/pp/dialogue-sync', 'dialogue-sync'], ['#/pp/dialogue-item?id=' + DLG, 'dialogue-item'],
    ['#/pp/dialogue-item?id=' + DLG + '&tab=settings', 'dialogue-item'], ['#/pp/dialogue-item?id=' + DLG + '&tab=uses', 'dialogue-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
