var IK_BASE = '/itemkinds';
var ikKindCache = null;
var ikKindAt = 0;
var ikKindLoading = null;
var ikCurrencies = null;
var ikNames = {};

function K() {
  return window.NakamaKit;
}

function ikLoadKinds(force) {
  if (!force && ikKindCache && Date.now() - ikKindAt < 30000) return Promise.resolve(ikKindCache);
  if (ikKindLoading) return ikKindLoading;
  ikKindLoading = api('GET', IK_BASE + '/kinds').then(function (d) {
    ikKindLoading = null;
    ikKindCache = d.kinds || [];
    ikKindAt = Date.now();
    return ikKindCache;
  }, function (err) {
    ikKindLoading = null;
    throw err;
  });
  return ikKindLoading;
}

function ikKind(key) {
  return (ikKindCache || []).filter(function (k) { return k.key === key; })[0] || null;
}

function loadCurrencies() {
  if (ikCurrencies) return Promise.resolve(ikCurrencies);
  return api('GET', '/v2/console/economy/currencies?limit=200').then(function (d) {
    ikCurrencies = (d && (d.items || d.currencies) || []).map(function (c) { return { key: c.key, name: textOf(c.name, c.key) }; });
    return ikCurrencies;
  }, function () { ikCurrencies = []; return ikCurrencies; });
}

function ikCurName(key) {
  var c = (ikCurrencies || []).filter(function (x) { return x.key === key; })[0];
  return c ? c.name : key;
}

function ikParentNames() {
  var kinds = (ikKindCache || []).filter(function (k) { return k.enabled !== false; });
  return Promise.all(kinds.map(function (k) {
    if (ikNames['@' + k.key]) return null;
    return api('GET', IK_BASE + '/kinds/' + k.key + '/items' + qs({ limit: 200 })).then(function (d) {
      ikNames['@' + k.key] = true;
      (d.items || []).forEach(function (it) { ikNames[it.key] = textOf(it.name, it.key); });
    }, function () { return null; });
  }));
}

function ikNameOf(key) {
  return key && ikNames[key] ? ikNames[key] : '';
}

function ikPrice(p) {
  if (!p || !p.currencyKey) return null;
  return K().fmtNum(p.amount) + ' ' + ikCurName(p.currencyKey);
}

function ikStatusTag(st) {
  var tone = st === 'ok' ? 'ok' : st === 'pending' ? 'warn' : st === 'deleted' ? 'bad' : 'mute';
  return K().tag(t('st.' + st), tone, true);
}

function ikCell(main, sub, cls) {
  var k = K();
  return h('div', { class: 'ik-cell' + (cls ? ' ' + cls : '') }, typeof main === 'string' ? k.label(main, 'ik-cell-main') : main, sub ? (typeof sub === 'string' ? h('span', { class: 'ik-cell-sub', dir: 'auto', text: sub }) : sub) : null);
}

function ikColumnValue(kind, c, it) {
  var v = valueAt(it, c.path);
  var f = (kind.fields || []).filter(function (x) { return 'data.' + x.key === c.path; })[0];
  if (v == null || v === '') return null;
  if (Array.isArray(v)) return K().digits(String(v.length));
  if (typeof v === 'number') return K().fmtNum(v);
  if (typeof v === 'boolean') return v ? t('yes') : t('no');
  if (typeof v === 'object') return textOf(v, '');
  var name = ikNameOf(String(v));
  if (name) return name;
  return f && f.type === 'select' ? String(v) : String(v);
}

function ikSkeletonRows(n, cols) {
  var k = K();
  var rows = [];
  for (var i = 0; i < n; i++) {
    var r = {};
    cols.forEach(function (c, j) { r[c.key] = j === 0 ? h('div', { class: 'ik-cell' }, k.skeleton('140px', '12px'), k.skeleton('80px', '10px')) : k.skeleton(j === 1 ? '64px' : '48px', '12px'); });
    rows.push(r);
  }
  return rows;
}

