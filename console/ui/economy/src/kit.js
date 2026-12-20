function kSvg(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + K_ICON[name] + '</svg>';
}

function kIcon(name) {
  if (K_ICON[name]) return h('i', { class: 'k-ic', html: kSvg(name) });
  var span = h('i', { class: 'k-ic' });
  span.appendChild(icon(name, 'k-svg'));
  return span;
}

var K_FA = /[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC\u06C0]/;
function kFa(text) {
  return K_FA.test(String(text == null ? '' : text));
}

function kLabel(text, cls) {
  return h('span', { class: 'k-label' + (kFa(text) ? ' k-fa' : '') + (cls ? ' ' + cls : ''), text: text });
}

function kButton(o) {
  o = o || {};
  var b = h('button', {
    type: o.type || 'button',
    class: 'k-btn k-btn--' + (o.variant || 'secondary') + ' k-btn--' + (o.size || 'md') + (o.label ? '' : ' k-btn--icon') + (o.block ? ' k-btn--block' : '') + (o.class ? ' ' + o.class : ''),
    disabled: !!o.disabled,
    title: o.label ? o.title : (o.title || null),
    'aria-label': o.label ? null : o.title,
    onclick: o.onclick
  });
  var spin = h('i', { class: 'k-ic k-btn-spin', html: kSvg('spin'), hidden: true });
  b.appendChild(spin);
  if (o.icon) b.appendChild(kIcon(o.icon));
  if (o.label) b.appendChild(kLabel(o.label));
  if (o.trail) b.appendChild(kIcon(o.trail));
  b.busy = function (on, text) {
    b.disabled = !!on;
    b.classList.toggle('k-busy', !!on);
    b.setAttribute('aria-busy', on ? 'true' : 'false');
    spin.hidden = !on;
    var lab = b.querySelector('.k-label');
    if (lab && on && text) { b.dataset.label = lab.textContent; lab.textContent = text; }
    if (lab && !on && b.dataset.label) { lab.textContent = b.dataset.label; delete b.dataset.label; }
  };
  return b;
}

function kInput(attrs) {
  attrs = attrs || {};
  return h('input', Object.assign({ type: 'text', autocomplete: 'off', spellcheck: 'false' }, attrs, { class: 'k-input' + (attrs.class ? ' ' + attrs.class : '') }));
}

function kTextarea(attrs) {
  attrs = attrs || {};
  return h('textarea', Object.assign({ rows: 3 }, attrs, { class: 'k-input k-textarea' + (attrs.class ? ' ' + attrs.class : '') }));
}

var kPopOpen = null;
var kPopSeq = 0;
function kPop(anchor, panel, o) {
  o = o || {};
  if (kPopOpen) kPopOpen.close();
  var dir = document.documentElement.getAttribute('dir') || 'ltr';
  var layer = h('div', { class: 'k-pop-layer', 'data-l10n-skip': '', dir: dir }, panel);
  var done = false;
  panel.classList.add('k-pop');
  if (o.match) panel.style.minWidth = anchor.getBoundingClientRect().width + 'px';
  document.body.appendChild(layer);
  function place() {
    var r = anchor.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { close(); return; }
    panel.style.maxHeight = '';
    var below = innerHeight - r.bottom - 12;
    var above = r.top - 12;
    var ph = panel.offsetHeight;
    var up = ph > below && above > below;
    if (ph > (up ? above : below)) { panel.style.maxHeight = Math.max(120, up ? above : below) + 'px'; ph = panel.offsetHeight; }
    var pw = panel.offsetWidth;
    var x = dir === 'rtl' ? r.right - pw : r.left;
    x = Math.min(Math.max(8, x), innerWidth - pw - 8);
    panel.style.top = (up ? r.top - 4 - ph : r.bottom + 4) + 'px';
    panel.style.left = x + 'px';
    panel.setAttribute('data-side', up ? 'top' : 'bottom');
  }
  function outside(e) { if (!panel.contains(e.target) && !anchor.contains(e.target)) close(); }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'Tab') close(); }
  function scroll(e) { if (!panel.contains(e.target)) place(); }
  function resize() { close(); }
  function close(refocus) {
    if (done) return;
    done = true;
    if (kPopOpen === api) kPopOpen = null;
    document.removeEventListener('mousedown', outside, true);
    document.removeEventListener('keydown', key, true);
    window.removeEventListener('scroll', scroll, true);
    window.removeEventListener('resize', resize);
    anchor.setAttribute('aria-expanded', 'false');
    panel.classList.add('k-out');
    setTimeout(function () { layer.remove(); }, kCalm() ? 0 : 120);
    if (refocus) anchor.focus();
    if (o.onclose) o.onclose();
  }
  var api = { close: close, place: place, panel: panel };
  kPopOpen = api;
  anchor.setAttribute('aria-expanded', 'true');
  place();
  document.addEventListener('mousedown', outside, true);
  document.addEventListener('keydown', key, true);
  window.addEventListener('scroll', scroll, true);
  window.addEventListener('resize', resize);
  return api;
}

