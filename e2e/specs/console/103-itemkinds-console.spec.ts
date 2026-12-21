import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, eco, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const SOURCE = 'E2E.Card' + k;
let savedSettings: any = null;
let createdKind = '';
let createdKey = '';

test.describe.configure({ mode: 'serial' });

const root = (page: Page) => page.locator('#itemkinds-root');
const panel = (page: Page) => page.locator('[data-ik=panel] [role=dialog]');

async function openPage(page: Page, sub: string) {
  await page.goto(CONSOLE_URL + '/#/itemkinds/' + sub);
  await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached', timeout: 20_000 });
  await expect(root(page).locator(`[data-ik-page="itemkinds/${sub}"]`)).toBeVisible();
  await expect(root(page).getByText('در حال بارگذاری…')).toHaveCount(0);
  await expect(root(page).locator('[aria-busy=true]')).toHaveCount(0);
}

test.beforeAll(async () => {
  savedSettings = (await base.get('/itemkinds/settings')).settings;
});

test.afterAll(async () => {
  const list = (await base.get('/itemkinds/routes')).routes || [];
  for (const r of list) if (r.sourceType === SOURCE) await base.del('/itemkinds/routes/' + r.id);
  if (savedSettings) await base.put('/itemkinds/settings', savedSettings);
  if (createdKey) {
    const d = await base.get('/itemkinds/kinds/' + createdKind + '/items?q=' + encodeURIComponent(createdKey));
    for (const it of d.items || []) if (it.key === createdKey) await eco.del('/items/' + it.id);
  }
});

test('kinds API answers and the sidebar group only shows when a kind is registered', async ({ page }) => {
  const d = await base.get('/itemkinds/kinds');
  expect(Array.isArray(d.kinds)).toBe(true);
  await openPage(page, 'routes');
  const group = page.locator('.x-drawer [data-ik-group="itemkinds"]');
  if (d.kinds.length === 0) await expect(group).toHaveCount(0);
  else await expect(group.locator('[data-ik-nav]')).toHaveCount(d.kinds.filter((x: any) => x.enabled !== false).length + 3);
});

test('admin adds, edits and removes a route from the router page', async ({ page }) => {
  await openPage(page, 'routes');
  await root(page).locator('[data-ik-route-new]').click();
  const p = panel(page);
  await expect(p).toBeVisible();
  await p.locator('input[name=sourceType]').fill(SOURCE);
  await p.locator('textarea[name=match]').fill('{"category.$.$name": "Vehicle"}');
  await p.locator('select[name=role]').selectOption('dependent', { force: true });
  await p.locator('[data-ik-save=route]').click();
  await expect(p).toHaveCount(0);
  const row = root(page).locator(`[data-ik-row]`).filter({ hasText: SOURCE });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('به‌روز می‌کند');
  const stored = ((await base.get('/itemkinds/routes')).routes || []).find((r: any) => r.sourceType === SOURCE);
  expect(stored.match).toEqual({ 'category.$.$name': 'Vehicle' });
  expect(stored.origin).toBe('');

  await row.click();
  await expect(p).toBeVisible();
  await p.locator('textarea[name=match]').fill('{not json');
  await p.locator('[data-ik-save=route]').click();
  await expect(p.locator('[data-ik-msg]')).toContainText('JSON');
  await p.locator('textarea[name=match]').fill('');
  await p.locator('input[name=priority]').fill('۵۰');
  await p.locator('[data-ik-save=route]').click();
  await expect(p).toHaveCount(0);
  const edited = ((await base.get('/itemkinds/routes')).routes || []).find((r: any) => r.sourceType === SOURCE);
  expect(edited.priority).toBe(50);
  expect(edited.match).toEqual({});

  await root(page).locator(`[data-ik-row]`).filter({ hasText: SOURCE }).click();
  await p.locator(`[data-ik-route-delete="${edited.id}"]`).click();
  await page.locator('.k-dialog .k-dialog-foot button').last().click();
  await expect(root(page).locator(`[data-ik-row]`).filter({ hasText: SOURCE })).toHaveCount(0);
});

test('admin opens an item as a page from its card, saves it, and creates a new one', async ({ page }) => {
  const kinds = ((await base.get('/itemkinds/kinds')).kinds || []).filter((x: any) => x.enabled !== false);
  test.skip(kinds.length === 0, 'no item kinds registered');
  const kind = kinds[0];
  await page.goto(CONSOLE_URL + '/#/itemkinds/kind/' + kind.key);
  await expect(root(page).locator('[data-ik-page="itemkinds/kind"]')).toBeVisible({ timeout: 20_000 });
  const card = root(page).locator('a.ik-card').first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(new RegExp('#/itemkinds/kind/' + kind.key + '/[^/]+$'));
  const detail = root(page).locator('[data-ik-page="itemkinds/item"]');
  await expect(detail.locator('.ik-hero-title')).toBeVisible();
  await expect(page.locator('[data-hub-foreign]')).toHaveCount(0);
  await detail.locator('[data-ik-save=item]').click();
  await expect(page.locator('[data-ik=toasts]')).toContainText('ذخیره شد');
  await detail.locator('a.ik-back').click();
  await expect(root(page).locator('a.ik-card').first()).toBeVisible();

  await root(page).locator('[data-ik-new]').click();
  await expect(page).toHaveURL(new RegExp('#/itemkinds/kind/' + kind.key + '/new$'));
  const create = root(page).locator('[data-ik-page="itemkinds/new"]');
  await create.locator('input[name=key]').fill('bad key');
  await create.locator('[data-ik-save=create]').click();
  await expect(create.locator('[data-ik-msg]')).toContainText('کلید');
  const newKey = 'e2e_' + k;
  await create.locator('input[name=key]').fill(newKey);
  await create.locator('[data-ik-save=create]').click();
  await expect(create.locator('[data-ik-msg]')).toContainText('زبان اصلی');
  await create.locator('input[name=name-fa]').fill('آیتم آزمایشی');
  await create.locator('[data-ik-save=create]').click();
  await expect(root(page).locator('[data-ik-page="itemkinds/item"] .ik-hero-key')).toHaveText(newKey);
  createdKind = kind.key;
  createdKey = newKey;
});

test('settings page saves router policies and rejects bad values', async ({ page }) => {
  await openPage(page, 'settings');
  const r = root(page);
  await r.locator('select[name="routing.onDelete"]').selectOption('keep', { force: true });
  await r.locator('details.ik-tech summary').first().click();
  await r.locator('input[name="routing.keepRuns"]').fill('۲۰');
  await r.locator('select[name="inventory.profile"]').selectOption('always', { force: true });
  await r.locator('[data-ik-save="itemkinds/settings"]').click();
  await expect(page.locator('[data-ik=toasts]')).toContainText('ذخیره شد');
  const s = (await base.get('/itemkinds/settings')).settings;
  expect(s.routing.onDelete).toBe('keep');
  expect(s.routing.keepRuns).toBe(20);
  expect(s.inventory.profile).toBe('always');
  await r.locator('input[name="routing.maxDepth"]').fill('99');
  await r.locator('[data-ik-save="itemkinds/settings"]').click();
  await expect(r.locator('[data-ik-msg]')).toContainText('تنظیم درست نیست');
});

test('runs page and the router page fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openPage(page, 'runs');
  await noHorizontalScroll(page);
  await openPage(page, 'routes');
  await noHorizontalScroll(page);
});
