import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { dropPanel, noHorizontalScroll, open, root } from '../../lib/console';
import { deleteUser, devicePlayer, uid } from '../../lib/api';
import { API_URL } from '../../lib/env';

test.use({ pageOpts: { signedIn: true, mobile: true } } as any);

const PAGES = [
  '#/project-settings/categories',
  '#/project-settings/tags',
  '#/economy/overview',
  '#/economy/progress/currencies',
  '#/economy/rewards/prizes',
  '#/economy/products',
  '#/economy/gifts',
  '#/economy/growth/events',
  '#/economy/growth/events/prizes',
  '#/economy/progress/metas/rules',
  '#/economy/progress/metas/relations',
  '#/economy/progress/metas/levels',
  '#/economy/progress/streaks',
  '#/economy/progress/tasks',
  '#/economy/progress/tasks/groups',
  '#/economy/items',
  '#/economy/progress/achievements',
  '#/economy/play/chance',
  '#/economy/rewards/groups',
  '#/economy/play/games',
  '#/publication/ads/banners',
  '#/publication/ads/banners/placements',
  '#/publication/ads/sponsors',
  '#/publication/messages/auto',
  '#/publication/messages/categories',
  '#/economy/growth/events/report',
  '#/project-settings/events',
  '#/economy/payments',
  '#/publication/content/faqs',
  '#/publication/content/news',
  '#/publication/content/comments',
  '#/publication/messages/notifications',
  '#/publication/messages/notifications/new',
  '#/project-settings/payment-methods',
  '#/project-settings/sms',
  '#/project-settings/email',
  '#/project-settings/languages',
  '#/project-settings/brand',
  '#/project-settings/setup',
  '#/project-settings/countries',
  '#/project-settings/accounts',
  '#/project-settings/friends',
  '#/project-settings/otp',
  '#/project-settings/app-versions',
  '#/project-settings/app-versions/new',
  '#/project-settings/report-titles',
  '#/project-settings/report-rules',
  '#/moderation/people/manage',
  '#/moderation/flags/reports',
  '#/moderation/flags/reports/players',
  '#/moderation/people/restrictions',
  '#/moderation/chat/words',
  '#/moderation/chat/quota',
  '#/moderation/chat/quota/settings',
  '#/moderation/chat/quota/report',
  '#/system/updates',
  '#/project-settings/voice',
  '#/project-settings/updates-source',
];

test.describe('console at 390px', () => {
  for (const hash of PAGES) {
    test(`${hash} fits the phone and lists become cards`, async ({ page }) => {
      await open(page, hash);
      await expect(root(page)).toBeVisible();
      await noHorizontalScroll(page);
      const tables = root(page).locator('table.eco-table');
      for (let i = 0; i < (await tables.count()); i++) {
        const t = tables.nth(i);
        await expect(t.locator('thead')).toBeHidden();
        const row = t.locator('tbody tr').first();
        if (await row.count()) {
          expect(await row.evaluate((el) => getComputedStyle(el).display)).toBe('block');
          const label = await row.locator('td').nth(1).evaluate((el) => getComputedStyle(el, '::before').content).catch(() => 'none');
          expect(label).not.toBe('none');
        }
      }
    });
  }

  test('editor drawer and setup wizard fit the phone', async ({ page }) => {
    await open(page, '#/economy/products/new');
    const panel = page.locator('[data-economy="panel"] .k-modal--steps');
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(390);
    await noHorizontalScroll(page);
    await dropPanel(page);
    await open(page, '#/project-settings/setup');
    await page.locator('[data-setup-open]').click();
    const wiz = page.locator('[data-economy="setup"]');
    await expect(wiz).toBeVisible();
    const steps = wiz.locator('.setup-step');
    await expect(steps).toHaveCount(7);
    const wb = await wiz.boundingBox();
    expect(wb!.width).toBeLessThanOrEqual(390);
    const overflow = await wiz.evaluate((el) => {
      const body = el.querySelector('.setup-body') as HTMLElement;
      return body ? body.scrollWidth - body.clientWidth : 0;
    });
    expect(overflow).toBeLessThanOrEqual(1);
    await wiz.locator('[data-setup-later]').click();
    await expect(wiz).toHaveCount(0);
  });
});

