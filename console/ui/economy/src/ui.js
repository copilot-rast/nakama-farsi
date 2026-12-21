var BTN_KIND = { primary: 'primary', secondary: 'secondary', ghost: 'ghost', muted: 'muted', link: 'link', danger: 'danger-ghost', dangerSolid: 'danger', disabled: 'secondary' };

function button(opts) {
  var kind = opts.variant || 'ghost';
  var variant = kind === 'ghost' && opts.label && (opts.size === 'page' || opts.size === 'footer') ? 'secondary' : BTN_KIND[kind] || 'ghost';
  var size = opts.size === 'sm' || opts.size === 'icon' ? 'sm' : 'md';
  var b = kButton({
    type: opts.type,
    variant: variant,
    size: size,
    icon: opts.icon,
    label: opts.label,
    title: opts.title,
    disabled: opts.disabled || kind === 'disabled',
    class: 'eco-btn' + (opts.class ? ' ' + opts.class : ''),
    onclick: opts.onclick
  });
  if (opts.title) b.setAttribute('aria-label', opts.title);
  return b;
}

function setBusy(btn, busy, label) {
  if (btn.busy) { btn.busy(busy, label); return; }
  btn.disabled = !!busy;
  var span = btn.querySelector('span');
  if (busy) {
    btn.dataset.label = span ? span.textContent : '';
    if (span && label) span.textContent = label;
  } else if (span && btn.dataset.label) span.textContent = btn.dataset.label;
}

var INPUT_SM = 'k-input k-input--sm';
var INPUT_MD = 'k-input';
var INPUT_VARS = '';
var SELECT_MD = 'k-input k-native eco-select';
var SELECT_SM = 'k-input k-input--sm k-native eco-select';

function searchInput(value, placeholder, oninput) {
  var input = h('input', { class: 'k-input eco-search-input', type: 'search', value: value || '', placeholder: placeholder, 'aria-label': placeholder, autocomplete: 'off', spellcheck: 'false', dir: 'auto' });
  input.addEventListener('input', oninput);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      e.stopPropagation();
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  });
  return h('label', { class: 'k-search eco-search' }, kIcon('search'), input);
}

function filterBox(label, control, on) {
  var box = h('label', { class: 'k-filter eco-filter' + (on ? ' eco-filter-on' : '') },
    h('span', { class: 'k-filter-label eco-filter-label', text: label }),
    control);
  box.mark = function (v) { box.classList.toggle('eco-filter-on', !!v); };
  return box;
}

function filterSelect(label, value, options, onchange, cfg) {
  cfg = cfg || {};
  var def = cfg.def == null ? '' : String(cfg.def);
  var opts = (cfg.def == null ? [{ value: '', label: t('all') }] : []).concat(options);
  var sel = kSelect(opts, value == null || value === '' ? def : value, function (v) { box.mark(v !== def); onchange(v); }, { chip: label, 'aria-label': label });
  var box = h('div', { class: 'k-filter-select eco-filter' + (sel.value !== def ? ' eco-filter-on' : '') }, sel);
  box.mark = function (v) { sel.paint(); box.classList.toggle('eco-filter-on', !!v && String(v) !== def); };
  box.select = sel.select;
  return box;
}

function filterText(label, value, onchange, opts) {
  opts = opts || {};
  var inp = h('input', { class: 'k-filter-input eco-filter-input eco-filter-text' + (opts.mono === false ? '' : ' k-mono'), dir: 'auto', type: 'text', value: value || '', placeholder: opts.placeholder || t('all'), 'aria-label': label, autocomplete: 'off', spellcheck: 'false' });
  var box = filterBox(label, inp, !!value);
  inp.addEventListener('input', function () { box.mark(inp.value.trim()); });
  inp.addEventListener('input', debounce(function () { onchange(toLatinDigits(inp.value).trim()); }, opts.wait == null ? 300 : opts.wait));
  box.input = inp;
  return box;
}

function clearFiltersButton(onclick) {
  var b = kButton({ variant: 'ghost', size: 'sm', icon: 'close', label: t('filters.clear'), class: 'eco-filters-clear', onclick: onclick });
  b.setAttribute('data-filters-clear', '');
  return b;
}

function refreshButton(onclick) {
  var b = kButton({ variant: 'ghost', size: 'sm', icon: 'refresh', title: t('refresh'), class: 'eco-iconbtn k-refresh', onclick: function () {
    b.classList.remove('k-spin-once');
    void b.offsetWidth;
    b.classList.add('k-spin-once');
    onclick();
  } });
  b.setAttribute('data-list-refresh', '');
  return b;
}

