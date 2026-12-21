import { test as base, chromium, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import fs from 'node:fs';
import { AUTH_FILE, CHROME, CONSOLE_URL } from './env';

export type PageOpts = { locale?: string; mode?: 'light' | 'dark'; mobile?: boolean; signedIn?: boolean; width?: number; height?: number; scale?: number };

const STEP_ACTIONS = ['fill', 'click', 'check', 'uncheck', 'setChecked', 'selectOption', 'press', 'pressSequentially', 'type', 'focus', 'setInputFiles', 'dblclick', 'hover', 'clear', 'scrollIntoViewIfNeeded'];
let stepsPatched = false;

async function revealStep(loc: any) {
  try {
    const here = await loc.first().waitFor({ state: 'attached', timeout: 4000 }).then(() => true, () => false);
    if (!here) {
      const page = loc.page();
      const rail = page.locator('.k-modal--steps .k-steps-item:not([hidden]) .k-step');
      const n = await rail.count();
      if (!n) return;
      const start = await page.locator('.k-modal--steps .k-step[aria-current=step]').getAttribute('data-step').catch(() => null);
      for (let i = 0; i < n; i++) {
        const btn = rail.nth(i);
        if ((await btn.getAttribute('data-step')) === start) continue;
        await btn.evaluate((b: HTMLElement) => b.click());
        if (await loc.count()) return;
      }
      if (start) await page.locator(`.k-modal--steps .k-step[data-step="${start}"]`).evaluate((b: HTMLElement) => b.click());
      return;
    }
    await loc.first().evaluate((el: Element) => {
      const box0 = el.closest('[role=dialog]');
      if (box0 && (el as HTMLElement).hidden && el.matches('[data-steps-save]')) {
        const all = Array.from(box0.querySelectorAll('.k-steps-item:not([hidden]) .k-step')) as HTMLElement[];
        if (all.length) all[all.length - 1].click();
        return;
      }
      const p = el.closest('[data-step-page]') as HTMLElement | null;
      if (p && p.hidden) {
        const box = p.closest('[role=dialog]');
        const btn = box && box.querySelector(`.k-step[data-step="${p.getAttribute('data-step-page')}"]`) as HTMLElement | null;
        if (btn) btn.click();
      }
      const lp = el.closest('[data-lang-pane]') as HTMLElement | null;
      if (lp && lp.hidden) {
        const tab = lp.parentElement && lp.parentElement.querySelector(`[data-lang-tab="${lp.getAttribute('data-lang-pane')}"]`) as HTMLElement | null;
        if (tab) tab.click();
      }
    }, undefined, { timeout: 2000 });
  } catch (e) {}
}

export async function reveal(loc: any) {
  await revealStep(loc);
}

function patchSteps(page: Page) {
  if (stepsPatched) return;
  stepsPatched = true;
  const proto = Object.getPrototypeOf(page.locator('body'));
  for (const name of STEP_ACTIONS) {
    const orig = proto[name];
    if (typeof orig !== 'function') continue;
    proto[name] = async function (this: any, ...args: any[]) {
      await revealStep(this);
      return orig.apply(this, args);
    };
  }
}

async function launch(): Promise<Browser> {
  return chromium.launch({ executablePath: CHROME, headless: true });
}

async function makePage(browser: Browser, opts: PageOpts): Promise<{ ctx: BrowserContext; page: Page }> {
  const mobile = !!opts.mobile;
  const ctx = await browser.newContext({
    viewport: { width: opts.width || (mobile ? 390 : 1440), height: opts.height || (mobile ? 844 : 900) },
    deviceScaleFactor: opts.scale || (mobile ? 2 : 1),
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'fa-IR',
    baseURL: CONSOLE_URL,
  });
  ctx.setDefaultTimeout(15_000);
  ctx.setDefaultNavigationTimeout(30_000);
  const saved: Record<string, string> = {};
  if (opts.signedIn) {
    const state = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
    for (const o of state.origins || []) if (o.origin === new URL(CONSOLE_URL).origin) for (const kv of o.localStorage) saved[kv.name] = kv.value;
  }
  await ctx.addInitScript(([locale, mode, origin, items]) => {
    try {
      if (!sessionStorage.getItem('e2e-init')) {
        if (location.origin === origin) for (const k of Object.keys(items)) localStorage.setItem(k, items[k]);
        if (locale) localStorage.setItem('nakama.console.locale', locale);
        if (mode) localStorage.setItem('color-mode', mode);
        sessionStorage.setItem('e2e-init', '1');
      }
    } catch (e) {}
  }, [opts.locale || 'fa-IR', opts.mode || 'light', new URL(CONSOLE_URL).origin, saved] as [string, string, string, Record<string, string>]);
  const page = await ctx.newPage();
  patchSteps(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(page.url() + ' → ' + e.message));
  (page as any).__errors = errors;
  return { ctx, page };
}

type Fixtures = {
  pageOpts: PageOpts;
  spawn: (opts?: PageOpts) => Promise<Page>;
  page: Page;
  context: BrowserContext;
};

export const test = base.extend<Fixtures>({
  pageOpts: [{ signedIn: true }, { option: true }],
  spawn: async ({}, use, testInfo) => {
    const browsers: Browser[] = [];
    const pages: Page[] = [];
    await use(async (opts = {}) => {
      const b = await launch();
      browsers.push(b);
      const { page } = await makePage(b, opts);
      pages.push(page);
      return page;
    });
    if (testInfo.status !== testInfo.expectedStatus) {
      for (let i = 0; i < pages.length; i++) {
        const shot = await pages[i].screenshot({ fullPage: false }).catch(() => null);
        if (shot) await testInfo.attach('extra-page-' + i, { body: shot, contentType: 'image/png' });
      }
    }
    for (const b of browsers) await b.close().catch(() => {});
    const errors = pages.flatMap((p) => (p as any).__errors as string[]);
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
  context: async ({ pageOpts }, use, testInfo) => {
    const b = await launch();
    const { ctx } = await makePage(b, pageOpts);
    await use(ctx);
    if (testInfo.status !== testInfo.expectedStatus) {
      const p = ctx.pages()[0];
      const shot = p ? await p.screenshot({ fullPage: false }).catch(() => null) : null;
      if (shot) await testInfo.attach('failure', { body: shot, contentType: 'image/png' });
    }
    const errors = ctx.pages().flatMap((p) => ((p as any).__errors as string[]) || []);
    await b.close().catch(() => {});
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
  page: async ({ context }, use) => {
    await use(context.pages()[0]);
  },
});

export { expect };
