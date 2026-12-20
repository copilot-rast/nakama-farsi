import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { consoleApi, deleteUser, devicePlayer, must, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql } from '../../lib/db';
import { CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const KEY = 'e2e_' + k;
const users: string[] = [];
const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
let before: any = {};
let after: any = {};

test.describe.configure({ mode: 'serial' });

const page$ = (page: Page) => page.locator('#economy-root [data-publication-overview]');
const summary = async () => (await must<any>(consoleApi('GET', '/v2/console/publication/summary'))).counts;

async function openOverview(page: Page) {
  await page.goto(CONSOLE_URL + '/#/publication/summary');
  await expect(page$(page)).toBeVisible({ timeout: 20_000 });
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true');
  await expect(page$(page).locator('[data-pu-part]').first()).toBeVisible();
}

test.beforeAll(async () => {
  before = await summary();
  const p = await devicePlayer('e2e-pu-' + k);
  users.push(p.id);
  sql(`WITH n AS (INSERT INTO publication_news (id, title, status, published_at) VALUES (gen_random_uuid(), '{"fa":"${KEY}"}', 'pending_review', now()) RETURNING id)
    INSERT INTO publication_news_comment (id, news_id, user_id, message, is_accepted) SELECT gen_random_uuid(), n.id, '${p.id}', '${KEY}', false FROM n;
    INSERT INTO publication_notification (id, channel, title, body, target, status, recipient_count, sent_count, opened_count, created_by, created_at, updated_at)
    VALUES (gen_random_uuid(), 'in_app', '{"fa":"${KEY}"}', '{"fa":"${KEY}"}', '{}', 'failed', 4, 3, 1, '${KEY}', now() - interval '1 hour', now()),
           (gen_random_uuid(), 'in_app', '{"fa":"${KEY}"}', '{"fa":"${KEY}"}', '{}', 'done', 2, 2, 0, '${KEY}', now() - interval '30 hours', now());`);
  after = await summary();
});

test.afterAll(async () => {
  sql(`DELETE FROM publication_notification WHERE created_by='${KEY}';
    DELETE FROM publication_news_comment WHERE message='${KEY}';
    DELETE FROM publication_news WHERE title->>'fa'='${KEY}';`);
  for (const id of users) await deleteUser(id);
});

test('the summary counts what happened', async () => {
  expect(after.pendingNews).toBe(before.pendingNews + 1);
  expect(after.pendingComments).toBe(before.pendingComments + 1);
  expect(after.comments7).toBe(before.comments7 + 1);
  expect(after.sentToday).toBe(before.sentToday + 3);
  expect(after.sentPrevDay).toBe(before.sentPrevDay + 2);
  expect(after.sent30).toBe(before.sent30 + 5);
  expect(after.opened30).toBe(before.opened30 + 1);
  expect(after.failedNotices).toBe(before.failedNotices + 1);
});

test('the skeleton mirrors the page while it loads', async ({ page }) => {
  await page.route('**/v2/console/publication/summary', async (r) => { await new Promise((x) => setTimeout(x, 1500)); r.continue().catch(() => {}); });
  await page.goto(CONSOLE_URL + '/#/publication/summary');
  const busy = page.locator('#economy-root [data-publication-overview][aria-busy=true]');
  await expect(busy).toBeVisible({ timeout: 20_000 });
  await expect(busy.locator('.k-po-skel-kpi')).toHaveCount(4);
  await expect(busy.locator('.k-po-chart--skel')).toHaveCount(1);
  await expect(busy.locator('.k-card')).toHaveCount(4);
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true', { timeout: 10_000 });
  await expect(page$(page).locator('.k-skel')).toHaveCount(0);
  await expect(page$(page).locator('.k-card')).toHaveCount(4);
});

test('cards show the real numbers', async ({ page }) => {
  await openOverview(page);
  const o = page$(page);
  await expect(page.locator('#economy-root')).toContainText('نمای کلی انتشار');
  await expect(o.locator('[data-po-kpi=sent] .k-kpi-value')).toHaveText(fa(after.sentToday));
  await expect(o.locator('[data-po-kpi=sent]')).toContainText('دیروز ' + fa(after.sentPrevDay));
  await expect(o.locator('[data-po-kpi=news] .k-kpi-value')).toHaveText(fa(after.publishedNews));
  await expect(o.locator('[data-po-kpi=comments] .k-kpi-value')).toHaveText(fa(after.pendingComments));
  await expect(o.locator('[data-pu-todo=review] .k-po-list-num')).toHaveText(fa(after.pendingNews));
  await expect(o.locator('[data-pu-todo=failed] .k-po-list-num')).toHaveText(fa(after.failedNotices));
  await expect(o.locator('[data-pu-todo=failed] .k-po-list-num')).not.toHaveClass(/--zero/);
  await expect(o.locator('[data-pu-part=news] .k-po-list-num')).toHaveText(fa(after.news));
  await expect(o.locator('[data-pu-result=opened] .k-po-list-sub')).toContainText(fa(after.sent30));
  await expect(o.locator('[data-pu-part]')).toHaveCount(8);
  await expect(o.locator('[data-pu-todo]')).toHaveCount(6);
  await expect(o.locator('.k-ic:not(:has(svg))')).toHaveCount(0);
  await expect(o).not.toContainText(/\b[a-z]+\.[a-z]+\.[a-z]+/);
  await noHorizontalScroll(page);
});

test('the chart switches between messages, banner views, comments and readers', async ({ page }) => {
  await openOverview(page);
  const o = page$(page);
  const seg = o.locator('[data-pu-metric]');
  await expect(o.locator('[data-po-chart=sent]')).toBeVisible();
  await expect(o.locator('.k-po-chart-col')).toHaveCount(30);
  await o.locator('.k-po-chart-col--today').hover();
  await expect(o.locator('.k-po-chart-tip b')).toHaveText(/[۱-۹]/);
  for (const [label, field] of [['نمایش بنر', 'views'], ['کامنت‌ها', 'comments'], ['خوانندهٔ خبر', 'readers']]) {
    await seg.getByText(label, { exact: true }).click();
    await expect(o.locator(`[data-po-chart=${field}]`)).toBeVisible();
  }
});

const LINKS: [string, string][] = [
  ['[data-po-kpi-link=news]', '#/publication/content/news'],
  ['[data-po-kpi-link=sent]', '#/publication/messages/notifications'],
  ['[data-po-kpi-link=views]', '#/publication/ads/banners'],
  ['[data-po-kpi-link=comments]', '#/publication/content/comments'],
  ['[data-pu-part=faqs]', '#/publication/content/faqs'],
  ['[data-pu-part=sponsors]', '#/publication/ads/sponsors'],
  ['[data-pu-part=auto]', '#/publication/messages/auto'],
  ['[data-pu-part=categories]', '#/publication/messages/categories'],
  ['[data-pu-todo=review]', '#/publication/content/news/review'],
  ['[data-pu-todo=ingest]', '#/publication/content/news/log'],
];

test('every card opens its page', async ({ page }) => {
  for (const [sel, hash] of LINKS) {
    await openOverview(page);
    await page$(page).locator(sel).click();
    await expect.poll(() => page.evaluate(() => location.hash), { message: sel }).toBe(hash);
  }
});

test('the bare section address opens the overview with its own sidebar', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/publication');
  await expect(page$(page)).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/publication/summary');
  await expect(page.locator('.pl-sidebar, .x-drawer').first()).toContainText('محتوا');
});

test('mobile and English hold together', async ({ page, spawn }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openOverview(page);
  await noHorizontalScroll(page);
  const m = await spawn({ signedIn: true, mobile: true, locale: 'en', mode: 'dark', width: 390, height: 844 });
  await openOverview(m);
  await expect(m.locator('#economy-root')).toContainText('Publishing overview');
  await expect(page$(m)).not.toContainText(/pu\.|po\.chart/);
  await noHorizontalScroll(m);
});

test('search finds the overview', async ({ page }) => {
  await openOverview(page);
  await page.goto(CONSOLE_URL + '/#/players');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('نمای کلی انتشار');
  await page.locator('.pl-pal').getByText('نمای کلی انتشار').first().click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/publication/summary');
  await expect(page$(page)).toBeVisible();
});