function kindPage(root) {
  var k = K();
  var key = (location.hash.split('?')[0].split('/')[3] || '');
  var kind = ikKind(key);
  if (!kind) { clear(root).appendChild(h('div', { class: 'px-6' }, k.notice({ tone: 'bad', text: t('code.KIND_NOT_FOUND') }))); return; }
  var q = hashQuery();
  var state = { q: q.q || '', status: q.status || '', parent: q.parent || '', page: 1, limit: 25, total: 0 };
  var kindName = textOf(kind.label, kind.key);
  var actions = [
    k.button({ variant: 'secondary', icon: 'refresh', label: t('k.reroute'), onclick: function () { reroutePanel(kind.key, function () { paint(); }); } }),
    k.button({ variant: 'primary', icon: 'plus', label: t('k.new'), onclick: function () { createPanel(kind, function () { paint(); }); } })
  ];
  actions[0].setAttribute('data-ik-reroute', kind.key);
  actions[1].setAttribute('data-ik-new', kind.key);
  var frame = pageFrame('itemkinds/kind', t('desc.itemkinds/kind', { name: kindName }), actions);
  frame.el.querySelector('h1').textContent = kindName;
  clear(root).appendChild(frame.el);
  var counts = kind.counts || {};
  var total = (counts.ok || 0) + (counts.pending || 0) + (counts.deleted || 0) + (counts.unlinked || 0);
  var segOpts = [{ value: '', label: t('all') + ' ' + k.fmtNum(total) }];
  ['ok', 'pending', 'deleted', 'unlinked'].forEach(function (st) { if (st === 'ok' || counts[st]) segOpts.push({ value: st, label: t('st.' + st) + ' ' + k.fmtNum(counts[st] || 0) }); });
  var seg = k.seg(segOpts, state.status, function (v) { state.status = v; state.page = 1; paint(); }, t('f.status'));
  seg.setAttribute('data-ik-counts', kind.key);
  var timer = null;
  var search = k.search({ value: state.q, placeholder: t('k.searchHint'), oninput: function () { clearTimeout(timer); timer = setTimeout(function () { state.q = search.input.value.trim(); state.page = 1; paint(); }, 300); } });
  search.input.setAttribute('name', 'q');
  var countEl = k.label('', 'ik-count');
  var refresh = k.button({ variant: 'ghost', size: 'sm', icon: 'refresh', title: t('refresh'), onclick: function () { paint(); } });
  var list = h('div', { 'data-ik-list': kind.key });
  var foot = h('div', { class: 'ik-foot' });
  var card = k.card({ flush: true, body: [k.toolbar({ search: search, filters: [seg], end: [countEl, refresh] }), list, foot] });
  card.classList.add('ik-list-card');
  frame.content.appendChild(card);
  var cols = [{ key: 'item', label: t('k.col.item'), main: true }, { key: 'status', label: t('f.status') }, { key: 'price', label: t('f.price') }, { key: 'level', label: t('f.unlockLevel'), width: '120px' }];
  (kind.columns || []).forEach(function (c) { cols.push({ key: 'c:' + c.key, label: textOf(c.label, c.key) }); });
  function paint() {
    clear(list).appendChild(k.table({ columns: cols, rows: ikSkeletonRows(6, cols) }));
    clear(foot);
    Promise.all([api('GET', IK_BASE + '/kinds/' + kind.key + '/items' + qs({ q: state.q, status: state.status, parent: state.parent, page: state.page, limit: state.limit })), loadCurrencies(), ikParentNames()]).then(function (res) {
      var d = res[0];
      state.total = d.total || 0;
      countEl.textContent = t('k.count', { n: k.fmtNum(state.total) });
      clear(list);
      if (!d.items.length) {
        var filtered = state.q || state.status;
        list.appendChild(k.empty({ icon: filtered ? 'search' : 'box', title: filtered ? t('empty') : t('k.emptyTitle', { name: kindName }), hint: filtered ? t('k.emptyFiltered') : t('k.empty'), action: filtered ? null : k.button({ variant: 'primary', icon: 'plus', label: t('k.new'), onclick: function () { createPanel(kind, paint); } }) }));
        return;
      }
      var rows = d.items.map(function (it) {
        var r = { it: it };
        r.item = ikCell(textOf(it.name, it.key), h('span', { class: 'k-mono ik-cell-key', dir: 'ltr', text: it.key }));
        var tags = h('div', { class: 'ik-tags' }, ikStatusTag(it.status), it.isActive ? null : k.tag(t('k.hidden'), 'mute'));
        if (it.status === 'pending' && it.reason) tags.setAttribute('title', it.reason);
        r.status = tags;
        var price = ikPrice(it.price);
        r.price = price ? k.label(price) : h('span', { class: 'ik-muted', text: t('k.notForSale') });
        r.level = it.unlockLevel ? k.label(t('k.level', { n: k.fmtNum(it.unlockLevel) })) : h('span', { class: 'ik-muted', text: '—' });
        (kind.columns || []).forEach(function (c) { var v = ikColumnValue(kind, c, it); r['c:' + c.key] = v == null ? h('span', { class: 'ik-muted', text: '—' }) : k.label(v); });
        return r;
      });
      var tbl = k.table({ columns: cols, rows: rows, onrow: function (r) { itemPanel(kind, r.it.id, paint); } });
      Array.prototype.forEach.call(tbl.querySelectorAll('tbody tr'), function (tr, i) { tr.setAttribute('data-ik-row', d.items[i].key); });
      list.appendChild(tbl);
      var pages = Math.max(1, Math.ceil(state.total / state.limit));
      if (pages > 1) {
        var from = (state.page - 1) * state.limit + 1;
        foot.appendChild(k.pager({ label: t('pager'), range: t('range', { from: k.fmtNum(from), to: k.fmtNum(Math.min(state.total, state.page * state.limit)), total: k.fmtNum(state.total) }), page: state.page, pages: pages, pageText: t('page.of', { page: k.fmtNum(state.page), pages: k.fmtNum(pages) }), prevLabel: t('prev'), nextLabel: t('next'), onpage: function (p) { state.page = p; paint(); } }));
      }
    }, function (err) { clear(list).appendChild(h('div', { class: 'ik-pad' }, k.notice({ tone: 'bad', text: ikErrText(err) }))); });
  }
  paint();
}

