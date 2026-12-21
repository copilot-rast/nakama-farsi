var CU_API = '/v2/console/base';
var CU_INPUT = 'k-input';
var CU_BTN = 'cu-btn k-btn k-btn--md';
var CU_BTN_VAR = { primary: 'primary', danger: 'danger', ghost: 'secondary', secondary: 'secondary', link: 'ghost', quiet: 'ghost' };

function cuBtnVar(v) {
  v = v || 'ghost';
  return ' cu-btn--' + v + ' k-btn--' + (CU_BTN_VAR[v] || 'secondary');
}

function cuKit() {
  return window.NakamaKit || null;
}

function h(tag, props) {
  var el = document.createElement(tag);
  if (props) {
    for (var k in props) {
      var v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'text') el.textContent = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}

function add(el, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) { child.forEach(function (c) { add(el, c); }); return; }
  el.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
}

function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

function token() {
  var stores = [];
  try { stores.push(window.sessionStorage); } catch (e) { stores.push(null); }
  try { stores.push(window.localStorage); } catch (e) { stores.push(null); }
  for (var i = 0; i < stores.length; i++) {
    try {
      if (!stores[i]) continue;
      var raw = stores[i].getItem('SESSION_TOKENS');
      if (!raw) continue;
      var j = JSON.parse(raw);
      if (j && j.accessToken) return j.accessToken;
    } catch (e) { continue; }
  }
  return null;
}

function CuError(status, code, message, field, meta) {
  this.meta = meta || null;
  this.status = status;
  this.code = code;
  this.message = message;
  this.field = field;
}

function api(method, path, body) {
  var headers = { Accept: 'application/json' };
  var tk = token();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  var init = { method: method, headers: headers, credentials: 'same-origin' };
  if (body !== undefined) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  return fetch((path.indexOf('/v2/') === 0 ? '' : CU_API) + path, init).then(function (res) {
    if (res.status === 401 && !/^#\/login/.test(location.hash)) location.hash = '#/login';
    return res.text().then(function (text) {
      var data = null;
      if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
      if (!res.ok) throw new CuError(res.status, data && typeof data.error === 'string' ? data.error : 'HTTP_' + res.status, data && data.message || '', data && data.field || '', data && data.meta);
      return data;
    });
  });
}

function qs(params) {
  var out = [];
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v === undefined || v === null || v === '') return;
    out.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  return out.length ? '?' + out.join('&') : '';
}