function kRoving(panel, items, onpick, start) {
  var at = -1;
  function mark(i) {
    if (!items.length) return;
    at = (i + items.length) % items.length;
    items.forEach(function (el, k) { if (k === at) el.setAttribute('data-active', ''); else el.removeAttribute('data-active'); });
    panel.setAttribute('aria-activedescendant', items[at].id);
    items[at].scrollIntoView({ block: 'nearest' });
  }
  var typed = '';
  var typedTimer = 0;
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); }
    else if (e.key === 'Home') { e.preventDefault(); mark(0); }
    else if (e.key === 'End') { e.preventDefault(); mark(items.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (at >= 0) onpick(at); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      clearTimeout(typedTimer);
      typed += e.key.toLowerCase();
      typedTimer = setTimeout(function () { typed = ''; }, 600);
      for (var k = 0; k < items.length; k++) { if (items[k].textContent.trim().toLowerCase().indexOf(typed) === 0) { mark(k); break; } }
    }
  });
  items.forEach(function (el, k) {
    el.addEventListener('mousemove', function () { if (at !== k) mark(k); });
    el.addEventListener('click', function (e) { e.preventDefault(); onpick(k); });
  });
  mark(start || 0);
}

function kSelect(options, value, onchange, attrs) {
  attrs = Object.assign({}, attrs || {});
  var chip = attrs.chip;
  delete attrs.chip;
  var native = h('select', { class: 'k-select-native', tabindex: '-1', 'aria-hidden': 'true' });
  options.forEach(function (o) { native.appendChild(h('option', { value: o.value, text: o.label })); });
  native.value = value == null ? '' : String(value);
  if (native.selectedIndex < 0 && options.length) native.selectedIndex = 0;
  var label = kLabel('');
  var btn = h('button', Object.assign({ type: 'button', class: 'k-input k-select-btn' + (chip ? ' k-select-btn--chip' : ''), 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, attrs),
    chip ? h('span', { class: 'k-select-chip', text: chip }) : null, label, h('i', { class: 'k-ic k-select-ic', html: kSvg('chevron') }));
  var wrap = h('span', { class: 'k-select' }, native, btn);
  function paint() {
    var o = options[native.selectedIndex];
    label.textContent = o ? o.label : '';
    label.classList.toggle('k-fa', !!o && kFa(o.label));
    btn.value = native.value;
  }
  function open() {
    if (btn.disabled) return;
    kPopSeq += 1;
    var base = 'k-pop' + kPopSeq;
    var list = h('div', { class: 'k-list', role: 'listbox', tabindex: '-1', id: base, 'aria-label': btn.getAttribute('aria-label') || chip || label.textContent });
    var rows = options.map(function (o, k) {
      var row = h('div', { class: 'k-opt', role: 'option', id: base + '-' + k, 'aria-selected': k === native.selectedIndex ? 'true' : 'false' }, kLabel(o.label), h('i', { class: 'k-ic k-opt-check', html: kSvg('check') }));
      list.appendChild(row);
      return row;
    });
    var pop = kPop(btn, list, { match: true });
    kRoving(list, rows, function (k) {
      pop.close(true);
      if (k === native.selectedIndex) return;
      native.selectedIndex = k;
      native.dispatchEvent(new Event('change', { bubbles: true }));
    }, Math.max(0, native.selectedIndex));
    list.focus({ preventScroll: true });
  }
  native.addEventListener('change', function () { paint(); if (onchange) onchange(native.value); });
  btn.addEventListener('click', function () { if (btn.getAttribute('aria-expanded') === 'true') { if (kPopOpen) kPopOpen.close(true); } else open(); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  paint();
  wrap.input = btn;
  wrap.select = native;
  wrap.paint = paint;
  wrap.set = function (v) { native.value = v == null ? '' : String(v); if (native.selectedIndex < 0 && options.length) native.selectedIndex = 0; paint(); };
  Object.defineProperty(wrap, 'value', { get: function () { return native.value; } });
  return wrap;
}

function kAdoptSelect(native) {
  if (native.kAdopted) return native.kAdopted;
  var label = kLabel('');
  var btn = h('button', { type: 'button', class: 'k-input k-select-btn', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': native.getAttribute('aria-label') || null },
    label, h('i', { class: 'k-ic k-select-ic', html: kSvg('chevron') }));
  var wrap = h('span', { class: 'k-select' });
  if (native.parentNode) native.parentNode.insertBefore(wrap, native);
  wrap.appendChild(native);
  wrap.appendChild(btn);
  native.classList.remove('k-input');
  native.classList.add('k-select-native');
  native.tabIndex = -1;
  native.setAttribute('aria-hidden', 'true');
  var proto = HTMLSelectElement.prototype;
  function paint() {
    var o = native.options[native.selectedIndex];
    var txt = o ? o.textContent : '';
    label.textContent = txt;
    label.classList.toggle('k-fa', kFa(txt));
    btn.disabled = native.disabled;
    btn.setAttribute('aria-invalid', native.getAttribute('aria-invalid') || 'false');
  }
  ['value', 'selectedIndex'].forEach(function (k) {
    var d = Object.getOwnPropertyDescriptor(proto, k);
    Object.defineProperty(native, k, { configurable: true, get: function () { return d.get.call(native); }, set: function (v) { d.set.call(native, v); paint(); } });
  });
  function open() {
    if (btn.disabled) return;
    kPopSeq += 1;
    var base = 'k-pop' + kPopSeq;
    var list = h('div', { class: 'k-list', role: 'listbox', tabindex: '-1', id: base, 'aria-label': native.getAttribute('aria-label') || label.textContent });
    var opts = Array.prototype.slice.call(native.options);
    var rows = opts.map(function (o, k) {
      var row = h('div', { class: 'k-opt', role: 'option', id: base + '-' + k, 'aria-selected': k === native.selectedIndex ? 'true' : 'false', 'aria-disabled': o.disabled ? 'true' : null }, kLabel(o.textContent), h('i', { class: 'k-ic k-opt-check', html: kSvg('check') }));
      list.appendChild(row);
      return row;
    });
    var pop = kPop(btn, list, { match: true });
    kRoving(list, rows, function (k) {
      pop.close(true);
      if (k === native.selectedIndex || opts[k].disabled) return;
      native.selectedIndex = k;
      native.dispatchEvent(new Event('input', { bubbles: true }));
      native.dispatchEvent(new Event('change', { bubbles: true }));
    }, Math.max(0, native.selectedIndex));
    list.focus({ preventScroll: true });
  }
  native.addEventListener('change', paint);
  btn.addEventListener('click', function () { if (btn.getAttribute('aria-expanded') === 'true') { if (kPopOpen) kPopOpen.close(true); } else open(); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); open(); } });
  new MutationObserver(paint).observe(native, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'aria-invalid'] });
  paint();
  native.kAdopted = wrap;
  wrap.input = btn;
  wrap.select = native;
  wrap.paint = paint;
  return wrap;
}