var ikModals = [];

function ikCloseModals() {
  ikModals.slice().forEach(function (m) { m.close(); });
}

function ikModal(o) {
  var k = K();
  var msg = h('div', { 'data-ik-msg': '' });
  var m = k.modal({ id: o.id, title: o.title, desc: o.desc, wide: o.wide !== false, closeLabel: t('close'), body: [msg, o.body], foot: o.foot, onclose: function () { var i = ikModals.indexOf(m); if (i !== -1) ikModals.splice(i, 1); } });
  ikModals.push(m);
  m.root.setAttribute('data-ik', 'panel');
  m.box.setAttribute('data-ik-panel', o.id || '');
  m.msg = msg;
  m.error = function (text) { clear(msg); if (text) msg.appendChild(k.notice({ tone: 'bad', text: text })); };
  return m;
}

function ikSection(title, desc, children, name) {
  return h('section', { class: 'ik-sec', 'data-ik-section': name || '' },
    h('div', { class: 'ik-sec-head' }, h('h3', { class: 'ik-sec-title', text: title }), desc ? h('p', { class: 'ik-sec-desc', text: desc }) : null),
    h('div', { class: 'ik-sec-body' }, children));
}

function ikTech(rows) {
  var dl = h('dl', { class: 'ik-dl ik-dl--tech' });
  rows.forEach(function (r) { if (r) { dl.appendChild(h('dt', { text: r[0] })); dl.appendChild(h('dd', {}, r[1])); } });
  return h('details', { class: 'ik-tech' }, h('summary', {}, K().icon('code'), K().label(t('k.tech'))), dl);
}

function ikMono(v) {
  return h('span', { class: 'k-mono', dir: 'ltr', text: v == null || v === '' ? '—' : String(v) });
}

function ikNameInputs(value, langs) {
  var k = K();
  var inputs = {};
  var box = h('div', { class: 'ik-grid', 'data-ik-text': 'name' });
  langs.forEach(function (l) {
    var el = k.input({ name: 'name-' + l.code, value: value && value[l.code] || '', dir: l.direction === 'rtl' ? 'rtl' : 'ltr' });
    inputs[l.code] = el;
    box.appendChild(k.field({ label: t('k.nameIn', { lang: l.name }), control: el }));
  });
  box.read = function () {
    var out = {};
    Object.keys(inputs).forEach(function (c) { var v = inputs[c].value.trim(); if (v) out[c] = v; });
    return out;
  };
  return box;
}

