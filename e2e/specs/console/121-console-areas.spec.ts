import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base } from '../../lib/api';
import { restoreConfig } from '../../lib/db';
import { CONSOLE_URL } from '../../lib/env';
import { go, noHorizontalScroll, open, psWindow, root, settle } from '../../lib/console';

const MODES = ['بازی', 'بازیکنان', 'دارایی‌های بازی', 'اقتصاد', 'رقابت', 'انتشار', 'گفتگو و پشتیبانی', 'آنالیتیکس', 'سامانه و توسعه'];

const SIDE: Record<string, string[]> = {
  'بازی': ['داشبورد', 'بازیکنان', 'دارایی‌های بازی', 'اقتصاد', 'رقابت', 'انتشار', 'گفتگو و پشتیبانی', 'آنالیتیکس', 'سامانه و توسعه'],
  'بازیکنان': ['بازیکنان'],
  'دارایی‌های بازی': ['ماشین', 'هلی‌کوپتر', 'سلاح', 'داستان', 'مکان‌های ویژه', 'گفت‌وگوها', 'آب‌وهوا و ترافیک', 'ماشین‌های هوش مصنوعی', 'افکت و صدا', 'رابط کاربری', 'تنظیمات کلی بازی'],
  'اقتصاد': ['نمای کلی', 'فروشگاه', 'پیشرفت', 'جایزه‌ها', 'بازی‌ها', 'رشد'],
  'رقابت': ['نمای کلی', 'تورنمنت‌ها', 'جام و لیگ', 'کلن‌ها', 'جدول امتیاز', 'مرحله‌ها', 'آزمون‌ها'],
  'انتشار': ['نمای کلی', 'محتوا', 'تبلیغات', 'پیام به بازیکن'],
  'گفتگو و پشتیبانی': ['نمای کلی', 'گزارش‌ها', 'گفتگو', 'پشتیبانی'],
  'آنالیتیکس': ['آنالیتیکس'],
  'سامانه و توسعه': ['نمای کلی', 'به‌روزرسانی‌ها', 'ابزار سرور', 'داده و محتوای بازی', 'پکیج یونیتی', 'توسعه', 'ذخیره‌سازی', 'گروه‌ها', 'مسابقه‌ها'],
};