function kMenu(anchor, items) {
  kPopSeq += 1;
  var base = 'k-pop' + kPopSeq;
  var menu = h('div', { class: 'k-list k-menu', role: 'menu', tabindex: '-1', id: base });
  var rows = [];
  items.forEach(function (it, k) {
    if (it === 'sep') { menu.appendChild(h('div', { class: 'k-pop-sep', role: 'separator' })); return; }
    var row = h('div', { class: 'k-opt' + (it.danger ? ' k-opt--danger' : ''), role: 'menuitem', id: base + '-' + k }, it.icon ? kIcon(it.icon) : null, kLabel(it.label));
    row.kItem = it;
    menu.appendChild(row);
    rows.push(row);
  });
  anchor.setAttribute('aria-haspopup', 'menu');
  var pop = kPop(anchor, menu, {});
  kRoving(menu, rows, function (k) { pop.close(true); if (rows[k].kItem.onclick) rows[k].kItem.onclick(); }, 0);
  menu.focus({ preventScroll: true });
  return pop;
}

function kSearch(o) {
  o = o || {};
  var input = kInput({ type: 'search', value: o.value || '', placeholder: o.placeholder, 'aria-label': o.placeholder, dir: 'auto' });
  if (o.oninput) input.addEventListener('input', o.oninput);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); }
  });
  var wrap = h('label', { class: 'k-search' }, kIcon('search'), input);
  wrap.input = input;
  return wrap;
}

