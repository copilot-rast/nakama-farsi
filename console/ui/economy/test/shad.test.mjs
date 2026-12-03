import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { ROOT, SOURCES } from '../scripts/build.mjs';

const src = fs.readFileSync(path.join(ROOT, 'src', 'shad.js'), 'utf8');
const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n.js'), 'utf8');
const settings = fs.readFileSync(path.join(ROOT, 'src', 'settings.js'), 'utf8');

function pick(names) {
  return names.map((n) => {
    const fn = new RegExp(`^function ${n}\\([^)]*\\) \\{[\\s\\S]*?^\\}`, 'm').exec(src);
    if (fn) return fn[0];
    const v = new RegExp(`^var ${n} = .*;$`, 'm').exec(src);
    assert.ok(v, n);
    return v[0];
  }).join('\n');
}

const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);
const ctx = {
  t: (k, v) => k + (v && v.id ? ':' + v.id : ''),
  toLatinDigits: (s) => String(s).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)),
  lang: () => ctx.langCode,
  langCode: 'fa'
};
const names = ['SHAD_UUID_RE', 'SHAD_KNOWN_METRICS', 'SHAD_SKIP_KEYS', 'shadLinkLines', 'shadLinkProblem', 'shadPayload', 'shadDay', 'shadRange', 'shadRows', 'shadMetrics', 'shadSummaryTiles', 'shadPeriodLabel'];
vm.runInNewContext(pick(names) + ';' + names.filter((n) => !/^SHAD_/.test(n)).map((n) => `this.${n} = ${n};`).join(''), ctx);

const LINK = 'ae155cff-e083-48a9-be3d-5b4e1609fd0c';

test('link IDs are one per line, lower-cased and checked as UUIDs', () => {
  same(ctx.shadLinkLines(' AE155CFF-E083-48A9-BE3D-5B4E1609FD0C \n\n' + LINK + ', '), [LINK, LINK]);
  assert.equal(ctx.shadLinkProblem(''), null);
  assert.equal(ctx.shadLinkProblem(LINK), null);
  assert.equal(ctx.shadLinkProblem(LINK + '\nabc'), 'shad.linkIds.bad:abc');
});

test('the payload sends the password only when typed and never the read-only fields', () => {
  const base = { isEnabled: true, baseUrl: ' https://sso-api.noyanet.com ', username: ' rakhtkan ', roles: ['student'], linkIdsText: LINK, identity: 'uuid', nameEveryLogin: false, timeoutSeconds: 10, passwordSet: true, passwordHint: '…1234', accounts: 3 };
  same(ctx.shadPayload(Object.assign({ password: '' }, base)), { isEnabled: true, baseUrl: 'https://sso-api.noyanet.com', username: 'rakhtkan', roles: ['student'], linkIds: [LINK], identity: 'uuid', nameEveryLogin: false, timeoutSeconds: 10 });
  assert.equal(ctx.shadPayload(Object.assign({ password: 'p@ss' }, base)).password, 'p@ss');
});

test('report ranges are Gregorian days ending today', () => {
  same(ctx.shadRange(7, new Date(2026, 11, 3, 12)), { from: '2026-11-27', to: '2026-12-03' });
  same(ctx.shadRange(30, new Date(2026, 0, 10, 12)), { from: '2025-12-12', to: '2026-01-10' });
});

test('series and summary read whatever numeric fields Shad sends', () => {
  const rows = [{ bucket_start: '2026-12-01', label: '۱۰ آذر', unique_users: 3, visits: 5, successful_logins: 4, extra: 1 }];
  same(ctx.shadRows(rows), rows);
  same(ctx.shadRows({ items: rows }), rows);
  same(ctx.shadRows(null), []);
  same(ctx.shadMetrics(rows), ['visits', 'successful_logins', 'unique_users', 'extra']);
  same(ctx.shadSummaryTiles({ visits: 12, successful_logins: 9, unique_users: 7, from: '2026-11-01' }), [{ key: 'visits', value: 12 }, { key: 'successful_logins', value: 9 }, { key: 'unique_users', value: 7 }]);
  same(ctx.shadSummaryTiles({ totals: { visits: 2 } }), [{ key: 'visits', value: 2 }]);
  assert.equal(ctx.shadPeriodLabel(rows[0]), '۱۰ آذر');
  ctx.langCode = 'en';
  assert.equal(ctx.shadPeriodLabel(rows[0]), '2026-12-01');
  ctx.langCode = 'fa';
});

test('the section is registered, bundled and every label exists in fa and en', () => {
  assert.ok(SOURCES.indexOf('shad.js') > SOURCES.indexOf('core.js'));
  assert.match(settings, /\{ id: 'shad', label: 'tab\.shad'/);
  assert.match(settings, /'otp', 'shad', 'app-versions'/);
  const m = new Function(i18n + ';return MESSAGES')();
  const keys = new Set(['tab.shad', 'desc.shad', 'pc.shad', 'pc.shad.last']);
  for (const mm of src.matchAll(/\bt\('([a-zA-Z0-9_.-]+)'/g)) keys.add(mm[1]);
  for (const mm of src.matchAll(/(?:label|hint): '([a-zA-Z0-9_.-]+)'/g)) keys.add(mm[1]);
  for (const r of ['manager', 'teacher', 'student', 'user']) keys.add('shad.role.' + r);
  for (const s of ['daily', 'weekly', 'monthly']) { keys.add('shad.series.' + s); keys.add('shad.series.title.' + s); }
  for (const v of ['uuid', 'userHash']) keys.add('shad.identity.' + v);
  for (const k of ['visits', 'successful_logins', 'unique_users']) keys.add('shad.metric.' + k);
  for (const c of ['SSO_NOT_CONFIGURED', 'SSO_MERCHANT_LOGIN_FAILED', 'SSO_PROVIDER_ERROR', 'SSO_ROLES_REQUIRED', 'SSO_LINK_NOT_FOUND', 'SSO_REPORT_BAD_REQUEST', 'INVALID_LINK_ID']) keys.add('code.' + c);
  for (const k of keys) {
    if (k.endsWith('.')) continue;
    assert.ok(m.fa[k], 'fa ' + k);
    assert.ok(m.en[k], 'en ' + k);
  }
  assert.ok(!/[0-9]/.test(m.fa['f.shad.timeout.hint']), 'Persian digits in fa');
});