const AREAS: { hash: string; title: string; tabs: string[]; current: string; lists?: string[]; tools?: string[] }[] = [
  { hash: '#/players', title: '', tabs: ['نمای کلی', 'همهٔ بازیکنان', 'تعلیق و بی‌صدا', 'فعالیت'], current: 'همهٔ بازیکنان', lists: ['بازیکنان', 'حساب‌ها'] },
  { hash: '#/moderation/people/restrictions', title: 'بازیکنان', tabs: ['نمای کلی', 'همهٔ بازیکنان', 'تعلیق و بی‌صدا', 'فعالیت'], current: 'تعلیق و بی‌صدا' },
  { hash: '#/storage', title: '', tabs: ['داده‌ها', 'نمایه‌ها'], current: 'داده‌ها' },
  { hash: '#/economy/progress/metas/rules', title: 'پیشرفت', tabs: ['ارزها', 'متاها', 'تسک‌ها', 'دستاوردها', 'روزهای پیاپی'], current: 'متاها', lists: ['متاها', 'قانون‌ها', 'رابطه‌ها', 'جدول سطح‌ها'] },
  { hash: '#/economy/rewards/groups', title: 'جایزه‌ها', tabs: ['جایزه‌ها', 'گروه‌های جایزه'], current: 'گروه‌های جایزه' },
  { hash: '#/economy/play/bots', title: 'بازی‌ها', tabs: ['بازی‌ها', 'مسابقه‌ها', 'ربات‌ها', 'بازی شانس'], current: 'ربات‌ها', lists: ['ربات‌ها', 'بات پنهان'] },
  { hash: '#/economy/growth/events', title: 'رشد', tabs: ['رویدادها', 'کدهای معرف'], current: 'رویدادها', lists: ['رویدادها', 'جایزه‌ها'], tools: ['گزارش رویدادها', 'تنظیمات'] },
  { hash: '#/economy/shop/payments', title: 'فروشگاه', tabs: ['محصولات', 'پیشنهادها', 'تخفیف‌ها', 'آیتم‌ها', 'آواتار', 'هدیه‌ها', 'پرداخت'], current: 'پرداخت', lists: ['پرداخت‌ها', 'خرید درون‌برنامه'], tools: ['درگاه‌ها', 'تنظیمات'] },
  { hash: '#/publication/content/news', title: 'محتوا', tabs: ['اخبار', 'سؤال‌های متداول', 'کامنت‌ها'], current: 'اخبار', lists: ['خبرها', 'صف بررسی', 'منبع‌ها'], tools: ['گزارش دریافت', 'واکنش‌ها', 'تنظیمات'] },
  { hash: '#/publication/ads/banners', title: 'تبلیغات', tabs: ['بنرها', 'اسپانسرها'], current: 'بنرها', tools: ['جایگاه‌های بنر'] },
  { hash: '#/publication/messages/notifications', title: 'پیام به بازیکن', tabs: ['اعلان‌ها', 'اعلان‌های خودکار', 'دسته‌ها'], current: 'اعلان‌ها', lists: ['ارسال‌شده‌ها', 'صندوق بازیکن‌ها'] },
  { hash: '#/moderation/flags/reports', title: 'گزارش‌ها', tabs: ['گزارش پیام‌ها', 'گزارش بازیکن‌ها'], current: 'گزارش پیام‌ها', tools: ['عنوان‌های گزارش', 'قوانین گزارش'] },
  { hash: '#/moderation/chat/stickers', title: 'گفتگو', tabs: ['فیلتر کلمات', 'سهمیهٔ پیام خصوصی', 'استیکرها', 'اتاق‌های ویس', 'پیام‌ها'], current: 'استیکرها', lists: ['بسته‌ها', 'پیام سریع', 'گفتگوی مسابقه'], tools: ['تنظیمات'] },
  { hash: '#/support/desk/tickets', title: 'پشتیبانی', tabs: ['تیکت‌ها', 'گفتگوی زنده'], current: 'تیکت‌ها', tools: ['بخش‌ها', 'پاسخ‌های آماده', 'تنظیمات'] },
  { hash: '#/system/tools/rules', title: 'ابزار سرور', tabs: ['قانون‌های سرور', 'داده‌های نمونه', 'انتقال تنظیمات', 'پیکربندی بازی'], current: 'قانون‌های سرور' },
  { hash: '#/system/data/content', title: 'داده و محتوای بازی', tabs: ['داده‌های بازی', 'بسته‌ها'], current: 'بسته‌ها', lists: ['بسته‌های داده', 'محتوای دانلودی'], tools: ['تنظیمات محتوا', 'تنظیمات'] },
  { hash: '#/system/updates', title: 'به‌روزرسانی‌ها', tabs: [], current: '', tools: ['ریپوی بالایی'] },
  { hash: '#/system/analytics/heatmaps', title: 'آنالیتیکس', tabs: ['نمای کلی', 'کاربران فعال', 'ماندگاری', 'قیف‌ها', 'کاوش رویدادها', 'جلسه‌ها', 'هیت‌مپ'], current: 'هیت‌مپ' },
];