function kControlOf(c) {
  if (!c) return null;
  if (c.matches && c.matches('input,select,textarea,.k-select-btn') && !c.classList.contains('k-select-native')) return c;
  return c.querySelector ? c.querySelector('.k-select-btn') || c.querySelector('input:not([type="file"]):not([type="hidden"]),select:not(.k-select-native),textarea') : null;
}

var kFieldSeq = 0;
function kField(o) {
  o = o || {};
  kFieldSeq += 1;
  var id = 'k-f' + kFieldSeq;
  var input = kControlOf(o.control);
  if (input && !input.id) input.id = id;
  var err = h('p', { class: 'k-field-err', id: id + '-err' });
  var errWrap = h('div', { class: 'k-reveal', hidden: true }, h('div', {}, err));
  var label = h('label', { class: 'k-field-label', for: input ? input.id : null }, kLabel(o.label || ''), o.optional ? h('span', { class: 'k-field-opt', text: o.optional }) : null);
  var wrap = h('div', { class: 'k-field' }, label, o.control, o.hint ? h('p', { class: 'k-field-hint', text: o.hint }) : null, errWrap);
  if (input) input.setAttribute('aria-describedby', id + '-err');
  wrap.setError = function (msg) {
    if (input) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
    if (msg) err.textContent = msg;
    kReveal(errWrap, !!msg, function () { err.textContent = ''; });
  };
  if (o.error) wrap.setError(o.error);
  return wrap;
}

function kCalm() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function kReveal(wrap, on, after) {
  clearTimeout(wrap.kTimer);
  if (on) { wrap.hidden = false; void wrap.offsetHeight; wrap.classList.add('k-open'); return; }
  if (wrap.hidden) return;
  wrap.classList.remove('k-open');
  wrap.kTimer = setTimeout(function () { wrap.hidden = true; if (after) after(); }, kCalm() ? 0 : 240);
}

function kSwitch(on, label, onchange) {
  var b = h('button', { type: 'button', role: 'switch', class: 'k-switch', 'aria-checked': on ? 'true' : 'false' },
    h('span', { class: 'k-switch-track' }, h('span', { class: 'k-switch-knob' })),
    label ? kLabel(label) : null);
  b.addEventListener('click', function () {
    if (b.disabled) return;
    on = !on;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    if (onchange) onchange(on);
  });
  b.set = function (v) { on = !!v; b.setAttribute('aria-checked', on ? 'true' : 'false'); };
  return b;
}

function kCheck(on, label, onchange) {
  var input = h('input', { type: 'checkbox', class: 'k-check-box' });
  input.checked = !!on;
  input.addEventListener('change', function () { if (onchange) onchange(input.checked); });
  var wrap = h('label', { class: 'k-check' }, input, label ? kLabel(label) : null);
  wrap.input = input;
  return wrap;
}