function listCount(state) {
  var el = h('span', { class: 'k-count eco-list-count', 'aria-live': 'polite', 'data-list-count': '' });
  if (state.loading && !state.loaded) el.appendChild(bar('3.5rem'));
  else if (state.total) el.appendChild(kLabel(t(state.total === 1 ? 'list.count.one' : 'list.count', { n: state.total })));
  return el;
}

function listToolbar(parts) {
  var bar2 = h('div', { class: 'k-toolbar eco-toolbar' + ((parts.filters || []).length > 3 ? ' eco-toolbar--stack' : ''), role: 'search', 'aria-label': t('list.toolbar') });
  if (parts.search) bar2.appendChild(parts.search);
  var filters = h('div', { class: 'k-toolbar-filters eco-filters' });
  (parts.filters || []).forEach(function (f) { filters.appendChild(f); });
  if (parts.clear) filters.appendChild(parts.clear);
  if ((parts.filters || []).length || parts.clear) bar2.appendChild(filters);
  var meta = h('div', { class: 'k-toolbar-end eco-toolbar-meta' });
  if (parts.meta) meta.appendChild(parts.meta);
  if (parts.refresh) meta.appendChild(parts.refresh);
  bar2.appendChild(meta);
  bar2.meta = meta;
  return bar2;
}

function toggle(checked, label, onchange, size) {
  var sw = kSwitch(!!checked, label, function (v) { onchange(v); });
  sw.classList.add('x-toggle');
  if (size === 'sm') sw.classList.add('k-switch--sm');
  return sw;
}

function checkbox(checked, label, onchange) {
  var on = !!checked;
  var mixed = false;
  var wrap = h('label', { class: 'k-check x-checkbox', tabindex: '0', role: 'checkbox' },
    h('span', { class: 'k-check-box k-check-mark', 'aria-hidden': 'true' }),
    label ? kLabel(label) : null);
  function paint() {
    wrap.setAttribute('aria-checked', mixed ? 'mixed' : on ? 'true' : 'false');
  }
  function flip(e) { e.preventDefault(); on = mixed ? true : !on; mixed = false; paint(); onchange(on); }
  wrap.addEventListener('click', flip);
  wrap.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') flip(e); });
  wrap.set = function (v) { mixed = v === 'mixed'; on = v === true; paint(); };
  paint();
  return wrap;
}

var TAG_TONE = { secondary: 'mute', primary: 'info', warning: 'warn', success: 'ok', error: 'bad', danger: 'bad', info: 'info' };
function tag(text, color, extra) {
  var tone = TAG_TONE[color || 'secondary'] || 'mute';
  return h('span', { class: 'k-tag k-tag--' + tone + ' eco-tag eco-tag--' + (color || 'secondary') + (extra ? ' ' + extra : '') }, kLabel(text == null ? '' : String(text)));
}

function mono(text) {
  return h('span', { class: 'k-mono', dir: 'ltr', text: text == null ? '' : String(text) });
}

function bar(width, extra) {
  return h('span', { class: 'k-skel eco-bar animate-pulse' + (extra ? ' ' + extra : ''), style: 'width:' + width });
}

var frameHub = null;
var framePanel = false;

