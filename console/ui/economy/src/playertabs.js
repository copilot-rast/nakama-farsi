var PT = { cur: null, curAt: 0, cats: null, catsAt: 0 };
var PT_REASON = { chance_game: 'chance', chance_ticket: 'chance', currency_default: 'start', purchase: 'purchase', purchase_refund: 'refund', pack: 'purchase', block_purchase: 'purchase', friend_gift: 'gift', friend_gift_return: 'gift', gift: 'gift', task_reward: 'task', achievement_reward: 'achievement', stage_complete: 'stage', daily: 'daily', admin: 'admin', admin_grant: 'admin', username_change: 'rename', wallet_migration: 'migration', bot_wallet: 'bot', mail: 'mail' };

function ptRoute(tab) {
  var m = new RegExp('^#/players/([0-9a-f-]{36})/' + tab + '(?:[?].*)?$').exec(location.hash || '');
  return m ? m[1] : null;
}

function ptHost() {
  return document.querySelector('#main > main div.flex.flex-col.flex-1.min-w-0.px-4.mt-4');
}

function ptMount(tab, id, build) {
  var host = id ? ptHost() : null;
  var mine = document.querySelector('[data-player-tab]');
  if (mine && (!host || mine.getAttribute('data-player-tab') !== tab + ':' + id || mine.parentNode !== host)) { mine.remove(); mine = null; }
  document.querySelectorAll('[data-pl-own]').forEach(function (x) { if (x !== host || !id) x.removeAttribute('data-pl-own'); });
  if (!host) return null;
  host.setAttribute('data-pl-own', tab);
  if (mine) return mine;
  mine = h('div', { class: 'k-pt', 'data-player-tab': tab + ':' + id, 'data-l10n-skip': '' });
  host.insertBefore(mine, host.firstChild);
  build(mine, id);
  return mine;
}

function ptCurrencies() {
  if (PT.cur && Date.now() - PT.curAt < 60000) return Promise.resolve(PT.cur);
  return api('GET', '/currencies?limit=200').then(function (r) {
    PT.cur = {};
    (r.items || []).forEach(function (c) { PT.cur[c.key] = c; });
    PT.curAt = Date.now();
    return PT.cur;
  }, function () { return PT.cur || {}; });
}

function ptCurName(key) {
  var c = PT.cur && PT.cur[key];
  return c ? (i18nText(c.name) || key) : key;
}

function ptJson(s) {
  if (!s) return {};
  if (typeof s === 'object') return s;
  try { return JSON.parse(s) || {}; } catch (e) { return {}; }
}

function ptAmount(n) {
  return fmtNum(Number(n) || 0, { maximumFractionDigits: 2 });
}

function ptCurIcon(key) {
  var c = PT.cur && PT.cur[key];
  if (c && c.iconUrl) return h('img', { class: 'k-pt-coin-img', src: c.iconUrl, alt: '' });
  return h('span', { class: 'k-pt-coin-ic' }, kIcon('currencies'));
}

function ptReason(meta) {
  var key = PT_REASON[meta.reason] || PT_REASON[meta.sourceType] || '';
  if (key) return t('pt.reason.' + key);
  if (meta.reason) return String(meta.reason).replace(/[_-]+/g, ' ');
  return t('pt.reason.unknown');
}

function ptChanges(cs) {
  var box = h('span', { class: 'k-pt-chips' });
  Object.keys(cs).forEach(function (k) {
    var v = Number(cs[k]) || 0;
    box.appendChild(h('span', { class: 'k-pt-chip ' + (v >= 0 ? 'k-pt-chip--up' : 'k-pt-chip--down') },
      h('b', { dir: 'ltr', text: (v > 0 ? '+' : v < 0 ? '−' : '') + ptAmount(Math.abs(v)) }), kLabel(ptCurName(k))));
  });
  return box;
}