function kSeg(options, value, onchange, label) {
  var wrap = h('div', { class: 'k-seg', role: 'radiogroup', 'aria-label': label || null });
  var btns = options.map(function (o) {
    var b = h('button', { type: 'button', role: 'radio', class: 'k-seg-btn', 'data-value': o.value }, o.icon ? kIcon(o.icon) : null, kLabel(o.label));
    b.addEventListener('click', function () { if (String(value) === String(o.value)) return; pick(o.value); if (onchange) onchange(o.value); });
    wrap.appendChild(b);
    return b;
  });
  function pick(v) {
    value = v;
    btns.forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-value') === String(v) ? 'true' : 'false'); });
  }
  pick(value);
  wrap.set = pick;
  return wrap;
}

function kTag(text, tone, dot) {
  return h('span', { class: 'k-tag k-tag--' + (tone || 'mute') }, dot ? h('span', { class: 'k-tag-dot' }) : null, kLabel(text));
}

function kNotice(o) {
  var tone = o.tone || 'info';
  var ic = tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : tone === 'bad' ? 'bad' : 'info';
  return h('div', { class: 'k-notice k-notice--' + tone, role: tone === 'bad' ? 'alert' : 'status' },
    kIcon(ic),
    h('div', { class: 'k-notice-body' },
      o.title ? h('p', { class: 'k-notice-title' }, kLabel(o.title)) : null,
      o.text ? h('p', { class: 'k-notice-text', text: o.text }) : null),
    o.action || null);
}

function kEmpty(o) {
  return h('div', { class: 'k-empty' },
    h('span', { class: 'k-empty-ic' }, kIcon(o.icon || 'empty')),
    h('p', { class: 'k-empty-title', text: o.title }),
    o.hint ? h('p', { class: 'k-empty-hint', text: o.hint }) : null,
    o.action ? h('div', { class: 'k-empty-action' }, o.action) : null);
}

function kCard(o) {
  o = o || {};
  var head = o.title || o.actions ? h('header', { class: 'k-card-head' },
    h('div', { class: 'k-card-heading' },
      o.title ? h('h2', { class: 'k-card-title', text: o.title }) : null,
      o.desc ? h('p', { class: 'k-card-desc', text: o.desc }) : null),
    o.actions ? h('div', { class: 'k-card-actions' }, o.actions) : null) : null;
  var body = h('div', { class: 'k-card-body' + (o.flush ? ' k-card-body--flush' : '') }, o.body || null);
  var card = h('section', { class: 'k-card' }, head, body, o.foot ? h('footer', { class: 'k-card-foot' }, o.foot) : null);
  card.body = body;
  return card;
}

function kPageHead(o) {
  return h('header', { class: 'k-page-head' },
    h('div', { class: 'k-page-heading' },
      h('h1', { class: 'k-page-title', text: o.title }),
      o.desc ? h('p', { class: 'k-page-desc', text: o.desc }) : null),
    o.actions ? h('div', { class: 'k-page-actions' }, o.actions) : null);
}

function kTabs(items, current, onpick) {
  var nav = h('div', { class: 'k-tabs', role: 'tablist' });
  var ind = h('span', { class: 'k-tabs-ind', 'aria-hidden': 'true' });
  var btns = items.map(function (it) {
    var b = h('button', { type: 'button', role: 'tab', class: 'k-tab', 'data-tab': it.id },
      it.icon ? kIcon(it.icon) : null, kLabel(it.label),
      it.count != null ? h('span', { class: 'k-tab-count', text: localDigits(String(it.count)) }) : null);
    b.addEventListener('click', function () { pick(it.id); if (onpick) onpick(it.id); });
    nav.appendChild(b);
    return b;
  });
  nav.appendChild(ind);
  function place() {
    var on = btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
    if (!on || !on.offsetWidth) return;
    ind.style.width = on.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + (on.offsetLeft) + 'px)';
  }
  function pick(id) {
    btns.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === id ? 'true' : 'false'); b.tabIndex = b.getAttribute('data-tab') === id ? 0 : -1; });
    requestAnimationFrame(place);
  }
  pick(current);
  if (window.ResizeObserver) new ResizeObserver(place).observe(nav);
  nav.set = pick;
  return nav;
}

