import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { ROOT } from '../scripts/build.mjs';

const src = fs.readFileSync(path.join(ROOT, 'src', 'pages.js'), 'utf8');
const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n.js'), 'utf8');

function pick(names) {
  return names.map((n) => {
    const fn = new RegExp(`^function ${n}\\([^)]*\\) \\{[\\s\\S]*?^\\}`, 'm').exec(src);
    assert.ok(fn, n);
    return fn[0];
  }).join('\n');
}

function makeCtx(allowed) {
  const ctx = {
    t: (k) => k,
    has: (k) => k.startsWith('pay.subCheck.') && k !== 'pay.subCheck.weird',
    fmtDate: (v) => 'date:' + v,
    tag: (label, color) => ({ tag: label, color }),
    h: (name, attrs, ...kids) => ({ name, attrs, kids: kids.flat().filter(Boolean) }),
    pageAllowed: (p) => allowed.includes(p),
    hashFor: (page) => '#/' + page
  };
  vm.runInNewContext(pick(['subscriptionCheckCell', 'paymentSearchItems', 'paymentStatus']) +
    ';this.subscriptionCheckCell = subscriptionCheckCell; this.paymentSearchItems = paymentSearchItems; this.paymentStatus = paymentStatus;', Object.assign(ctx, { STATUS_COLOR: { success: 'success' } }));
  return ctx;
}

test('renewal settings sit in the payment settings form with their limits', () => {
  for (const [name, min, max] of [['renewalIntervalMinutes', 15, 10080], ['renewalLookAheadHours', 1, 720], ['renewalGraceDays', 0, 60], ['renewalMaxPerPass', 1, 5000]]) {
    assert.match(src, new RegExp(`name: '${name}', type: 'number'[^}]*min: ${min}, max: ${max}`));
    assert.match(src, new RegExp(`'pendingMinutes'[^\\]]*'${name}'`));
  }
  assert.match(src, /name: 'renewalCheck', type: 'bool'/);
});

test('every renewal text exists in Persian and English', () => {
  const keys = ['f.ps.renewal', 'f.ps.renewalCheck', 'f.ps.renewalInterval', 'f.ps.renewalLookAhead', 'f.ps.renewalGrace', 'f.ps.renewalMax', 'pay.renewedByServer', 'pay.renewalOf', 'pay.subCheck',
    'pay.subCheck.renewed', 'pay.subCheck.already_recorded', 'pay.subCheck.unchanged', 'pay.subCheck.cancelled', 'pay.subCheck.expired', 'pay.subCheck.invalid', 'pay.subCheck.unavailable', 'pay.subCheck.other_user', 'pay.subCheck.no_sku'];
  for (const k of keys) {
    const n = i18n.split(`'${k}':`).length - 1;
    assert.equal(n, 2, k);
  }
});

test('the last renewal check shows as a tag with its time', () => {
  const ctx = makeCtx([]);
  assert.equal(ctx.subscriptionCheckCell(null), null);
  const cell = ctx.subscriptionCheckCell({ result: 'renewed', checkedAt: '2026-12-03T00:00:00Z' });
  assert.equal(cell.attrs['data-sub-check'], 'renewed');
  assert.deepEqual(cell.kids[0], { tag: 'pay.subCheck.renewed', color: 'success' });
  assert.equal(ctx.subscriptionCheckCell({ result: 'unavailable' }).kids[0].color, 'warning');
  assert.equal(ctx.subscriptionCheckCell({ result: 'weird' }).kids[0].tag, 'weird');
});

test('a server renewal is marked in the payment status', () => {
  const ctx = makeCtx([]);
  const plain = ctx.paymentStatus({ status: 'success', rewardGranted: true });
  assert.equal(plain.kids.length, 1);
  const renewed = ctx.paymentStatus({ status: 'success', rewardGranted: true, renewalOf: 'abc' });
  assert.deepEqual(renewed.kids[1], { tag: 'pay.renewedByServer', color: 'primary' });
});

test('Ctrl K finds the renewal settings only for admins who see payment settings', () => {
  assert.equal(makeCtx([]).paymentSearchItems().length, 0);
  const items = makeCtx(['payment-settings']).paymentSearchItems();
  assert.equal(items.length, 1);
  assert.equal(items[0].label, 'f.ps.renewal');
  assert.equal(items[0].href, '#/payment-settings');
});