function ikSale(item, currencies) {
  var k = K();
  var opts = [{ value: '', label: t('f.noPrice') }].concat(currencies.map(function (c) { return { value: c.key, label: c.name }; }));
  var cur = k.select(opts, item.price && item.price.currencyKey || '', function () { sync(); }, { 'aria-label': t('f.currency') });
  cur.select.setAttribute('name', 'price.currency');
  var amount = k.input({ name: 'price.amount', inputmode: 'numeric', dir: 'ltr', value: item.price ? K().digits(String(item.price.amount)) : '', placeholder: K().digits('0') });
  var amountField = k.field({ label: t('f.amount'), control: amount });
  var level = k.input({ name: 'unlockLevel', inputmode: 'numeric', dir: 'ltr', value: item.unlockLevel ? K().digits(String(item.unlockLevel)) : '', placeholder: t('k.anyLevel') });
  var levelField = k.field({ label: t('f.unlockLevel'), control: level, hint: t('k.levelHint') });
  var active = k.toggle(item.isActive !== false, t('f.active'));
  active.setAttribute('data-ik-field', 'isActive');
  function sync() { amountField.hidden = !cur.value; }
  sync();
  var el = h('div', { class: 'ik-stack' }, h('div', { class: 'ik-grid' }, k.field({ label: t('f.currency'), control: cur }), amountField), levelField, h('div', { class: 'ik-toggle-row' }, active, h('p', { class: 'ik-sec-desc', text: t('k.activeHint') })));
  return {
    el: el,
    read: function (errors) {
      var out = { isActive: active.getAttribute('aria-checked') === 'true' };
      amountField.setError('');
      levelField.setError('');
      if (cur.value) {
        var raw = latinNumber(amount.value);
        var n = Number(raw);
        if (raw === '' || !isFinite(n) || n < 0) { amountField.setError(t('k.badAmount')); errors.push(t('k.badAmount')); } else out.price = { currencyKey: cur.value, amount: Math.round(n) };
      } else out.noPrice = true;
      var lv = latinNumber(level.value);
      if (lv === '') out.unlockLevel = 0;
      else if (!isFinite(Number(lv)) || Number(lv) < 0) { levelField.setError(t('k.badLevel')); errors.push(t('k.badLevel')); } else out.unlockLevel = Math.round(Number(lv));
      return out;
    }
  };
}

function ikReadValue(f, v) {
  var k = K();
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return h('span', { class: 'ik-muted', text: '—' });
  if (f.type === 'bool') return k.tag(v ? t('yes') : t('no'), v ? 'ok' : 'mute');
  if (f.type === 'number' || f.type === 'int') return k.label(k.fmtNum(v));
  if (f.type === 'i18n') return k.label(textOf(v, ''));
  if (f.type === 'tags') {
    var named = v.map(function (x) { return ikNameOf(String(x)); });
    if (named.every(Boolean)) return h('div', { class: 'ik-tags' }, named.map(function (n) { return k.tag(n, 'mute'); }));
    if (v.some(function (x) { return /^[0-9a-f]{8}-/.test(String(x)); })) return k.label(t('k.nItems', { n: k.fmtNum(v.length) }));
    return h('div', { class: 'ik-tags' }, v.map(function (x) { return k.tag(String(x), 'mute'); }));
  }
  if (f.type === 'group') {
    var dl = h('dl', { class: 'ik-dl ik-dl--grid' });
    (f.fields || []).forEach(function (s) { if (v[s.key] == null) return; dl.appendChild(h('div', { class: 'ik-dl-item' }, h('dt', { text: textOf(s.label, s.key) }), h('dd', {}, ikReadValue(s, v[s.key])))); });
    return dl.firstChild ? dl : h('span', { class: 'ik-muted', text: '—' });
  }
  if (f.type === 'list') {
    var cols = (f.fields || []).filter(function (s) { return s.type !== 'json'; }).slice(0, 5).map(function (s) { return { key: s.key, label: textOf(s.label, s.key) }; });
    var rows = (Array.isArray(v) ? v : []).map(function (row) {
      var r = {};
      (f.fields || []).forEach(function (s) {
        var x = row[s.key];
        if (s.type === 'tags' && Array.isArray(x)) r[s.key] = k.label(t('k.nItems', { n: k.fmtNum(x.length) }));
        else if (typeof x === 'string' && ikNameOf(x)) r[s.key] = k.label(ikNameOf(x));
        else if (typeof x === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(x)) r[s.key] = ikMono(x.slice(0, 8));
        else r[s.key] = x == null || x === '' ? null : typeof x === 'object' ? textOf(x, '') : String(x);
      });
      return r;
    });
    return h('div', { class: 'ik-mini' }, k.table({ columns: cols, rows: rows }));
  }
  if (f.type === 'json' || typeof v === 'object') return h('pre', { class: 'ik-pre', dir: 'ltr', text: JSON.stringify(v, null, 2) });
  var nm = ikNameOf(String(v));
  return k.label(nm || String(v));
}

