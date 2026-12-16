import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const GUN = 'e2e-gun-a-' + k;
const GUN_B = 'e2e-gun-b-' + k;
const GUN_NEW = 'e2e-gun-n-' + k;
const CFG = 'e2e' + k + 'gcfg';
const CFG_B = 'e2e' + k + 'gcfgb';
const CFG_TYPE = 'Modules.GamePlay.Shooting.Weapons.Configs.GunConfig';
const B = (n: string) => '<' + n + '>k__BackingField';
const POWER_STEPS = B('Setting') + '.' + B('Power') + '.steps';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
let started = '';
const fixed = [GUN, GUN_B, CFG, CFG_B];
const made: string[] = [];

test.describe.configure({ mode: 'serial' });

function ladder(...vals: number[]) {
  return { values: [vals[0]], steps: vals.map((v, i) => ({ value: v, coinPrice: i * 500 })) };
}

function config(assetId: string, cls: string, en: string) {
  return { assetId, type: CFG_TYPE, name: en, folder: 'Assets/Modules/GameData/Guns/Data/Configs', data: {
    gunClass: cls, [B('GunNameEn')]: en, [B('GunNameFa')]: en,
    [B('Setting')]: { [B('Power')]: ladder(3, 3.5, 4), [B('RateOfFire')]: ladder(2, 2.5), [B('MagazineCapacity')]: ladder(16, 20), [B('EffectiveRange')]: ladder(70, 90), [B('ReloadTime')]: ladder(2, 1.5), [B('ReloadMinFraction')]: 0.5 },
    [B('Visual')]: { $object: 'vis' + k + ':1', path: 'Assets/E2E/' + en + '.asset' } } };
}

function card(cid: string, fa: string, cfg: string, coin: number, level: number) {
  return { assetId: cid, type: 'GameData.GunCard', name: cid, folder: 'Assets/Modules/GameData/Guns/Data',
    data: { id: cid, englishName: cid, persianName: fa, description: '', priceCoin: coin, unlockGemPrice: 40, requiredLevel: level, config: ref(cfg) } };
}

async function unityPush(items: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items }) });
  const data = await r.json();
  expect(r.status, JSON.stringify(data).slice(0, 300)).toBe(200);
  return data;
}