function ptTech(obj) {
  var raw = JSON.stringify(obj, null, 2);
  var pre = h('pre', { class: 'k-pt-raw', dir: 'ltr', text: raw });
  var box = h('details', { class: 'k-pt-tech' }, h('summary', {}, kIcon('code'), kLabel(t('pt.tech'))), pre,
    kButton({ variant: 'ghost', size: 'sm', icon: 'copy', label: t('pl.menu.copy'), onclick: function () { copyText(raw).then(function () { toast('success', t('pt.copied')); }, function () { toast('error', t('err.generic')); }); } }));
  return box;
}

function ptRows(pairs) {
  var dl = h('dl', { class: 'k-pt-dl' });
  pairs.forEach(function (p) {
    if (p[1] === null || p[1] === undefined || p[1] === '') return;
    dl.appendChild(h('div', { class: 'k-pt-dl-row' }, h('dt', {}, kLabel(p[0])), h('dd', {}, p[1].nodeType ? p[1] : kLabel(String(p[1])))));
  });
  return dl;
}

function ptLedgerDetail(it) {
  var cs = ptJson(it.changeset);
  var meta = ptJson(it.metadata);
  var m = kModal({
    id: 'wallet-change', title: t('pt.wallet.change.title'), desc: fmtDate(it.create_time, true), closeLabel: t('close'),
    body: h('div', { class: 'k-pt-detail' },
      h('div', { class: 'k-pt-detail-chips' }, ptChanges(cs)),
      ptRows([[t('pt.col.reason'), ptReason(meta)], [t('pt.by'), meta.by || null], [t('pt.wallet.note'), meta.note || null], [t('pt.when'), fmtDate(it.create_time, true)]]),
      ptTech({ id: it.id, changeset: cs, metadata: meta })),
    foot: kButton({ variant: 'secondary', label: t('close'), onclick: function () { m.close(); } })
  });
}

