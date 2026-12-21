import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { consoleApi, deleteUser, devicePlayer, must, uid } from '../../lib/api';
import { removeCampaign } from '../../lib/campaign';
import { removeQuiz, removeQuizPlayer } from '../../lib/quiz';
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

const page$ = (page: Page) => page.locator('#economy-root [data-compete-overview]');
const summary = async () => (await must<any>(consoleApi('GET', '/v2/console/economy/compete/summary'))).counts;

async function openOverview(page: Page) {
  await page.goto(CONSOLE_URL + '/#/economy/compete');
  await expect(page$(page)).toBeVisible({ timeout: 20_000 });
  await expect(page$(page)).not.toHaveAttribute('aria-busy', 'true');
  await expect(page$(page).locator('[data-co-part]').first()).toBeVisible();
}

test.beforeAll(async () => {
  before = await summary();
  const p = await devicePlayer('e2e-co-' + k);
  users.push(p.id);
  sql(`WITH ch AS (INSERT INTO campaign_chapter (id, key) VALUES (gen_random_uuid(), '${KEY}_ch') RETURNING id),
      st AS (INSERT INTO campaign_stage (id, key, chapter_id) SELECT gen_random_uuid(), '${KEY}_st', id FROM ch RETURNING id)
    INSERT INTO campaign_attempt (id, user_id, stage_id, started_at, expires_at, status, success)
    SELECT gen_random_uuid(), '${p.id}', st.id, now() - (x.a || ' minutes')::interval, now() + interval '1 hour', 'closed', x.s
    FROM st, (VALUES (1, true), (2, true), (3, false)) x(a, s);
    INSERT INTO campaign_attempt (id, user_id, stage_id, started_at, expires_at, status, success)
    SELECT gen_random_uuid(), '${p.id}', id, now() - interval '30 hours', now(), 'closed', false FROM campaign_stage WHERE key='${KEY}_st';`);
  sql(`WITH pk AS (INSERT INTO quiz_pack (id, key) VALUES (gen_random_uuid(), '${KEY}_pk') RETURNING id),
      q AS (INSERT INTO quiz_question (id, key, pack_id) SELECT gen_random_uuid(), '${KEY}_q', id FROM pk RETURNING id),
      s AS (INSERT INTO quiz_session (id, user_id, pack_id, status, started_at, expires_at, passed)
        SELECT gen_random_uuid(), '${p.id}', pk.id, 'done', now() - (x.a || ' minutes')::interval, now() + interval '1 hour', x.s FROM pk, (VALUES (1, true), (2, false)) x(a, s) RETURNING id)
    INSERT INTO quiz_question_report (id, user_id, question_id, reason_key) SELECT gen_random_uuid(), '${p.id}', q.id, 'e2e' FROM q;`);
  after = await summary();
});

test.afterAll(async () => {
  for (const id of users) {
    removeQuizPlayer(id);
    sql(`DELETE FROM campaign_attempt WHERE user_id='${id}'`);
  }
  removeCampaign(KEY);
  removeQuiz(KEY);
  for (const id of users) await deleteUser(id);
});

test('the summary counts what was played', async () => {
  expect(after.stagePlaysToday).toBe(before.stagePlaysToday + 3);
  expect(after.stagePlaysPrevDay).toBe(before.stagePlaysPrevDay + 1);
  expect(after.stageWins30).toBe(before.stageWins30 + 2);
  expect(after.stagePlays30).toBe(before.stagePlays30 + 4);
  expect(after.quizPlaysToday).toBe(before.quizPlaysToday + 2);
  expect(after.quizPassed30).toBe(before.quizPassed30 + 1);
  expect(after.reportsOpen).toBe(before.reportsOpen + 1);
  expect(after.chapters).toBe(before.chapters + 1);
  expect(after.stages).toBe(before.stages + 1);
  expect(after.packs).toBe(before.packs + 1);
  expect(after.questions).toBe(before.questions + 1);
});