function kToolbar(o) {
  return h('div', { class: 'k-toolbar', role: 'search' },
    o.search || null,
    o.filters && o.filters.length ? h('div', { class: 'k-toolbar-filters' }, o.filters) : null,
    h('div', { class: 'k-toolbar-end' }, o.end || null));
}

function kKpi(o) {
  var delta = null;
  if (o.delta) {
    var dir = o.delta.dir || 'flat';
    delta = h('span', { class: 'k-kpi-delta k-kpi-delta--' + dir }, dir === 'up' ? kIcon('rise') : dir === 'down' ? kIcon('fall') : null, kLabel(o.delta.text));
    delta.lastChild.setAttribute('dir', 'ltr');
  }
  return h('div', { class: 'k-kpi' },
    h('div', { class: 'k-kpi-top' }, kLabel(o.label, 'k-kpi-label'), o.icon ? h('span', { class: 'k-kpi-ic' }, kIcon(o.icon)) : null),
    h('div', { class: 'k-kpi-value' }, h('span', { class: 'k-kpi-num', text: o.value }), o.unit ? h('span', { class: 'k-kpi-unit', text: o.unit }) : null),
    h('div', { class: 'k-kpi-foot' }, delta, o.hint ? h('span', { class: 'k-kpi-hint', text: o.hint }) : null));
}

function kTable(o) {
  var cols = o.columns;
  var head = h('tr', {}, cols.map(function (c) {
    return h('th', { scope: 'col', class: 'k-th' + (c.align === 'end' ? ' k-end' : '') + (c.num ? ' k-num' : ''), style: c.width ? 'width:' + c.width : null }, c.label ? kLabel(c.label) : null);
  }));
  if (o.actions) head.appendChild(h('th', { class: 'k-th k-th-act', 'aria-label': o.actionsLabel || '' }));
  var body = h('tbody', {});
  if (!o.rows.length && o.empty) body.appendChild(h('tr', {}, h('td', { class: 'k-td-empty', colspan: String(cols.length + (o.actions ? 1 : 0)) }, o.empty)));
  o.rows.forEach(function (row) {
    var tr = h('tr', { class: 'k-tr' + (o.onrow ? ' k-tr--link' : '') });
    cols.forEach(function (c) {
      var v = row[c.key];
      var cell = v && v.nodeType ? v : c.mono ? h('span', { class: 'k-mono', dir: 'ltr', text: v == null || v === '' ? '—' : String(v) }) : kLabel(v == null || v === '' ? '—' : String(v), 'k-cell');
      tr.appendChild(h('td', { class: 'k-td' + (c.align === 'end' ? ' k-end' : '') + (c.num ? ' k-num' : '') + (c.main ? ' k-td-main' : ''), 'data-label': c.label || '' }, cell));
    });
    if (o.actions) tr.appendChild(h('td', { class: 'k-td k-td-act' }, kButton({ variant: 'ghost', size: 'sm', icon: 'dots', title: o.actionsLabel, onclick: function (e) { e.stopPropagation(); o.actions(row, e.currentTarget); } })));
    if (o.onrow) {
      tr.tabIndex = 0;
      tr.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,label,select')) o.onrow(row); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === tr) o.onrow(row); });
    }
    body.appendChild(tr);
  });
  return h('div', { class: 'k-table-wrap' }, h('table', { class: 'k-table' }, h('thead', {}, head), body));
}

function kPager(o) {
  var nav = h('nav', { class: 'k-pager', 'aria-label': o.label || null });
  nav.appendChild(kLabel(o.range, 'k-pager-range'));
  var ctl = h('div', { class: 'k-pager-ctl' },
    kButton({ variant: 'secondary', size: 'sm', icon: 'prev', title: o.prevLabel, disabled: o.page <= 1, class: 'k-flip', onclick: function () { o.onpage(o.page - 1); } }),
    kLabel(o.pageText, 'k-pager-page'),
    kButton({ variant: 'secondary', size: 'sm', icon: 'next', title: o.nextLabel, disabled: o.page >= o.pages, class: 'k-flip', onclick: function () { o.onpage(o.page + 1); } }));
  nav.appendChild(ctl);
  return nav;
}

