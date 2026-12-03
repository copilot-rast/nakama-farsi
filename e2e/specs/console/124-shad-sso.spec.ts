import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test } from '../../lib/fixtures';
import { consoleApi, devicePlayer, pub, rpc, uid } from '../../lib/api';
import { open, openSettings, psWindow, toasts } from '../../lib/console';
import { sql } from '../../lib/db';
import { API_URL, CONSOLE_URL, SERVER_KEY } from '../../lib/env';

const LINK = 'ae155cff-e083-48a9-be3d-5b4e1609fd0c';
const PASSWORD = 'e2e-merchant-pass-9876';

type ShadUser = { uuid: string; userHash: string; shadIdentifier: string; firstName: string; lastName: string; role: string };

const users = new Map<string, ShadUser>();
const used = new Set<string>();
let token = '';
let logins = 0;
let server: http.Server;
let fakeUrl = '';
let hadRow = false;
const made: string[] = [];

function send(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function fakeShad(req: http.IncomingMessage, res: http.ServerResponse) {
  const url = new URL(req.url || '/', 'http://x');
  if (url.pathname === '/api/v1/merchant/login' && req.method === 'POST') {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      const body = JSON.parse(raw || '{}');
      if (body.username !== 'rakhtkan' || body.password !== PASSWORD) return send(res, 401, { error: 'invalid credentials' });
      logins++;
      token = 'e2e-token-' + logins;
      send(res, 200, { data: { access_token: token } });
    });
    return;
  }
  if (req.headers.authorization !== 'Bearer ' + token) return send(res, 401, { error: 'unauthorized' });
  if (url.pathname === '/api/v1/merchant/user') {
    const key = url.searchParams.get('ssoLinkId') + '|' + url.searchParams.get('userHash');
    const u = users.get(key);
    if (!u || used.has(key)) { used.add(key); return send(res, 404, { error: 'not found' }); }
    used.add(key);
    return send(res, 200, { data: u });
  }
  if (url.pathname === '/api/v1/merchant/reports/summary') return send(res, 200, { data: { visits: 12, successful_logins: 9, unique_users: 7 } });
  if (url.pathname === '/api/v1/merchant/reports/links') return send(res, 200, { data: [{ link_id: LINK, name: 'رختکن - شادبوم', visits: 12, successful_logins: 9, unique_users: 7 }] });
  if (url.pathname.startsWith('/api/v1/merchant/reports/')) {
    return send(res, 200, { data: [
      { bucket_start: '2026-12-01', label: '۱۰ آذر', visits: 5, successful_logins: 4, unique_users: 3 },
      { bucket_start: '2026-12-02', label: '۱۱ آذر', visits: 7, successful_logins: 5, unique_users: 4 },
    ] });
  }
  send(res, 404, { error: 'no route' });
}

function shadUser(role: string, personUuid = uid('person')): ShadUser {
  const u = { uuid: personUuid, userHash: uid('rm_hash'), shadIdentifier: '00' + Date.now(), firstName: 'سارا', lastName: 'محمدی', role };
  users.set(LINK + '|' + u.userHash, u);
  return u;
}

function form(page: import('@playwright/test').Page) {
  return psWindow(page).locator('[data-settings-form="shad"] form');
}