function ptWalletEdit(id, wallet, after) {
  var keys = Object.keys(PT.cur || {});
  Object.keys(wallet).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
  var state = { key: keys[0] || '', mode: 'add', amount: '' };
  var preview = h('p', { class: 'k-pt-preview' });
  var amount = kInput({ inputmode: 'numeric', dir: 'ltr', placeholder: localDigits('0'), 'data-wallet-amount': '' });
  var amountField = kField({ label: t('pt.wallet.amount'), control: amount });
  function next() {
    var cur = Number(wallet[state.key]) || 0;
    var n = Number(toLatinDigits(state.amount)) || 0;
    return state.mode === 'add' ? cur + n : state.mode === 'sub' ? cur - n : n;
  }
  function paint() {
    var cur = Number(wallet[state.key]) || 0;
    clear(preview).appendChild(kLabel(t('pt.wallet.preview', { name: ptCurName(state.key), from: ptAmount(cur), to: ptAmount(next()) })));
    preview.classList.toggle('k-pt-preview--bad', next() < 0);
  }
  var sel = kSelect(keys.map(function (k) { return { value: k, label: ptCurName(k) }; }), state.key, function (v) { state.key = v; paint(); }, { 'aria-label': t('pt.wallet.currency') });
  var seg = kSeg([{ value: 'add', label: t('pt.wallet.add') }, { value: 'sub', label: t('pt.wallet.sub') }, { value: 'set', label: t('pt.wallet.set') }], state.mode, function (v) { state.mode = v; paint(); }, t('pt.wallet.mode'));
  amount.addEventListener('input', function () { state.amount = amount.value; amountField.setError(''); paint(); });
  var note = kTextarea({ rows: 2, placeholder: t('pt.wallet.note.ph'), 'data-wallet-note': '' });
  var save = kButton({ variant: 'primary', label: t('pt.wallet.save'), onclick: function () {
    var n = Number(toLatinDigits(state.amount));
    if (!state.amount || !isFinite(n) || n < 0) { amountField.setError(t('pt.wallet.amount.bad')); amount.focus(); return; }
    if (next() < 0) { amountField.setError(t('pt.wallet.negative')); return; }
    save.busy(true, t('saving'));
    api('POST', '/users/' + encodeURIComponent(id) + '/wallet', { currency: state.key, mode: state.mode, amount: n, note: note.value.trim() }).then(function () {
      m.close();
      toast('success', t('pt.wallet.saved'));
      after();
    }, function (err) { save.busy(false); amountField.setError(errorText(err)); });
  } });
  var m = kModal({ id: 'wallet-edit', title: t('pt.wallet.edit'), desc: t('pt.wallet.edit.desc'), closeLabel: t('close'),
    body: h('div', { class: 'k-pt-form' },
      kField({ label: t('pt.wallet.currency'), control: sel }),
      kField({ label: t('pt.wallet.mode'), control: seg }),
      amountField, preview,
      kField({ label: t('pt.wallet.note'), optional: t('optional'), control: note, hint: t('pt.wallet.note.hint') })),
    foot: [kButton({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save] });
  paint();
}

function ptWalletBuild(box, id) {
  var state = { wallet: null, items: null, cursor: '', stack: [], next: '', err: null };
  var balance = h('div', { class: 'k-pt-coins', 'aria-busy': 'true' }, [0, 1, 2].map(function () { return h('div', { class: 'k-pt-coin' }, kSkeleton('32px', '32px'), h('div', { class: 'k-pt-coin-text' }, kSkeleton('72px', '12px'), kSkeleton('96px', '22px'))); }));
  var editBtn = aclCan('ACCOUNT', 1) ? kButton({ variant: 'secondary', size: 'sm', icon: 'edit', label: t('pt.wallet.edit'), disabled: true, onclick: function () { ptWalletEdit(id, state.wallet || {}, reload); } }) : null;
  if (editBtn) editBtn.setAttribute('data-wallet-edit', '');
  var ledgerBody = h('div', { class: 'k-pt-ledger' });
  var pager = h('div', { class: 'k-pt-pager' });
  box.appendChild(kCard({ title: t('pt.wallet.title'), desc: t('pt.wallet.desc'), actions: editBtn, body: balance }));
  box.appendChild(kCard({ title: t('pt.ledger.title'), desc: t('pt.ledger.desc'), body: ledgerBody, flush: true, foot: pager }));

  function paintBalance() {
    clear(balance).removeAttribute('aria-busy');
    var keys = Object.keys(PT.cur || {});
    Object.keys(state.wallet).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
    keys = keys.filter(function (k) { return k in state.wallet || (PT.cur[k] && PT.cur[k].type); });
    if (!keys.length) { balance.appendChild(kEmpty({ icon: 'wallet', title: t('pt.wallet.empty') })); return; }
    keys.forEach(function (k) {
      var known = !!(PT.cur && PT.cur[k]);
      balance.appendChild(h('div', { class: 'k-pt-coin', 'data-wallet-key': k },
        ptCurIcon(k),
        h('div', { class: 'k-pt-coin-text' },
          h('span', { class: 'k-pt-coin-name' }, kLabel(ptCurName(k)), known ? null : kTag(t('pt.wallet.unknown'), 'warn')),
          h('b', { class: 'k-pt-coin-num', text: ptAmount(state.wallet[k] || 0) }))));
    });
  }

  function paintLedger() {
    clear(ledgerBody);
    clear(pager);
    if (state.err) { ledgerBody.appendChild(h('div', { class: 'k-card-pad' }, errorBlock(state.err, reload))); return; }
    if (!state.items) {
      ledgerBody.appendChild(h('div', { class: 'k-pt-skel' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'k-pt-skel-row' }, kSkeleton('120px', '12px'), kSkeleton('30%', '12px'), kSkeleton('90px', '12px')); })));
      return;
    }
    ledgerBody.appendChild(kTable({
      columns: [
        { key: 'when', label: t('pt.col.when'), width: '200px' },
        { key: 'change', label: t('pt.col.change') },
        { key: 'reason', label: t('pt.col.reason') }
      ],
      rows: state.items.map(function (it) {
        var meta = ptJson(it.metadata);
        return { raw: it, when: kLabel(fmtDate(it.create_time, true)), change: ptChanges(ptJson(it.changeset)), reason: h('div', { class: 'k-pt-msg' }, kLabel(ptReason(meta)), meta.note ? h('span', { class: 'k-pt-msg-body', dir: 'auto', text: meta.note }) : null) };
      }),
      empty: kEmpty({ icon: 'receipt', title: t('pt.ledger.empty') }),
      onrow: function (row) { ptLedgerDetail(row.raw); }
    }));
    var page = state.stack.length + 1;
    if (state.next || page > 1) pager.appendChild(kPager({ range: t('pt.page', { n: fmtNum(page) }), pageText: '', page: page, pages: state.next ? page + 1 : page, prevLabel: t('page.prev'), nextLabel: t('page.next'),
      onpage: function (p) {
        if (p > page) { state.stack.push(state.cursor); state.cursor = state.next; }
        else { state.cursor = state.stack.pop() || ''; }
        loadLedger();
      } }));
  }

  function loadLedger() {
    state.items = null;
    state.err = null;
    paintLedger();
    consoleApi('GET', '/account/' + encodeURIComponent(id) + '/wallet' + qs({ limit: 20, cursor: state.cursor })).then(function (r) {
      state.items = r.items || [];
      state.next = r.next_cursor || '';
      paintLedger();
    }, function (err) { state.err = err; paintLedger(); });
  }

  function reload() {
    Promise.all([ptCurrencies(), consoleApi('GET', '/account/' + encodeURIComponent(id))]).then(function (r) {
      state.wallet = ptJson(r[1] && r[1].account && r[1].account.wallet);
      if (editBtn) editBtn.disabled = false;
      paintBalance();
    }, function (err) { clear(balance).removeAttribute('aria-busy'); balance.appendChild(errorBlock(err, reload)); });
    state.cursor = '';
    state.stack = [];
    loadLedger();
  }
  reload();
}