function kSkeleton(width, height) {
  return h('span', { class: 'k-skel', style: 'width:' + width + (height ? ';height:' + height : '') });
}

function kDialog(o) {
  return new Promise(function (resolve) {
    var done = false;
    var back = h('div', { class: 'k-scrim' });
    var ok = kButton({ variant: o.danger ? 'danger' : 'primary', label: o.ok, onclick: function () { close(true); } });
    var box = h('div', { class: 'k-dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'k-dialog-title' },
      h('div', { class: 'k-dialog-body' },
        h('h2', { class: 'k-dialog-title', id: 'k-dialog-title', text: o.title }),
        o.text ? h('p', { class: 'k-dialog-text', text: o.text }) : null,
        o.body || null),
      h('div', { class: 'k-dialog-foot' }, kButton({ variant: 'secondary', label: o.cancel, onclick: function () { close(false); } }), ok));
    var root = h('div', { class: 'k-layer', 'data-economy': 'dialog', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, back, h('div', { class: 'k-dialog-holder' }, box));
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } }
    function close(v) {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', esc, true);
      root.classList.add('k-leave');
      setTimeout(function () { root.remove(); }, kCalm() ? 0 : 160);
      resolve(v);
    }
    root.addEventListener('mousedown', function (e) { if (e.target === back || e.target.classList.contains('k-dialog-holder')) close(false); });
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(root);
    ok.focus();
  });
}

var kModalSeq = 0;

function kModal(o) {
  kModalSeq += 1;
  var tid = 'k-modal-t' + kModalSeq;
  var done = false;
  var back = h('div', { class: 'k-scrim' });
  var closeBtn = kButton({ variant: 'ghost', size: 'sm', icon: 'close', title: o.closeLabel || '', onclick: function () { close(); } });
  var body = h('div', { class: 'k-modal-body' }, o.body || null);
  var foot = o.foot ? h('div', { class: 'k-modal-foot' }, o.foot) : null;
  var box = h('div', { class: 'k-modal' + (o.wide ? ' k-modal--wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tid },
    h('div', { class: 'k-modal-head' },
      h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', id: tid, text: o.title }), o.desc ? h('p', { class: 'k-modal-desc', text: o.desc }) : null),
      closeBtn),
    body, foot);
  var root = h('div', { class: 'k-layer', 'data-economy': 'dialog', 'data-k-modal': o.id || '', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, back, h('div', { class: 'k-dialog-holder' }, box));
  var prev = document.activeElement;
  function esc(e) { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.k-pop-layer')) { e.preventDefault(); e.stopPropagation(); close(); } }
  function close() {
    if (done) return;
    done = true;
    document.removeEventListener('keydown', esc, true);
    root.classList.add('k-leave');
    setTimeout(function () { root.remove(); }, kCalm() ? 0 : 160);
    if (prev && prev.isConnected) { try { prev.focus({ preventScroll: true }); } catch (e) { prev = null; } }
    if (o.onclose) o.onclose();
  }
  root.addEventListener('mousedown', function (e) { if (e.target === back || e.target.classList.contains('k-dialog-holder')) close(); });
  document.addEventListener('keydown', esc, true);
  document.body.appendChild(root);
  var first = body.querySelector('input:not([type=hidden]), textarea, select, button');
  (first || closeBtn).focus({ preventScroll: true });
  return { close: close, root: root, body: body, box: box };
}

window.NakamaKit = {
  h: h, icon: kIcon, label: kLabel, button: kButton, input: kInput, textarea: kTextarea, select: kSelect, adoptSelect: kAdoptSelect, menu: kMenu, search: kSearch,
  field: kField, toggle: kSwitch, check: kCheck, seg: kSeg, tag: kTag, notice: kNotice, empty: kEmpty, card: kCard, toolbar: kToolbar,
  kpi: kKpi, table: kTable, pager: kPager, skeleton: kSkeleton, dialog: kDialog, modal: kModal,
  fmtNum: fmtNum, fmtDate: fmtDate, digits: localDigits, text: i18nText, toast: toast
};