test('the skeleton mirrors the page while it loads', async ({ page }) => {
  await page.route('**/v2/console/economy/compete/summary', async (r) => { await new Promise((x) => setTimeout(x, 1500)); r.continue().catch(() => {}); });
  await page.goto(CONSOLE_URL + '/#/economy/compete');
  const busy = page.locator('#economy-root [data-compete-overview][aria-busy=true]');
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
  await expect(page.locator('#economy-root')).toContainText('نمای کلی رقابت');
  await expect(o.locator('[data-po-kpi=stages] .k-kpi-value')).toHaveText(fa(after.stagePlaysToday));
  await expect(o.locator('[data-po-kpi=quiz] .k-kpi-value')).toHaveText(fa(after.quizPlaysToday));
  await expect(o.locator('[data-po-kpi=stages]')).toContainText('دیروز ' + fa(after.stagePlaysPrevDay));
  await expect(o.locator('[data-po-kpi=cups] .k-kpi-value')).toHaveText(fa(after.cupsLive));
  await expect(o.locator('[data-po-kpi=wars] .k-kpi-value')).toHaveText(fa(after.warsLive));
  const pct = (a: number, b: number) => fa(Math.round((a / b) * 100)) + '٪';
  await expect(o.locator('[data-co-result=stageWins] .k-po-reach-num')).toHaveText(pct(after.stageWins30, after.stagePlays30));
  await expect(o.locator('[data-co-result=quizPassed] .k-po-reach-num')).toHaveText(pct(after.quizPassed30, after.quizPlays30));
  await expect(o.locator('[data-co-part=campaign] .k-po-list-num')).toHaveText(fa(after.stages));
  await expect(o.locator('[data-co-part=quiz] .k-po-list-num')).toHaveText(fa(after.packs));
  await expect(o.locator('[data-co-todo=reports] .k-po-list-num')).toHaveText(fa(after.reportsOpen));
  await expect(o.locator('[data-co-todo=reports] .k-po-list-num')).not.toHaveClass(/--zero/);
  await expect(o.locator('[data-co-part]')).toHaveCount(6);
  await expect(o.locator('.k-ic:not(:has(svg))')).toHaveCount(0);
  await expect(o.locator('[data-co-todo]')).toHaveCount(5);
  await expect(o).not.toContainText(/\b[a-z]+\.[a-z]+\.[a-z]+/);
  await noHorizontalScroll(page);
});

test('the chart switches between plays, quizzes and scores', async ({ page }) => {
  await openOverview(page);
  const o = page$(page);
  const seg = o.locator('[data-co-metric]');
  await expect(o.locator('[data-po-chart=stagePlays]')).toBeVisible();
  await expect(o.locator('.k-po-chart-col')).toHaveCount(30);
  await o.locator('.k-po-chart-col--today').hover();
  await expect(o.locator('.k-po-chart-tip b')).toHaveText(/[۱-۹]/);
  await seg.getByText('آزمون‌ها').click();
  await expect(o.locator('[data-po-chart=quizPlays]')).toBeVisible();
  await o.locator('.k-po-chart-col--today').hover();
  await expect(o.locator('.k-po-chart-tip b')).toHaveText(/[۱-۹]/);
  await seg.getByText('امتیازهای جدول').click();
  await expect(o.locator('[data-po-chart=scores]')).toBeVisible();
});

const LINKS: [string, string][] = [
  ['[data-po-kpi-link=cups]', '#/cups/list'],
  ['[data-po-kpi-link=wars]', '#/clans/rounds'],
  ['[data-po-kpi-link=stages]', '#/campaign/report'],
  ['[data-po-kpi-link=quiz]', '#/quiz/stats'],
  ['[data-co-part=cups]', '#/cups/list'],
  ['[data-co-part=trophies]', '#/trophies/leagues'],
  ['[data-co-part=clans]', '#/clans/list'],
  ['[data-co-part=boards]', '#/leaderboardx/boards'],
  ['[data-co-part=campaign]', '#/campaign/stages'],
  ['[data-co-part=quiz]', '#/quiz/packs'],
  ['[data-co-todo=uploads]', '#/clans/uploads'],
  ['[data-co-todo=reports]', '#/quiz/reports'],
  ['[data-co-todo=boardPayouts]', '#/leaderboardx/winners'],
];

test('every card opens its page', async ({ page }) => {
  for (const [sel, hash] of LINKS) {
    await openOverview(page);
    await page$(page).locator(sel).click();
    await expect.poll(() => page.evaluate(() => location.hash), { message: sel }).toBe(hash);
  }
});

test('a turned-off part leaves the overview', async ({ page }) => {
  await page.route('**/v2/console/base/console-modules', (r) => r.request().method() === 'GET'
    ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ disabled: ['quiz', 'cups'] }) })
    : r.continue());
  await openOverview(page);
  const o = page$(page);
  await expect(o.locator('[data-po-kpi=quiz], [data-po-kpi=cups], [data-co-part=quiz], [data-co-part=cups], [data-co-todo=reports], [data-co-result=quizPassed]')).toHaveCount(0);
  await expect(o.locator('[data-co-part]')).toHaveCount(4);
  await expect(o.locator('[data-co-metric]')).not.toContainText('آزمون‌ها');
});

test('mobile and English hold together', async ({ page, spawn }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openOverview(page);
  await noHorizontalScroll(page);
  const m = await spawn({ signedIn: true, mobile: true, locale: 'en', mode: 'dark', width: 390, height: 844 });
  await openOverview(m);
  await expect(m.locator('#economy-root')).toContainText('Competition overview');
  await expect(page$(m)).not.toContainText(/co\.|po\.chart/);
  await noHorizontalScroll(m);
});

test('search finds the overview', async ({ page }) => {
  await openOverview(page);
  await page.goto(CONSOLE_URL + '/#/players');
  await page.keyboard.press('Control+k');
  await page.locator('.pl-pal-input').fill('نمای کلی رقابت');
  await page.locator('.pl-pal').getByText('نمای کلی رقابت').first().click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/economy/compete');
  await expect(page$(page)).toBeVisible();
});