async function authenticateCustom(id: string) {
  const r = await fetch(API_URL + '/v2/account/authenticate/custom?create=false', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(SERVER_KEY + ':').toString('base64'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  return { status: r.status, body: await r.json() };
}

test.beforeAll(async () => {
  hadRow = sql('SELECT count(*) FROM publication_shad_settings') !== '0';
  server = http.createServer(fakeShad);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  fakeUrl = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  sql('DELETE FROM publication_shad_settings');
});

test.afterAll(async () => {
  server?.close();
  sql('DELETE FROM publication_shad_settings');
  for (const id of made) {
    sql(`DELETE FROM publication_shad_account WHERE user_id='${id}'`);
    await consoleApi('DELETE', '/v2/console/account/' + id);
  }
  if (hadRow) test.info().annotations.push({ type: 'note', description: 'a Shad settings row existed before the run and was removed' });
});

test.describe.configure({ mode: 'serial' });

test.describe('project settings: Shad login', () => {
  test('the section sits in «حساب و ورود», is off by default and Ctrl K finds it', async ({ page, spawn }) => {
    await openSettings(page, 'shad');
    await expect(psWindow(page).locator('[role="tab"][data-ps-section="shad"]')).toHaveText('ورود با شاد');
    await expect(psWindow(page).locator('[data-ps-group="account"]')).toHaveText('حساب و ورود');
    await expect(psWindow(page).locator('[data-shad-notices]')).toContainText('ورود با شاد خاموش است.');
    for (const label of ['مدیر', 'معلم', 'دانش‌آموز', 'کاربر اصلی شاد']) {
      await expect(form(page).getByText(label, { exact: true })).toBeVisible();
    }
    await expect(form(page).locator('input[dir="ltr"]').first()).toHaveValue('https://sso-api.noyanet.com');
    await open(page, '#/economy/payments');
    await page.keyboard.press('Control+k');
    await page.locator('.pl-pal-input:visible').fill('ورود با شاد');
    await expect(page.locator('.pl-pal-row').first()).toContainText('ورود با شاد');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/project-settings\/shad$/);
    const en = await spawn({ signedIn: true, locale: 'en' });
    await openSettings(en, 'shad');
    await expect(psWindow(en).locator('[role="tab"][data-ps-section="shad"]')).toHaveText('Shad login');
    await expect(psWindow(en).locator('[data-settings-form="shad"] form')).toContainText('Allowed roles');
  });

  test('the merchant password is saved sealed, never shown, and the connection test uses it', async ({ page }) => {
    await openSettings(page, 'shad');
    const f = form(page);
    await f.locator('label.x-toggle').first().click();
    await f.locator('.eco-field').filter({ hasText: 'نشانی سرویس' }).locator('input').fill(fakeUrl);
    await f.locator('.eco-field').filter({ hasText: 'نام کاربری مرچنت' }).locator('input').fill('rakhtkan');
    await f.locator('[data-shad-password]').fill('wrong-password-1');
    await f.locator('[data-shad-test]').click();
    await expect(psWindow(page).locator('[data-shad-test-result]')).toContainText('شاد نام کاربری یا رمز مرچنت را نپذیرفت.');
    await f.locator('[data-shad-password]').fill(PASSWORD);
    await f.locator('[data-shad-test]').click();
    await expect(psWindow(page).locator('[data-shad-test-result]')).toContainText('اتصال برقرار است');
    await f.locator('textarea').fill('not-a-uuid');
    await f.locator('[data-settings-save]').click();
    await expect(f).toContainText('این شناسه UUID نیست: not-a-uuid');
    await f.locator('textarea').fill(LINK.toUpperCase());
    await f.locator('[data-settings-save]').click();
    await expect(toasts(page).last()).toBeVisible();
    await expect(psWindow(page).locator('[data-shad-notices]')).toContainText('ورود با شاد روشن است.');
    const st = await pub.get('/shad/settings');
    expect(st).toMatchObject({ isEnabled: true, baseUrl: fakeUrl, username: 'rakhtkan', passwordSet: true, passwordHint: '…9876', linkIds: [LINK], identity: 'uuid', roles: ['manager', 'teacher', 'student', 'user'] });
    expect(JSON.stringify(st)).not.toContain(PASSWORD);
    expect(sql('SELECT password FROM publication_shad_settings')).not.toContain(PASSWORD);
    expect(sql(`SELECT count(*) FROM console_audit_log WHERE metadata::text LIKE '%${PASSWORD}%'`)).toBe('0');
    await openSettings(page, 'shad');
    await expect(form(page).locator('[data-shad-password]')).toHaveValue('');
    await expect(form(page).locator('[data-shad-password]')).toHaveAttribute('placeholder', /9876/);
    await form(page).locator('[data-shad-test]').click();
    await expect(psWindow(page).locator('[data-shad-test-result]')).toContainText('اتصال برقرار است');
  });

  test('a guest from Shad gets a login key, signs in with it, and the return URL works once', async ({ page }) => {
    const guest = await devicePlayer(uid('shad-dev'));
    made.push(guest.id);
    const student = shadUser('Student');
    const r = await rpc(guest, 'publication_shad_login', { userHash: student.userHash, ssoLinkId: LINK, link: true });
    expect(r.status, JSON.stringify(r.data)).toBe(200);
    expect(r.data).toMatchObject({ userId: guest.id, linked: true, created: false, displayName: 'سارا محمدی', profile: { role: 'student', firstName: 'سارا' } });
    expect(r.data.loginKey).toMatch(/^sh_[0-9a-f]{40}$/);
    const custom = await authenticateCustom(r.data.loginKey);
    expect(custom.status).toBe(200);
    expect(custom.body.refresh_token).toBeTruthy();
    const again = await rpc(guest, 'publication_shad_login', { userHash: student.userHash, ssoLinkId: LINK, link: true });
    expect(again.status).toBe(400);
    expect(JSON.stringify(again.data)).toContain('SSO_LINK_EXPIRED');
    const parent = shadUser('user', student.uuid);
    const other = await devicePlayer(uid('shad-dev'));
    made.push(other.id);
    const same = await rpc(other, 'publication_shad_login', { userHash: parent.userHash, ssoLinkId: LINK, link: true });
    expect(same.data).toMatchObject({ userId: guest.id, linked: false, created: false });
    const outside = await rpc(other, 'publication_shad_login', { userHash: parent.userHash, ssoLinkId: '11111111-2222-4333-8444-555555555555', link: true });
    expect(outside.status).toBe(403);
    expect(JSON.stringify(outside.data)).toContain('SSO_LINK_NOT_ALLOWED');
    const st = await pub.get('/shad/settings');
    await pub.put('/shad/settings', { ...st, roles: ['student'] });
    const manager = shadUser('Manager');
    const refused = await rpc(other, 'publication_shad_login', { userHash: manager.userHash, ssoLinkId: LINK, link: true });
    expect(refused.status).toBe(403);
    expect(JSON.stringify(refused.data)).toContain('SSO_ROLE_NOT_ALLOWED');
    await pub.put('/shad/settings', { ...st });
    await page.goto(CONSOLE_URL + '/#/players/' + guest.id);
    const cell = page.locator('[data-player-shad="user"]');
    await expect(cell).toContainText('کاربر اصلی شاد');
    await expect(cell).toContainText('سارا محمدی');
  });

  test('reports show the summary, the daily series and the per-link table in Persian digits', async ({ page }) => {
    await openSettings(page, 'shad');
    await psWindow(page).locator('[data-shad-tabs] [data-value="reports"]').click();
    await expect(page).toHaveURL(/#\/project-settings\/shad\?tab=reports$/);
    const box = psWindow(page).locator('[data-shad-reports]');
    await expect(box.locator('[data-shad-metric="visits"]')).toContainText('بازدید');
    await expect(box.locator('[data-shad-metric="visits"]')).toContainText('۱۲');
    await expect(box.locator('[data-shad-metric="unique_users"]')).toContainText('۷');
    await expect(box.locator('[data-in-chart="shad-daily"] svg')).toBeVisible();
    await expect(box.locator('[data-shad-table] tbody tr')).toHaveCount(2);
    await expect(box.locator('[data-shad-table]')).toContainText('۱۰ آذر');
    await expect(box.locator('[data-shad-links]')).toContainText('رختکن - شادبوم');
    await psWindow(page).locator('[data-shad-reports]').locator('..').getByRole('radio', { name: 'هفتگی' }).click();
    await expect(box.locator('[data-shad-series="weekly"]')).toContainText('ورود هفتگی');
    await page.reload();
    await expect(psWindow(page).locator('[data-shad-reports] [data-shad-metric="visits"]')).toContainText('۱۲');
  });
});