function button(opts) {
  var b = h('button', { type: opts.type || 'button', class: CU_BTN + cuBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title, 'aria-label': opts.label ? null : opts.title, onclick: opts.onclick },
    h('span', { class: 'k-label', text: opts.label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function busy(btn, on) {
  btn.disabled = !!on;
  btn.classList.toggle('opacity-60', !!on);
}

var CU_TONE = { error: 'bad', success: 'ok', warning: 'warn', primary: 'info', info: 'info', secondary: 'mute' };

function notice(kind, text) {
  var tone = CU_TONE[kind] || 'info';
  var el = cuKit() ? cuKit().notice({ tone: tone, text: text }) : h('div', { class: 'k-notice k-notice--' + tone, role: kind === 'error' ? 'alert' : 'status' }, h('p', { class: 'k-notice-text', text: text }));
  el.classList.add('eco-notice');
  return el;
}

function tag(text, color) {
  var tone = CU_TONE[color || 'secondary'] || 'mute';
  var el = cuKit() ? cuKit().tag(text, tone) : h('span', { class: 'k-tag k-tag--' + tone, text: text });
  el.classList.add('eco-tag');
  return el;
}

function mono(text) {
  return h('span', { class: 'font-mono text-xs', dir: 'ltr', text: text == null ? '' : String(text) });
}

var cuToastBox = null;
function toast(kind, text) {
  if (!cuToastBox || !cuToastBox.isConnected) {
    cuToastBox = h('div', { class: 'eco-toasts', 'data-l10n-skip': '', 'data-cup': 'toasts' });
    document.body.appendChild(cuToastBox);
  }
  var el = notice(kind, text);
  el.classList.add('shadow-lg');
  cuToastBox.appendChild(el);
  setTimeout(function () { el.remove(); }, kind === 'error' ? 6000 : 3000);
}

function errorText(err) {
  if (!err) return '';
  var code = err.code || '';
  return (err.message && err.message !== code ? err.message + ' ' : '') + (code ? '(' + code + ')' : '');
}

function card(children, cls) {
  return h('div', { class: 'k-card cu-card' + (cls ? ' ' + cls : '') }, children);
}

function field(label, control, hint, extra) {
  var err = h('p', { class: 'cu-field-error k-field-err', hidden: true });
  var wrap = h('label', { class: 'cu-field k-field' + (extra ? ' ' + extra : '') },
    label ? h('span', { class: 'k-field-label', text: label }) : null,
    control,
    hint ? h('span', { class: 'k-field-hint', text: hint }) : null,
    err);
  wrap.setError = function (msg) { err.textContent = msg || ''; err.hidden = !msg; };
  if (label && control && control.tagName === 'INPUT' && control.getAttribute('placeholder') === label) wrap.classList.add('eco-tbf-q');
  return wrap;
}

function input(value, opts) {
  opts = opts || {};
  var el = h(opts.multiline ? 'textarea' : 'input', { class: CU_INPUT + (opts.multiline ? ' k-textarea' : '') + (opts.mono ? ' k-mono' : ''), type: opts.multiline ? null : (opts.type || 'text'), dir: opts.ltr ? 'ltr' : 'auto', rows: opts.multiline ? (opts.rows || 3) : null, placeholder: opts.placeholder, name: opts.name, autocomplete: 'off', 'aria-label': opts.label });
  el.value = value == null ? '' : value;
  return el;
}

function select(value, options, opts) {
  opts = opts || {};
  var el = h('select', { class: CU_INPUT + ' cu-select', name: opts.name, 'aria-label': opts.label });
  options.forEach(function (o) {
    var opt = h('option', { value: o.value, text: o.label });
    if (String(o.value) === String(value == null ? '' : value)) opt.selected = true;
    el.appendChild(opt);
  });
  return el;
}

function check(checked, label, name) {
  var box = h('input', { type: 'checkbox', role: 'switch', class: 'cu-check', name: name, checked: !!checked });
  var wrap = h('label', { class: 'cu-checkline' }, box, h('span', { class: 'k-label', text: label }));
  wrap.input = box;
  return wrap;
}

function numberValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? Math.round(n) : NaN;
}

var cuPanel = null;
var cuDirty = false;
function closePanel() {
  cuDirty = false;
  if (cuPanel) { cuPanel.remove(); cuPanel = null; document.removeEventListener('keydown', panelKey); }
}

function askClose() {
  if (!cuPanel || document.querySelector('[data-cup="confirm"]')) return;
  if (!cuDirty) { closePanel(); return; }
  confirmBox(t('discard.text'), t('discard.ok'), { title: t('discard.title'), cancel: t('discard.keep') }).then(function (ok) { if (ok) closePanel(); });
}

function watchDirty(panel) {
  cuDirty = false;
  function on(e) { if (e.isTrusted && !e.target.closest('[data-cup-step], .k-steps-lang-tab, .k-step')) cuDirty = true; }
  panel.addEventListener('input', on);
  panel.addEventListener('change', on);
  panel.addEventListener('click', function (e) { if (e.isTrusted && e.target.closest('[data-cup-add], [data-cup-remove]')) cuDirty = true; });
}

function panelKey(e) { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.k-pop-layer')) askClose(); }

function sidePanel(title, body, footer, name) {
  closePanel();
  var panel = h('div', { class: 'cu-panel k-modal k-modal--wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-cup-panel': name || '' },
    h('div', { class: 'k-modal-head' },
      h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title })),
      cuIconBtn('close', t('close'), askClose, 'cu-close')),
    h('div', { class: 'k-modal-body cu-panel-body' }, body),
    footer ? h('div', { class: 'k-modal-foot' }, footer) : null);
  var holder = h('div', { class: 'k-dialog-holder' }, panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) askClose(); });
  cuPanel = h('div', { class: 'k-layer', 'data-cup': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(cuPanel);
  document.addEventListener('keydown', panelKey);
  watchDirty(panel);
  var first = panel.querySelector('.k-modal-body input, .k-modal-body textarea, .k-modal-body .k-select-btn');
  if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 0);
  return panel;
}