const BUNDLES: { hash: string; title: string; tabs: string[]; current: string; lists?: string[]; tools?: string[] }[] = [
  { hash: '#/cups/templates', title: 'تورنمنت‌ها', tabs: ['فهرست', 'تکراری‌ها'], current: 'تکراری‌ها', tools: ['تنظیمات'] },
  { hash: '#/trophies/seasons', title: 'جام و لیگ', tabs: ['لیگ‌ها', 'جام بازیکنان', 'فصل‌ها'], current: 'فصل‌ها', tools: ['تنظیمات'] },
  { hash: '#/clans/wars', title: 'کلن‌ها', tabs: ['فهرست', 'سطح‌ها', 'جنگ‌ها', 'دورها', 'گالری', 'تصویرهای ارسالی'], current: 'جنگ‌ها', tools: ['تنظیمات'] },
  { hash: '#/leaderboardx/boards', title: 'جدول امتیاز', tabs: ['جدول‌ها', 'رتبه‌های زنده', 'برنده‌ها'], current: 'جدول‌ها', lists: ['جدول‌ها', 'جدول‌های پایه'], tools: ['گزارش', 'تنظیمات'] },
  { hash: '#/campaign/chapters', title: 'مرحله‌ها', tabs: ['فصل‌ها', 'مرحله‌ها'], current: 'فصل‌ها', tools: ['گزارش', 'تنظیمات'] },
  { hash: '#/quiz/results', title: 'آزمون‌ها', tabs: ['پک‌ها', 'سؤال‌ها', 'مأموریت‌ها', 'دوئل‌ها', 'گزارش‌ها'], current: 'گزارش‌ها', lists: ['بازیکنان', 'نتیجه', 'آمار'], tools: ['ورود و خروج', 'تنظیمات'] },
  { hash: '#/insights/active', title: 'آنالیتیکس', tabs: ['نمای کلی', 'کاربران فعال', 'ماندگاری', 'قیف‌ها', 'کاوش رویدادها', 'جلسه‌ها', 'هیت‌مپ'], current: 'کاربران فعال' },
  { hash: '#/devkit/api-keys', title: 'توسعه', tabs: ['کاوشگر API', 'ماژول‌ها', 'ابزار توسعه'], current: 'ابزار توسعه', lists: ['پیام‌های خطا', 'کلیدهای API', 'نقشهٔ RPCها'] },
  { hash: '#/assets/entries', title: 'داده و محتوای بازی', tabs: ['داده‌های بازی', 'بسته‌ها'], current: 'داده‌های بازی', tools: ['تنظیمات'] },
];

const REDIRECTS: [string, string][] = [
  ['#/economy/currencies', '#/economy/progress/currencies'],
  ['#/economy/metas', '#/economy/progress/metas'],
  ['#/economy/metas/rules', '#/economy/progress/metas/rules'],
  ['#/economy/meta-rules', '#/economy/progress/metas/rules'],
  ['#/economy/metas/levels', '#/economy/progress/metas/levels'],
  ['#/economy/tasks/groups', '#/economy/progress/tasks/groups'],
  ['#/economy/achievements', '#/economy/progress/achievements'],
  ['#/economy/streaks', '#/economy/progress/streaks'],
  ['#/economy/prizes', '#/economy/rewards/prizes'],
  ['#/economy/prizes/groups', '#/economy/rewards/groups'],
  ['#/economy/games', '#/economy/play/games'],
  ['#/economy/game-matches', '#/economy/play/matches'],
  ['#/economy/bots', '#/economy/play/bots'],
  ['#/economy/bots/stealth', '#/economy/play/bots/stealth'],
  ['#/economy/chance-games', '#/economy/play/chance'],
  ['#/economy/events', '#/economy/growth/events'],
  ['#/economy/events/prizes', '#/economy/growth/events/prizes'],
  ['#/economy/events/report', '#/economy/growth/events/report'],
  ['#/economy/referrals', '#/economy/growth/referrals'],
  ['#/publication/faqs', '#/publication/content/faqs'],
  ['#/publication/news', '#/publication/content/news'],
  ['#/publication/news/review', '#/publication/content/news/review'],
  ['#/publication/news/settings', '#/publication/content/news/settings'],
  ['#/publication/comments?status=pending', '#/publication/content/comments?status=pending'],
  ['#/publication/banners', '#/publication/ads/banners'],
  ['#/publication/banners/placements', '#/publication/ads/banners/placements'],
  ['#/publication/sponsors', '#/publication/ads/sponsors'],
  ['#/publication/notifications', '#/publication/messages/notifications'],
  ['#/publication/notifications/categories', '#/publication/messages/categories'],
  ['#/publication/auto-rules', '#/publication/messages/auto'],
  ['#/publication/remote-config', '#/system/tools/config'],
  ['#/moderation/players', '#/moderation/people/manage'],
  ['#/moderation/restrictions', '#/moderation/people/restrictions'],
  ['#/moderation/activity', '#/moderation/people/activity'],
  ['#/moderation/reports?status=open', '#/moderation/flags/reports?status=open'],
  ['#/moderation/player-reports', '#/moderation/flags/reports/players'],
  ['#/moderation/chat-words', '#/moderation/chat/words'],
  ['#/moderation/chat-quota', '#/moderation/chat/quota'],
  ['#/moderation/chat-quota/report', '#/moderation/chat/quota/report'],
  ['#/moderation/stickers', '#/moderation/chat/stickers'],
  ['#/moderation/stickers/channels', '#/moderation/chat/stickers/match'],
  ['#/moderation/voice-rooms', '#/moderation/chat/voice'],
  ['#/support/tickets?status=waiting', '#/support/desk/tickets?status=waiting'],
  ['#/support/live-chat', '#/support/desk/live'],
  ['#/system/server-rules', '#/system/tools/rules'],
  ['#/system/sample-data', '#/system/tools/samples'],
  ['#/system/config-transfer', '#/system/tools/transfer'],
  ['#/system/content', '#/system/data/content'],
  ['#/system/content/settings', '#/system/data/content/settings'],
  ['#/system/insights', '#/system/analytics/server'],
  ['#/system/insights/heatmaps', '#/system/analytics/heatmaps'],
];

