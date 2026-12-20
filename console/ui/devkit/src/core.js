var DK_API = '/v2/console/base/devkit';
var DK_INPUT = 'k-input';
var DK_BTN = 'dk-btn k-btn k-btn--md';
var DK_BTN_VAR = { primary: 'primary', danger: 'danger', ghost: 'secondary', secondary: 'secondary', link: 'ghost', quiet: 'ghost' };

function dkBtnVar(v) {
  v = v || 'ghost';
  return ' dk-btn--' + v + ' k-btn--' + (DK_BTN_VAR[v] || 'secondary');
}

function dkKit() {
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

function DkError(status, code, message, field) {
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
  return fetch(DK_API + path, init).then(function (res) {
    if (res.status === 401 && !/^#\/login/.test(location.hash)) location.hash = '#/login';
    return res.text().then(function (text) {
      var data = null;
      if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
      if (!res.ok) throw new DkError(res.status, data && typeof data.error === 'string' ? data.error : 'HTTP_' + res.status, data && data.message || '', data && data.field || '');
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
  var b = h('button', { type: opts.type || 'button', class: DK_BTN + dkBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title, 'aria-label': opts.label ? null : opts.title, onclick: opts.onclick },
    h('span', { class: 'k-label', text: opts.label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function busy(btn, on) {
  btn.disabled = !!on;
  btn.classList.toggle('opacity-60', !!on);
}

var DK_TONE = { error: 'bad', success: 'ok', warning: 'warn', primary: 'info', info: 'info', secondary: 'mute' };

function notice(kind, text) {
  var tone = DK_TONE[kind] || 'info';
  var el = dkKit() ? dkKit().notice({ tone: tone, text: text }) : h('div', { class: 'k-notice k-notice--' + tone, role: kind === 'error' ? 'alert' : 'status' }, h('p', { class: 'k-notice-text', text: text }));
  el.classList.add('eco-notice');
  return el;
}

function tag(text, color) {
  var tone = DK_TONE[color || 'secondary'] || 'mute';
  var el = dkKit() ? dkKit().tag(text, tone) : h('span', { class: 'k-tag k-tag--' + tone, text: text });
  el.classList.add('eco-tag');
  return el;
}

function mono(text) {
  return h('span', { class: 'font-mono text-xs', dir: 'ltr', text: text == null ? '' : String(text) });
}

var dkToastBox = null;
function toast(kind, text) {
  if (!dkToastBox || !dkToastBox.isConnected) {
    dkToastBox = h('div', { class: 'eco-toasts', 'data-l10n-skip': '', 'data-devkit': 'toasts' });
    document.body.appendChild(dkToastBox);
  }
  var el = notice(kind, text);
  el.classList.add('shadow-lg');
  dkToastBox.appendChild(el);
  setTimeout(function () { el.remove(); }, kind === 'error' ? 6000 : 3000);
}

function errorText(err) {
  if (!err) return '';
  var code = err.code || '';
  return (err.message && err.message !== code ? err.message + ' ' : '') + (code ? '(' + code + ')' : '');
}

function card(children, cls) {
  return h('div', { class: 'k-card dk-card' + (cls ? ' ' + cls : '') }, children);
}

function field(label, control, hint, extra) {
  var err = h('p', { class: 'dk-field-error k-field-err', hidden: true });
  var wrap = h('label', { class: 'dk-field k-field' + (extra ? ' ' + extra : '') },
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
  var el = h(opts.multiline ? 'textarea' : 'input', { class: DK_INPUT + (opts.multiline ? ' k-textarea' : '') + (opts.mono ? ' k-mono' : ''), type: opts.multiline ? null : (opts.type || 'text'), dir: opts.ltr ? 'ltr' : 'auto', rows: opts.multiline ? (opts.rows || 3) : null, placeholder: opts.placeholder, name: opts.name, autocomplete: 'off', 'aria-label': opts.label });
  el.value = value == null ? '' : value;
  return el;
}

function select(value, options, opts) {
  opts = opts || {};
  var el = h('select', { class: DK_INPUT + ' dk-select', name: opts.name, 'aria-label': opts.label });
  options.forEach(function (o) {
    var opt = h('option', { value: o.value, text: o.label });
    if (String(o.value) === String(value == null ? '' : value)) opt.selected = true;
    el.appendChild(opt);
  });
  return el;
}

function check(checked, label, name) {
  var box = h('input', { type: 'checkbox', role: 'switch', class: 'dk-check', name: name, checked: !!checked });
  var wrap = h('label', { class: 'dk-checkline' }, box, h('span', { class: 'k-label', text: label }));
  wrap.input = box;
  return wrap;
}

function numberValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? Math.round(n) : NaN;
}

var dkPanel = null;
function closePanel() {
  if (dkPanel) { dkPanel.remove(); dkPanel = null; document.removeEventListener('keydown', panelKey); }
}

function panelKey(e) { if (e.key === 'Escape' && !document.querySelector('.k-pop-layer')) closePanel(); }

function sidePanel(title, body, footer, name) {
  closePanel();
  var panel = h('div', { class: 'dk-panel k-modal k-modal--wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-devkit-panel': name || '' },
    h('div', { class: 'k-modal-head' },
      h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title })),
      dkIconBtn('close', t('close'), closePanel, 'dk-close')),
    h('div', { class: 'k-modal-body dk-panel-body' }, body),
    footer ? h('div', { class: 'k-modal-foot' }, footer) : null);
  var holder = h('div', { class: 'k-dialog-holder' }, panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) closePanel(); });
  dkPanel = h('div', { class: 'k-layer', 'data-devkit': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(dkPanel);
  document.addEventListener('keydown', panelKey);
  var first = panel.querySelector('.k-modal-body input, .k-modal-body textarea, .k-modal-body .k-select-btn');
  if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 0);
  return panel;
}

function confirmBox(text, okLabel) {
  return new Promise(function (resolve) {
    var root;
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); done(false); } }
    function done(v) { document.removeEventListener('keydown', key, true); root.remove(); resolve(v); }
    var ok = button({ label: okLabel || t('yes'), variant: 'danger', data: { 'devkit-confirm': 'ok' }, onclick: function () { done(true); } });
    root = h('div', { 'data-devkit': 'confirm', 'data-l10n-skip': '', class: 'k-layer dk-confirm', dir: document.documentElement.getAttribute('dir') || 'ltr' },
      h('div', { class: 'k-scrim' }),
      h('div', { class: 'k-dialog-holder' },
        h('div', { class: 'k-dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t('confirm.title') },
          h('div', { class: 'k-dialog-body' },
            h('h2', { class: 'k-dialog-title', text: t('confirm.title') }),
            h('p', { class: 'k-dialog-text', text: text })),
          h('div', { class: 'k-dialog-foot' },
            button({ label: t('cancel'), onclick: function () { done(false); } }),
            ok))));
    document.body.appendChild(root);
    document.addEventListener('keydown', key, true);
    setTimeout(function () { ok.focus(); }, 0);
  });
}

function pageFrame(page, desc, actions) {
  var content = h('div', { class: 'flex flex-col gap-4' });
  var el = h('div', { class: 'dk-page', 'data-devkit-page': page },
    h('div', { class: 'k-page-head dk-page-head' },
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
    var tr = h('tr', { class: 'k-tr' + (onrow ? ' k-tr--link' : ''), 'data-devkit-row': row.id || '' });
    if (onrow) {
      tr.tabIndex = 0;
      tr.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,select,label')) onrow(row.item); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === tr) onrow(row.item); });
    }
    row.cells.forEach(function (cell, i) { tr.appendChild(h('td', { class: 'k-td' + (i === 0 ? ' k-td-main' : ''), 'data-label': columns[i].label }, cell)); });
    tbody.appendChild(tr);
  });
  return h('div', { class: 'k-card k-table-card dk-tablecard' }, h('div', { class: 'k-table-wrap' }, h('table', { class: 'k-table dk-table' }, thead, tbody)));
}

function pager(state, onpage) {
  var total = state.total || 0;
  var last = Math.max(1, Math.ceil(total / state.limit));
  if (!total || !dkKit()) { var empty = h('nav', { class: 'k-pager', 'aria-label': t('pager'), 'data-total': total }); empty.hidden = !total; return empty; }
  var from = (state.page - 1) * state.limit + 1;
  var to = Math.min(total, state.page * state.limit);
  var nav = dkKit().pager({ page: state.page, pages: last, label: t('pager'), range: t('range', { from: from, to: to, total: total }), pageText: t('page.of', { page: state.page, pages: last }), prevLabel: t('prev'), nextLabel: t('next'), onpage: onpage });
  nav.classList.add('eco-pager');
  nav.setAttribute('data-total', total);
  if (last <= 1) { var ctl = nav.querySelector('.k-pager-ctl'); if (ctl) ctl.hidden = true; }
  return nav;
}

var dkSettings = null;
function loadSettings() {
  return api('GET', '/settings').then(function (d) { dkSettings = d; return d; });
}

function settingsCard(section, build) {
  var open = false;
  var body = h('div', { class: 'dk-settings-body', hidden: true });
  var kit = dkKit();
  var head = h('button', { type: 'button', class: 'dk-settings-toggle', 'aria-expanded': 'false', 'data-devkit-settings-toggle': section },
    kit ? kit.icon('gear') : null, h('span', { class: 'dk-settings-title', text: t('set.' + section) }), kit ? h('span', { class: 'dk-caret' }, kit.icon('chevron')) : h('span', { class: 'dk-caret', text: '▾' }));
  var box = card([head, body], 'dk-settings');
  box.setAttribute('data-devkit-settings', section);
  head.addEventListener('click', function () {
    open = !open;
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.hidden = !open;
    if (open && !body.firstChild) paint();
  });
  function paint() {
    clear(body).appendChild(skelLines(3));
    loadSettings().then(function (d) {
      var cur = JSON.parse(JSON.stringify(d.settings));
      var fields = build(cur[section], d.defaults[section]);
      var msg = h('div', {});
      var save = button({ label: t('save'), variant: 'primary', data: { 'devkit-settings-save': section }, onclick: function () {
        busy(save, true);
        clear(msg);
        cur[section] = fields.read();
        api('PUT', '/settings', cur).then(function (res) {
          busy(save, false);
          dkSettings = res;
          toast('success', t('saved'));
          if (fields.after) fields.after(res);
        }, function (err) {
          busy(save, false);
          msg.appendChild(notice('error', errorText(err)));
        });
      } });
      clear(body).appendChild(h('div', {}, fields.el, msg,
        h('div', { class: 'dk-settings-foot' },
          d.settings.updatedBy ? h('p', { class: 'text-xs text-secondary-500', text: d.settings.updatedBy + ' · ' + fmtDate(d.settings.updatedAt) }) : h('span'),
          save)));
    }, function (err) { clear(body).appendChild(notice('error', errorText(err))); });
  }
  return box;
}

function dkIconBtn(icon, title, onclick, cls) {
  if (dkKit()) { var b = dkKit().button({ variant: 'ghost', size: 'sm', icon: icon, title: title, onclick: onclick }); if (cls) b.classList.add(cls); return b; }
  return h('button', { type: 'button', class: 'k-btn k-btn--ghost k-btn--sm' + (cls ? ' ' + cls : ''), title: title, 'aria-label': title, onclick: onclick, text: '×' });
}

function dkBar(w, hgt) {
  return h('span', { class: 'k-skel dk-sk', style: 'width:' + w + ';height:' + (hgt || '12px') });
}

function skelTable(rows) {
  var head = h('div', { class: 'dk-sk-head' }, dkBar('18%'), dkBar('12%'), dkBar('10%'), dkBar('14%'));
  var body = [];
  for (var i = 0; i < (rows || 6); i++) body.push(h('div', { class: 'dk-sk-row' }, dkBar((30 + (i * 7) % 25) + '%', '14px'), dkBar('14%'), dkBar('10%'), dkBar('8%', '20px')));
  return h('div', { class: 'k-card dk-sk-table', 'aria-busy': 'true', 'aria-label': t('loading') }, head, body);
}

function skelLines(n) {
  var out = h('div', { class: 'flex flex-col gap-3 py-2', 'aria-busy': 'true', 'aria-label': t('loading') });
  for (var i = 0; i < (n || 3); i++) out.appendChild(dkBar((80 - i * 15) + '%', '14px'));
  return out;
}

function skelPage(page) {
  return h('div', { class: 'dk-page', 'aria-busy': 'true' },
    h('div', { class: 'k-page-head' }, h('div', { class: 'k-page-heading flex flex-col gap-2' }, dkBar('10rem', '20px'), dkBar('22rem', '12px'))),
    skelTable());
}

function emptyNote(name, text) {
  var kit = dkKit();
  var el = kit ? kit.card({ body: kit.empty({ icon: 'empty', title: text || t('empty') }) }) : h('p', { class: 'text-sm text-secondary-500', text: text || t('empty') });
  el.setAttribute('data-devkit-empty', name || '');
  return el;
}

function listCard(name) {
  var head = h('div', { class: 'k-list-head dk-filters-row' });
  var body = h('div', { class: 'dk-list-body', 'data-devkit-list': name });
  var foot = h('div', { class: 'k-list-foot dk-list-foot' });
  var el = h('div', { class: 'k-card k-list eco-list dk-list' }, head, body, foot);
  return { el: el, head: head, body: body, foot: foot };
}

function emptyInline(text) {
  var kit = dkKit();
  var el = kit ? kit.empty({ icon: 'empty', title: text || t('empty') }) : h('p', { class: 'text-sm text-secondary-500 p-4', text: text || t('empty') });
  el.setAttribute('data-devkit-empty', '');
  return el;
}