function pageFrame(title, desc, actions) {
  if (framePanel) {
    var pContent = h('div', { class: 'flex flex-col flex-1 min-w-0' });
    var pActions = h('div', { class: 'flex flex-wrap items-center gap-2' }, actions || null);
    var pFrame = h('div', { class: 'flex flex-col flex-1 min-w-0 eco-panel-frame' },
      desc || actions ? h('div', { class: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4' }, desc ? h('p', { class: 'text-sm text-secondary-500 dark:text-secondary-400', text: desc }) : h('span', {}), pActions) : null,
      pContent);
    return { el: pFrame, content: pContent, actions: pActions };
  }
  var hub = frameHub;
  frameHub = null;
  if (hub) title = hub.label;
  var content = h('div', { class: 'flex flex-col flex-1 min-w-0 px-4 md:px-6' });
  var actionsBox = h('div', { class: 'flex items-center gap-1.5 justify-end w-full sm:w-auto' }, actions || null);
  var frame = h('div', { class: 'flex flex-col flex-1' },
    h('div', { class: 'w-full min-w-0 flex flex-col flex-1 pb-4 max-w-[1600px] mx-auto overflow-x-auto' },
      h('div', { class: 'mb-4 relative px-4 md:px-6' },
        h('div', { class: 'flex flex-col sm:flex-row gap-4 justify-between items-start' },
          h('div', { class: 'flex items-center gap-1' },
            h('div', { class: 'flex gap-4 items-center' },
              h('div', {},
                h('div', { class: 'flex items-center gap-2 mb-0.5' },
                  h('h1', { class: 'text-xl font-semibold truncate max-w-xs md:max-w-sm xl:max-w-xl mr-2' }, h('span', { text: title }))),
                desc ? h('div', { class: 'flex items-center gap-2' },
                  h('div', { class: 'text-secondary-500 -mt-0.5 space-x-2' }, h('span', { text: desc }))) : null))),
          actionsBox),
        hub ? hub.el : null),
      content));
  return { el: frame, content: content, actions: actionsBox };
}

function tabFrame(desc, actions) {
  var content = h('div', { class: 'flex flex-col flex-1 min-w-0' });
  var actionsBox = h('div', { class: 'flex flex-wrap items-center gap-2' }, actions || null);
  var frame = h('div', { class: 'flex flex-col flex-1 min-w-0' },
    h('div', { class: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4' },
      h('p', { class: 'text-sm text-secondary-500 dark:text-secondary-400', text: desc }),
      actionsBox),
    content);
  return { el: frame, content: content, actions: actionsBox };
}

var NOTICE_TONE = { error: 'bad', success: 'ok', warning: 'warn' };
function notice(kind, text, action) {
  var color = kind === 'error' ? 'error' : kind === 'success' ? 'success' : kind === 'warning' ? 'warning' : 'secondary';
  var el = kNotice({ tone: NOTICE_TONE[kind] || 'info', text: text, action: action || null });
  el.classList.add('eco-notice', 'eco-notice--' + color);
  return el;
}

function emptyBlock(title, hint, action) {
  return kEmpty({ icon: 'empty', title: title, hint: hint, action: action || null });
}

var toastBox = null;
function toast(kind, text) {
  if (!toastBox || !toastBox.isConnected) {
    toastBox = h('div', { class: 'k-toasts eco-toasts', 'data-l10n-skip': '', 'data-economy': '', 'aria-live': 'polite' });
    document.body.appendChild(toastBox);
  }
  toastBox.setAttribute('dir', document.documentElement.getAttribute('dir') || 'ltr');
  var el = notice(kind, text);
  el.classList.add('k-toast');
  toastBox.appendChild(el);
  setTimeout(function () {
    el.classList.add('k-toast-out');
    setTimeout(function () { el.remove(); }, kCalm() ? 0 : 160);
  }, kind === 'error' ? 6000 : 3000);
}

function card(children, extra) {
  return h('div', { class: 'k-card k-card--box' + (extra ? ' ' + extra : '') }, children);
}

function pagerButton(name, title, disabled, go) {
  var b = kButton({ variant: 'secondary', size: 'sm', icon: name, title: title, disabled: !!disabled, class: 'eco-pager-btn k-flip', onclick: go });
  b.setAttribute('data-page', name);
  return b;
}

function pager(state, onpage) {
  var total = state.total || 0;
  var nav = h('nav', { class: 'k-pager eco-pager', 'aria-label': t('list.pager') });
  if (state.loading && !state.loaded) { nav.appendChild(bar('8rem')); return nav; }
  if (!total) { nav.hidden = true; return nav; }
  var from = (state.page - 1) * state.limit + 1;
  var to = Math.min(total, state.page * state.limit);
  var last = Math.max(1, Math.ceil(total / state.limit));
  nav.appendChild(kLabel(t('range', { from: from, to: to, total: total }), 'k-pager-range eco-pager-range'));
  if (last > 1) {
    var page = kLabel(t('page.of', { page: state.page, pages: last }), 'k-pager-page eco-pager-page');
    page.setAttribute('aria-current', 'page');
    nav.appendChild(h('div', { class: 'k-pager-ctl eco-pager-nav' },
      pagerButton('first', t('page.first'), state.page <= 1, function () { onpage(1); }),
      pagerButton('prev', t('page.prev'), state.page <= 1, function () { onpage(state.page - 1); }),
      page,
      pagerButton('next', t('page.next'), state.page >= last, function () { onpage(state.page + 1); }),
      pagerButton('last', t('page.last'), state.page >= last, function () { onpage(last); })));
  }
  return nav;
}

function selection(opts) {
  var sel = { ids: {}, page: [], idOf: opts.idOf || function (it) { return it.id; }, bar: null, heads: [] };
  sel.count = function () { return Object.keys(sel.ids).length; };
  sel.list = function () { return Object.keys(sel.ids); };
  sel.paint = function () {
    var n = sel.count();
    if (sel.bar) sel.bar.paint(n);
    var onPage = sel.page.filter(function (it) { return sel.ids[sel.idOf(it)]; }).length;
    sel.heads.forEach(function (hd) { if (hd.isConnected) hd.set(onPage && onPage === sel.page.length ? true : onPage ? 'mixed' : false); });
    sel.heads = sel.heads.filter(function (hd) { return hd.isConnected; });
    document.querySelectorAll('[data-economy-sel="' + opts.name + '"]').forEach(function (box) {
      var tr = box.closest('tr');
      if (tr) tr.classList.toggle('eco-row-on', !!sel.ids[box.getAttribute('data-id')]);
    });
  };
  sel.selectPage = function () { sel.page.forEach(function (it) { sel.ids[sel.idOf(it)] = true; }); sel.paint(); sel.sync(); };
  sel.clear = function () { sel.ids = {}; sel.paint(); sel.sync(); };
  sel.sync = function () { document.querySelectorAll('[data-economy-sel="' + opts.name + '"]').forEach(function (box) { box.set(!!sel.ids[box.getAttribute('data-id')]); }); };
  sel.rowCheck = function (it, label) {
    var id = sel.idOf(it);
    var box = checkbox(!!sel.ids[id], '', function (on) {
      if (on) sel.ids[id] = true;
      else delete sel.ids[id];
      sel.paint();
    });
    box.setAttribute('aria-label', label);
    box.setAttribute('data-economy-sel', opts.name);
    box.setAttribute('data-id', id);
    box.classList.add('eco-sel-box');
    return box;
  };
  sel.headCheck = function () {
    var box = checkbox(false, '', function (on) { if (on) sel.selectPage(); else { sel.page.forEach(function (it) { delete sel.ids[sel.idOf(it)]; }); sel.paint(); sel.sync(); } });
    box.setAttribute('aria-label', t('sel.all'));
    box.setAttribute('data-select-all', '');
    box.classList.add('eco-sel-box');
    sel.heads.push(box);
    setTimeout(sel.paint, 0);
    return box;
  };
  return sel;
}

function selectionBar(sel, opts) {
  var count = h('span', { class: 'eco-selbar-count tabular-nums', 'aria-live': 'polite' });
  if (opts.countAttr) count.setAttribute(opts.countAttr, '');
  var pageAll = button({ variant: 'link', size: 'sm', label: t('pl.bulk.page'), class: 'eco-selbar-link', onclick: function () { sel.selectPage(); } });
  var none = button({ variant: 'muted', size: 'icon', icon: 'close', iconClass: 'h-4 w-4', title: t('pl.bulk.clear'), class: 'eco-iconbtn', onclick: function () { sel.clear(); } });
  if (opts.pageAttr) pageAll.setAttribute(opts.pageAttr[0], opts.pageAttr[1]);
  none.setAttribute('data-sel-clear', '');
  var el = h('div', { class: 'eco-selbar', role: 'region', 'aria-label': t('sel.bar'), hidden: true },
    h('div', { class: 'eco-selbar-lead' }, none, count, pageAll),
    h('div', { class: 'eco-selbar-actions' }, opts.actions || []));
  if (opts.attr) el.setAttribute(opts.attr, '');
  el.paint = function (n) {
    var was = !el.hidden;
    el.hidden = !n;
    count.textContent = t(opts.countKey, { n: n });
    var pageIds = sel.page.map(sel.idOf);
    pageAll.hidden = !pageIds.length || pageIds.every(function (id) { return sel.ids[id]; });
    if (opts.onpaint) opts.onpaint(n);
    if (!was && n) { el.classList.remove('eco-selbar-in'); void el.offsetWidth; el.classList.add('eco-selbar-in'); }
  };
  sel.bar = el;
  el.paint(sel.count());
  return el;
}

function table(columns, rows, opts) {
  opts = opts || {};
  var tr = h('tr', {});
  columns.forEach(function (c) {
    tr.appendChild(h('th', { class: 'k-th' + (c.head ? ' eco-th-sel k-th-sel' : '') + (c.align === 'center' ? ' k-center' : c.align === 'end' ? ' k-end' : ''), style: c.width ? 'width:' + (/^\d+$/.test(String(c.width)) ? c.width + 'px' : c.width) : null, scope: 'col', 'aria-label': c.head ? c.label : null },
      c.head ? c.head() : c.label ? kLabel(c.label) : null));
  });
  var tbody = h('tbody', {});
  rows.forEach(function (row) {
    var r = h('tr', { class: 'k-tr x-table-row' + (opts.onrow ? ' k-tr--link' : '') });
    if (opts.onrow) {
      r.tabIndex = 0;
      r.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,label,select,[role="checkbox"]')) opts.onrow(row.item); });
      r.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === r) opts.onrow(row.item); });
    }
    columns.forEach(function (c, i) {
      var cell = row.cells[i];
      if (cell != null && !cell.nodeType) cell = kLabel(String(cell), 'k-cell');
      r.appendChild(h('td', { class: 'k-td x-table-cell' + (c.head ? ' k-td-sel' : '') + (c.align === 'center' ? ' k-center' : c.align === 'end' ? ' k-end' : '') + (c.cls ? ' ' + c.cls : ''), 'data-label': c.head ? null : c.label }, cell));
    });
    tbody.appendChild(r);
  });
  return h('div', { class: 'k-table-card' },
    h('div', { class: 'k-table-wrap' }, h('table', { class: 'k-table eco-table' }, h('thead', {}, tr), tbody)),
    opts.after || null);
}

