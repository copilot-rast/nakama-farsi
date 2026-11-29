import { expect, test } from '../../lib/fixtures';
import { base, consoleApi } from '../../lib/api';
import { open, openSettings, psWindow, toasts } from '../../lib/console';
import { sql } from '../../lib/db';
import { API_URL, SERVER_KEY } from '../../lib/env';

const WEB_ID = '123456789012-e2eweb.apps.googleusercontent.com';

let saved: any;
let hadRow = false;

test.beforeAll(async () => {
  hadRow = sql('SELECT count(*) FROM base_login_settings') !== '0';
  saved = await base.get('/login-settings');
});

test.afterAll(async () => {
  if (!hadRow) {
    sql('DELETE FROM base_login_settings');
    return;
  }
  const { mailMode, otpEnabled, updatedBy, updatedAt, ...rest } = saved;
  await base.put('/login-settings', rest);
});

async function publicMethods(key = SERVER_KEY) {
  const res = await fetch(API_URL + '/v2/login/methods', { headers: { Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64') } });
  return { status: res.status, body: await res.json() };
}

function form(page: import('@playwright/test').Page) {
  return psWindow(page).locator('[data-settings-form="login"] form');
}

async function save(page: import('@playwright/test').Page) {
  await form(page).locator('[data-settings-save]').click();
}

test.describe('project settings: login methods', () => {
  test.beforeEach(async () => {
    const { mailMode, otpEnabled, updatedBy, updatedAt, ...rest } = saved;
    await base.put('/login-settings', { ...rest, googleClients: [], methods: { ...rest.methods, steam: true, google: true } });
  });

  test('the section sits in «حساب و ورود» with every switch and warns that Google has no client ID', async ({ page }) => {
    await openSettings(page, 'login');
    const tab = psWindow(page).locator('[role="tab"][data-ps-section="login"]');
    await expect(tab).toHaveText('روش‌های ورود');
    const group = psWindow(page).locator('[data-ps-group="account"]');
    await expect(group).toHaveText('حساب و ورود');
    await expect(psWindow(page).locator('.ps-head-title')).toHaveText('روش‌های ورود');
    await expect(form(page)).toBeVisible();
    for (const label of ['مهمان (دستگاه)', 'ایمیل و رمز', 'گوگل', 'اپل', 'استیم', 'پیامک']) {
      await expect(form(page).getByText(label, { exact: true }).first()).toBeVisible();
    }
    await expect(psWindow(page).locator('[data-login-notices]')).toContainText('GOOGLE_NOT_CONFIGURED');
    const before = await publicMethods();
    expect(before.status).toBe(200);
    expect(before.body.methods.google).toBe(false);
  });

  test('a Google client ID is saved from the form and shows in the public methods', async ({ page }) => {
    await openSettings(page, 'login');
    await form(page).locator('[data-rows-add="googleClients"]').click();
    const row = form(page).locator('[data-row="0"]');
    await row.locator('[data-col="clientId"] input').fill('bad id');
    await save(page);
    await expect(psWindow(page)).toContainText('این شناسهٔ کلاینت درست نیست.');
    await row.locator('[data-col="clientId"] input').fill(WEB_ID);
    await save(page);
    await expect(toasts(page).last()).toBeVisible();
    await expect(psWindow(page).locator('[data-login-notices]')).not.toContainText('GOOGLE_NOT_CONFIGURED');
    const st = await base.get('/login-settings');
    expect(st.googleClients).toEqual([{ platform: 'web', clientId: WEB_ID }]);
    const pub = await publicMethods();
    expect(pub.body.methods.google).toBe(true);
    expect(pub.body.google.web).toBe(WEB_ID);
  });

  test('turning a method off reaches the public read and a wrong server key is refused', async ({ page }) => {
    await openSettings(page, 'login');
    const steam = form(page).locator('.eco-field').filter({ hasText: 'استیم' });
    await steam.locator('label.x-toggle').first().click();
    await expect(steam.locator('[role="switch"]').first()).toHaveAttribute('aria-checked', 'false');
    await save(page);
    await expect(toasts(page).last()).toBeVisible();
    await expect.poll(async () => (await publicMethods()).body.methods.steam).toBe(false);
    const bad = await publicMethods('wrong-key');
    expect(bad.status).toBe(401);
    expect(bad.body.error).toBe('SERVER_KEY_INVALID');
  });

  test('the server refuses an email text without {code} and keeps the last saved one', async ({ page }) => {
    const res = await consoleApi('PUT', '/v2/console/base/login-settings', { ...saved, templates: { ...saved.templates, resetBody: { fa: 'بدون کد', en: 'no code' } } });
    expect(res.status).toBe(400);
    expect(res.data.error).toBe('TEMPLATE_NEEDS_CODE');
    const st = await base.get('/login-settings');
    expect(st.templates.resetBody.fa).toContain('{code}');
    await openSettings(page, 'login');
    await expect(form(page)).toContainText('هر متن باید {code} داشته باشد.');
  });

  test('Ctrl K finds the section and English shows the English labels', async ({ page, spawn }) => {
    await open(page, '#/economy/payments');
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input:visible').fill('روش‌های ورود');
    await expect(page.locator('.pl-pal-row').first()).toContainText('روش‌های ورود');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/project-settings\/login$/);
    const en = await spawn({ signedIn: true, locale: 'en' });
    await openSettings(en, 'login');
    await expect(psWindow(en).locator('[role="tab"][data-ps-section="login"]')).toHaveText('Login methods');
    await expect(form(en)).toContainText('Allowed client IDs');
  });
});