function confirmBox(text, okLabel, o) {
  o = o || {};
  return new Promise(function (resolve) {
    var root;
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } }
    function done(v) { document.removeEventListener('keydown', key, true); root.remove(); resolve(v); }
    var ok = button({ label: okLabel || t('yes'), variant: 'danger', data: { 'cup-confirm': 'ok' }, onclick: function () { done(true); } });
    var keep = button({ label: o.cancel || t('cancel'), data: { 'cup-confirm': 'cancel' }, onclick: function () { done(false); } });
    root = h('div', { 'data-cup': 'confirm', 'data-l10n-skip': '', class: 'k-layer cu-confirm', dir: document.documentElement.getAttribute('dir') || 'ltr' },
      h('div', { class: 'k-scrim' }),
      h('div', { class: 'k-dialog-holder' },
        h('div', { class: 'k-dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': o.title || t('confirm.title') },
          h('div', { class: 'k-dialog-body' },
            h('h2', { class: 'k-dialog-title', text: o.title || t('confirm.title') }),
            h('p', { class: 'k-dialog-text', text: text })),
          h('div', { class: 'k-dialog-foot' },
            keep,
            ok))));
    document.body.appendChild(root);
    document.addEventListener('keydown', key, true);
    setTimeout(function () { (o.cancel ? keep : ok).focus(); }, 0);
  });
}

function pageFrame(page, desc, actions) {
  var content = h('div', { class: 'flex flex-col gap-4' });
  var el = h('div', { class: 'cu-page', 'data-cup-page': page },
    h('div', { class: 'k-page-head cu-page-head' },
      h('div', { class: 'k-page-heading' },
        h('h1', { class: 'k-page-title', text: t('nav.' + page) }),
        h('p', { class: 'k-page-desc', text: desc || '' })),
      h('div', { class: 'k-page-actions' }, actions || null)),
    content);
  return { el: el, content: content };
}

function table(columns, rows, onrow) {
  var thead = h('thead', {}, h('tr', {}, columns.map(function (c) { return h('th', { scope: 'col', class: 'k-th', text: c.label }); })));
  var tbody = h('tbody', {});
  rows.forEach(function (row) {
    var tr = h('tr', { class: 'k-tr' + (onrow ? ' k-tr--link' : ''), 'data-cup-row': row.id || '' });
    if (onrow) {
      tr.tabIndex = 0;
      tr.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,select,label')) onrow(row.item); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === tr) onrow(row.item); });
    }
    row.cells.forEach(function (cell, i) { tr.appendChild(h('td', { class: 'k-td' + (i === 0 ? ' k-td-main' : ''), 'data-label': columns[i].label }, cell)); });
    tbody.appendChild(tr);
  });
  return h('div', { class: 'k-card k-table-card cu-tablecard' }, h('div', { class: 'k-table-wrap' }, h('table', { class: 'k-table cu-table' }, thead, tbody)));
}

function pager(state, onpage) {
  var total = state.total || 0;
  var last = Math.max(1, Math.ceil(total / state.limit));
  if (!total || !cuKit()) { var empty = h('nav', { class: 'k-pager', 'aria-label': t('pager'), 'data-total': total }); empty.hidden = !total; return empty; }
  var from = (state.page - 1) * state.limit + 1;
  var to = Math.min(total, state.page * state.limit);
  var nav = cuKit().pager({ page: state.page, pages: last, label: t('pager'), range: t('range', { from: from, to: to, total: total }), pageText: t('page.of', { page: state.page, pages: last }), prevLabel: t('prev'), nextLabel: t('next'), onpage: onpage });
  nav.classList.add('eco-pager');
  nav.setAttribute('data-total', total);
  if (last <= 1) { var ctl = nav.querySelector('.k-pager-ctl'); if (ctl) ctl.hidden = true; }
  return nav;
}

function loadSettings(base) {
  return api('GET', base + '/settings');
}

function floatValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/٫/g, '.').trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? n : NaN;
}

