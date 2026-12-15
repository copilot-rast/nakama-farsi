import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '../../lib/fixtures';
import { base } from '../../lib/api';
import { restoreConfig } from '../../lib/db';
import { ADMIN } from '../../lib/console';
import { CONSOLE_URL, FIXTURES } from '../../lib/env';
import { textOffsets } from '../../lib/ink';
import type { Page } from '@playwright/test';

const MARK = 'https://e2e-login.invalid/mark.svg';

test.describe.configure({ mode: 'serial' });
test.afterEach(() => restoreConfig());

async function signInPage(page: Page) {
  await page.route(MARK, (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: fs.readFileSync(path.join(FIXTURES, 'mark.svg')) }));
  await page.goto(CONSOLE_URL + '/#/login');
  await page.locator('.sg .sg-form').waitFor();
}

async function waitSignedIn(page: Page) {
  await page.locator('.x-drawer a[href="#/players"]').first().waitFor({ state: 'attached', timeout: 20_000 });
}

test.describe('sign-in page', () => {
  test('our page replaces the native form: brand mark, title, Persian digits, one accent, theme toggle, then sign-in stores the session', async ({ spawn }) => {
    await base.put('/brand', { name: { fa: 'گشت پلیس 3', en: 'Police Patrol 3' }, shortName: 'PP3', logoUrl: '', logoDarkUrl: '', markUrl: MARK, accent: '#6b59ee', welcome: {} });
    const page = await spawn({ signedIn: false, mode: 'dark' });
    await signInPage(page);
    await expect(page.locator('#app input[name="username"]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveClass(/\bsg-on\b/);
    const mark = page.locator('.sg-head [data-brand-mark]');
    await expect(mark.locator('img')).toBeVisible();
    await expect(mark.locator('img')).toHaveAttribute('data-fit', 'cover');
    const title = page.locator('.sg-title');
    await expect(title).toHaveText('گشت پلیس ۳');
    await expect(page.locator('.sg-sub')).toHaveText('برای ادامه وارد حساب کنسول شوید.');
    const lines = await title.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
    expect(lines).toBe(1);
    const [m, t] = [await mark.boundingBox(), await title.boundingBox()];
    expect(m!.y + m!.height).toBeLessThanOrEqual(t!.y);
    await expect(page.locator('body > .l10n-switcher:visible')).toHaveCount(0);
    await expect(page.locator('#sg-username')).toBeFocused();

    await page.locator('#sg-username').focus();
    await expect.poll(() => page.evaluate(() => {
      const b = getComputedStyle(document.querySelector('.sg-btn')!).backgroundColor;
      const f = getComputedStyle(document.querySelector('#sg-username')!).borderColor;
      return b === f && b !== 'rgba(0, 0, 0, 0)';
    })).toBe(true);

    await expect(page.locator('.sg [data-locale="fa-IR"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.sg [data-locale="en"]')).toHaveAttribute('aria-checked', 'false');
    const theme = page.locator('.sg [data-signin-theme]');
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await theme.click();
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('color-mode'))).toBe('light');

    await page.locator('#sg-username').fill(ADMIN.user);
    await page.locator('#sg-password').fill(ADMIN.pass);
    await page.keyboard.press('Enter');
    await waitSignedIn(page);
    await expect(page.locator('.sg')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/\bsg-on\b/);
    expect(await page.evaluate(() => !!(sessionStorage.getItem('SESSION_TOKENS') || localStorage.getItem('SESSION_TOKENS')))).toBe(true);
  });

  test('empty fields, a wrong password and the eye button give inline feedback without leaving the page', async ({ spawn }) => {
    const page = await spawn({ signedIn: false });
    await signInPage(page);
    await page.locator('.sg-btn').click();
    await expect(page.locator('#sg-username-err')).toHaveText('نام کاربری را بنویسید.');
    await expect(page.locator('#sg-password-err')).toHaveText('رمز عبور را بنویسید.');
    await expect(page.locator('#sg-username')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#sg-username').fill(ADMIN.user);
    await expect(page.locator('#sg-username-err')).toBeHidden();
    await page.locator('#sg-password').fill('e2e-wrong-password');
    await page.locator('.sg-eye').click();
    await expect(page.locator('#sg-password')).toHaveAttribute('type', 'text');
    await expect(page.locator('.sg-eye')).toHaveAttribute('aria-pressed', 'true');
    const fit = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const pw = document.querySelector('#sg-password') as HTMLInputElement;
      const cs = getComputedStyle(pw);
      const eye = box('.sg-eye'), field = box('#sg-password');
      const textLeft = field.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
      return { pw: cs.direction, user: getComputedStyle(document.querySelector('#sg-username')!).direction, clear: eye.right <= textLeft };
    });
    expect(fit).toEqual({ pw: 'ltr', user: 'ltr', clear: true });
    await page.locator('.sg-btn').click();
    await expect(page.locator('.sg-alert')).toHaveText('نام کاربری یا رمز عبور درست نیست.');
    await expect(page).toHaveURL(/#\/login/);
    await expect(page.locator('.sg-btn')).toBeEnabled();
  });

  for (const scale of [1, 2]) {
    test(`Persian labels sit on the same optical middle as English next to the spinner and the alert icon at ${scale}x`, async ({ spawn }) => {
      const page = await spawn({ signedIn: false, scale });
      await page.route('**/v2/console/authenticate', (r) => r.fulfill({ status: 401, contentType: 'application/json', body: '{"code":16,"message":"x"}' }));
      await signInPage(page);
      const seen: Record<string, Record<string, number>> = {};
      for (const lang of ['fa', 'en']) {
        await page.locator('#sg-username').fill('admin');
        await page.locator('#sg-password').fill('x');
        await page.locator('.sg-btn').click();
        await expect(page.locator('.sg-alert')).toBeVisible();
        await page.locator('.sg-btn').evaluate((b, wait) => { b.classList.add('sg-busy'); b.querySelector('.sg-btn-label')!.textContent = wait; }, lang === 'fa' ? 'لطفاً صبر کنید…' : 'Please wait…');
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        const ink = await textOffsets(page, [
          { name: 'button', text: '.sg-btn-label', icon: '.sg-spin', box: '.sg-btn' },
          { name: 'alert', text: '.sg-alert-text', icon: '.sg-alert-ic', box: '.sg-alert' }
        ]);
        console.log(scale + 'x', lang, JSON.stringify(ink));
        seen[lang] = Object.fromEntries(ink.map((i) => [i.name, i.icon]));
        for (const i of ink) expect(Math.abs(i.icon), `${lang} ${i.name} text centre vs icon centre`).toBeLessThanOrEqual(1.5);
        const size = await page.evaluate(() => ({ alert: getComputedStyle(document.querySelector('.sg-alert')!).fontSize, button: getComputedStyle(document.querySelector('.sg-btn')!).fontSize }));
        expect(size, lang).toEqual({ alert: '14px', button: '14px' });
        if (lang === 'en') break;
        await page.locator('.sg [data-locale="en"]').click();
        await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
        await page.locator('.sg .sg-form').waitFor();
      }
      for (const name of ['button', 'alert']) expect(Math.abs(seen.fa[name] - seen.en[name]), `${name}: Persian vs English`).toBeLessThanOrEqual(1);
      await page.evaluate(() => localStorage.setItem('nakama.console.locale', 'fa-IR'));
    });
  }

  test('two-step code: the server asks for a code, Persian digits are sent as Latin, a wrong code stays on the step, back returns', async ({ spawn }) => {
    const page = await spawn({ signedIn: false });
    const sent: string[] = [];
    await page.route('**/v2/console/authenticate', async (route) => {
      const body = JSON.parse(route.request().postData() || '{}');
      sent.push(body.mfa || '');
      if (!body.mfa) return route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ code: 7, message: 'A MFA code is required.' }) });
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ code: 16, message: 'The MFA code is invalid.' }) });
    });
    await signInPage(page);
    await page.locator('#sg-username').fill('e2e-mfa-user');
    await page.locator('#sg-password').fill('e2e-pass');
    await page.locator('.sg-btn').click();
    await expect(page.locator('#sg-mfa')).toBeFocused();
    await expect(page.locator('.sg-who')).toHaveText('e2e-mfa-user');
    await page.locator('#sg-mfa').fill('12');
    await page.locator('.sg-btn').click();
    await expect(page.locator('#sg-mfa-err')).toHaveText('کد باید ۶ تا ۸ رقم باشد.');
    expect(sent).toEqual(['']);
    await page.locator('#sg-mfa').fill('۱۲۳۴۵۶');
    await page.locator('.sg-btn').click();
    await expect(page.locator('#sg-mfa-err')).toHaveText('این کد درست نیست. کد تازه را از برنامه بخوانید.');
    expect(sent).toEqual(['', '123456']);
    await page.locator('.sg-link').click();
    await expect(page.locator('#sg-password')).toBeFocused();
    await expect(page.locator('#sg-mfa')).toBeHidden();
  });

  test('language switch turns the page English and LTR at 390px; no brand shows the neutral mark; no sideways scroll', async ({ spawn }) => {
    await base.put('/brand', {});
    const page = await spawn({ signedIn: false, mobile: true });
    await signInPage(page);
    await expect(page.locator('.sg-head [data-brand-mark]')).toHaveAttribute('data-empty', 'neutral');
    await expect(page.locator('.sg-title')).toHaveText('کنسول مدیریت');
    await page.locator('.sg [data-locale="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.sg-title')).toHaveText('Admin console');
    await expect(page.locator('.sg-sub')).toHaveText('Sign in to your console account to continue.');
    await expect(page.locator('.sg [data-locale="en"]')).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const h = await page.locator('#sg-username').evaluate((e) => e.getBoundingClientRect().height);
    expect(h).toBeGreaterThanOrEqual(44);
    await page.locator('#sg-username').fill(ADMIN.user);
    await page.locator('#sg-password').fill(ADMIN.pass);
    await page.locator('.sg-btn').click();
    await waitSignedIn(page);
  });
});
