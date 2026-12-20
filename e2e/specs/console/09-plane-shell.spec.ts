import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base } from '../../lib/api';

async function visit(page: Page, hash: string) {
  await page.goto('/' + hash);
  await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached', timeout: 20_000 });
  await page.locator('.pl-side').waitFor();
  await page.waitForFunction(() => !document.querySelector('#main .animate-pulse'));
}

const MODES: [string, string, string][] = [
  ['game', 'بازی', '#/'],
  ['economy', 'اقتصاد', '#/economy/overview'],
  ['compete', 'رقابت', '#/economy/compete'],
  ['publication', 'انتشار', '#/publication/content/news'],
  ['community', 'گفتگو و پشتیبانی', '#/moderation/flags/reports'],
  ['analytics', 'آنالیتیکس', '#/insights/overview'],
  ['system', 'سامانه و توسعه', '#/system/updates'],
];

test.describe('plane shell: look', () => {
  test('flat canvas, white sidebar, Inter + Vazirmatn, and the dark toggle swaps tokens without a reload', async ({ page }) => {
    await visit(page, '#/players');
    await expect(page.locator('html')).toHaveClass(/\bpl\b/);
    await expect(page.locator('.pl-rail')).toBeVisible();
    await expect(page.locator('.pl-side')).toBeVisible();
    const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(font).toContain('Inter Variable');
    expect(font).toContain('Vazirmatn');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.fonts.check('14px Vazirmatn', 'سلام') && document.fonts.check('14px "Inter Variable"', 'Players'))).toBe(true);
    const shadow = await page.locator('.pl-side').evaluate((e) => getComputedStyle(e).boxShadow);
    expect(shadow).toBe('none');
    const light = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--base').trim());
    await page.locator('button.pl-theme').click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    const dark = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--base').trim());
    expect(dark).not.toBe(light);
    await page.locator('button.pl-theme').click();
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  });

  test('?plane=0 brings back the stock console and is remembered; ?plane=1 turns it on again', async ({ page }) => {
    await page.goto('/?plane=0#/players');
    await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached' });
    await expect(page.locator('html')).not.toHaveClass(/\bpl\b/);
    await expect(page.locator('.pl-rail')).toHaveCount(0);
    await page.goto('/#/players');
    await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached' });
    await expect(page.locator('html')).not.toHaveClass(/\bpl\b/);
    await page.goto('/?plane=1#/players');
    await page.locator('.pl-rail').waitFor();
    await expect(page.locator('html')).toHaveClass(/\bpl\b/);
  });

  test('the dashboard leads with game cards and a needs-attention card; server numbers open on demand', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('nakama.plane.server'));
    await visit(page, '#/');
    const home = page.locator('#main .pl-home');
    await expect(home.locator('h2')).toHaveText('امروز در بازی');
    await expect(home.locator('.pl-hk:not(.pl-hk-sk)').first()).toBeVisible();
    for (const key of ['online', 'newPlayers', 'activePlayers']) await expect(home.locator(`[data-pl-home-card="${key}"] .pl-kpi-ic svg.pl-duo`)).toBeVisible();
    await expect(home.locator('[data-pl-home-card="online"] .pl-hk-label')).toHaveText('آنلاین الان');
    await expect(page.locator('#main .pl-attn h2')).toHaveText('نیاز به رسیدگی');
    const bar = page.locator('#main .pl-srv-bar');
    await expect(bar).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#main .pl-kpi').first()).toBeHidden();
    const order = await page.evaluate(() => ['.pl-home', '.pl-attn', '.pl-srv-bar'].map((s) => document.querySelector('#main ' + s)!.getBoundingClientRect().top));
    expect(order[0]).toBeLessThan(order[1]);
    expect(order[1]).toBeLessThan(order[2]);
    await bar.click();
    await expect(bar).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#main .pl-kpi .pl-kpi-ic svg.pl-duo').first()).toBeVisible();
    expect(await page.locator('#main .pl-kpi .pl-kpi-ic').count()).toBeGreaterThanOrEqual(4);
    const kpiTop = await page.locator('#main .pl-kpi').first().evaluate((e) => e.getBoundingClientRect().top);
    expect(kpiTop).toBeGreaterThan(order[2]);
    await bar.click();
    await expect(page.locator('#main .pl-kpi').first()).toBeHidden();
  });

  test('dashboard settings choose the cards and the server section, saved for every admin', async ({ page }) => {
    const before = await base.get('/console-home');
    try {
      await page.addInitScript(() => localStorage.removeItem('nakama.plane.server'));
      await visit(page, '#/');
      const home = page.locator('#main .pl-home');
      await home.locator('.pl-hk:not(.pl-hk-sk)').first().waitFor();
      await home.locator('[data-pl-home-gear]').click();
      const menu = page.locator('.pl-home-menu');
      await expect(menu).toBeVisible();
      await menu.locator('input[name=card][value=newPlayers]').uncheck();
      await menu.locator('input[name=server][value=hidden]').check();
      await menu.locator('.pl-home-save').click();
      await expect(menu).toHaveCount(0);
      await expect(home.locator('[data-pl-home-card="newPlayers"]')).toHaveCount(0);
      await expect(home.locator('[data-pl-home-card="online"]')).toBeVisible();
      await expect(page.locator('#main .pl-srv-bar')).toBeHidden();
      const saved = await base.get('/console-home');
      expect(saved.settings.server).toBe('hidden');
      expect(saved.settings.cards).not.toContain('newPlayers');
      await home.locator('[data-pl-home-gear]').click();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
    } finally {
      await base.put('/console-home', before.settings);
    }
  });
});