function skeletonRows(columns, n) {
  var widths = ['70%', '45%', '60%', '35%', '50%'];
  var rows = [];
  for (var i = 0; i < n; i++) {
    rows.push({ item: null, cells: columns.map(function (c, j) { return bar(c.skeleton || widths[(i + j) % widths.length]); }) });
  }
  return rows;
}

function field(label, control, hint, opts) {
  opts = opts || {};
  var err = h('p', { class: 'k-field-err', hidden: true });
  var wrap = h(opts.tag || 'div', { class: 'k-field k-field--stack eco-field' },
    label ? h('p', { class: 'k-field-label eco-field-label' },
      kLabel(label),
      opts.optional ? h('span', { class: 'k-field-opt', text: t('optional') }) : null) : null,
    h('div', { class: 'k-field-control' }, control),
    h('div', { class: 'k-field-foot eco-field-foot' },
      hint ? h('p', { class: 'k-field-hint', text: hint }) : null,
      err));
  wrap.setError = function (msg) {
    err.textContent = msg || '';
    err.hidden = !msg;
    wrap.classList.toggle('eco-invalid', !!msg);
    var input = kControlOf(control);
    if (!input) return;
    if (msg) {
      if (!err.id) err.id = 'eco-err-' + Math.random().toString(36).slice(2, 9);
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', err.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
    }
  };
  return wrap;
}

