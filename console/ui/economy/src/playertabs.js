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
    preview.hidden = !String(state.amount).trim();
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
    Promise.all([consoleApi('GET', '/account/' + encodeURIComponent(id) + '/wallet' + qs({ limit: 20, cursor: state.cursor })), ptCurrencies()]).then(function (all) {
      var r = all[0] || {};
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
  var m = /^#\/players\/[0-9a-f-]{36}(?:\/([a-z-]+))?/.exec(location.hash || '');
  var tab = m ? (m[1] || 'account') : '';
  if (document.documentElement.getAttribute('data-player-tabname') !== tab) {
    if (tab) document.documentElement.setAttribute('data-player-tabname', tab);
    else document.documentElement.removeAttribute('data-player-tabname');
  }
  if (tab === 'friends' || tab === 'groups') playerStateTags();
  nativeDangerItems();
  var w = ptRoute('wallet');
  var n = ptRoute('notifications');
  if (w) ptMount('wallet', w, ptWalletBuild);
  else if (n) ptMount('notifications', n, ptNotifBuild);
  else ptMount('', null, null);
}

var PLAYER_TONES = [[/blocked|banned|مسدود/i, 'bad'], [/invite|request|دعوت|درخواست/i, 'warn'], [/^(friend|member|admin|superadmin|دوست|عضو|مدیر|مدیر ارشد)$/i, 'ok']];

function playerStateTags() {
  document.querySelectorAll('#main td .x-tag:not([data-k-tone])').forEach(function (tag) {
    var txt = tag.textContent.trim();
    var tone = 'mute';
    for (var i = 0; i < PLAYER_TONES.length; i++) if (PLAYER_TONES[i][0].test(txt)) { tone = PLAYER_TONES[i][1]; break; }
    tag.setAttribute('data-k-tone', tone);
  });
}

function nativeDangerItems() {
  document.querySelectorAll('.v-popper__popper .x-menu-item:not([data-k-danger])').forEach(function (it) {
    it.setAttribute('data-k-danger', /^(حذف|delete|remove|مسدود|block)/i.test(it.textContent.trim()) ? '1' : '0');
  });
}

var PLAYER_GROUPS = [
  { id: 'summary', keys: ['player-mod', 'player-progress', 'player-activity'] },
  { id: 'game', keys: ['player-tasks', 'player-items', 'player-achievements', 'player-chance', 'player-game-stats', 'lbx-player', 'quiz-player', 'campaign-player'] },
  { id: 'shop', keys: ['player-offers', 'player-friend-gifts'] },
  { id: 'social', keys: ['player-chat-quota', 'player-social'] },
  { id: 'account', keys: ['player-account', 'native'] }
];

function playerGroupOf(card) {
  var key = 'native';
  for (var i = 0; i < card.attributes.length; i++) {
    var n = card.attributes[i].name;
    if (n.indexOf('data-player-') === 0 && n !== 'data-player-head-host') { key = n.slice(5); break; }
    if (n === 'data-lbx-player' || n === 'data-quiz-player' || n === 'data-campaign-player') { key = n.slice(5); break; }
  }
  for (var g = 0; g < PLAYER_GROUPS.length; g++) if (PLAYER_GROUPS[g].keys.indexOf(key) !== -1) return g;
  return 1;
}

function playerSections() {
  var id = playerCardRoute();
  var nav = document.querySelector('[data-player-sections]');
  var host = id ? document.querySelector('#main > main div.flex.flex-col.flex-1.min-w-0.px-4.mt-4') : null;
  var grid = host && host.querySelector(':scope > div.grid.grid-cols-1.gap-4');
  if (!grid) { if (nav) nav.remove(); return; }
  playerAccountCard(id, grid);
  var seen = {};
  var cards = Array.prototype.slice.call(grid.children).filter(function (c) {
    var ours = Array.prototype.some.call(c.attributes, function (x) { return /^data-(player-|lbx-|quiz-|campaign-)/.test(x.name); });
    if (ours || c.tagName !== 'DIV') return true;
    if (!c.hasAttribute('data-native-account')) c.setAttribute('data-native-account', '');
    return false;
  });
  cards.forEach(function (c) {
    var g = playerGroupOf(c);
    var o = String(g * 100 + cards.indexOf(c));
    if (c.style.order !== o) c.style.order = o;
    c.setAttribute('data-pg', PLAYER_GROUPS[g].id);
    if (!seen[g]) { seen[g] = c; if (c.getAttribute('data-pg-head') !== t('pgrp.' + PLAYER_GROUPS[g].id)) c.setAttribute('data-pg-head', t('pgrp.' + PLAYER_GROUPS[g].id)); }
    else if (c.hasAttribute('data-pg-head')) c.removeAttribute('data-pg-head');
  });
  grid.classList.add('k-ps-grid');
  var key = lang() + '|' + Object.keys(seen).join(',');
  if (nav && nav.getAttribute('data-key') === key && nav.parentNode === host) return;
  if (nav) nav.remove();
  nav = h('nav', { class: 'k-ps-nav', 'data-player-sections': '', 'data-key': key, 'aria-label': t('pgrp.nav'), 'data-l10n-skip': '' });
  PLAYER_GROUPS.forEach(function (g, i) {
    if (!seen[i]) return;
    var b = h('button', { type: 'button', class: 'k-ps-chip', 'data-ps-go': g.id }, kLabel(t('pgrp.' + g.id)));
    b.addEventListener('click', function () {
      var target = grid.querySelector('[data-pg="' + g.id + '"][data-pg-head]');
      if (!target) return;
      var scroller = grid.parentElement;
      while (scroller && scroller !== document.body && !(scroller.scrollHeight > scroller.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
      if (!scroller || scroller === document.body) scroller = document.scrollingElement;
      var top = target.getBoundingClientRect().top - nav.getBoundingClientRect().bottom - 40;
      scroller.scrollBy({ top: top, behavior: kCalm() ? 'auto' : 'smooth' });
    });
    nav.appendChild(b);
  });
  host.insertBefore(nav, grid);
  playerSpy(nav, grid);
}

function playerSpy(nav, grid) {
  var scroller = grid.parentElement;
  while (scroller && scroller !== document.body && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  var target = !scroller || scroller === document.body ? window : scroller;
  function mark() {
    if (!nav.isConnected) { target.removeEventListener('scroll', onScroll); return; }
    var line = nav.getBoundingClientRect().bottom + 60;
    var heads = grid.querySelectorAll('[data-pg-head]');
    var on = heads.length ? heads[0].getAttribute('data-pg') : '';
    Array.prototype.slice.call(heads).sort(function (x, y) { return x.getBoundingClientRect().top - y.getBoundingClientRect().top; }).forEach(function (x) { if (x.getBoundingClientRect().top <= line) on = x.getAttribute('data-pg'); });
    nav.querySelectorAll('[data-ps-go]').forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-ps-go') === on ? 'true' : 'false'); });
  }
  var queued = false;
  function onScroll() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; mark(); }); }
  target.addEventListener('scroll', onScroll, { passive: true });
  mark();
}

var PA = { id: null, data: null, loading: false, at: 0, err: null };
var PA_METHODS = [
  { key: 'email', field: 'email', icon: 'mail', unlink: 'email' },
  { key: 'google', field: 'google_id', icon: 'globe', unlink: 'google' },
  { key: 'apple', field: 'apple_id', icon: 'globe', unlink: 'apple' },
  { key: 'facebook', field: 'facebook_id', icon: 'globe', unlink: 'facebook' },
  { key: 'fbig', field: 'facebook_instant_game_id', icon: 'globe', unlink: 'facebookinstantgame' },
  { key: 'gamecenter', field: 'gamecenter_id', icon: 'game', unlink: 'gamecenter' },
  { key: 'steam', field: 'steam_id', icon: 'game', unlink: 'steam' },
  { key: 'custom', field: 'custom_id', icon: 'key', unlink: 'custom' }
];

function paLoad(id) {
  PA.loading = true;
  consoleApi('GET', '/account/' + encodeURIComponent(id)).then(function (r) {
    PA.data = r.account || {};
    PA.err = null;
  }, function (err) { PA.err = err; }).then(function () {
    PA.loading = false;
    PA.at = Date.now();
    var c = document.querySelector('[data-player-account]');
    if (c) c.removeAttribute('data-key');
    schedule();
  });
}

function paUnlink(id, label, path, body) {
  confirmModal({ title: t('pa.unlink.title', { name: label }), text: t('pa.unlink.text'), ok: t('pa.unlink'), danger: true }).then(function (yes) {
    if (!yes) return;
    consoleApi('POST', '/account/' + encodeURIComponent(id) + '/unlink' + path, body).then(function () {
      toast('success', t('pa.unlinked', { name: label }));
      PA.at = 0;
      paLoad(id);
    }, function (err) { toast('error', errorText(err)); });
  });
}

function paMethodRow(icon, label, value, onUnlink) {
  return h('li', { class: 'k-pa-row' },
    h('span', { class: 'k-pa-ic' }, kIcon(icon)),
    h('span', { class: 'k-pa-text' }, kLabel(label, 'k-pa-name'), value ? h('span', { class: 'k-pa-value', dir: 'ltr', title: value, text: value }) : null),
    kTag(t('pa.linked'), 'ok', true),
    onUnlink ? kButton({ variant: 'ghost', size: 'sm', label: t('pa.unlink'), class: 'k-pa-unlink', onclick: onUnlink }) : null);
}

function playerAccountCard(id, grid) {
  var existing = grid.querySelector(':scope > [data-player-account]');
  if (PA.id !== id) { PA.id = id; PA.data = null; PA.err = null; PA.at = 0; }
  if (!PA.loading && Date.now() - PA.at > 30000) paLoad(id);
  var a = PA.data;
  var key = lang() + '|' + id + '|' + (a ? JSON.stringify([a.user, a.email, a.devices, a.custom_id]) : PA.err ? 'err' : 'loading');
  if (existing && existing.getAttribute('data-key') === key) return;
  var card = kCard({ title: t('pa.title'), desc: t('pa.desc') });
  card.setAttribute('data-player-account', '');
  card.setAttribute('data-key', key);
  card.setAttribute('data-l10n-skip', '');
  if (!a) {
    card.body.appendChild(PA.err ? errorBlock(PA.err, function () { paLoad(id); }) : h('div', { class: 'k-pt-skel' }, [0, 1, 2].map(function () { return h('div', { class: 'k-pt-skel-row' }, kSkeleton('90px', '12px'), kSkeleton('160px', '12px')); })));
  } else {
    var u = a.user || {};
    var none = t('pa.none');
    card.body.appendChild(ptRows([
      [t('pa.username'), u.username || none],
      [t('pa.displayName'), u.display_name || none],
      [t('pa.status'), h('span', { class: 'k-pa-online' }, h('span', { class: 'k-pa-dot' + (u.online ? ' k-pa-dot--on' : '') }), kLabel(u.online ? t('pa.online') : t('pa.offline')))],
      [t('pt.notif.lang'), u.lang_tag ? langName(u.lang_tag) : none],
      [t('pa.timezone'), u.timezone || null],
      [t('pa.location'), u.location || null],
      [t('pa.created'), u.create_time ? fmtDate(u.create_time, true) : null],
      [t('pa.updated'), u.update_time ? fmtDate(u.update_time, true) : null]
    ]));
    var list = h('ul', { class: 'k-pa-list' });
    var write = aclCan('ACCOUNT', 1);
    (a.devices || []).forEach(function (d, i) {
      list.appendChild(paMethodRow('game', t('pa.device', { n: fmtNum(i + 1) }), d.id, write ? function () { paUnlink(id, t('pa.device', { n: fmtNum(i + 1) }), '/device', { device_id: d.id }); } : null));
    });
    var missing = [];
    PA_METHODS.forEach(function (m) {
      var v = m.field === 'email' ? a.email : m.field === 'custom_id' ? a.custom_id : u[m.field];
      if (!v) { missing.push(t('pa.m.' + m.key)); return; }
      list.appendChild(paMethodRow(m.icon, t('pa.m.' + m.key), v, write ? function () { paUnlink(id, t('pa.m.' + m.key), '/' + m.unlink); } : null));
    });
    var signin = h('div', { class: 'k-pa-signin' }, h('h3', { class: 'k-pa-h' }, kLabel(t('pa.signin'))), list.children.length ? list : h('p', { class: 'k-pa-empty', text: t('pa.signin.none') }),
      missing.length ? h('p', { class: 'k-pa-missing', text: t('pa.notLinked', { list: missing.join(lang() === 'fa' ? '، ' : ', ') }) }) : null,
      list.children.length ? h('p', { class: 'k-pa-warn', text: t('pa.signin.warn') }) : null);
    card.body.appendChild(signin);
    var meta = ptJson(u.metadata);
    if (Object.keys(meta).length) card.body.appendChild(ptTech({ metadata: meta }));
  }
  if (existing) existing.replaceWith(card); else grid.appendChild(card);
}

function playerEditOpen(id) {
  Promise.all([freshLanguages(), consoleApi('GET', '/account/' + encodeURIComponent(id))]).then(function (r) {
    var u = (r[1].account && r[1].account.user) || {};
    var f = {};
    function text(name, value, attrs) { f[name] = kInput(Object.assign({ value: value || '' }, attrs || {})); return f[name]; }
    var codes = LANGS.items.map(function (l) { return l.code; });
    if (u.lang_tag && codes.indexOf(u.lang_tag) === -1) codes.push(u.lang_tag);
    var lang = kSelect([{ value: '', label: t('pa.none') }].concat(codes.map(function (c) { return { value: c, label: langName(c) }; })), u.lang_tag || '', null, { 'aria-label': t('pt.notif.lang') });
    var meta = kTextarea({ rows: 6, dir: 'ltr', class: 'k-input k-textarea k-mono', spellcheck: 'false' });
    meta.value = JSON.stringify(ptJson(u.metadata), null, 2);
    var fields = {
      username: kField({ label: t('pa.username'), control: text('username', u.username, { dir: 'ltr' }), hint: t('pe.username.hint') }),
      display: kField({ label: t('pa.displayName'), optional: t('optional'), control: text('display', u.display_name) }),
      lang: kField({ label: t('pt.notif.lang'), control: lang }),
      tz: kField({ label: t('pa.timezone'), optional: t('optional'), control: text('tz', u.timezone, { dir: 'ltr', placeholder: 'Asia/Tehran' }) }),
      loc: kField({ label: t('pa.location'), optional: t('optional'), control: text('loc', u.location) }),
      avatar: kField({ label: t('pe.avatar'), optional: t('optional'), control: text('avatar', u.avatar_url, { dir: 'ltr', placeholder: 'https://' }) }),
      meta: kField({ label: t('pe.meta'), control: meta, hint: t('pe.meta.hint') })
    };
    var adv = h('details', { class: 'k-pt-tech k-pe-adv' }, h('summary', {}, kIcon('code'), kLabel(t('pe.advanced'))), h('div', { class: 'k-pe-adv-body' }, fields.meta));
    var save = kButton({ variant: 'primary', label: t('save'), onclick: function () {
      var name = f.username.value.trim();
      if (!name) { fields.username.setError(t('pe.username.required')); f.username.focus(); return; }
      var md;
      try { md = JSON.parse(meta.value || '{}'); if (!md || typeof md !== 'object' || Array.isArray(md)) throw new Error('x'); } catch (e) { adv.open = true; fields.meta.setError(t('pe.meta.bad')); return; }
      save.busy(true, t('saving'));
      consoleApi('POST', '/account/' + encodeURIComponent(id), {
        username: name, display_name: f.display.value.trim(), lang_tag: lang.value || '', timezone: f.tz.value.trim(),
        location: f.loc.value.trim(), avatar_url: f.avatar.value.trim(), metadata: JSON.stringify(md)
      }).then(function () {
        m.close();
        toast('success', t('pe.saved'));
        PA.at = 0;
        PLAYER_HEAD.data = null;
        PLAYER_HEAD.at = 0;
        if (PLAYER_CARD.id === id) PLAYER_CARD.at = 0;
        schedule();
      }, function (err) { save.busy(false); fields.username.setError(errorText(err)); });
    } });
    var m = kModal({ id: 'player-edit', title: t('pe.title'), desc: t('pe.desc'), closeLabel: t('close'),
      body: h('div', { class: 'k-pt-form' },
        h('div', { class: 'k-pe-row' }, fields.username, fields.display),
        h('div', { class: 'k-pe-row' }, fields.lang, fields.tz),
        h('div', { class: 'k-pe-row' }, fields.loc, fields.avatar),
        adv),
      foot: [kButton({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save] });
  }, function (err) { toast('error', errorText(err)); });
}

function playerEditButton() {
  var id = playerHeadRoute();
  var acts = id ? document.querySelector('#main > main div.mb-4.relative > div.flex > div.justify-end') : null;
  var mine = document.querySelector('[data-player-edit]');
  if (!acts || !aclCan('ACCOUNT', 1)) { if (mine) mine.remove(); return; }
  acts.setAttribute('data-player-actions', '');
  if (mine && mine.parentNode === acts && mine.getAttribute('data-id') === id) return;
  if (mine) mine.remove();
  var b = kButton({ variant: 'secondary', size: 'sm', icon: 'edit', label: t('pe.edit'), onclick: function () { playerEditOpen(id); } });
  b.setAttribute('data-player-edit', '');
  b.setAttribute('data-id', id);
  var menu = acts.querySelector(':scope > .absolute');
  acts.insertBefore(b, menu || null);
}