var cuLanguages = null;
function loadLanguages() {
  if (cuLanguages) return Promise.resolve(cuLanguages);
  var headers = { Accept: 'application/json' };
  var tk = token();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  return fetch('/v2/console/base/languages', { headers: headers, credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var list = d && d.items ? d.items.filter(function (l) { return l.isActive; }).map(function (l) { return { code: l.code, name: l.nativeName || l.code, isDefault: !!l.isDefault, direction: l.direction }; }) : [];
    if (!list.length) list = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    list.sort(function (a, b) { return (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0); });
    cuLanguages = list;
    return list;
  }, function () {
    cuLanguages = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    return cuLanguages;
  });
}

function translated(label, name, value, opts) {
  opts = opts || {};
  var inputs = {};
  var box = h('div', { class: 'grid sm:grid-cols-2 gap-x-4', 'data-cup-text': name });
  (cuLanguages || []).forEach(function (l) {
    var el = input(value && value[l.code] || '', { name: name + '-' + l.code, multiline: opts.multiline, rows: 2 });
    el.setAttribute('dir', l.direction === 'rtl' ? 'rtl' : 'ltr');
    inputs[l.code] = el;
    box.appendChild(field(t('lang.text', { label: label, lang: l.name }), el));
  });
  box.read = function () {
    var out = {};
    Object.keys(inputs).forEach(function (k) { var v = inputs[k].value.trim(); if (v) out[k] = v; });
    return out;
  };
  return box;
}

function textOf(m, fallback) {
  if (!m) return fallback || '';
  var l = cuLang();
  return m[l] || m.fa || m.en || Object.keys(m).map(function (k) { return m[k]; }).filter(Boolean)[0] || fallback || '';
}

function fieldError(msgBox, err) {
  clear(msgBox).appendChild(notice('error', cuErrText(err)));
}

function options(list, value) {
  return list.map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
}

function dateInput(value, name, type) {
  var el = h('input', { type: type || 'date', class: CU_INPUT, name: name, dir: 'ltr', 'aria-label': name });
  el.value = value || '';
  return el;
}

function isoDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function cuErrText(err) {
  if (err && err.code && has('code.' + err.code)) return t('code.' + err.code, err.meta || null) + (err.field ? ' · ' + err.field : '');
  return errorText(err) + (err && err.field ? ' · ' + err.field : '');
}

function section(title, children, name) {
  return h('section', { class: 'k-card cu-card', 'data-cup-section': name || '' },
    h('header', { class: 'k-card-head' }, h('div', { class: 'k-card-heading' }, h('h2', { class: 'k-card-title', text: title }))),
    h('div', { class: 'k-card-body k-card-pad' }, children));
}

function settingsPage(root, page, base, build) {
  var frame = pageFrame(page, t('desc.' + page));
  clear(root).appendChild(frame.el);
  frame.content.appendChild(skelForm());
  Promise.all([loadSettings(base), loadLanguages()]).then(function (res) {
    var d = res[0];
    var cur = JSON.parse(JSON.stringify(d.settings));
    var form = build(cur, d.defaults, d);
    var msg = h('div', { 'data-cup-msg': '' });
    var meta = h('p', { class: 'text-xs text-secondary-500', 'data-cup-updated': '' });
    var paintMeta = function (x) { meta.textContent = x.updatedBy ? t('updated', { by: x.updatedBy, at: fmtDate(x.updatedAt) }) : ''; };
    paintMeta(d);
    var save = button({ label: t('save'), variant: 'primary', data: { 'cup-save': page }, onclick: function () {
      busy(save, true);
      clear(msg);
      var bad = form.read(cur);
      if (bad) { busy(save, false); msg.appendChild(notice('error', bad)); return; }
      api('PUT', base + '/settings', cur).then(function (out) {
        busy(save, false);
        cur = JSON.parse(JSON.stringify(out.settings));
        paintMeta(out);
        toast('success', t('saved'));
        if (form.after) form.after(out);
      }, function (err) {
        busy(save, false);
        msg.appendChild(notice('error', cuErrText(err)));
      });
    } });
    clear(frame.content);
    form.el.forEach(function (el) { frame.content.appendChild(el); });
    frame.content.appendChild(h('div', { class: 'cu-savebar flex flex-wrap items-center justify-between gap-3' }, meta, h('div', { class: 'flex-1' }, msg), save));
  }, function (err) {
    clear(frame.content).appendChild(notice('error', cuErrText(err)));
  });
}