function sidePanel(title, body, footer, onclose) {
  var shade = h('div', { class: 'fixed z-[60] inset-0 opacity-60 dark:opacity-70 dark:bg-black bg-secondary-900 w-full h-full transition duration-200' });
  var panel = h('div', { class: 'x-form relative flex flex-col z-10 dark:bg-secondary-900 rounded-l-md shadow-lg overflow-hidden transition-all duration-300 h-full w-full bg-white sm:max-w-3xl', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'text-lg font-semibold' }, h('div', { class: 'pl-6 py-[0.69rem] border-b pr-12 truncate', text: title })),
    h('div', { class: 'relative overflow-y-auto w-full flex-1' }, h('div', { class: 'p-6' }, body)),
    h('div', { class: '!absolute flex items-center top-2 z-10 right-2' },
      button({ variant: 'ghost', size: 'iconLg', icon: 'close', title: t('close'), onclick: onclose })),
    footer ? h('div', { class: 'flex gap-4 bg-secondary-50 dark:bg-secondary-800 p-4 justify-end items-center' }, footer) : null);
  var holder = h('div', { class: 'fixed z-[60] inset-0 overflow-y-auto flex justify-end h-screen overflow-hidden transition' }, panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) onclose(); });
  var root = h('div', { 'data-economy': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, shade, holder);
  return root;
}

function segmented(options, value, onchange, label, size) {
  var wrap = h('div', { class: 'k-seg eco-seg' + (size === 'md' ? '' : ' k-seg--sm'), role: 'radiogroup', 'aria-label': label || null });
  var btns = options.map(function (o) {
    return h('button', { type: 'button', role: 'radio', class: 'k-seg-btn eco-seg-btn', 'data-value': o.value,
      onclick: function () { if (String(value) === String(o.value)) return; pick(o.value); onchange(o.value); } },
      o.icon ? kIcon(o.icon) : null, kLabel(o.label));
  });
  function pick(v) {
    value = v;
    btns.forEach(function (b) {
      var on = b.getAttribute('data-value') === String(v);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.classList.toggle('eco-seg-on', on);
    });
  }
  btns.forEach(function (b) { wrap.appendChild(b); });
  pick(value);
  wrap.set = pick;
  return wrap;
}

function confirmModal(opts) {
  return kDialog({ title: opts.title, text: opts.text, body: opts.body || null, ok: opts.ok || t('yes'), cancel: opts.cancel || t('cancel'), danger: !!opts.danger });
}