function ikForm(fields, data, opts) {
  opts = opts || {};
  data = data || {};
  var parts = [];
  var editable = h('div', { class: 'ik-stack', 'data-ik-form': opts.name || '' });
  var readonly = h('dl', { class: 'ik-dl', 'data-ik-readonly': opts.name || '' });
  (fields || []).forEach(function (f) {
    var path = opts.name ? opts.name + '.' + f.key : f.key;
    if (f.readOnly && !opts.editAll) {
      readonly.appendChild(h('div', { class: 'ik-dl-row' + (f.type === 'list' || f.type === 'group' || f.type === 'json' ? ' ik-dl-row--wide' : ''), 'data-ik-field': path }, h('dt', { text: textOf(f.label, f.key) }), h('dd', {}, ikReadValue(f, data[f.key]))));
      parts.push({ f: f, part: { read: function () { return data[f.key]; } } });
      return;
    }
    var part = ikControl(f, data[f.key], path);
    parts.push({ f: f, part: part });
    editable.appendChild(part.el);
  });
  return {
    editable: editable.firstChild ? editable : null,
    readonly: readonly.firstChild ? readonly : null,
    read: function (out, errors) {
      out = out || {};
      parts.forEach(function (p) {
        var v = p.part.read(errors);
        if (v === undefined) delete out[p.f.key];
        else out[p.f.key] = v;
      });
      return out;
    }
  };
}

function ikControl(f, value, path) {
  var k = K();
  var label = textOf(f.label, f.key);
  var hint = textOf(f.hint, '') || null;
  var fail = function (fieldEl, errors, text) { fieldEl.setError(text); errors.push(text); };
  switch (f.type) {
    case 'bool': {
      var sw = k.toggle(value === undefined ? !!f['default'] : !!value, label);
      sw.setAttribute('data-ik-field', path);
      sw.setAttribute('name', path);
      return { el: h('div', { class: 'ik-toggle-row' }, sw, hint ? h('p', { class: 'ik-sec-desc', text: hint }) : null), read: function () { return sw.getAttribute('aria-checked') === 'true'; } };
    }
    case 'number':
    case 'int': {
      var n = k.input({ name: path, inputmode: 'numeric', dir: 'ltr', value: value == null ? '' : k.digits(String(value)) });
      n.setAttribute('data-ik-field', path);
      var nf = k.field({ label: label, control: n, hint: hint });
      return { el: nf, read: function (errors) {
        nf.setError('');
        var raw = latinNumber(n.value);
        if (raw === '') return undefined;
        var v = Number(raw);
        if (!isFinite(v) || (f.type === 'int' && Math.round(v) !== v)) { fail(nf, errors, t('fm.badNumber', { field: label })); return value; }
        return v;
      } };
    }
    case 'select': {
      var s = k.select([{ value: '', label: t('none') }].concat((f.options || []).map(function (o) { return { value: o, label: o }; })), value == null ? '' : value, null, { 'aria-label': label });
      s.select.setAttribute('name', path);
      s.select.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: s, hint: hint }), read: function () { return s.value === '' ? undefined : s.value; } };
    }
    case 'tags': {
      var tg = k.input({ name: path, dir: 'ltr', value: Array.isArray(value) ? value.join(', ') : '' });
      tg.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: tg, hint: hint || t('fm.tagsHint') }), read: function () {
        return tg.value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      } };
    }
    case 'i18n': {
      var tx = ikNameInputs(value || {}, ikLanguages || []);
      return { el: h('div', { class: 'ik-stack' }, h('p', { class: 'ik-sub-title', text: label }), tx), read: function () { return tx.read(); } };
    }
    case 'group': {
      var inner = ikForm(f.fields, value || {}, { name: path, editAll: true });
      return { el: h('fieldset', { class: 'ik-fieldset', 'data-ik-fieldset': path }, h('legend', { text: label }), inner.editable), read: function (errors) { return inner.read(JSON.parse(JSON.stringify(value || {})), errors); } };
    }
    case 'list': {
      var rows = [];
      var holder = h('div', { class: 'ik-stack' });
      var addRow = function (v) {
        var form = ikForm(f.fields, v || {}, { name: path + '[]', editAll: true });
        var rec = { form: form, value: v || {} };
        var del = k.button({ variant: 'danger-ghost', size: 'sm', icon: 'trash', label: t('fm.removeRow'), onclick: function () { rows.splice(rows.indexOf(rec), 1); rowEl.remove(); } });
        var rowEl = h('div', { class: 'ik-list-row', 'data-ik-row-of': path }, form.editable, h('div', { class: 'ik-list-row-act' }, del));
        rows.push(rec);
        holder.appendChild(rowEl);
      };
      (Array.isArray(value) ? value : []).forEach(addRow);
      var addBtn = k.button({ variant: 'secondary', size: 'sm', icon: 'plus', label: t('fm.addRow'), onclick: function () { addRow({}); } });
      addBtn.setAttribute('data-ik-add-row', path);
      return { el: h('fieldset', { class: 'ik-fieldset', 'data-ik-fieldset': path }, h('legend', { text: label }), hint ? h('p', { class: 'ik-sec-desc', text: hint }) : null, holder, h('div', {}, addBtn)), read: function (errors) { return rows.map(function (r) { return r.form.read(JSON.parse(JSON.stringify(r.value)), errors); }); } };
    }
    case 'json': {
      var js = k.textarea({ name: path, dir: 'ltr', rows: 5, class: 'k-mono' });
      js.value = value === undefined ? '' : JSON.stringify(value, null, 2);
      js.setAttribute('data-ik-field', path);
      var jf = k.field({ label: label, control: js, hint: hint });
      return { el: jf, read: function (errors) {
        jf.setError('');
        var raw = js.value.trim();
        if (!raw) return undefined;
        try { return JSON.parse(raw); } catch (e) { fail(jf, errors, t('fm.badJson', { field: label })); return value; }
      } };
    }
    default: {
      var tx2 = k.input({ name: path, dir: f.ltr ? 'ltr' : 'auto', value: value == null ? '' : String(value) });
      tx2.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: tx2, hint: hint }), read: function () { var v = tx2.value.trim(); return v === '' ? undefined : v; } };
    }
  }
}

