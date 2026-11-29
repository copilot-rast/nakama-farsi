import { expect, test } from '../../lib/fixtures';
import { go, noHorizontalScroll, open, panel, root, settle, settlePanel } from '../../lib/console';

const REDIRECTS: [string, string, string][] = [
  ['#/economy/meta-rules', '#/economy/progress/metas/rules', '[data-hub-list="meta-rules"]'],
  ['#/economy/level-tables', '#/economy/progress/metas/levels', '[data-hub-list="level-tables"]'],
  ['#/economy/meta-relations', '#/economy/progress/metas/relations', '[data-hub-list="meta-relations"]'],
  ['#/economy/task-groups', '#/economy/progress/tasks/groups', '[data-hub-list="task-groups"]'],
  ['#/economy/prize-groups', '#/economy/rewards/groups', 'a[data-hub-tab="groups"]'],
  ['#/economy/event-types', '#/economy/growth/events', '[data-hub-list="event-types"]'],
  ['#/economy/event-rules', '#/economy/growth/events/prizes', '[data-hub-list="event-rules"]'],
  ['#/economy/event-log', '#/economy/growth/events/report', '[data-hub-tool="event-log"]'],
  ['#/publication/banner-lists', '#/publication/ads/banners/placements', '[data-hub-tool="banner-lists"]'],
  ['#/publication/notify-categories', '#/publication/messages/categories', 'a[data-hub-tab="categories"]'],
];

function exact(hash: string) {
  return new RegExp(hash.replace(/[/#?.]/g, '\\$&') + '$');
}

async function current(page: import('@playwright/test').Page, sel: string) {
  const el = root(page).locator(sel).first();
  const attr = (await el.getAttribute('role')) === 'tab' ? 'aria-selected' : 'aria-current';
  await expect(el).toHaveAttribute(attr, attr === 'aria-selected' ? 'true' : 'page');
}

test.describe('navigation: one link per area, tabbed pages and old links', () => {
  test('the economy sidebar has no folding groups, one link per area', async ({ page }) => {
    await open(page, '#/economy/overview');
    await expect(page.locator('.pl-side .pl-group-head')).toHaveCount(0);
    const base = ['نمای کلی', 'فروشگاه', 'پیشرفت', 'جایزه‌ها', 'بازی‌ها', 'رشد'];
    await expect(page.locator('.pl-side .pl-side-scroll a.pl-nav .pl-nav-label').first()).toBeVisible();
    expect((await page.locator('.pl-side .pl-side-scroll a.pl-nav .pl-nav-label').allTextContents()).filter((x) => base.includes(x))).toEqual(base);
    await go(page, '#/economy/play/games');
    await expect(page.locator('.pl-side a.pl-nav[aria-current="page"]')).toHaveText('بازی‌ها');
    await go(page, '#/economy/items');
    await expect(page.locator('.pl-side a.pl-nav[aria-current="page"]')).toHaveText('فروشگاه');
  });

  test('a tabbed page keeps its tab in the URL, over a reload and in the breadcrumbs', async ({ page }) => {
    await open(page, '#/economy/rewards/prizes');
    const tabs = root(page).locator('[data-economy-tabs="rewards"] a.eco-tab');
    await expect(tabs).toHaveText(['جایزه‌ها', 'گروه‌های جایزه']);
    await expect(tabs.first()).toHaveAttribute('aria-current', 'page');
    await tabs.nth(1).click();
    await expect(page).toHaveURL(exact('#/economy/rewards/groups'));
    await settle(page);
    await expect(root(page).locator('h1')).toHaveText('جایزه‌ها');
    await expect(tabs.nth(1)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.pl-side a.pl-nav[aria-current="page"]')).toHaveText('جایزه‌ها');
    await expect(page.locator('.pl-crumbs .pl-crumb-link')).toHaveText(['اقتصاد', 'جایزه‌ها']);
    await expect(page.locator('.pl-crumbs .pl-crumb-current')).toHaveText('گروه‌های جایزه');
    await page.reload();
    await root(page).waitFor();
    await settle(page);
    await expect(tabs.nth(1)).toHaveAttribute('aria-current', 'page');
    await go(page, '#/economy/overview');
    await expect(page.locator('.pl-side a.pl-nav', { hasText: 'جایزه‌ها' })).toHaveAttribute('href', '#/economy/rewards/groups');
    await go(page, '#/economy/rewards/groups/new');
    await settlePanel(page);
    await expect(tabs.nth(1)).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(exact('#/economy/rewards/groups'));
    await open(page, '#/economy/growth/events/report?source=server');
    await expect(root(page).locator('[data-economy-tabs="growth"] a.eco-tab')).toHaveText(['رویدادها', 'کدهای معرف']);
    await expect(root(page).locator('[data-hub-tool="event-log"]')).toHaveAttribute('aria-current', 'page');
    await expect(root(page).locator('[data-hub-back]')).toHaveText('بازگشت به رویدادها');
  });

  test('every old link opens its tab under the new address and keeps the rest of the link', async ({ page }) => {
    await open(page, '#/economy/overview');
    for (const [from, to, sel] of REDIRECTS) {
      await go(page, from);
      await expect(page).toHaveURL(exact(to));
      await current(page, sel);
    }
    await open(page, '#/economy/event-types?q=login');
    await expect(page).toHaveURL(exact('#/economy/growth/events?q=login'));
    await open(page, '#/economy/metas/levels/new');
    await expect(page).toHaveURL(exact('#/economy/progress/metas/levels/new'));
    await settlePanel(page);
    await current(page, '[data-hub-list="level-tables"]');
  });

  test('Ctrl K finds pages and the tabs inside them', async ({ page }) => {
    await open(page, '#/economy/overview');
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input').fill('جایگاه');
    const row = page.locator('.pl-pal-row').first();
    await expect(row.locator('.pl-pal-label')).toHaveText('جایگاه‌های بنر');
    await expect(row.locator('.pl-pal-group')).toHaveText('انتشار · تبلیغات');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(exact('#/publication/ads/banners/placements'));
    await expect(page.locator('.pl-pal-input')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input').fill('قانون‌های متا');
    await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-label')).toHaveText('قانون‌های متا');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(exact('#/economy/progress/metas/rules'));
    await expect(page.locator('.pl-pal-input')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input').fill('آیتم');
    await expect(page.locator('.pl-pal-row').first().locator('.pl-pal-group')).toHaveText('اقتصاد · فروشگاه');
  });

  test('English labels, and tabs at 390px in dark mode without sideways scroll', async ({ spawn }) => {
    const page = await spawn({ signedIn: true, locale: 'en', mode: 'dark', mobile: true });
    await open(page, '#/economy/growth/events/prizes');
    await expect(root(page).locator('[data-economy-tabs="growth"] a.eco-tab')).toHaveText(['Events', 'Referral codes']);
    await expect(root(page).locator('[data-hub-list]')).toHaveText(['Events', 'Prizes']);
    await noHorizontalScroll(page);
    await page.locator('.pl-menu').click();
    await expect(page.locator('.pl-side .pl-side-label').first()).toHaveText('Economy');
    const box = await page.locator('.pl-side a.pl-nav').first().boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(36);
  });
});