function exact(hash: string) {
  return new RegExp(hash.replace(/[/#?.]/g, '\\$&') + '$');
}

async function home(page: Page) {
  await page.goto(CONSOLE_URL + '/#/');
  await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached', timeout: 20_000 });
  await page.locator('.pl-rail .pl-mode').first().waitFor({ state: 'attached' });
}

async function hashGo(page: Page, hash: string) {
  await page.evaluate((h) => { location.hash = h; }, hash);
}

function strip(page: Page) {
  return page.locator('.eco-hub').first();
}

async function checkStrip(page: Page, a: { title: string; tabs: string[]; current: string; lists?: string[]; tools?: string[] }) {
  const s = strip(page);
  await expect(s).toBeVisible();
  if (a.tabs.length) {
    await expect(s.locator('a.eco-tab').first()).toBeVisible();
    expect((await s.locator('a.eco-tab').allTextContents()).map((x) => x.replace(/[۰-۹0-9]+$/, '').trim()).filter((x) => a.tabs.includes(x))).toEqual(a.tabs);
    await expect(s.locator('a.eco-tab[aria-current="page"]')).toHaveText(new RegExp('^' + a.current + '[۰-۹0-9]*$'));
  } else {
    await expect(s.locator('a.eco-tab')).toHaveCount(0);
  }
  if (a.lists) await expect(s.locator('[data-hub-list]')).toHaveText(a.lists);
  if (a.tools) await expect(s.locator('[data-hub-tool]')).toHaveText(a.tools);
}

async function palette(page: Page, text: string) {
  await page.locator('.pl-side-search').click();
  await page.locator('.pl-pal-input:visible').fill(text);
}

test.describe('console areas: one link per area, tabs and tools on every page', () => {
  test('the rail has nine modes and each mode lists its area links', async ({ page }) => {
    await home(page);
    const modes = page.locator('.pl-rail .pl-mode[data-pl-mode]:not([data-pl-mode="settings"])');
    await expect(modes.first()).toBeVisible();
    const labels = (await modes.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || ''))).filter((l) => MODES.includes(l));
    expect(labels).toEqual(MODES);
    for (let i = 0; i < MODES.length; i++) {
      const mode = page.locator('.pl-rail .pl-mode[aria-label="' + MODES[i] + '"]');
      await mode.click();
      await expect(page.locator('.pl-side .pl-side-label').first()).toHaveText(MODES[i]);
      await expect(page.locator('.pl-side .pl-side-scroll a.pl-nav .pl-nav-label').first()).toBeVisible();
      expect((await page.locator('.pl-side .pl-side-scroll a.pl-nav .pl-nav-label').allTextContents()).filter((x) => SIDE[MODES[i]].includes(x))).toEqual(SIDE[MODES[i]]);
    }
    await expect(page.locator('.pl-side .pl-group-head')).toHaveCount(0);
  });

  test('economy pages show their area title, tabs, second level and tools', async ({ page }) => {
    await home(page);
    for (const a of AREAS) {
      await hashGo(page, a.hash);
      await expect(page, a.hash).toHaveURL(exact(a.hash));
      if (a.title) await expect(root(page).locator('h1').first()).toHaveText(a.title);
      await checkStrip(page, a);
      await noHorizontalScroll(page);
    }
  });

  test('native and bundle pages get the same tab chrome without leaving their own URLs', async ({ page }) => {
    await home(page);
    for (const a of BUNDLES) {
      await hashGo(page, a.hash);
      await expect(page, a.hash).toHaveURL(exact(a.hash));
      await checkStrip(page, a);
    }
    await hashGo(page, '#/notifications');
    await checkStrip(page, { title: '', tabs: ['اعلان‌ها', 'اعلان‌های خودکار', 'دسته‌ها'], current: 'اعلان‌ها', lists: ['ارسال‌شده‌ها', 'صندوق بازیکن‌ها'] });
    await expect(page.locator('.eco-hub [data-hub-list="x-notifications"]')).toHaveAttribute('aria-selected', 'true');
    await page.locator('.eco-hub [data-hub-list="notifications"]').click();
    await expect(page).toHaveURL(exact('#/publication/messages/notifications'));
    await hashGo(page, '#/chat');
    await checkStrip(page, { title: '', tabs: ['فیلتر کلمات', 'سهمیهٔ پیام خصوصی', 'استیکرها', 'اتاق‌های ویس', 'پیام‌ها'], current: 'پیام‌ها' });
    await hashGo(page, '#/leaderboards');
    await checkStrip(page, { title: '', tabs: ['جدول‌ها', 'رتبه‌های زنده', 'برنده‌ها'], current: 'جدول‌ها', lists: ['جدول‌ها', 'جدول‌های پایه'] });
    await hashGo(page, '#/payments');
    await checkStrip(page, { title: '', tabs: ['محصولات', 'پیشنهادها', 'تخفیف‌ها', 'آیتم‌ها', 'آواتار', 'هدیه‌ها', 'پرداخت'], current: 'پرداخت', lists: ['پرداخت‌ها', 'خرید درون‌برنامه'] });
    await hashGo(page, '#/players');
    await page.locator('.eco-hub [data-hub-list="players"]').click();
    await expect(page).toHaveURL(exact('#/moderation/people/manage'));
    await settle(page);
    await expect(page.locator('[data-hub-foreign]')).toHaveCount(0);
  });

  test('every old link lands on its new area page', async ({ page }) => {
    await open(page, '#/economy/overview');
    for (const [from, to] of REDIRECTS) {
      await go(page, from);
      await expect(page, from).toHaveURL(exact(to));
      await expect(root(page).locator('.eco-hub').first(), from).toBeVisible();
    }
  });

  test('tools: settings open in the side panel, reports replace the list with a back link, project settings tools open their section', async ({ page }) => {
    await open(page, '#/moderation/chat/quota');
    await root(page).locator('[data-hub-tool="chat-quota-settings"]').click();
    await expect(page).toHaveURL(exact('#/moderation/chat/quota/settings'));
    await expect(page.locator('[data-hub-panel="chat-quota-settings"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(exact('#/moderation/chat/quota'));
    await root(page).locator('[data-hub-tool="chat-quota-report"]').click();
    await expect(page).toHaveURL(exact('#/moderation/chat/quota/report'));
    await settle(page);
    await expect(root(page).locator('[data-hub-back]')).toHaveText('بازگشت به سهمیهٔ پیام خصوصی');
    await root(page).locator('[data-hub-back]').click();
    await expect(page).toHaveURL(exact('#/moderation/chat/quota'));
    await go(page, '#/support/desk/tickets');
    await root(page).locator('[data-hub-tool="support-canned"]').click();
    await expect(page).toHaveURL(exact('#/project-settings/support-canned'));
    await expect(psWindow(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/support\/desk\/tickets/);
    await hashGo(page, '#/campaign/stages');
    await page.locator('.eco-hub [data-hub-tool="x-campaign-report"]').click();
    await expect(page).toHaveURL(exact('#/campaign/report'));
    await expect(page.locator('.eco-hub [data-hub-back]')).toHaveText('بازگشت به مرحله‌ها');
  });

  test('settings: console settings is one link and project settings sections are grouped', async ({ page }) => {
    await home(page);
    await page.locator('.pl-rail [data-pl-mode="settings"]').click();
    await expect(page.locator('.pl-side .pl-side-scroll a.pl-nav')).toHaveText(['تنظیمات کنسول', 'تنظیمات پروژه']);
    await page.locator('.pl-side a.pl-nav', { hasText: 'تنظیمات کنسول' }).click();
    await expect(page).toHaveURL(exact('#/settings/users'));
    await open(page, '#/project-settings/brand');
    await expect(psWindow(page).locator('[data-ps-group]')).toHaveText(['عمومی', 'حساب و ورود', 'دسته و تگ', 'ارسال پیام', 'پرداخت', 'تنظیمات صفحه‌ها']);
    await expect(psWindow(page).locator('[role="tab"]').first()).toHaveAttribute('data-ps-section', 'brand');
  });

  test('Ctrl K finds area pages, second-level lists, tools and pages on native and bundle routes', async ({ page }) => {
    await home(page);
    const want: [string, string][] = [
      ['بات پنهان', '#/economy/play/bots/stealth'],
      ['قانون‌های متا', '#/economy/progress/metas/rules'],
      ['صف بررسی', '#/publication/content/news/review'],
      ['صندوق اعلان بازیکن‌ها', '#/notifications'],
      ['تورنمنت‌های تکراری', '#/cups/templates'],
      ['دسته‌های دوئل', '#/quiz/duel-categories'],
      ['هیت‌مپ', '#/system/analytics/heatmaps'],
      ['کلیدهای API', '#/devkit/api-keys'],
      ['خرید درون‌برنامه', '#/payments'],
      ['تنظیمات سهمیهٔ پیام', '#/moderation/chat/quota/settings'],
    ];
    for (const [text, href] of want) {
      await palette(page, text);
      const hit = page.locator('.pl-pal-row', { hasText: text }).first();
      await expect(hit, text).toBeVisible();
      await hit.click();
      await expect(page, text).toHaveURL(exact(href));
    }
  });

  test('module switches hide areas, tabs and Ctrl K entries; badges still add up', async ({ page }) => {
    const before = (await base.get('/console-modules')).disabled || [];
    try {
      await base.put('/console-modules', { disabled: ['campaign', 'bots', 'stealth-bots', 'game-matches', 'insights', 'support'] });
      await home(page);
      await page.evaluate(() => (window as any).NakamaConsole.modules.ready());
      await page.reload();
      await page.locator('.pl-rail .pl-mode').first().waitFor();
      await expect(page.locator('.pl-rail .pl-mode[data-pl-mode="analytics"]')).toHaveCount(0);
      await page.locator('.pl-rail .pl-mode[data-pl-mode="compete"]').click();
      await expect(page.locator('.pl-side a.pl-nav', { hasText: 'مرحله‌ها' })).toHaveCount(0);
      await page.locator('.pl-rail .pl-mode[data-pl-mode="community"]').click();
      await expect(page.locator('.pl-side .pl-side-scroll a.pl-nav')).toHaveText(['نمای کلی', /^گزارش‌ها[۰-۹0-9]*$/, 'گفتگو']);
      await hashGo(page, '#/economy/play/games');
      await expect(page.locator('.eco-hub a.eco-tab')).toHaveText(['بازی‌ها', 'بازی شانس']);
      await hashGo(page, '#/economy/play/bots');
      await expect(page.locator('[data-mod-off="bots"]')).toBeVisible();
      await palette(page, 'بات پنهان');
      await expect(page.locator('.pl-pal-row', { hasText: 'بات پنهان' })).toHaveCount(0);
      await page.keyboard.press('Escape');
      await base.put('/console-modules', { disabled: ['stealth-bots'] });
      await page.reload();
      await hashGo(page, '#/economy/play/bots');
      await expect(page.locator('.eco-hub [data-hub-list]')).toHaveCount(0);
      await hashGo(page, '#/economy/play/bots/stealth');
      await expect(page.locator('[data-mod-off="stealth-bots"]')).toBeVisible();
    } finally {
      await base.put('/console-modules', { disabled: before });
      restoreConfig();
    }
  });

  test('390px: tabs scroll sideways inside their strip, the page does not', async ({ spawn }) => {
    const page = await spawn({ mobile: true, signedIn: true });
    await home(page);
    for (const h of ['#/moderation/chat/stickers', '#/campaign/stages', '#/players', '#/economy/shop/offers', '#/system/analytics/heatmaps']) {
      await hashGo(page, h);
      await expect(strip(page)).toBeVisible();
      await noHorizontalScroll(page);
      const tabs = strip(page).locator('.eco-tabs');
      if (await tabs.count()) {
        const ok = await tabs.evaluate((el) => getComputedStyle(el).overflowX === 'auto' || el.scrollWidth <= el.clientWidth);
        expect(ok, h).toBe(true);
      }
    }
  });
});
