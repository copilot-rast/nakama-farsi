import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { consoleApi, deleteUser, devicePlayer, must, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql } from '../../lib/db';
import { CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const COLL = 'e2e_sys_' + k;
const users: string[] = [];
const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
let before: any = {};
let after: any = {};
let keyId = '';

test.describe.configure({ mode: 'serial' });

const page$ = (page: Page) => page.locator('#economy-root [data-system-overview]');
const summary = async () => must<any>(consoleApi('GET', '/v2/console/base/system/summary'));

async function openOverview(page: Page) {
  await page.goto(CONSOLE_URL + '/#/system/home');
  await expect(page$(page)).toBeVisible({ timeout: 20_000 });
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true');
  await expect(page$(page).locator('[data-sv-part]').first()).toBeVisible();
}

test.beforeAll(async () => {
  before = (await summary()).counts;
  const a = await devicePlayer('e2e-sv-' + k);
  users.push(a.id);
  sql(`INSERT INTO storage (collection, key, user_id, value, version, read, write, create_time, update_time)
    VALUES ('${COLL}', 'a', '${a.id}', '{}', md5('${COLL}a'), 1, 1, now(), now()), ('${COLL}', 'b', '${a.id}', '{}', md5('${COLL}b'), 1, 1, now() - interval '10 days', now() - interval '10 days')`);
  const made = await must<any>(consoleApi('POST', '/v2/console/base/devkit/api-keys', { name: 'e2e sys ' + k, scopes: ['schema:read'], expiresInDays: 3 }));
  keyId = made.item.id;
  after = (await summary()).counts;
});

test.afterAll(async () => {
  sql(`DELETE FROM storage WHERE collection='${COLL}'`);
  if (keyId) {
    await consoleApi('POST', '/v2/console/base/devkit/api-keys/' + keyId + '/revoke', {});
    await consoleApi('DELETE', '/v2/console/base/devkit/api-keys/' + keyId);
  }
  for (const id of users) await deleteUser(id);
});

test('the summary counts what happened', async () => {
  expect(after.storage).toBe(before.storage + 2);
  expect(after.storage7).toBe(before.storage7 + 1);
  expect(after.storagePrev7).toBe(before.storagePrev7 + 1);
  expect(after.collections).toBe(before.collections + 1);
  expect(after.apiKeys).toBe(before.apiKeys + 1);
  expect(after.keysExpiring).toBe(before.keysExpiring + 1);
  const s = await summary();
  expect(s.daily).toHaveLength(30);
  expect(s.daily[29].storage).toBeGreaterThan(0);
  expect(typeof s.update.status).toBe('string');
});

test('the skeleton mirrors the page while it loads', async ({ page }) => {
  await page.route('**/v2/console/base/system/summary', async (r) => { await new Promise((x) => setTimeout(x, 1500)); r.continue().catch(() => {}); });
  await page.goto(CONSOLE_URL + '/#/system/home');
  const busy = page.locator('#economy-root [data-system-overview][aria-busy=true]');
  await expect(busy).toBeVisible({ timeout: 20_000 });
  await expect(busy.locator('.k-po-skel-kpi')).toHaveCount(4);
  await expect(busy.locator('.k-po-chart--skel')).toHaveCount(1);
  await expect(busy.locator('.k-card')).toHaveCount(4);
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true', { timeout: 10_000 });
  await expect(page$(page).locator('.k-skel')).toHaveCount(0);
  await expect(page$(page).locator('.k-card')).toHaveCount(4);
});

test('cards show the real numbers and the chart switches', async ({ page }) => {
  const now = (await summary()).counts;
  await openOverview(page);
  const o = page$(page);
  await expect(page.locator('#economy-root')).toContainText('نمای کلی سامانه');
  await expect(o.locator('[data-po-kpi=storage] .k-kpi-value')).toHaveText(fa(now.storage7));
  await expect(o.locator('[data-po-kpi=keys] .k-kpi-value')).toHaveText(fa(now.apiKeys));
  await expect(o.locator('[data-sv-todo=expiring] .k-po-list-num')).toHaveText(fa(now.keysExpiring));
  await expect(o.locator('[data-sv-part=storage] .k-po-list-num')).toHaveText(fa(now.storage));
  await expect(o.locator('[data-sv-part]')).toHaveCount(7);
  await expect(o.locator('[data-sv-todo]')).toHaveCount(4);
  await expect(o.locator('.k-ic:not(:has(svg))')).toHaveCount(0);
  await expect(o).not.toContainText(/\b(sv|po)\.[a-z]+/);
  await expect(o.locator('.k-po-chart-col')).toHaveCount(30);
  await o.locator('.k-po-chart-col--today').hover();
  await expect(o.locator('.k-po-chart-tip b')).toHaveText(/[۱-۹]/);
  for (const [label, field] of [['داده‌های بازی', 'data'], ['پیکربندی', 'config'], ['گروه‌ها', 'groups']]) {
    await o.locator('[data-sv-metric]').getByText(label, { exact: true }).click();
    await expect(o.locator(`[data-po-chart=${field}]`)).toBeVisible();
  }
  await noHorizontalScroll(page);
});

const LINKS: [string, RegExp][] = [
  ['[data-po-kpi-link=storage]', /^#\/storage$/],
  ['[data-po-kpi-link=data]', /^#\/assets\/entries$/],
  ['[data-po-kpi-link=config]', /^#\/system\/tools\/config$/],
  ['[data-po-kpi-link=keys]', /^#\/devkit\/api-keys$/],
  ['[data-sv-part=updates]', /^#\/system\/updates$/],
  ['[data-sv-part=groups]', /^#\/groups$/],
  ['[data-sv-todo=expiring]', /^#\/devkit\/api-keys$/],
];

test('every card opens its page', async ({ page }) => {
  for (const [sel, hash] of LINKS) {
    await openOverview(page);
    await page$(page).locator(sel).click();
    await expect.poll(() => page.evaluate(() => location.hash), { message: sel }).toMatch(hash);
  }
});

test('the systems menu starts with the overview', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/system/updates');
  const side = page.locator('.pl-side a.pl-nav');
  await expect(side.first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.pl-side a.pl-nav[href="#/system/home"]')).toContainText('نمای کلی');
});

test('devkit pages use the kit list card and settings card', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/devkit/api-keys');
  const root = page.locator('#devkit-root');
  await expect(root.locator('.k-page-title')).toHaveText('کلیدهای API', { timeout: 20_000 });
  await expect(root.locator('.dk-list [data-devkit-list="api-keys"]')).toBeVisible();
  await expect(root.locator('[data-devkit-list="api-keys"] tbody tr').filter({ hasText: 'e2e sys ' + k })).toBeVisible();
  await expect(root.locator('.dk-settings .k-ic svg').first()).toBeVisible();
  await page.goto(CONSOLE_URL + '/#/devkit/rpc-schema');
  await expect(root.locator('[data-devkit-count]')).toHaveText(/RPC/, { timeout: 20_000 });
  await expect(root.locator('.dk-filters .k-select-btn--chip')).toHaveCount(1);
  await noHorizontalScroll(page);
});

test('native system lists sit in one card under the page title', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/groups');
  const list = page.locator('#main div[data-pl-list]');
  await expect(list).toBeVisible({ timeout: 20_000 });
  const outer = await list.evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(outer).toBe('0px');
  const card = list.locator(':scope > div.flex-col.min-w-0 > div:not([class])');
  await expect(card).toHaveCount(1);
  expect(await card.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('12px');
});

test('Persian placeholders stay right to left and typed codes turn left to right', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/insights/overview');
  const input = page.locator('#ins-root .ia-filters input[name=platform]');
  await expect(input).toBeVisible({ timeout: 20_000 });
  expect(await input.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl');
  await input.fill('android');
  expect(await input.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
});

test('mobile and English hold together', async ({ page, spawn }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openOverview(page);
  await noHorizontalScroll(page);
  const m = await spawn({ signedIn: true, mobile: true, locale: 'en', mode: 'dark', width: 390, height: 844 });
  await openOverview(m);
  await expect(m.locator('#economy-root')).toContainText('System overview');
  await expect(page$(m)).not.toContainText(/sv\.|po\.chart/);
  await noHorizontalScroll(m);
});

test('search finds the overview', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/players');
  await expect(page.locator('.pl-side')).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('نمای کلی سامانه');
  await page.locator('.pl-pal').getByText('نمای کلی سامانه').first().click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/system/home');
  await expect(page$(page)).toBeVisible();
});
