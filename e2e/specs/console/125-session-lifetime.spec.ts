import { expect, test } from '../../lib/fixtures';
import { base, consoleApi, deleteUser } from '../../lib/api';
import { openSettings, psWindow, toasts } from '../../lib/console';
import { sql } from '../../lib/db';
import { API_URL, SERVER_KEY } from '../../lib/env';

let saved: any;
let hadRow = false;
const players: string[] = [];

test.beforeAll(async () => {
  hadRow = sql('SELECT count(*) FROM base_session_lifetime') !== '0';
  saved = await base.get('/session-lifetime');
});

test.afterAll(async () => {
  for (const id of players) await deleteUser(id);
  if (!hadRow) {
    sql('DELETE FROM base_session_lifetime');
    await base.del('/session-lifetime');
    sql('DELETE FROM base_session_lifetime');
    return;
  }
  await base.put('/session-lifetime', saved.settings);
});

function claims(token: string) {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
}

const serverAuth = 'Basic ' + Buffer.from(SERVER_KEY + ':').toString('base64');

async function login() {
  const deviceId = 'e2e-sl-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const r = await fetch(API_URL + '/v2/account/authenticate/device?create=true', {
    method: 'POST',
    headers: { Authorization: serverAuth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: deviceId }),
  });
  expect(r.status).toBe(200);
  const body = await r.json();
  const c = claims(body.token);
  if (!players.includes(c.uid)) players.push(c.uid);
  return { at: Math.floor(Date.now() / 1000), token: body.token as string, refresh: body.refresh_token as string, exp: c.exp as number, refreshExp: claims(body.refresh_token).exp as number };
}

async function refresh(token: string) {
  const r = await fetch(API_URL + '/v2/account/session/refresh', {
    method: 'POST',
    headers: { Authorization: serverAuth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  return { status: r.status, body: await r.json() };
}

function near(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(5);
}

function card(page: import('@playwright/test').Page) {
  return psWindow(page).locator('[data-settings-form="session-lifetime"]');
}

test.describe('project settings: player session length', () => {
  test.beforeEach(async () => {
    await base.del('/session-lifetime');
  });

  test('the card on the login page sets the lifetimes, players get them at once, and reset returns to the server default', async ({ page }) => {
    const cfg = (await base.get('/session-lifetime')).config;
    await openSettings(page, 'login');
    await expect(card(page)).toBeVisible();
    await expect(card(page)).toContainText('مدت نشست بازیکن');
    await expect(card(page).locator('[data-sl-effective="refresh"] [data-sl-source]')).toHaveText('پیش‌فرض سرور');
    await expect(card(page).locator('[data-sl-effective="access"] [data-sl-source]')).toHaveText('پیش‌فرض سرور');

    const before = await login();
    near(before.exp - before.at, cfg.accessSec);
    near(before.refreshExp - before.at, cfg.refreshSec);

    const inputs = card(page).locator('input');
    await inputs.nth(0).fill('1');
    await inputs.nth(1).fill('90');
    await card(page).locator('[data-settings-save]').click();
    await expect(toasts(page).last()).toBeVisible();
    await expect(card(page).locator('[data-sl-effective="access"] [data-sl-source]')).toHaveText('از کنسول');
    await expect(card(page).locator('[data-sl-effective="refresh"]')).toContainText('۹۰ روز');
    await expect(card(page).locator('[data-sl-effective="access"]')).toContainText('۱ ساعت');

    const st = await base.get('/session-lifetime');
    expect(st.settings).toEqual({ accessSec: 3600, refreshSec: 90 * 86400 });

    const after = await login();
    near(after.exp - after.at, 3600);
    near(after.refreshExp - after.at, 90 * 86400);

    const renewed = await refresh(before.refresh);
    expect(renewed.status).toBe(200);
    const now = Math.floor(Date.now() / 1000);
    near(claims(renewed.body.token).exp - now, 3600);
    near(claims(renewed.body.refresh_token).exp - now, 90 * 86400);
    expect(claims(before.refresh).exp).toBe(before.refreshExp);

    await card(page).getByRole('button', { name: 'بازگشت به پیش‌فرض سرور' }).click();
    await page.locator('[data-economy="dialog"]').getByRole('button', { name: 'بازگشت به پیش‌فرض سرور' }).click();
    await expect(card(page).locator('[data-sl-effective="refresh"] [data-sl-source]')).toHaveText('پیش‌فرض سرور');
    await expect(card(page).getByRole('button', { name: 'بازگشت به پیش‌فرض سرور' })).toHaveCount(0);
    const reset = await login();
    near(reset.exp - reset.at, cfg.accessSec);
    near(reset.refreshExp - reset.at, cfg.refreshSec);
  });

  test('out-of-range values are refused in the form and by the server', async ({ page }) => {
    await openSettings(page, 'login');
    const inputs = card(page).locator('input');
    await inputs.nth(0).fill('48');
    await inputs.nth(1).fill('1');
    await card(page).locator('[data-settings-save]').click();
    await expect(card(page)).toContainText('توکن تمدید نباید از توکن دسترسی کوتاه‌تر باشد.');
    for (const [body, code] of [
      [{ accessSec: 30 }, 'ACCESS_OUT_OF_RANGE'],
      [{ refreshSec: 731 * 86400 }, 'REFRESH_OUT_OF_RANGE'],
      [{ accessSec: 7200, refreshSec: 3600 }, 'REFRESH_BELOW_ACCESS'],
    ] as const) {
      const res = await consoleApi('PUT', '/v2/console/base/session-lifetime', body);
      expect(res.status).toBe(400);
      expect(res.data.error).toBe(code);
    }
    expect((await base.get('/session-lifetime')).settings).toEqual({ accessSec: 0, refreshSec: 0 });
  });
});