function ikPendingNotice(profile) {
  var k = K();
  if (profile.status === 'pending') {
    var n = k.notice({ tone: 'warn', title: t('k.pendingTitle'), text: t('k.pendingText') });
    if (profile.reason) n.querySelector('.k-notice-body').appendChild(h('p', { class: 'ik-reason', dir: 'ltr', text: profile.reason }));
    return n;
  }
  if (profile.status === 'deleted') return k.notice({ tone: 'bad', title: t('st.deleted'), text: t('k.deleted') });
  if (profile.status === 'unlinked') return k.notice({ tone: 'info', title: t('st.unlinked'), text: t('k.unlinked') });
  return null;
}

function itemPanel(kind, id, done) {
  var k = K();
  var body = h('div', { class: 'ik-stack ik-stack--lg' }, k.skeleton('60%', '14px'), k.skeleton('100%', '36px'), k.skeleton('100%', '36px'), k.skeleton('80%', '14px'), k.skeleton('100%', '120px'));
  var save = k.button({ variant: 'primary', label: t('save'), disabled: true });
  save.setAttribute('data-ik-save', 'item');
  var m = ikModal({ id: 'item', title: textOf(kind.label, kind.key), body: body, foot: [k.button({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save] });
  Promise.all([api('GET', IK_BASE + '/items/' + id), loadCurrencies(), loadLanguages(), ikParentNames()]).then(function (res) {
    var d = res[0];
    var item = d.item;
    var profile = d.profile || { status: 'unlinked', data: {} };
    m.box.querySelector('.k-modal-title').textContent = textOf(item.name, item.key);
    var descEl = m.box.querySelector('.k-modal-desc') || m.box.querySelector('.k-modal-heading').appendChild(h('p', { class: 'k-modal-desc' }));
    clear(descEl).appendChild(h('span', { class: 'ik-head-meta' }, k.label(textOf(kind.label, kind.key)), h('span', { class: 'ik-dot', text: '·' }), ikMono(item.key), ikStatusTag(profile.status || 'unlinked')));
    clear(body);
    var note = ikPendingNotice(profile);
    if (note) body.appendChild(note);
    var sale = ikSale(item, res[1]);
    body.appendChild(ikSection(t('k.sale'), t('k.saleHint'), sale.el, 'item'));
    var names = ikNameInputs(item.name || {}, res[2]);
    body.appendChild(ikSection(t('f.name'), null, names, 'name'));
    var form = ikForm(kind.fields, profile.data || {}, { name: 'data' });
    if (form.editable) body.appendChild(ikSection(t('k.profile'), null, form.editable, 'profile'));
    if (form.readonly) body.appendChild(ikSection(t('k.fromUnity'), t('k.fromUnityHint'), form.readonly, 'unity'));
    if (d.view && Object.keys(d.view).length) body.appendChild(ikSection(t('k.view'), t('k.viewHint'), ikViewBlock(d.view), 'view'));
    if (d.hasUnlockPrices) body.appendChild(ikSection(t('k.unlockPrices'), null, (d.unlockPrices || []).length ? h('div', { class: 'ik-tags', 'data-ik-unlock': '' }, d.unlockPrices.map(function (p) { return k.tag(ikPrice(p) || '—', 'mute'); })) : h('span', { class: 'ik-muted', text: t('none') }), 'unlock'));
    body.appendChild(ikTech([
      [t('f.source'), d.source ? h('span', { class: 'ik-tags' }, ikMono(d.source.assetId), ikMono(d.source.type)) : ikMono(profile.sourceAssetId)],
      [t('f.version'), k.label(profile.sourceVersion ? k.fmtNum(profile.sourceVersion) : '—')],
      [t('f.parent'), item.parentKey ? k.label(ikNameOf(item.parentKey) || item.parentKey) : ikMono('')],
      [t('f.requires'), item.requiresKey ? k.label(ikNameOf(item.requiresKey) || item.requiresKey) : ikMono('')],
      [t('f.updated'), k.label(profile.updatedBy ? t('updated', { by: profile.updatedBy, at: k.fmtDate(profile.updatedAt) }) : '—')]
    ]));
    save.disabled = false;
    save.addEventListener('click', function () {
      var errors = [];
      var payload = sale.read(errors);
      payload.name = names.read();
      payload.data = form.read(JSON.parse(JSON.stringify(profile.data || {})), errors);
      m.error('');
      if (errors.length) { m.error(errors[0]); return; }
      save.busy(true);
      api('PUT', IK_BASE + '/items/' + id + qs({ kind: kind.key }), payload).then(function () {
        save.busy(false);
        toast('success', t('saved'));
        m.close();
        ikNames[item.key] = textOf(payload.name, item.key);
        if (done) done();
      }, function (err) { save.busy(false); m.error(ikErrText(err)); });
    });
  }, function (err) { clear(body).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) })); });
}

