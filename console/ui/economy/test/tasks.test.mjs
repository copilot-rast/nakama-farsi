import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { ROOT } from '../scripts/build.mjs';

const src = fs.readFileSync(path.join(ROOT, 'src', 'tasks.js'), 'utf8');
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
    t: (k, v) => k + (v && v.n ? ':' + v.n : '') + (v && v.time ? ':' + v.time : ''),
    fmtNum: (n) => String(n),
    tag: (label, color) => ({ label, color }),
    pageAllowed: (p) => allowed.includes(p),
    hashFor: (page, id, q) => '#/' + page + (q ? '?' + new URLSearchParams(q).toString() : '')
  };
  vm.runInNewContext(pick(['minutesText', 'handoutSentence', 'isPeriodGroup', 'groupRoundTag', 'taskSearchItems']) +
    ';this.handoutSentence = handoutSentence; this.isPeriodGroup = isPeriodGroup; this.groupRoundTag = groupRoundTag; this.taskSearchItems = taskSearchItems;', ctx);
  return ctx;
}

test('period groups describe their period instead of rounds', () => {
  const ctx = makeCtx([]);
  assert.equal(ctx.handoutSentence({ activeCount: 5, orderMode: 'random', handout: 'period', handoutPeriod: 'day', isRepeatable: true }), 'tg.active:5 · tg.order.random · tg.handout.period.day');
  assert.equal(ctx.handoutSentence({ activeCount: 1, orderMode: 'ordered', handout: 'period', handoutPeriod: 'month', periodUnclaimed: 'drop' }), 'tg.active:1 · tg.order.ordered · tg.handout.period.month · tg.unclaimed.drop.short');
  assert.equal(ctx.handoutSentence({ activeCount: 2, orderMode: 'ordered', handout: 'auto', isRepeatable: true }), 'tg.active:2 · tg.order.ordered · tg.handout.auto · tg.repeatable');
  assert.ok(ctx.isPeriodGroup({ handout: 'period' }) && !ctx.isPeriodGroup({ handout: 'timer' }));
});

test('the player card tags a period group with its period', () => {
  const ctx = makeCtx([]);
  assert.deepEqual({ ...ctx.groupRoundTag({ open: true, period: 'week', cycle: 3 }) }, { label: 'tg.periodopt.week', color: 'primary' });
  assert.deepEqual({ ...ctx.groupRoundTag({ open: true, cycle: 3 }) }, { label: 'tg.round:3', color: 'primary' });
  assert.deepEqual({ ...ctx.groupRoundTag({ open: false, reason: 'groupClosed' }) }, { label: 'tk.reason.groupClosed', color: 'secondary' });
});

test('Ctrl K lists the new task settings only for allowed pages', () => {
  assert.equal(makeCtx([]).taskSearchItems().length, 0);
  const items = makeCtx(['task-groups', 'tasks', 'event-types', 'streaks']).taskSearchItems();
  assert.deepEqual(JSON.parse(JSON.stringify(items.map((i) => i.label))), ['pal.tg.period.day', 'pal.tg.period.week', 'pal.tg.period.month', 'pal.tk.monthly', 'f.es.monthCalendar', 'f.sk.emitEvent']);
  assert.equal(items[1].href, '#/task-groups?handout=period&handoutPeriod=week');
  assert.equal(items[3].href, '#/tasks?repeat=monthly');
});

test('every new task label exists in Persian and English', () => {
  const fa = i18n.slice(0, i18n.indexOf('\n  en: {'));
  const en = i18n.slice(i18n.indexOf('\n  en: {'));
  for (const k of ['tk.repeatopt.monthly', 'tg.handoutopt.period', 'f.tg.handoutPeriod', 'tg.periodopt.month', 'f.tg.periodUnclaimed', 'tg.unclaimed.drop', 'f.es.monthCalendar', 'es.calendar.jalali', 'f.sk.emitEvent', 'code.GROUP_TASK_PERIOD', 'code.TASK_EXPIRED', 'pal.tk.monthly', 'tg.periodEnds']) {
    assert.ok(fa.includes(`'${k}':`), 'fa ' + k);
    assert.ok(en.includes(`'${k}':`), 'en ' + k);
  }
});