function ptNotifCats() {
  if (PT.cats && Date.now() - PT.catsAt < 60000) return Promise.resolve(PT.cats);
  return pubApi('GET', '/notify-categories?limit=200').then(function (r) {
    PT.cats = {};
    (r.items || []).forEach(function (c) { PT.cats[c.key] = c; });
    PT.catsAt = Date.now();
    return PT.cats;
  }, function () { return PT.cats || {}; });
}

function ptCatName(key) {
  if (!key) return t('pt.notif.noCat');
  var c = PT.cats && PT.cats[key];
  return c ? (i18nText(c.name) || key) : key;
}

function ptAction(a) {
  if (!a || !a.type || a.type === 'none') return t('pt.notif.act.none');
  if (a.type === 'url') return t('pt.notif.act.url', { v: a.value || '' });
  if (a.type === 'goto' || a.type === 'screen') {
    var v = String(a.value || '');
    var m = /^news\//.exec(v);
    if (m) return t('pt.notif.act.news');
    return t('pt.notif.act.screen', { v: v });
  }
  if (a.type === 'product') return t('pt.notif.act.product');
  if (a.type === 'achievement') return t('pt.notif.act.achievement');
  return a.type;
}

function ptNotifDetail(n, after) {
  var c = ptJson(n.content);
  var del = aclCan('ACCOUNT', 2) ? kButton({ variant: 'danger-ghost', label: t('pt.notif.delete'), icon: 'trash', class: 'k-modal-foot-start', onclick: function () {
    confirmModal({ title: t('pt.notif.delete.title'), text: t('pt.notif.delete.text'), ok: t('pt.notif.delete'), danger: true }).then(function (yes) {
      if (!yes) return;
      consoleApi('DELETE', '/notification/' + encodeURIComponent(n.id)).then(function () { m.close(); toast('success', t('pt.notif.deleted')); after(); }, function (err) { toast('error', errorText(err)); });
    });
  } }) : null;
  var m = kModal({
    id: 'notif-detail', title: c.title || n.subject || t('pt.notif.untitled'), desc: fmtDate(n.create_time, true), closeLabel: t('close'),
    body: h('div', { class: 'k-pt-detail' },
      c.body ? h('p', { class: 'k-pt-body', dir: 'auto', text: c.body }) : null,
      ptRows([
        [t('pt.notif.cat'), ptCatName(c.category)],
        [t('pt.notif.action'), ptAction(c.action)],
        [t('pt.notif.kind'), n.persistent ? t('pt.notif.persistent') : t('pt.notif.live')],
        [t('pt.notif.from'), n.sender_id && n.sender_id !== '00000000-0000-0000-0000-000000000000' ? n.sender_id : t('pt.notif.system')],
        [t('pt.notif.lang'), c.lang ? langName(c.lang) : null]
      ]),
      ptTech({ id: n.id, subject: n.subject, code: n.code, content: c })),
    foot: [del, kButton({ variant: 'secondary', label: t('close'), onclick: function () { m.close(); } })]
  });
}