function numInput(value, name, label) {
  var el = input(value == null ? '' : digits(String(value)), { ltr: true, name: name, label: label });
  el.setAttribute('inputmode', 'numeric');
  return el;
}

function hashQuery() {
  var i = location.hash.indexOf('?');
  var out = {};
  if (i === -1) return out;
  location.hash.slice(i + 1).split('&').forEach(function (kv) {
    var p = kv.split('=');
    if (p[0]) out[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
  });
  return out;
}

function playerLink(id, name) {
  if (!id) return h('span', { class: 'text-secondary-400', text: '—' });
  return h('a', { href: '#/players/' + id, class: 'eco-link', 'data-cup-player-link': id, dir: 'auto', text: name || id.slice(0, 8) });
}

function cuIconBtn(icon, title, onclick, cls) {
  if (cuKit()) { var b = cuKit().button({ variant: 'ghost', size: 'sm', icon: icon, title: title, onclick: onclick }); if (cls) b.classList.add(cls); return b; }
  return h('button', { type: 'button', class: 'k-btn k-btn--ghost k-btn--sm' + (cls ? ' ' + cls : ''), title: title, 'aria-label': title, onclick: onclick, text: '×' });
}

function cuBar(w, hgt) {
  return h('span', { class: 'k-skel cu-sk', style: 'width:' + w + ';height:' + (hgt || '12px') });
}

function skelTable(rows) {
  var head = h('div', { class: 'cu-sk-head' }, cuBar('18%'), cuBar('12%'), cuBar('10%'), cuBar('14%'));
  var body = [];
  for (var i = 0; i < (rows || 6); i++) body.push(h('div', { class: 'cu-sk-row' }, cuBar((30 + (i * 7) % 25) + '%', '14px'), cuBar('14%'), cuBar('10%'), cuBar('8%', '20px')));
  return h('div', { class: 'k-card cu-sk-table', 'aria-busy': 'true', 'aria-label': t('loading') }, head, body);
}

function skelForm(sections) {
  var out = h('div', { class: 'flex flex-col gap-4', 'aria-busy': 'true', 'aria-label': t('loading') });
  for (var s = 0; s < (sections || 2); s++) {
    var grid = h('div', { class: 'cu-sk-grid' });
    for (var i = 0; i < 4; i++) grid.appendChild(h('div', { class: 'cu-sk-field' }, cuBar('40%', '12px'), cuBar('100%', '32px')));
    out.appendChild(h('div', { class: 'k-card cu-sk-sec' }, cuBar('9rem', '16px'), cuBar('60%', '12px'), grid, h('div', { class: 'cu-sk-switch' }, cuBar('32px', '20px'), cuBar('12rem', '12px'))));
  }
  return out;
}

function skelLines(n) {
  var out = h('div', { class: 'flex flex-col gap-3 py-2', 'aria-busy': 'true', 'aria-label': t('loading') });
  for (var i = 0; i < (n || 3); i++) out.appendChild(cuBar((80 - i * 15) + '%', '14px'));
  return out;
}

function skelPage(page) {
  return h('div', { class: 'cu-page', 'aria-busy': 'true' },
    h('div', { class: 'k-page-head' }, h('div', { class: 'k-page-heading flex flex-col gap-2' }, cuBar('10rem', '20px'), cuBar('22rem', '12px'))),
    /settings$/.test(page) ? skelForm() : skelTable());
}

function stepGroup(title, hint, children, aside) {
  return h('div', { class: 'k-steps-group', role: 'group', 'aria-label': title },
    title ? h('div', { class: 'k-steps-group-head' }, h('div', { class: 'k-steps-group-heading' }, h('h4', { class: 'k-steps-group-title', text: title }), hint ? h('p', { class: 'k-steps-group-hint', text: hint }) : null), aside || null) : null,
    h('div', { class: 'k-steps-group-body' }, children));
}

function stepPanel(title, desc, steps, opts) {
  closePanel();
  opts = opts || {};
  var kit = cuKit();
  var cur = 0;
  var seen = {};
  var bad = {};
  var msg = h('div', { class: 'k-steps-msg', 'data-cup-msg': '' });
  var rail = h('ol', { class: 'k-steps-list' });
  var pages = [];
  var marks = [];
  steps.forEach(function (s, i) {
    var dot = h('span', { class: 'k-step-dot', 'aria-hidden': 'true' });
    var btn = h('button', { type: 'button', class: 'k-step', 'data-step': s.id, onclick: function () { go(i); } },
      dot,
      h('span', { class: 'k-step-text' }, h('span', { class: 'k-step-title', text: s.title }), s.sub ? h('span', { class: 'k-step-sub', text: s.sub }) : null));
    marks.push({ btn: btn, dot: dot });
    rail.appendChild(h('li', { class: 'k-steps-item' }, btn));
    var alert = h('div', { class: 'k-steps-alert' });
    var page = h('section', { class: 'k-steps-page', 'data-step-page': s.id, 'data-cup-section': s.id, hidden: true, 'aria-labelledby': 'k-step-h-' + s.id },
      h('header', { class: 'k-steps-page-head' },
        h('p', { class: 'k-steps-count', text: t('steps.count', { n: i + 1, m: steps.length }) }),
        h('h3', { class: 'k-steps-page-title', id: 'k-step-h-' + s.id, text: s.title }),
        s.desc ? h('p', { class: 'k-steps-page-desc', text: s.desc }) : null),
      alert,
      h('div', { class: 'k-steps-page-body' }, s.body));
    page.alert = alert;
    page.body = page.lastChild;
    pages.push(page);
  });
  var pane = h('div', { class: 'k-steps-pane' }, pages);
  var prev = button({ label: t('prev'), data: { 'cup-step': 'prev' }, onclick: function () { go(cur - 1); } });
  var next = button({ label: t('next'), variant: 'primary', data: { 'cup-step': 'next' }, onclick: function () { go(cur + 1); } });
  var save = opts.save;
  var footStart = h('div', { class: 'k-modal-foot-start' }, opts.extra || []);
  var panel = h('div', { class: 'cu-panel k-modal k-modal--steps', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-cup-panel': opts.name || '' },
    h('div', { class: 'k-modal-head' },
      h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title }), desc ? h('p', { class: 'k-modal-desc', text: desc }) : null),
      cuIconBtn('close', t('close'), askClose, 'cu-close')),
    h('div', { class: 'k-steps' }, h('nav', { class: 'k-steps-rail', 'aria-label': t('steps.nav') }, rail), pane),
    h('div', { class: 'k-modal-foot' }, footStart, button({ label: t('cancel'), data: { 'cup-step': 'cancel' }, onclick: askClose }), prev, next, save));
  function paint() {
    marks.forEach(function (m, i) {
      var state = i === cur ? 'current' : bad[i] ? 'error' : seen[i] ? 'done' : 'todo';
      m.btn.setAttribute('data-state', state);
      if (i === cur) { m.btn.setAttribute('aria-current', 'step'); if (m.btn.isConnected) m.btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else m.btn.removeAttribute('aria-current');
      clear(m.dot);
      if (state === 'done' && kit) m.dot.appendChild(kit.icon('check'));
      else if (state === 'error') m.dot.textContent = '!';
      else m.dot.textContent = fmtNum(i + 1);
    });
    var last = cur === steps.length - 1;
    prev.hidden = cur === 0;
    next.hidden = last;
    if (save) save.hidden = !opts.editing && !last;
  }
  function go(i, keep) {
    if (i < 0 || i >= steps.length) return;
    seen[cur] = true;
    pages[cur].hidden = true;
    cur = i;
    pages[cur].hidden = false;
    if (!keep) { delete bad[cur]; clear(msg); }
    pages[cur].alert.appendChild(msg);
    pane.scrollTop = 0;
    paint();
    if (!keep) {
      var first = pages[cur].querySelector('input:not([type=hidden]):not([type=checkbox]), textarea, .k-select-btn');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 0);
    }
  }
  function stepOf(target) {
    var el = typeof target === 'string' ? panel.querySelector('[name="' + target + '"]') : target;
    if (!el) return { i: -1, el: null };
    var page = el.closest('[data-step-page]');
    return { i: pages.indexOf(page), el: el };
  }
  function fail(target, text) {
    var at = stepOf(target);
    if (at.i >= 0) { bad[at.i] = true; go(at.i, true); }
    clear(msg).appendChild(notice('error', text));
    paint();
    var focus = at.el && (at.el.matches('input,textarea,select') ? at.el : at.el.querySelector('input,textarea,.k-select-btn'));
    if (focus) {
      var sel = focus.tagName === 'SELECT' && focus.nextElementSibling && focus.nextElementSibling.classList.contains('k-select-btn') ? focus.nextElementSibling : focus;
      setTimeout(function () { sel.focus({ preventScroll: false }); }, 0);
    }
  }
  function fill(id, nodes) {
    var page = pages[steps.findIndex(function (s) { return s.id === id; })];
    clear(page.body);
    (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) { if (n) page.body.appendChild(n); });
  }
  function ready() {
    var f = pages[cur].querySelector('input:not([type=hidden]):not([type=checkbox]), textarea, .k-select-btn');
    if (f) f.focus({ preventScroll: true });
  }
  function serverFail(err) {
    fail(err && err.field ? err.field : null, cuErrText(err));
  }
  var holder = h('div', { class: 'k-dialog-holder' }, panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) askClose(); });
  cuPanel = h('div', { class: 'k-layer', 'data-cup': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(cuPanel);
  document.addEventListener('keydown', panelKey);
  watchDirty(panel);
  pages[0].hidden = false;
  pages[0].alert.appendChild(msg);
  paint();
  var first = pages[0].querySelector('input:not([type=hidden]):not([type=checkbox]), textarea, .k-select-btn');
  if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 0);
  return { panel: panel, go: go, fail: fail, serverFail: serverFail, msg: msg, fill: fill, ready: ready };
}