function ikViewBlock(view) {
  var k = K();
  var flat = Object.keys(view).every(function (x) { return view[x] == null || typeof view[x] !== 'object' || !Object.keys(view[x]).some(function (y) { return typeof view[x][y] === 'object' && view[x][y] !== null; }); });
  if (!flat) return h('pre', { class: 'ik-pre', dir: 'ltr', 'data-ik-view': '', text: JSON.stringify(view, null, 2) });
  var box = h('div', { class: 'ik-stack', 'data-ik-view': '' });
  Object.keys(view).forEach(function (sec) {
    var v = view[sec];
    if (v && typeof v === 'object') {
      var dl = h('dl', { class: 'ik-dl ik-dl--grid' });
      Object.keys(v).forEach(function (x) { dl.appendChild(h('div', { class: 'ik-dl-item' }, h('dt', { dir: 'ltr', text: x }), h('dd', {}, k.label(typeof v[x] === 'number' ? k.fmtNum(Math.round(v[x] * 100) / 100) : String(v[x]))))); });
      box.appendChild(h('div', {}, h('p', { class: 'ik-sub-title', dir: 'ltr', text: sec }), dl));
    } else box.appendChild(h('p', { dir: 'ltr', text: sec + ': ' + v }));
  });
  return box;
}

function createPanel(kind, done) {
  var k = K();
  var body = h('div', { class: 'ik-stack ik-stack--lg' }, k.skeleton('100%', '36px'), k.skeleton('100%', '36px'));
  var save = k.button({ variant: 'primary', icon: 'plus', label: t('k.create'), disabled: true });
  save.setAttribute('data-ik-save', 'create');
  var m = ikModal({ id: 'create', title: t('k.newOf', { name: textOf(kind.label, kind.key) }), desc: t('k.newHint'), body: body, foot: [k.button({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save] });
  Promise.all([loadCurrencies(), loadLanguages()]).then(function (res) {
    clear(body);
    var key = k.input({ name: 'key', dir: 'ltr', placeholder: 'audi_q2' });
    var keyField = k.field({ label: t('f.key'), control: key, hint: t('k.keyHint') });
    var names = ikNameInputs({}, res[1]);
    body.appendChild(ikSection(t('k.basics'), null, h('div', { class: 'ik-stack' }, keyField, names), 'basics'));
    var sale = ikSale({ isActive: true }, res[0]);
    body.appendChild(ikSection(t('k.sale'), t('k.saleHint'), sale.el, 'item'));
    var form = ikForm(kind.fields, {}, { name: 'data', editAll: true });
    if (form.editable) body.appendChild(ikSection(t('k.profile'), t('k.profileNewHint'), form.editable, 'profile'));
    save.disabled = false;
    key.focus();
    save.addEventListener('click', function () {
      var errors = [];
      keyField.setError('');
      var payload = sale.read(errors);
      payload.key = key.value.trim();
      if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(payload.key)) { keyField.setError(t('k.badKey')); errors.unshift(t('k.badKey')); }
      payload.name = names.read();
      payload.data = form.read({}, errors);
      m.error('');
      if (errors.length) { m.error(errors[0]); return; }
      save.busy(true);
      api('POST', IK_BASE + '/kinds/' + kind.key + '/items', payload).then(function () {
        save.busy(false);
        toast('success', t('k.created'));
        m.close();
        ikLoadKinds(true);
        if (done) done();
      }, function (err) { save.busy(false); m.error(ikErrText(err)); });
    });
  });
}

function ikActionTag(a) {
  var tone = a === 'created' || a === 'linked' ? 'ok' : a === 'updated' ? 'info' : a === 'pending' ? 'warn' : a === 'error' || a === 'deactivated' ? 'bad' : 'mute';
  return K().tag(t('act.' + a), tone);
}

function runRowsTable(rows) {
  var k = K();
  if (!rows || !rows.length) return k.empty({ icon: 'list', title: t('empty') });
  var cols = [{ key: 'card', label: t('run.asset'), main: true }, { key: 'kind', label: t('r.kind') }, { key: 'action', label: t('run.action') }, { key: 'reason', label: t('run.reason') }];
  return k.table({ columns: cols, rows: rows.slice(0, 500).map(function (r) {
    var ch = (r.changes || []).map(function (c) { return c.field; }).join('، ');
    return {
      card: ikCell(ikNameOf(r.itemKey) || r.itemKey || r.assetId || '—', h('span', { class: 'k-mono ik-cell-key', dir: 'ltr', text: r.type || '' })),
      kind: r.kind ? k.label(textOf((ikKind(r.kind) || {}).label, r.kind)) : h('span', { class: 'ik-muted', text: '—' }),
      action: ikActionTag(r.action),
      reason: h('span', { class: 'ik-reason', dir: 'auto', text: (r.code ? r.code + ' ' : '') + (r.reason || (r.parents && r.parents.length ? r.parents.join(', ') : '')) + (ch ? (r.reason ? ' · ' : '') + ch : '') })
    };
  }) });
}

function summaryTags(sum) {
  var k = K();
  var box = h('div', { class: 'ik-tags', 'data-ik-summary': '' });
  Object.keys(sum || {}).sort().forEach(function (a) { var tg = ikActionTag(a); tg.appendChild(h('b', { class: 'ik-tag-n', text: k.fmtNum(sum[a]) })); tg.setAttribute('data-ik-sum', a); box.appendChild(tg); });
  if (!box.firstChild) box.appendChild(h('span', { class: 'ik-muted', text: t('run.nothing') }));
  return box;
}

function reroutePanel(kindKey, done) {
  var k = K();
  var force = k.toggle(false, t('rr.force'));
  force.setAttribute('data-ik-field', 'force');
  var result = h('div', { class: 'ik-stack', 'data-ik-result': '' });
  var preview = k.button({ variant: 'secondary', icon: 'eye', label: t('rr.preview') });
  preview.setAttribute('data-ik-preview', '');
  var go = k.button({ variant: 'primary', icon: 'refresh', label: t('rr.run') });
  go.setAttribute('data-ik-run', '');
  var m = ikModal({ id: 'reroute', title: kindKey ? t('rr.titleOf', { name: textOf((ikKind(kindKey) || {}).label, kindKey) }) : t('rr.title'), desc: t('rr.hint'), body: h('div', { class: 'ik-stack' }, h('div', { class: 'ik-toggle-row' }, force), result), foot: [k.button({ variant: 'secondary', label: t('close'), onclick: function () { m.close(); } }), preview, go] });
  var run = function (dry, btn) {
    m.error('');
    btn.busy(true);
    clear(result).appendChild(k.skeleton('100%', '80px'));
    api('POST', IK_BASE + '/reroute', { dryRun: dry, force: force.getAttribute('aria-checked') === 'true', kind: kindKey || '' }).then(function (out) {
      btn.busy(false);
      clear(result);
      result.appendChild(k.notice({ tone: dry ? 'info' : 'ok', text: dry ? t('rr.previewDone') : t('rr.done') }));
      result.appendChild(summaryTags(out.summary));
      result.appendChild(h('div', { class: 'ik-mini' }, runRowsTable(out.rows)));
      if (!dry) { ikLoadKinds(true); if (done) done(); }
    }, function (err) { btn.busy(false); clear(result); m.error(ikErrText(err)); });
  };
  preview.addEventListener('click', function () { run(true, preview); });
  go.addEventListener('click', function () { run(false, go); });
}

function ikConfirm(text, okLabel) {
  return K().dialog({ title: t('confirm.title'), text: text, ok: okLabel || t('yes'), cancel: t('cancel'), danger: true });
}

function valueAt(obj, path) {
  var cur = obj;
  String(path || '').split('.').forEach(function (x) { cur = cur == null ? cur : cur[x]; });
  return cur;
}

function latinNumber(raw) {
  return String(raw == null ? '' : raw).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/٫/g, '.').replace(/[٬,]/g, '').trim();
}