const NATIVE_PHONE = ['#/', '#/players', '#/players/00000000-0000-0000-0000-000000000000', '#/players/00000000-0000-0000-0000-000000000000/wallet', '#/players/00000000-0000-0000-0000-000000000000/storage', '#/groups', '#/storage', '#/notifications', '#/runtime', '#/settings/users', '#/settings/config', '#/api-explorer'];

test.describe('native console at 390px with the plane shell', () => {
  for (const hash of NATIVE_PHONE) {
    test(`${hash} fits the phone, tables become labelled cards`, async ({ page }) => {
      if (hash === '#/') await page.addInitScript(() => localStorage.setItem('nakama.plane.server', 'open'));
      await page.goto('/' + hash);
      await page.locator('.pl-menu').waitFor();
      await page.waitForFunction(() => !document.querySelector('#main .animate-pulse'));
      await page.waitForTimeout(300);
      await noHorizontalScroll(page);
      await expect(page.locator('.pl-rail')).toBeHidden();
      const table = page.locator('#main table[data-pl-cards]').first();
      if (await table.count()) {
        await expect(table.locator('thead')).toBeHidden();
        const cell = table.locator('tbody tr td[data-pl-label]').first();
        if (await cell.count()) {
          expect(await cell.evaluate((el) => getComputedStyle(el, '::before').content)).not.toBe('none');
          const box = await cell.boundingBox();
          expect(box!.width).toBeGreaterThan(200);
        }
      }
      for (const b of await page.locator('#main > div.sticky button:visible, #main > div.sticky a:visible').all()) {
        const r = await b.boundingBox();
        if (r) expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(36);
      }
    });
  }

  test('the menu button opens the rail and sidebar as a sheet from the start side, every section is listed, Escape closes', async ({ page }) => {
    await page.goto('/#/players');
    await page.locator('.pl-menu').click();
    await expect(page.locator('html')).toHaveClass(/pl-sheet-open/);
    const rail = page.locator('.pl-rail');
    const side = page.locator('.pl-side');
    await expect(rail).toBeVisible();
    await expect(side).toBeVisible();
    await page.waitForTimeout(400);
    const rb = await rail.boundingBox();
    expect(rb!.x + rb!.width).toBeGreaterThan(380);
    const sb = await side.boundingBox();
    expect(sb!.x).toBeGreaterThanOrEqual(0);
    expect(sb!.x + sb!.width).toBeLessThanOrEqual(rb!.x + 1);
    await expect(side.locator('.pl-side-label')).not.toHaveCount(1);
    await side.locator('a[href^="#/economy/shop"]').click();
    await expect(page).toHaveURL(/#\/economy\/shop\/products/);
    await expect(page.locator('html')).not.toHaveClass(/pl-sheet-open/);
    await page.locator('.pl-menu').click();
    await expect(page.locator('html')).toHaveClass(/pl-sheet-open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveClass(/pl-sheet-open/);
  });

  test('a native editor opens as a bottom sheet and closes', async ({ page }) => {
    const who = await devicePlayer('e2e-' + uid('sheet'));
    const put = await fetch(API_URL + '/v2/storage', { method: 'PUT', headers: { Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ objects: [{ collection: 'e2e_sheet', key: 'k', value: '{"a":1}', permission_read: 1, permission_write: 1 }] }) });
    expect(put.status).toBe(200);
    try {
      await sheetCheck(page);
    } finally {
      await deleteUser(who.id);
    }
  });
});

async function sheetCheck(page: Page) {
  await page.goto('/#/storage');
  const row = page.locator('#main tbody tr').filter({ hasText: 'e2e_sheet' }).first();
  await row.waitFor();
  await row.click();
  const form = page.locator('div.fixed.inset-0.flex.justify-end > .x-form');
  await expect(form).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  const b = await form.boundingBox();
  expect(b!.width).toBeGreaterThanOrEqual(388);
  expect(Math.round(b!.y + b!.height)).toBeGreaterThanOrEqual(843);
  await noHorizontalScroll(page);
  await form.locator('button', { hasText: 'انصراف' }).click();
  await expect(form).toHaveCount(0);
}