function langTabs(items) {
  var langs = cuLanguages || [];
  var inputs = items.map(function () { return {}; });
  var tabs = h('div', { class: 'k-steps-langs', role: 'tablist', 'aria-label': t('steps.langs') });
  var panes = h('div', { class: 'k-steps-lang-panes' });
  var btns = [];
  function mark() {
    langs.forEach(function (l, li) {
      var filled = items.some(function (it, ii) { return inputs[ii][l.code].value.trim(); });
      btns[li].setAttribute('data-filled', filled ? '1' : '0');
    });
  }
  function show(li) {
    btns.forEach(function (b, i) { b.setAttribute('aria-selected', i === li ? 'true' : 'false'); b.tabIndex = i === li ? 0 : -1; });
    Array.prototype.forEach.call(panes.children, function (p, i) { p.hidden = i !== li; });
  }
  langs.forEach(function (l, li) {
    var pane = h('div', { class: 'k-steps-lang', role: 'tabpanel', 'data-lang': l.code, 'aria-label': l.name });
    items.forEach(function (it, ii) {
      var el = input(it.value && it.value[l.code] || '', { name: it.name + '-' + l.code, multiline: it.multiline, rows: 3 });
      el.setAttribute('dir', l.direction === 'rtl' ? 'rtl' : 'ltr');
      el.addEventListener('input', mark);
      inputs[ii][l.code] = el;
      pane.appendChild(field(it.label, el, it.hint));
    });
    panes.appendChild(pane);
    var b = h('button', { type: 'button', class: 'k-steps-lang-tab', role: 'tab', 'data-lang-tab': l.code, onclick: function () { show(li); } }, h('span', { text: l.name }), h('span', { class: 'k-steps-lang-dot', 'aria-hidden': 'true' }));
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (document.documentElement.getAttribute('dir') !== 'rtl') d = -d;
      if (!d) return;
      e.preventDefault();
      var n = (li + d + langs.length) % langs.length;
      show(n);
      btns[n].focus();
    });
    btns.push(b);
    tabs.appendChild(b);
  });
  show(0);
  mark();
  return {
    tabs: tabs,
    el: panes,
    readers: items.map(function (it, ii) {
      return { read: function () { var out = {}; Object.keys(inputs[ii]).forEach(function (k) { var v = inputs[ii][k].value.trim(); if (v) out[k] = v; }); return out; } };
    })
  };
}