test.describe('plane shell: rail, sidebar and top bar', () => {
  test('each rail mode shows its pages in the sidebar and is the only current mode', async ({ page }) => {
    await visit(page, '#/players');
    for (const [id, label, hash] of MODES) {
      const mode = page.locator(`.pl-rail .pl-mode[data-pl-mode="${id}"]`);
      await expect(mode).toHaveAttribute('aria-label', label);
      await mode.click();
      await expect(page).toHaveURL(new RegExp(hash.replace(/[/#?]/g, '\\$&')));
      await expect(page.locator('.pl-side .pl-side-label').first()).toHaveText(label);
      await expect(page.locator('.pl-rail [aria-current]')).toHaveCount(1);
      await expect(mode).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('.pl-side a.pl-nav[aria-current="page"]')).toHaveCount(1);
      const icons = await page.locator('.pl-side a.pl-nav').evaluateAll((as) => as.every((a) => !!a.querySelector('svg')));
      expect(icons).toBe(true);
    }
  });

  test('economy sidebar lists its area links with their icons, current state and breadcrumbs', async ({ page }) => {
    await visit(page, '#/economy/shop/products');
    const side = page.locator('.pl-side a.pl-nav');
    await expect(side).toHaveCount(6);
    for (const [label, crumb] of [['پیشرفت', 'ارزها'], ['جایزه‌ها', 'جایزه‌ها'], ['بازی‌ها', 'بازی‌ها'], ['رشد', 'رویدادها']]) {
      const link = page.locator('.pl-side a.pl-nav', { hasText: label });
      await expect(link.locator('svg')).toHaveCount(1);
      await link.click();
      await expect(link).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('.pl-crumbs .pl-crumb-current')).toHaveText(crumb);
      await expect(page.locator('#economy-root h1').first()).toHaveText(label);
    }
  });

  test('breadcrumbs follow the route and sidebar badges match the old sidebar', async ({ page }) => {
    await visit(page, '#/economy/progress/currencies');
    await expect(page.locator('.pl-crumbs .pl-crumb-current')).toHaveText('ارزها');
    await expect(page.locator('.pl-crumbs')).toContainText('اقتصاد');
    await visit(page, '#/moderation/people/manage');
    await page.locator('.pl-rail .pl-mode[data-pl-mode="community"]').click();
    const old = await page.locator('.x-drawer a[data-economy-page="flags"] .eco-nav-badge').first().textContent({ timeout: 2000 }).catch(() => null);
    const badge = page.locator('.pl-side a[href^="#/moderation/flags"] .pl-badge');
    if (old && old.trim()) await expect(badge).toHaveText(old.trim());
    else await expect(badge).toHaveCount(0);
  });

  test('EN/FA from the top bar; LTR puts the rail on the left', async ({ page }) => {
    await visit(page, '#/economy/progress/currencies');
    let r = await page.locator('.pl-rail').boundingBox();
    expect(r!.x).toBeGreaterThan(1000);
    await page.locator('.pl-seg-lang [data-locale="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.pl-rail .pl-mode[data-pl-mode="economy"]')).toHaveAttribute('aria-label', 'Economy');
    r = await page.locator('.pl-rail').boundingBox();
    expect(r!.x).toBe(0);
    await page.locator('.pl-seg-lang [data-locale="fa-IR"]').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('project settings opens from the rail settings view and the top bar gear, and closes back to the page', async ({ page }) => {
    await visit(page, '#/publication/content/news');
    await page.locator('.pl-rail .pl-mode[data-pl-mode="settings"]').click();
    await page.locator('.pl-side [data-ps-entry="rail"]').click();
    await expect(page.locator('.ps-window')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.ps-window')).toHaveCount(0);
    await expect(page).toHaveURL(/#\/publication\/content\/news$/);
    await page.locator('[data-ps-entry="topbar"]').click();
    await expect(page.locator('.ps-window')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/publication\/content\/news$/);
  });

  test('search from the sidebar jumps to any page, including project settings sections', async ({ page }) => {
    await visit(page, '#/players');
    await page.locator('.pl-side-search').click();
    await page.locator('.pl-pal-input').fill('هدیه');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/economy\/shop\/gifts/);
    await expect(page.locator('.pl-pal-input')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input').fill('پیامک');
    await expect(page.locator('.pl-pal-row').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.pl-pal-input')).toHaveCount(0);
  });

  test('sign-in has no rail and no sidebar', async ({ spawn }) => {
    const page = await spawn({ signedIn: false });
    await page.goto('/#/login');
    await page.locator('input[name="username"]').waitFor();
    await expect(page.locator('html')).toHaveClass(/pl-auth/);
    await expect(page.locator('.pl-rail:visible')).toHaveCount(0);
    await expect(page.locator('.pl-side:visible')).toHaveCount(0);
  });
});

test.describe('plane switch', () => {
  test('every switch shows a white knob inside its track, on the end side when on and the start side when off', async ({ page }) => {
    for (const hash of ['#/project-settings/languages', '#/players']) {
      await visit(page, hash);
      const toggles = page.locator('.x-toggle:visible');
      await toggles.first().waitFor();
      const states = await toggles.evaluateAll((ts) => ts.map((t) => {
        const kit = t.classList.contains('k-switch');
        const track = kit ? t.querySelector('.k-switch-track')! : t.querySelector('.rounded-full.border-\\[3px\\]')!;
        const knob = kit ? t.querySelector('.k-switch-knob')! : track.querySelector('.relative > .rounded-full')!;
        const a = track.getBoundingClientRect();
        const k = knob.getBoundingClientRect();
        const on = (kit ? t : t.querySelector('input')!).getAttribute('aria-checked') === 'true';
        const rtl = getComputedStyle(t).direction === 'rtl';
        const mid = k.left + k.width / 2 - a.left;
        const endSide = rtl ? mid < a.width / 2 : mid > a.width / 2;
        return { inside: k.left >= a.left - 0.5 && k.right <= a.right + 0.5, visible: k.width >= 14 && getComputedStyle(knob).backgroundColor === 'rgb(255, 255, 255)', ok: on === endSide, hit: t.getBoundingClientRect().height };
      }));
      expect(states.length).toBeGreaterThan(0);
      for (const st of states) {
        expect(st.inside).toBe(true);
        expect(st.visible).toBe(true);
        expect(st.ok).toBe(true);
      }
    }
  });
});

test.describe('plane motion', () => {
  test('no transform on #main or the app root while an editor is open; transitions stay short', async ({ page }) => {
    await visit(page, '#/economy/products/new');
    await page.locator('[data-economy="panel"] .x-form').waitFor();
    const bad = await page.evaluate(() => ['#main', '#app', 'body'].filter((s) => { const n = document.querySelector(s); return n && getComputedStyle(n).transform !== 'none'; }));
    expect(bad).toEqual([]);
    const d = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--d3').trim());
    expect(parseInt(d, 10)).toBeLessThanOrEqual(300);
  });
});