function ptNotifBuild(box, id) {
  var state = { items: null, cursor: '', stack: [], next: '', err: null };
  var send = h('a', { class: 'k-btn k-btn--primary k-btn--sm', href: hashFor('notifications', 'new', { userId: id }), 'data-notif-send': '' }, kIcon('send'), kLabel(t('pt.notif.send')));
  var list = h('div', { class: 'k-pt-ledger' });
  var pager = h('div', { class: 'k-pt-pager' });
  box.appendChild(kCard({ title: t('pt.notif.title'), desc: t('pt.notif.desc'), actions: aclCan('NOTIFICATION', 1) ? send : null, body: list, flush: true, foot: pager }));

  function paint() {
    clear(list);
    clear(pager);
    if (state.err) { list.appendChild(h('div', { class: 'k-card-pad' }, errorBlock(state.err, load))); return; }
    if (!state.items) {
      list.appendChild(h('div', { class: 'k-pt-skel' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'k-pt-skel-row' }, kSkeleton('40%', '12px'), kSkeleton('90px', '12px'), kSkeleton('120px', '12px')); })));
      return;
    }
    list.appendChild(kTable({
      columns: [
        { key: 'msg', label: t('pt.notif.col.msg') },
        { key: 'cat', label: t('pt.notif.cat'), width: '160px' },
        { key: 'kind', label: t('pt.notif.kind'), width: '120px' },
        { key: 'when', label: t('pt.col.when'), width: '180px' }
      ],
      rows: state.items.map(function (n) {
        var c = ptJson(n.content);
        return { raw: n,
          msg: h('div', { class: 'k-pt-msg' }, kLabel(c.title || n.subject || t('pt.notif.untitled'), 'k-pt-msg-title'), c.body ? h('span', { class: 'k-pt-msg-body', dir: 'auto', text: c.body }) : null),
          cat: kLabel(ptCatName(c.category)),
          kind: n.persistent ? kTag(t('pt.notif.persistent'), 'info') : kTag(t('pt.notif.live'), 'mute'),
          when: kLabel(fmtDate(n.create_time, true)) };
      }),
      empty: kEmpty({ icon: 'bell', title: t('pt.notif.empty'), hint: t('pt.notif.emptyHint') }),
      onrow: function (row) { ptNotifDetail(row.raw, load); }
    }));
    var page = state.stack.length + 1;
    if (state.next || page > 1) pager.appendChild(kPager({ range: t('pt.page', { n: fmtNum(page) }), pageText: '', page: page, pages: state.next ? page + 1 : page, prevLabel: t('page.prev'), nextLabel: t('page.next'),
      onpage: function (p) {
        if (p > page) { state.stack.push(state.cursor); state.cursor = state.next; }
        else { state.cursor = state.stack.pop() || ''; }
        fetchPage();
      } }));
  }

  function fetchPage() {
    state.items = null;
    state.err = null;
    paint();
    Promise.all([ptNotifCats(), consoleApi('GET', '/notification' + qs({ user_id: id, limit: 20, cursor: state.cursor }))]).then(function (r) {
      state.items = r[1].notifications || [];
      state.next = r[1].next_cursor || '';
      paint();
    }, function (err) { state.err = err; paint(); });
  }

  function load() { state.cursor = ''; state.stack = []; fetchPage(); }
  load();
}

function playerTabs() {
  var w = ptRoute('wallet');
  var n = ptRoute('notifications');
  if (w) ptMount('wallet', w, ptWalletBuild);
  else if (n) ptMount('notifications', n, ptNotifBuild);
  else ptMount('', null, null);
}
