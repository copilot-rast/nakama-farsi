import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { consoleApi, deleteUser, devicePlayer, must, rpc, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql } from '../../lib/db';
import { CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const ROOM = 'e2e_' + k;
const users: string[] = [];
const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
let before: any = {};
let after: any = {};
let msgIds: string[] = [];

test.describe.configure({ mode: 'serial' });

const page$ = (page: Page) => page.locator('#economy-root [data-community-overview]');
const summary = async () => (await must<any>(consoleApi('GET', '/v2/console/base/community/summary'))).counts;

async function openOverview(page: Page) {
  await page.goto(CONSOLE_URL + '/#/moderation/talk');
  await expect(page$(page)).toBeVisible({ timeout: 20_000 });
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true');
  await expect(page$(page).locator('[data-cv-part]').first()).toBeVisible();
}

async function openMessages(page: Page, q = ROOM) {
  await page.goto(CONSOLE_URL + '/#/moderation/chat/messages?q=' + encodeURIComponent(q));
  await expect(page.locator('#economy-root .eco-list tbody tr').first()).toBeVisible({ timeout: 20_000 });
}

test.beforeAll(async () => {
  before = await summary();
  const a = await devicePlayer('e2e-cv-a-' + k);
  const b = await devicePlayer('e2e-cv-b-' + k);
  users.push(a.id, b.id);
  const ins = (ago: string, text: string) => `INSERT INTO message (id, code, sender_id, username, stream_mode, stream_subject, stream_descriptor, stream_label, content, create_time, update_time)
    VALUES (gen_random_uuid(), 0, '${a.id}', '${a.username}', 2, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', '${ROOM}', '{"message":"${text} ${ROOM}"}', now() - interval '${ago}', now() - interval '${ago}') RETURNING id`;
  const one = (q: string) => sql(q).split('\n')[0].trim();
  msgIds = [one(ins('5 minutes', 'سلام')), one(ins('10 minutes', 'تبلیغ کانال')), one(ins('30 hours', 'دیروز'))];
  await must(rpc(b, 'base_report_message', { messageId: msgIds[1], titleKey: 'spam', note: '' }));
  await must(rpc(a, 'base_support_ticket_create', { subject: 'تیکت ' + ROOM, departmentKey: 'general', body: 'سلام', lang: 'fa' }));
  after = await summary();
});

test.afterAll(async () => {
  sql(`DELETE FROM base_chat_report WHERE channel_label='${ROOM}'; DELETE FROM message WHERE stream_label='${ROOM}';
    DELETE FROM base_support_ticket WHERE user_id IN ('${users.join("','")}');`);
  for (const id of users) await deleteUser(id);
});

test('the summary counts what happened', async () => {
  expect(after.messagesToday).toBe(before.messagesToday + 2);
  expect(after.messagesPrevDay).toBe(before.messagesPrevDay + 1);
  expect(after.openReports).toBe(before.openReports + 1);
  expect(after.reports7).toBe(before.reports7 + 1);
  expect(after.waitingTickets).toBe(before.waitingTickets + 1);
  expect(after.unassignedTickets).toBe(before.unassignedTickets + 1);
  expect(after.tickets7).toBe(before.tickets7 + 1);
});

test('the skeleton mirrors the page while it loads', async ({ page }) => {
  await page.route('**/v2/console/base/community/summary', async (r) => { await new Promise((x) => setTimeout(x, 1500)); r.continue().catch(() => {}); });
  await page.goto(CONSOLE_URL + '/#/moderation/talk');
  const busy = page.locator('#economy-root [data-community-overview][aria-busy=true]');
  await expect(busy).toBeVisible({ timeout: 20_000 });
  await expect(busy.locator('.k-po-skel-kpi')).toHaveCount(4);
  await expect(busy.locator('.k-po-chart--skel')).toHaveCount(1);
  await expect(busy.locator('.k-card')).toHaveCount(4);
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true', { timeout: 10_000 });
  await expect(page$(page).locator('.k-skel')).toHaveCount(0);
  await expect(page$(page).locator('.k-card')).toHaveCount(4);
});

test('cards show the real numbers and the chart switches', async ({ page }) => {
  const now = await summary();
  await openOverview(page);
  const o = page$(page);
  await expect(page.locator('#economy-root')).toContainText('نمای کلی گفتگو و پشتیبانی');
  await expect(o.locator('[data-po-kpi=messages] .k-kpi-value')).toHaveText(fa(now.messagesToday));
  await expect(o.locator('[data-po-kpi=reports] .k-kpi-value')).toHaveText(fa(now.openReports + now.openPlayerReports));
  await expect(o.locator('[data-po-kpi=tickets] .k-kpi-value')).toHaveText(fa(now.waitingTickets));
  await expect(o.locator('[data-cv-todo=reports] .k-po-list-num')).toHaveText(fa(now.openReports));
  await expect(o.locator('[data-cv-todo=unassigned] .k-po-list-num')).toHaveText(fa(now.unassignedTickets));
  await expect(o.locator('[data-cv-part]')).toHaveCount(7);
  await expect(o.locator('[data-cv-todo]')).toHaveCount(5);
  await expect(o.locator('.k-ic:not(:has(svg))')).toHaveCount(0);
  await expect(o).not.toContainText(/\b(cv|po)\.[a-z]+/);
  await expect(o.locator('.k-po-chart-col')).toHaveCount(30);
  await o.locator('.k-po-chart-col--today').hover();
  await expect(o.locator('.k-po-chart-tip b')).toHaveText(/[۱-۹]/);
  for (const [label, field] of [['گزارش‌ها', 'reports'], ['تیکت‌ها', 'tickets'], ['گفتگوی زنده', 'chats']]) {
    await o.locator('[data-cv-metric]').getByText(label, { exact: true }).click();
    await expect(o.locator(`[data-po-chart=${field}]`)).toBeVisible();
  }
  await noHorizontalScroll(page);
});

const LINKS: [string, RegExp][] = [
  ['[data-po-kpi-link=messages]', /^#\/moderation\/chat\/messages\?from=player$/],
  ['[data-po-kpi-link=reports]', /^#\/moderation\/flags\/reports\?status=open$/],
  ['[data-po-kpi-link=tickets]', /^#\/support\/desk\/tickets\?status=waiting$/],
  ['[data-po-kpi-link=chats]', /^#\/support\/desk\/live$/],
  ['[data-cv-part=words]', /^#\/moderation\/chat\/words$/],
  ['[data-cv-part=voice]', /^#\/moderation\/chat\/voice$/],
  ['[data-cv-todo=players]', /^#\/moderation\/flags\/reports\/players\?status=active$/],
];

test('every card opens its page', async ({ page }) => {
  for (const [sel, hash] of LINKS) {
    await openOverview(page);
    await page$(page).locator(sel).click();
    await expect.poll(() => page.evaluate(() => location.hash), { message: sel }).toMatch(hash);
  }
});

test('messages list finds, explains and deletes a message', async ({ page }) => {
  await openMessages(page);
  const rows = page.locator('#economy-root .eco-list tbody tr');
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText('سلام ' + ROOM);
  await expect(rows.first()).toContainText('اتاق گفتگو');
  await expect(rows.first()).toContainText(ROOM);
  await page.locator('[data-filter=from] select').selectOption('system');
  await expect(page.locator('#economy-root .eco-list')).toContainText('چیزی پیدا نشد');
  await openMessages(page);
  await rows.first().locator('[data-cm-delete]').click();
  await page.locator('[data-economy=dialog]').getByRole('button', { name: 'پاک کردن پیام' }).click();
  await expect(rows).toHaveCount(2);
  expect(sql(`SELECT count(*) FROM message WHERE id='${msgIds[0]}'`)).toBe('0');
});

test('old message cleanup shows how many will go before deleting', async ({ page }) => {
  const n = (await must<any>(consoleApi('POST', '/v2/console/base/chat-messages/purge', { before: new Date(Date.now() - 86400e3).toISOString(), dryRun: true }))).count;
  expect(n).toBeGreaterThan(0);
  const bad = await consoleApi('POST', '/v2/console/base/chat-messages/purge', { before: new Date(Date.now() + 86400e3).toISOString() });
  expect(bad.status).toBe(400);
  await openMessages(page);
  await page.locator('[data-cm-purge]').click();
  const dlg = page.locator('[data-k-modal=chat-purge]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-cm-purge-ok]')).toBeDisabled();
  await dlg.getByRole('button', { name: 'انصراف' }).click();
  await expect(dlg).toHaveCount(0);
});

test('the old chat address opens the new messages page', async ({ page }) => {
  await page.goto(CONSOLE_URL + '/#/chat');
  await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/^#\/moderation\/chat\/messages/);
  await expect(page.locator('#economy-root .eco-list')).toBeVisible({ timeout: 20_000 });
});

test('mobile and English hold together', async ({ page, spawn }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openOverview(page);
  await noHorizontalScroll(page);
  await openMessages(page);
  await noHorizontalScroll(page);
  const m = await spawn({ signedIn: true, mobile: true, locale: 'en', mode: 'dark', width: 390, height: 844 });
  await openOverview(m);
  await expect(m.locator('#economy-root')).toContainText('Chat and support overview');
  await expect(page$(m)).not.toContainText(/cv\.|po\.chart/);
  await noHorizontalScroll(m);
});

test('search finds the overview and the messages page', async ({ page }) => {
  await openOverview(page);
  await page.goto(CONSOLE_URL + '/#/players');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('نمای کلی گفتگو');
  await page.locator('.pl-pal').getByText('نمای کلی گفتگو و پشتیبانی').first().click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/moderation/talk');
  await expect(page$(page)).toBeVisible();
});