const dataOf = (a: string) => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id=${q(a)}`));
const powerSteps = (a: string) => dataOf(a)[B('Setting')][B('Power')].steps;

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
  trackAssets({ ids: fixed.concat([GUN_NEW]) });
  const key = await base.post('/devkit/api-keys', { name: 'e2e gun ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush([config(CFG, 'MachineGun', 'GunA' + k), config(CFG_B, 'Handgun', 'GunB' + k), card(GUN, 'مسلسل آزمایشی ' + k, CFG, 12000, 6), card(GUN_B, 'کلت آزمایشی ' + k, CFG_B, 3000, 2)]);
});

test.afterAll(async () => {
  if (keyId) {
    await base.post('/devkit/api-keys/' + keyId + '/revoke', {});
    await base.del('/devkit/api-keys/' + keyId);
  }
  trackMade();
  const list = fixed.concat([GUN_NEW], made).map(q).join(',');
  sql(`DELETE FROM pp_garage_conflict WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_change WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_sync WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry_history WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry WHERE asset_id IN (${list})`);
});

test('the weapon menu sits under game assets, points of interest are next, and Ctrl K finds it', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon', 'weapon');
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/weapon"]').first()).toContainText('سلاح');
  await expect(page.locator('[data-pg-navnext]')).toHaveCount(0);
  await expect(page.locator('.pl-nav[data-pl-href^="#/pp/environment"]').first()).toContainText('آب‌وهوا');
  const tile = el.locator(`[data-pg-car="${GUN}"]`);
  await expect(tile).toContainText('مسلسل آزمایشی');
  await expect(tile).toContainText('۱۲٬۰۰۰');
  await expect(tile.locator('.gc-chip')).toHaveText('مسلسل');
  await el.locator('[data-pg-class="Handgun"]').click();
  await expect(el.locator(`[data-pg-car="${GUN}"]`)).toHaveCount(0);
  await expect(el.locator(`[data-pg-car="${GUN_B}"]`)).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('تعارض‌های سلاح');
  await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toHaveText('تعارض‌های سلاح با یونیتی');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pp-page="weapon-sync"]')).toBeVisible();
});

test('the top bar names the weapon pages', async ({ page }) => {
  const crumbs = page.locator('.pl-crumbs');
  for (const [hash, name, want] of [
    ['#/pp/weapon-item?id=' + GUN, 'weapon-item', ['دارایی‌های بازی', 'سلاح', 'سلاح‌ها', 'سلاح']],
    ['#/pp/weapon-new', 'weapon-new', ['دارایی‌های بازی', 'سلاح', 'سلاح‌ها', 'سلاح جدید']],
  ] as [string, string, string[]][]) {
    await openPage(page, hash, name);
    await expect.poll(async () => (await crumbs.locator('a, span:not(.pl-crumb-sep)').allTextContents()).map((x) => x.trim()).filter(Boolean)).toEqual(want);
  }
});

test('the upgrade tab edits a stat ladder and the server checks it like Unity', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=upgrades', 'weapon-item');
  const tabs = await el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')));
  expect(tabs).toEqual(['spec', 'look', 'sound', 'upgrades', 'sale', 'sync', 'history']);
  const power = el.locator('[data-pg-ladder="power"]');
  await expect(power.locator('[data-pg-step]')).toHaveCount(3);
  const step1 = power.locator('[data-pg-step="1"] input');
  await step1.nth(0).fill('۳٫۸');
  await step1.nth(0).press('Tab');
  await power.locator('[data-pg-step-add="power"]').click();
  await expect(power.locator('[data-pg-step]')).toHaveCount(4);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => powerSteps(CFG).length).toBe(4);
  expect(powerSteps(CFG)[1].value).toBe(3.8);
  expect(powerSteps(CFG)[3].coinPrice).toBe(1500);
  const price = power.locator('[data-pg-step="2"] input').nth(1);
  await price.fill('-۵');
  await price.press('Tab');
  await power.locator('[data-pg-step-del="power"]').click();
  await expect(power.locator('[data-pg-step]')).toHaveCount(3);
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => powerSteps(CFG).length).toBe(3);
  expect(powerSteps(CFG)[2].coinPrice).toBe(0);
});

test('a sale edit and a Unity change of the same field: the admin picks Unity', async ({ page }) => {
  await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=sale', 'weapon-item');
  await expect(page.locator('[data-pg-field="priceCoin"] input').first()).toHaveValue('۱۲۰۰۰');
  await typeNumber(page, 'requiredLevel', '۰');
  await page.locator('[data-pg-save]').click();
  await expect(page.locator('[data-pg-field="requiredLevel"]').first()).toHaveClass(/pg-f--error/);
  await page.locator('[data-pg-discard]').click();
  await expect(page.locator('[data-pg-field="requiredLevel"] input').first()).toHaveValue('۶');
  await expect(page.locator('[data-pg-field="requiredLevel"]').first()).not.toHaveClass(/pg-f--error/);
  await typeNumber(page, 'priceCoin', '۱۵۰۰۰');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(GUN).priceCoin).toBe(15000);
  const u = dataOf(GUN);
  const out = await unityPush([{ ...card(GUN, u.persianName, CFG, 18000, 6), data: { ...u, priceCoin: 18000 } }]);
  expect(JSON.stringify(out)).toContain('conflict');
  const sync = await openPage(page, '#/pp/weapon-sync', 'weapon-sync');
  await expect(sync.locator('[data-pg-conflict="priceCoin"]')).toBeVisible();
  const el = await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=sync', 'weapon-item');
  const c = el.locator('[data-pg-conflict="priceCoin"]');
  await c.locator('input[data-pg-pick="unity"]').check();
  await c.locator('[data-pg-resolve]').click();
  await expect(el.locator('[data-pg-conflict="priceCoin"]')).toHaveCount(0);
  await expect.poll(() => dataOf(GUN).priceCoin).toBe(18000);
});

test('a new weapon copies the template config and waits for Unity', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon-new?template=' + GUN_B, 'weapon-new');
  await el.locator('[data-pg-new-id]').fill(GUN_NEW);
  await el.locator('[data-pg-path="persianName"]').fill('سلاح تازه');
  await el.locator('[data-pg-path="persianName"]').press('Tab');
  await el.locator('[data-pg-next]').click();
  const price = el.locator('[data-pg-path="priceCoin"]');
  await price.fill('۷۰۰۰');
  await price.press('Tab');
  await el.locator('[data-pg-next]').click();
  await expect(el.locator('.pg-dl')).toContainText(GUN_NEW);
  await page.locator('[data-pg-create-car]').click();
  await page.locator('[data-pp-page="weapon-item"]').waitFor();
  trackMade();
  const d = dataOf(GUN_NEW);
  expect(d.priceCoin).toBe(7000);
  expect(d.persianName).toBe('سلاح تازه');
  expect(d.config.$asset).not.toBe(CFG_B);
  made.push(d.config.$asset);
  const cfg = dataOf(d.config.$asset);
  expect(cfg.gunClass).toBe('Handgun');
  expect(cfg[B('GunNameFa')]).toBe('سلاح تازه');
  expect(cfg[B('Visual')]).toBeNull();
  expect(cfg[B('Setting')][B('Power')].steps.length).toBe(3);
  expect(sql(`SELECT waiting_unity FROM pp_garage_sync WHERE asset_id=${q(GUN_NEW)}`).trim()).toBe('t');
});

test('the weapon list and page fit a 390px phone in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CONSOLE_URL + '/#/pp/weapon');
  await page.evaluate(() => localStorage.setItem('color-mode', 'dark'));
  const el = await openPage(page, '#/pp/weapon', 'weapon');
  await expect(el.locator(`[data-pg-car="${GUN}"]`)).toBeVisible();
  await noHorizontalScroll(page);
  for (const tab of ['spec', 'upgrades', 'sale']) {
    await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=' + tab, 'weapon-item');
    await noHorizontalScroll(page);
  }
  await openPage(page, '#/pp/weapon-settings', 'weapon-settings');
  await noHorizontalScroll(page);
  await page.evaluate(() => localStorage.setItem('color-mode', 'light'));
});
