var KEY_RE = /^[a-z0-9][a-z0-9_.-]{0,63}$/;
var CURRENCY_KEY_RE = /^[a-z0-9_]{2,32}$/;
var TAXONOMY_KEY_RE = /^[a-z0-9][A-Za-z0-9_.-]{0,63}$/;
var CODE_RE = /^[A-Z0-9_-]{3,32}$/;
var refCache = {};

function refLabel(item) {
  if (!item) return '';
  var name = i18nText(item.name) || i18nText(item.title) || i18nText(item.question);
  return name || item.key || item.username || item.id || '';
}

function textInput(value, opts) {
  opts = opts || {};
  var el = h(opts.multiline ? 'textarea' : 'input', {
    class: INPUT_MD + (opts.mono ? ' font-mono text-sm' : '') + (opts.multiline ? ' k-textarea eco-textarea' : ''),
    type: opts.multiline ? null : 'text',
    dir: opts.ltr ? 'ltr' : 'auto',
    'data-ltr': opts.ltr ? '' : null,
    'data-ph-rtl': opts.ltr && /[\u0600-\u06FF]/.test(opts.placeholder || '') ? '' : null,
    rows: opts.multiline ? (opts.rows || 4) : null,
    inputmode: opts.inputmode,
    placeholder: opts.placeholder,
    autocomplete: 'off',
    spellcheck: opts.ltr ? 'false' : null,
    'aria-label': opts.label
  });
  el.value = value == null ? '' : value;
  if (opts.ltr) el.addEventListener('input', function () { latinize(el); });
  if (opts.oninput) el.addEventListener('input', function () { opts.oninput(el.value); });
  return el;
}

function latinize(el) {
  if (!/[۰-۹٠-٩]/.test(el.value)) return;
  var pos = el.selectionStart;
  el.value = el.value.replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); }).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  try { el.setSelectionRange(pos, pos); } catch (e) { return; }
}

function numberInput(value, opts) {
  var shown = value === null || value === undefined || value === '' ? '' : localDigits(String(value));
  var el = textInput(shown, { inputmode: opts.int ? 'numeric' : 'decimal', label: opts.label, placeholder: opts.placeholder, oninput: function () {
    var raw = toLatinDigits(el.value).replace(/,/g, '').trim();
    opts.oninput(raw);
  } });
  el.classList.add('tabular-nums');
  el.addEventListener('blur', function () {
    var raw = toLatinDigits(el.value).replace(/,/g, '').trim();
    if (raw !== '' && isFinite(Number(raw))) el.value = localDigits(raw);
  });
  return el;
}

function parseNumber(raw, int) {
  if (raw === null || raw === undefined || raw === '') return null;
  var s = toLatinDigits(String(raw)).replace(/,/g, '').trim();
  if (s === '') return null;
  if (int ? !/^-?\d+$/.test(s) : !/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

function selectInput(value, options, onchange, opts) {
  opts = opts || {};
  var sel = h('select', { class: SELECT_MD, 'aria-label': opts.label });
  if (opts.placeholder !== false) sel.appendChild(h('option', { value: '', text: opts.placeholder || t('choose') }));
  options.forEach(function (o) {
    var op = h('option', { value: o.value, text: o.label });
    if (String(o.value) === String(value == null ? '' : value)) op.selected = true;
    sel.appendChild(op);
  });
  sel.addEventListener('change', function () { onchange(sel.value); });
  return sel;
}

function refPicker(opts) {
  var call = opts.api || api;
  var value = opts.value == null ? '' : opts.value;
  var cacheKey = function (v) { return opts.resource + ':' + (opts.valueKey || 'id') + ':' + v; };
  var boxLabel = h('span', { class: 'k-ref-value' });
  var box = h('button', { type: 'button', class: SELECT_MD + ' k-ref-btn eco-start', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': opts.label });
  box.appendChild(boxLabel);
  var clearBtn = opts.required ? null : button({ variant: 'muted', size: 'icon', icon: 'close', title: t('remove'), class: 'eco-ref-clear k-ref-clear', onclick: function (e) { e.stopPropagation(); set('', null); } });
  var list = h('div', { class: 'k-ref-list', role: 'listbox' });
  var search = h('input', { class: INPUT_SM + ' k-ref-search', type: 'text', placeholder: t('search.short'), 'aria-label': t('search.short'), dir: 'auto', autocomplete: 'off', spellcheck: 'false' });
  var pop = h('div', { class: 'eco-pop k-pop k-pop--inline', hidden: true },
    h('label', { class: 'k-search k-ref-find' }, kIcon('search'), search), list);
  var wrap = h('div', { class: 'k-ref eco-ref' }, box, clearBtn, pop);
  var seq = 0;

  function paint(item) {
    clear(boxLabel);
    if (!value) {
      boxLabel.appendChild(kLabel(opts.placeholder || t('choose'), 'k-ref-ph'));
    } else if (item) {
      boxLabel.appendChild(kLabel(refLabel(item)));
      if (item.key && refLabel(item) !== item.key) boxLabel.appendChild(h('span', { class: 'k-mono k-ref-key', dir: 'ltr', text: item.key }));
    } else {
      boxLabel.appendChild(h('span', { class: 'k-mono k-ref-key', dir: 'ltr', text: value }));
    }
    if (clearBtn) clearBtn.hidden = !value;
  }

  function set(v, item) {
    value = v || '';
    if (item) refCache[cacheKey(value)] = item;
    paint(item || refCache[cacheKey(value)]);
    opts.onchange(value || null, item || null);
  }

  function load(q) {
    var my = ++seq;
    clear(list);
    for (var i = 0; i < 3; i++) list.appendChild(h('div', { class: 'k-ref-skel' }, bar(['60%', '40%', '50%'][i])));
    var filters = Array.isArray(opts.filter) ? opts.filter : [opts.filter || {}];
    Promise.all(filters.map(function (f) { return call('GET', '/' + opts.resource + qs(Object.assign({ q: q, page: 1, limit: 20 }, f))); })).then(function (all) {
      if (my !== seq) return;
      clear(list);
      var seen = {};
      var items = [];
      all.forEach(function (res) { ((res && res.items) || []).forEach(function (it) { var k = it[opts.valueKey || 'id']; if (!seen[k]) { seen[k] = 1; items.push(it); } }); });
      if (!items.length) list.appendChild(h('div', { class: 'k-ref-empty', text: !q && opts.emptyText ? opts.emptyText : t('no.results') }));
      items.forEach(function (it) {
        var v = it[opts.valueKey || 'id'];
        refCache[cacheKey(v)] = it;
        var row = h('button', { type: 'button', role: 'option', tabindex: '-1', 'aria-selected': String(v) === String(value) ? 'true' : 'false',
          class: 'k-opt k-ref-opt eco-start',
          onclick: function () { close(); set(v, it); box.focus(); } },
          kLabel(refLabel(it)),
          it.key && it.key !== refLabel(it) ? h('span', { class: 'k-mono k-ref-key', dir: 'ltr', text: it.key }) : null,
          h('i', { class: 'k-ic k-opt-check', html: kSvg('check') }));
        list.appendChild(row);
      });
    }, function (err) {
      if (my !== seq) return;
      clear(list);
      list.appendChild(h('div', { class: 'px-2 py-2 text-sm text-error-600 dark:text-error-400', text: errorText(err) }));
    });
  }

  function outside(e) { if (!wrap.contains(e.target)) close(); }
  function open() {
    pop.hidden = false;
    box.setAttribute('aria-expanded', 'true');
    search.value = '';
    load('');
    search.focus();
    document.addEventListener('mousedown', outside, true);
  }
  function close() {
    pop.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', outside, true);
  }
  function step(d) {
    var rows = Array.prototype.slice.call(list.querySelectorAll('.k-ref-opt'));
    if (!rows.length) return;
    var at = rows.findIndex(function (r) { return r.hasAttribute('data-active'); });
    rows.forEach(function (r) { r.removeAttribute('data-active'); });
    at = at < 0 ? (d > 0 ? 0 : rows.length - 1) : (at + d + rows.length) % rows.length;
    rows[at].setAttribute('data-active', '');
    rows[at].scrollIntoView({ block: 'nearest' });
  }
  pop.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
    else if (e.key === 'Enter') { var on = list.querySelector('.k-ref-opt[data-active]'); if (on) { e.preventDefault(); on.click(); } }
  });
  list.addEventListener('mousemove', function (e) {
    var r = e.target.closest('.k-ref-opt');
    if (!r || r.hasAttribute('data-active')) return;
    list.querySelectorAll('.k-ref-opt[data-active]').forEach(function (x) { x.removeAttribute('data-active'); });
    r.setAttribute('data-active', '');
  });
  box.addEventListener('click', function () { if (pop.hidden) open(); else close(); });
  search.addEventListener('input', debounce(function () { load(toLatinDigits(search.value).trim()); }, 250));
  wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); close(); box.focus(); } });

  wrap.select = function (item) { set(item[opts.valueKey || 'id'], item); };
  paint(refCache[cacheKey(value)]);
  if (value && !refCache[cacheKey(value)]) {
    var req = (opts.valueKey || 'id') === 'id'
      ? call('GET', '/' + opts.resource + '/' + encodeURIComponent(value))
      : call('GET', '/' + opts.resource + qs(Object.assign({ q: value, limit: 20 }, Array.isArray(opts.filter) ? {} : opts.filter || {}))).then(function (res) {
        return ((res && res.items) || []).filter(function (it) { return it[opts.valueKey] === value; })[0] || null;
      });
    req.then(function (item) { if (item) { refCache[cacheKey(value)] = item; paint(item); } }, function () { return null; });
  }
  return wrap;
}

function refMulti(opts) {
  var values = (opts.value || []).slice();
  var chips = h('div', { class: 'flex flex-wrap gap-1.5 mb-2' });
  function paint() {
    clear(chips);
    chips.hidden = !values.length;
    values.forEach(function (v) {
      var item = refCache[opts.resource + ':id:' + v];
      chips.appendChild(h('span', { class: 'eco-tag eco-tag--primary inline-flex items-center gap-1 leading-tight px-2 py-0.5 text-xs rounded-md' },
        h('span', { text: item ? refLabel(item) : v }),
        h('button', { type: 'button', class: 'eco-chip-x', 'aria-label': t('remove'), onclick: function () {
          values = values.filter(function (x) { return x !== v; });
          paint();
          opts.onchange(values.slice());
        } }, icon('close', 'h-3 w-3'))));
    });
  }
  var call = opts.api || api;
  var picker = refPicker({ resource: opts.resource, api: opts.api, emptyText: opts.emptyText, filter: opts.filter, label: opts.label, placeholder: opts.placeholder || t('choose'), value: '', onchange: function (v) {
    if (v && values.indexOf(v) === -1) {
      values.push(v);
      paint();
      opts.onchange(values.slice());
    }
    picker.querySelector('.eco-ref-clear') && picker.querySelector('.eco-ref-clear').click();
  } });
  function add(item) {
    refCache[opts.resource + ':id:' + item.id] = item;
    if (values.indexOf(item.id) !== -1) return;
    values.push(item.id);
    paint();
    opts.onchange(values.slice());
  }
  var missing = values.filter(function (v) { return !refCache[opts.resource + ':id:' + v]; });
  missing.forEach(function (v) {
    call('GET', '/' + opts.resource + '/' + encodeURIComponent(v)).then(function (it) {
      if (!it) return;
      refCache[opts.resource + ':id:' + v] = it;
      paint();
    }, function () { return null; });
  });
  paint();
  var out = h('div', {}, chips, opts.quick ? h('div', { class: 'eco-ref-row' }, picker, quickCreate({ resource: opts.resource, keyType: opts.quick, onCreated: add })) : picker);
  out.select = add;
  return out;
}

var FA_LATIN = { 'ا': 'a', 'آ': 'a', 'أ': 'a', 'إ': 'e', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k', 'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'v', 'ؤ': 'v', 'ه': 'h', 'ة': 'h', 'ی': 'i', 'ي': 'i', 'ئ': 'i', 'ى': 'i', 'ء': '' };

function slugKey(text, prefix) {
  var s = toLatinDigits(text).toLowerCase().split('').map(function (c) { return FA_LATIN[c] !== undefined ? FA_LATIN[c] : c; }).join('');
  if (s.normalize) s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).replace(/-+$/, '');
  return s || prefix + '-' + Date.now().toString(36).slice(-5);
}

function quickCreate(opts) {
  var title = t('qc.add.' + opts.resource);
  var btn = button({ variant: 'ghost', size: 'iconLg', icon: 'plus', title: title, class: 'eco-qc-btn border-secondary-300 dark:border-secondary-700' });
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('data-quick-create', opts.resource);
  var input = textInput('', { label: t('qc.name'), placeholder: t('qc.name.ph.' + opts.resource) });
  input.classList.add('text-sm');
  var hint = h('p', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mt-1' });
  var err = h('p', { class: 'eco-qc-err text-xs text-error-600 dark:text-error-400 mt-1', 'aria-live': 'assertive', hidden: true });
  var create = button({ variant: 'primary', size: 'sm', label: t('qc.create'), onclick: function () { submit(); } });
  create.setAttribute('data-qc-create', '');
  var cancel = button({ variant: 'ghost', size: 'sm', label: t('cancel'), onclick: function () { close(true); } });
  var pop = h('div', { class: 'eco-qc-pop bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-md shadow-lg p-3', role: 'dialog', 'aria-label': title, hidden: true },
    h('div', { class: 'text-sm font-medium text-secondary-800 dark:text-secondary-100 mb-2', text: title }),
    h('label', { class: 'x-label block x-input', style: INPUT_VARS }, input),
    hint, err,
    h('div', { class: 'flex justify-end gap-2 mt-3' }, cancel, create));
  var wrap = h('div', { class: 'eco-qc relative shrink-0' }, btn, pop);
  var busy = false;
  function showErr(msg) {
    err.textContent = msg || '';
    err.hidden = !msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function outside(e) { if (!wrap.contains(e.target)) close(false); }
  function open() {
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    input.value = '';
    hint.textContent = t('qc.hint', { type: keyTypeLabel(opts.resource, opts.keyType), lang: langName(LANGS.def) });
    input.setAttribute('dir', langDir(LANGS.def));
    showErr('');
    input.focus();
    document.addEventListener('mousedown', outside, true);
  }
  function close(refocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', outside, true);
    if (refocus) btn.focus();
  }
  function submit() {
    if (busy) return;
    var text = input.value.trim();
    if (!text) { showErr(t('qc.err.name')); input.focus(); return; }
    showErr('');
    busy = true;
    setBusy(create, true, t('saving'));
    attempt(slugKey(text, opts.keyType), 1, text);
  }
  function attempt(base, n, text) {
    var name = {};
    name[LANGS.def] = text;
    var key = n === 1 ? base : base + '-' + n;
    baseApi('POST', '/' + opts.resource, { keyType: opts.keyType, key: key, name: name, description: {}, iconUrl: '', metadata: {}, sort: 0 }).then(function (item) {
      busy = false;
      setBusy(create, false);
      close(true);
      opts.onCreated(item);
      toast('success', t('qc.created', { name: text }));
    }, function (e) {
      if (e.code === 'ALREADY_EXISTS' && n < 9) return attempt(base, n + 1, text);
      busy = false;
      setBusy(create, false);
      showErr(errorText(e));
      input.focus();
    });
  }
  btn.addEventListener('click', function () { if (pop.hidden) open(); else close(true); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  input.addEventListener('input', function () { if (!err.hidden) showErr(''); });
  wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { e.preventDefault(); e.stopPropagation(); close(true); } });
  return wrap;
}

function imageInput(value, onchange) {
  var url = value || '';
  var preview = h('div', { class: 'h-16 w-16 shrink-0 rounded-md border border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-800 flex items-center justify-center overflow-hidden text-secondary-400' });
  var urlInput = textInput(url, { ltr: true, label: t('f.uploadUrl'), placeholder: 'https://', oninput: function (v) { url = v.trim(); paint(); onchange(url || null); } });
  urlInput.classList.add('text-sm');
  var file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml', class: 'hidden' });
  var err = h('p', { class: 'text-xs text-error-600 dark:text-error-400 mt-1', hidden: true });
  var up = button({ variant: 'link', size: 'sm', icon: 'upload', label: t('upload'), onclick: function () { file.click(); } });
  function paint() {
    clear(preview);
    if (url) preview.appendChild(img(url));
    else preview.appendChild(icon('image', 'h-6 w-6'));
  }
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    err.hidden = true;
    var fd = new FormData();
    fd.append('file', f, f.name);
    setBusy(up, true, t('uploading'));
    api('POST', '/uploads', fd, true).then(function (res) {
      url = (res && res.url) || '';
      urlInput.value = url;
      paint();
      onchange(url || null);
    }, function (e) {
      err.textContent = e && e.status === 400 ? t('err.upload') : errorText(e);
      err.hidden = false;
    }).then(function () { setBusy(up, false); file.value = ''; });
  });
  paint();
  return h('div', {}, h('div', { class: 'flex items-center gap-3' }, preview, h('div', { class: 'flex-1 min-w-0 flex flex-col gap-1.5' }, urlInput, h('div', {}, up))), file, err);
}

function soundInput(value, onchange) {
  var url = value || '';
  var player = h('audio', { controls: true, preload: 'none', class: 'w-full max-w-xs', 'data-sound-preview': '' });
  var urlInput = textInput(url, { ltr: true, label: t('f.uploadUrl'), placeholder: 'https://', oninput: function (v) { url = v.trim(); paint(); onchange(url || null); } });
  urlInput.classList.add('text-sm');
  var file = h('input', { type: 'file', accept: 'audio/mpeg,audio/ogg,audio/wav,.mp3,.ogg,.wav', class: 'hidden' });
  var err = h('p', { class: 'text-xs text-error-600 dark:text-error-400 mt-1', hidden: true });
  var up = button({ variant: 'link', size: 'sm', icon: 'upload', label: t('upload'), onclick: function () { file.click(); } });
  function paint() {
    player.hidden = !url;
    if (url) player.setAttribute('src', url);
    else player.removeAttribute('src');
  }
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    err.hidden = true;
    if (!/^audio\//.test(f.type || '') && !/\.(mp3|ogg|wav)$/i.test(f.name || '')) {
      err.textContent = t('err.upload.sound');
      err.hidden = false;
      file.value = '';
      return;
    }
    var fd = new FormData();
    fd.append('file', f, f.name);
    setBusy(up, true, t('uploading'));
    api('POST', '/uploads', fd, true).then(function (res) {
      url = (res && res.url) || '';
      urlInput.value = url;
      paint();
      onchange(url || null);
    }, function (e) {
      err.textContent = e && e.status === 400 ? t('err.upload.sound') : errorText(e);
      err.hidden = false;
    }).then(function () { setBusy(up, false); file.value = ''; });
  });
  paint();
  return h('div', { class: 'flex flex-col gap-1.5' }, urlInput, h('div', { class: 'flex flex-wrap items-center gap-2' }, up, player), file, err);
}

function toLocalInput(v) {
  if (!v) return '';
  var d = new Date(v);
  if (isNaN(d.getTime())) return '';
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
}

function dateInput(value, onchange) {
  if (window.NakamaDate) return window.NakamaDate.input({ mode: 'datetime', value: value, inputClass: INPUT_MD, onchange: function (v) { onchange(v); } });
  var el = h('input', { type: 'datetime-local', class: INPUT_MD + ' tabular-nums', dir: 'ltr', 'data-ltr': '' });
  el.value = toLocalInput(value);
  var shown = h('p', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mt-1' });
  function paint() { shown.textContent = el.value ? fmtDate(new Date(el.value).toISOString()) : ''; shown.hidden = !el.value || lang() !== 'fa'; }
  el.addEventListener('input', function () {
    paint();
    onchange(el.value ? new Date(el.value).toISOString() : null);
  });
  paint();
  return h('div', {}, el, shown);
}

function trValue(v) {
  var out = {};
  if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { if (typeof v[k] === 'string') out[k] = v[k]; });
  else if (typeof v === 'string' && v) out[LANGS.def] = v;
  return out;
}

function trClean(v) {
  var out = {};
  Object.keys(v || {}).forEach(function (k) {
    if (LANGS.codes.indexOf(k) === -1) return;
    var s = String(v[k] == null ? '' : v[k]).trim();
    if (s) out[k] = s;
  });
  return out;
}

function trCheck(v, opts) {
  var c = trClean(v);
  var any = Object.keys(c).length > 0;
  if ((opts.required || any) && !c[LANGS.def]) return { code: 'DEFAULT_LANGUAGE_REQUIRED', lang: LANGS.def };
  if (opts.max) {
    for (var i = 0; i < LANGS.items.length; i++) {
      var code = LANGS.items[i].code;
      if (c[code] && Array.from(c[code]).length > opts.max) return { code: 'TEXT_TOO_LONG', lang: code };
    }
  }
  return null;
}

function trServerLang(err, v, opts) {
  if (!err) return LANGS.def;
  if (err.code === 'INVALID_LANGUAGE') {
    var m = /language\s+(\S+)/.exec(err.message || '');
    return m && LANGS.active.some(function (l) { return l.code === m[1]; }) ? m[1] : LANGS.def;
  }
  if (err.code === 'TEXT_TOO_LONG') {
    var hit = trCheck(v, { max: opts.max });
    if (hit && hit.code === 'TEXT_TOO_LONG') return hit.lang;
    var best = LANGS.def;
    var len = -1;
    Object.keys(v || {}).forEach(function (k) { var n = Array.from(String(v[k] || '')).length; if (n > len && LANGS.active.some(function (l) { return l.code === k; })) { len = n; best = k; } });
    return best;
  }
  return LANGS.def;
}

function translatedInput(value, opts) {
  opts = opts || {};
  var values = trValue(value);
  var langs = LANGS.active.slice();
  var current = langs.length ? langs[0].code : LANGS.def;
  var tabs = h('div', { class: 'eco-tr-tabs', role: 'tablist', 'aria-label': opts.label || null });
  var panels = h('div', { class: 'eco-tr-panels' });
  var parts = {};
  langs.forEach(function (l) {
    var code = l.code;
    var dir = langDir(code);
    var dot = h('span', { class: 'eco-tr-dot', 'aria-hidden': 'true' });
    var tab = h('button', { type: 'button', role: 'tab', class: 'eco-tr-tab', 'data-lang': code, 'aria-selected': 'false', title: langName(code),
      onclick: function () { select(code); } },
      h('span', { dir: dir, text: l.nativeName || code }),
      code === LANGS.def ? h('span', { class: 'eco-tr-def', text: t('tr.default') }) : null,
      dot);
    var label = (opts.label ? opts.label + ' - ' : '') + langName(code);
    var ctl;
    var onin = function (v) {
      values[code] = v;
      paintTab(code);
      tab.classList.remove('eco-tr-bad');
      if (opts.oninput) opts.oninput(Object.assign({}, values));
    };
    if (opts.rich) {
      ctl = richInput(values[code] || '', { ltr: dir === 'ltr', max: opts.max, label: label, oninput: onin });
    } else if (opts.markdown) {
      ctl = markdownInput(values[code] || '', { ltr: dir === 'ltr', rows: opts.rows, max: opts.max, label: label, oninput: onin });
      var ta = ctl.querySelector('textarea');
      if (ta) ta.setAttribute('dir', dir);
    } else {
      var input = textInput(values[code] || '', { multiline: !!opts.multiline, rows: opts.rows || 3, label: label, oninput: function (v) { onin(v); if (count) paintCount(); } });
      input.setAttribute('dir', dir);
      var count = opts.counter && opts.max ? h('span', { class: 'text-xs tabular-nums text-secondary-500' }) : null;
      var paintCount = function () {
        var n = Array.from(input.value).length;
        count.textContent = t('chars', { n: n, max: opts.max });
        count.classList.toggle('text-error-600', n > opts.max);
      };
      if (count) paintCount();
      ctl = count ? h('div', {}, input, h('div', { class: 'flex justify-end mt-1' }, count)) : input;
    }
    var panel = h('div', { role: 'tabpanel', 'data-lang': code, hidden: true }, ctl);
    parts[code] = { tab: tab, dot: dot, panel: panel, ctl: ctl };
    tabs.appendChild(tab);
    panels.appendChild(panel);
  });
  function paintTab(code) {
    var p = parts[code];
    if (!p) return;
    var empty = !String(values[code] || '').trim();
    p.dot.hidden = !empty;
    p.tab.classList.toggle('eco-tr-empty', empty);
    p.tab.setAttribute('aria-label', langName(code) + (code === LANGS.def ? ' (' + t('tr.default') + ')' : '') + (empty ? ' (' + t('tr.empty') + ')' : ''));
  }
  function select(code) {
    if (!parts[code]) return;
    current = code;
    Object.keys(parts).forEach(function (k) {
      parts[k].panel.hidden = k !== code;
      parts[k].tab.setAttribute('aria-selected', k === code ? 'true' : 'false');
      parts[k].tab.classList.toggle('eco-tr-on', k === code);
    });
  }
  Object.keys(parts).forEach(paintTab);
  select(current);
  var el = h('div', { class: 'eco-tr', 'data-translated': opts.name || '' }, tabs, panels);
  el.select = select;
  el.markLang = function (code) {
    Object.keys(parts).forEach(function (k) { parts[k].tab.classList.toggle('eco-tr-bad', k === code); });
    if (code && parts[code]) {
      select(code);
      var input = parts[code].panel.querySelector('input,textarea');
      if (input) setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 0);
    }
  };
  el.value = function () { return Object.assign({}, values); };
  el.current = function () { return current; };
  return el;
}

function mdEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&#34;').replace(/'/g, '&#39;');
}

function mdSafeUrl(u) {
  if (/[\s"'<>`]/.test(u)) return false;
  if (/^https?:\/\//i.test(u)) return true;
  return u.charAt(0) === '/' && u.charAt(1) !== '/' && u.charAt(1) !== '\\';
}

function mdLink(s, start) {
  var depth = 0;
  var i = start + 1;
  for (; i < s.length; i++) {
    if (s[i] === '[') depth++;
    else if (s[i] === ']') { if (depth === 0) break; depth--; }
  }
  if (i >= s.length - 1 || s[i + 1] !== '(') return null;
  var close = s.indexOf(')', i + 2);
  if (close < 0) return null;
  return { text: s.slice(start + 1, i), url: s.slice(i + 2, close).trim(), end: close + 1 };
}

function mdInline(s, links) {
  var out = '';
  var i = 0;
  while (i < s.length) {
    var m;
    if (s.slice(i, i + 2) === '![' && (m = mdLink(s, i + 1)) && mdSafeUrl(m.url)) {
      out += '<img src="' + mdEscape(m.url) + '" alt="' + mdEscape(m.text) + '">';
      i = m.end;
      continue;
    }
    if (s[i] === '[' && links && (m = mdLink(s, i)) && mdSafeUrl(m.url)) {
      out += '<a href="' + mdEscape(m.url) + '" rel="noopener noreferrer" target="_blank">' + mdInline(m.text, false) + '</a>';
      i = m.end;
      continue;
    }
    if (s.slice(i, i + 2) === '**') {
      var e2 = s.indexOf('**', i + 2);
      if (e2 > i + 2) { out += '<strong>' + mdInline(s.slice(i + 2, e2), links) + '</strong>'; i = e2 + 2; continue; }
    }
    if (s[i] === '*' && i + 1 < s.length && s[i + 1] !== ' ' && s[i + 1] !== '*') {
      var e1 = s.indexOf('*', i + 1);
      if (e1 > i + 1) { out += '<em>' + mdInline(s.slice(i + 1, e1), links) + '</em>'; i = e1 + 1; continue; }
    }
    var j = i + 1;
    while (j < s.length && s[j] !== '*' && s[j] !== '[' && s[j] !== '!') j++;
    out += mdEscape(s.slice(i, j));
    i = j;
  }
  return out;
}

function mdHtml(src) {
  var blocks = [];
  var cur = null;
  function flush() { if (cur && cur.lines.length) blocks.push(cur); cur = null; }
  String(src || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (line) {
    var tl = line.trim();
    if (!tl) { flush(); return; }
    if (/^### /.test(tl)) { flush(); blocks.push({ kind: 'h3', lines: [tl.slice(4).trim()] }); return; }
    if (/^## /.test(tl)) { flush(); blocks.push({ kind: 'h2', lines: [tl.slice(3).trim()] }); return; }
    var kind = /^[-*] /.test(tl) ? 'ul' : /^[0-9]{1,3}[.)] /.test(tl) ? 'ol' : 'p';
    if (!cur || cur.kind !== kind) { flush(); cur = { kind: kind, lines: [] }; }
    cur.lines.push(kind === 'ul' ? tl.slice(2).trim() : kind === 'ol' ? tl.replace(/^[0-9]{1,3}[.)] /, '').trim() : tl);
  });
  flush();
  return blocks.map(function (b) {
    if (b.kind === 'h2' || b.kind === 'h3') return '<' + b.kind + '>' + mdInline(b.lines[0], true) + '</' + b.kind + '>';
    if (b.kind === 'ul' || b.kind === 'ol') return '<' + b.kind + '>' + b.lines.map(function (l) { return '<li>' + mdInline(l, true) + '</li>'; }).join('') + '</' + b.kind + '>';
    return '<p>' + b.lines.map(function (l) { return mdInline(l, true); }).join('<br>') + '</p>';
  }).join('');
}

function mdPlain(s) {
  return String(s || '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^\s*(#{2,3}|[-*]|\d{1,3}[.)])\s+/gm, '').replace(/\*\*|\*/g, '').replace(/\s+/g, ' ').trim();
}

function mdPreview(src, ltr) {
  var box = h('div', { class: 'eco-md text-sm text-secondary-800 dark:text-secondary-200', dir: ltr ? 'ltr' : 'rtl' });
  var html = mdHtml(src);
  if (html) box.innerHTML = html;
  else box.appendChild(h('p', { class: 'text-secondary-400', text: t('md.empty') }));
  return box;
}

function markdownInput(value, opts) {
  var text = value == null ? '' : String(value);
  var ta = textInput(text, { multiline: true, rows: opts.rows || 6, ltr: opts.ltr, label: opts.label, oninput: function (v) { text = v; opts.oninput(v); if (counter) paintCount(); } });
  var preview = h('div', { class: 'eco-md-box border border-secondary-200 dark:border-secondary-700 rounded-md px-3 py-2 bg-secondary-50 dark:bg-secondary-900', hidden: true });
  var counter = opts.max ? h('span', { class: 'text-xs tabular-nums text-secondary-500' }) : null;
  function paintCount() {
    var n = Array.from(text).length;
    counter.textContent = t('chars', { n: n, max: opts.max });
    counter.classList.toggle('text-error-600', n > opts.max);
  }
  var seg = segmented([{ value: 'write', label: t('md.write') }, { value: 'preview', label: t('md.preview') }], 'write', function (v) {
    ta.hidden = v === 'preview';
    preview.hidden = v !== 'preview';
    if (v === 'preview') clear(preview).appendChild(mdPreview(text, opts.ltr));
  }, t('md.mode'));
  if (counter) paintCount();
  return h('div', { class: 'eco-md-input' },
    h('div', { class: 'flex items-center justify-between gap-2 mb-2' }, seg, counter),
    ta, preview,
    h('div', { class: 'flex flex-wrap items-center gap-1 text-xs text-secondary-500 dark:text-secondary-400 mt-1' },
      h('span', { text: t('md.hint') }),
      ['**bold**', '*italic*', '[text](https://…)', '## heading', '- list', '![](https://…)'].map(function (s) { return h('code', { class: 'eco-md-token', dir: 'ltr', text: s }); })));
}

var RT_TOOLS = [
  ['undo', '↶', function (c) { return c.undo(); }, null],
  ['redo', '↷', function (c) { return c.redo(); }, null],
  '|',
  ['bold', 'B', function (c) { return c.toggleBold(); }, 'bold'],
  ['italic', 'I', function (c) { return c.toggleItalic(); }, 'italic'],
  ['underline', 'U', function (c) { return c.toggleUnderline(); }, 'underline'],
  ['strike', 'S', function (c) { return c.toggleStrike(); }, 'strike'],
  '|',
  ['paragraph', '¶', function (c) { return c.setParagraph(); }, 'paragraph'],
  ['h2', 'H2', function (c) { return c.toggleHeading({ level: 2 }); }, ['heading', { level: 2 }]],
  ['h3', 'H3', function (c) { return c.toggleHeading({ level: 3 }); }, ['heading', { level: 3 }]],
  '|',
  ['bulletList', '•', function (c) { return c.toggleBulletList(); }, 'bulletList'],
  ['orderedList', '1.', function (c) { return c.toggleOrderedList(); }, 'orderedList'],
  ['taskList', '☑', function (c) { return c.toggleTaskList(); }, 'taskList'],
  ['link', '🔗', null, 'link'],
  '|',
  ['alignRight', '⇥', function (c) { return c.setTextAlign('right'); }, [{ textAlign: 'right' }]],
  ['alignCenter', '↔', function (c) { return c.setTextAlign('center'); }, [{ textAlign: 'center' }]],
  ['alignLeft', '⇤', function (c) { return c.setTextAlign('left'); }, [{ textAlign: 'left' }]],
  ['alignJustify', '≡', function (c) { return c.setTextAlign('justify'); }, [{ textAlign: 'justify' }]],
  '|',
  ['table', '▦', function (c) { return c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }); }, null],
  ['rowAfter', '+≡', function (c) { return c.addRowAfter(); }, null, true],
  ['colAfter', '+‖', function (c) { return c.addColumnAfter(); }, null, true],
  ['rowDelete', '−≡', function (c) { return c.deleteRow(); }, null, true],
  ['colDelete', '−‖', function (c) { return c.deleteColumn(); }, null, true],
  ['headerRow', 'TH', function (c) { return c.toggleHeaderRow(); }, null, true],
  ['tableDelete', '✕▦', function (c) { return c.deleteTable(); }, null, true]
];

function richEmpty(html) {
  var s = String(html || '').trim();
  return !s || s === '<p></p>';
}

function richInput(value, opts) {
  var TT = window.NakamaTiptap;
  if (!TT) return markdownInput(value, opts);
  var dir = opts.ltr ? 'ltr' : 'rtl';
  var host = h('div', { class: 'eco-rt-host', dir: dir });
  var bar = h('div', { class: 'eco-rt-bar', role: 'toolbar', 'aria-label': t('rt.toolbar') });
  var linkBox = h('div', { class: 'eco-rt-link', hidden: true });
  var linkInput = h('input', { type: 'url', dir: 'ltr', class: 'eco-rt-link-input', placeholder: 'https://…', 'aria-label': t('rt.link.url') });
  var counter = opts.max ? h('span', { class: 'text-xs tabular-nums text-secondary-500' }) : null;
  var buttons = [];
  var editor;
  RT_TOOLS.forEach(function (tool) {
    if (tool === '|') { bar.appendChild(h('span', { class: 'eco-rt-sep', 'aria-hidden': 'true' })); return; }
    var b = h('button', { type: 'button', class: 'eco-rt-btn', 'data-rt': tool[0], title: t('rt.' + tool[0]), 'aria-label': t('rt.' + tool[0]), text: tool[1],
      onmousedown: function (e) { e.preventDefault(); },
      onclick: function () {
        if (!editor) return;
        if (tool[0] === 'link') { toggleLink(); return; }
        tool[2](editor.chain().focus()).run();
      } });
    buttons.push({ el: b, tool: tool });
    bar.appendChild(b);
  });
  function paint() {
    if (!editor) return;
    var inTable = editor.isActive('table');
    buttons.forEach(function (x) {
      var mark = x.tool[3];
      var on = false;
      if (typeof mark === 'string') on = editor.isActive(mark);
      else if (mark && typeof mark[0] === 'string') on = editor.isActive(mark[0], mark[1]);
      else if (mark) on = editor.isActive(mark[0]);
      x.el.classList.toggle('eco-rt-on', on);
      x.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (x.tool[4]) x.el.hidden = !inTable;
      if (x.tool[0] === 'undo') x.el.disabled = !editor.can().undo();
      if (x.tool[0] === 'redo') x.el.disabled = !editor.can().redo();
    });
  }
  function toggleLink() {
    if (!linkBox.hidden) { linkBox.hidden = true; return; }
    linkInput.value = editor.getAttributes('link').href || '';
    linkBox.hidden = false;
    linkInput.focus();
  }
  function applyLink() {
    var url = linkInput.value.trim();
    var chain = editor.chain().focus().extendMarkRange('link');
    if (!url) chain.unsetLink().run();
    else if (/^(https?:\/\/|mailto:|tel:|\/)[^\s"'<>`]+$/i.test(url)) chain.setLink({ href: url }).run();
    else { linkInput.classList.add('eco-invalid'); return; }
    linkInput.classList.remove('eco-invalid');
    linkBox.hidden = true;
  }
  linkInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); linkBox.hidden = true; } });
  linkBox.appendChild(linkInput);
  linkBox.appendChild(button({ variant: 'primary', size: 'sm', label: t('rt.link.apply'), onclick: applyLink }));
  linkBox.appendChild(button({ variant: 'ghost', size: 'sm', label: t('rt.link.remove'), onclick: function () { linkInput.value = ''; applyLink(); } }));
  function paintCount(html) {
    if (!counter) return;
    var n = Array.from(html).length;
    counter.textContent = t('chars', { n: n, max: opts.max });
    counter.classList.toggle('text-error-600', n > opts.max);
  }
  var initial = value == null ? '' : String(value);
  setTimeout(function () {
    editor = TT.create({ element: host, content: initial, dir: dir, label: opts.label, placeholder: t('rt.placeholder'),
      onUpdate: function () {
        var html = editor.isEmpty ? '' : editor.getHTML();
        paintCount(html);
        opts.oninput(richEmpty(html) ? '' : html);
      } });
    editor.on('selectionUpdate', paint);
    editor.on('transaction', paint);
    wrap.editor = editor;
    paint();
  }, 0);
  paintCount(initial);
  var wrap = h('div', { class: 'eco-rt', 'data-rich': '' },
    h('div', { class: 'eco-rt-top' }, bar, counter), linkBox, host);
  return wrap;
}

var GOTO_SCREENS = ['home', 'play', 'shop', 'gift', 'payments', 'news', 'faq', 'inbox'];

function actionsEditor(value, onchange) {
  var rows = (value || []).map(function (r) { return { type: r.type || 'url', value: r.value || '', label: trValue(r.label) }; });
  var listEl = h('div', { class: 'flex flex-col gap-2' });
  var errors = [];
  var listId = 'eco-goto-' + Math.random().toString(36).slice(2, 8);
  var datalist = h('datalist', { id: listId }, GOTO_SCREENS.map(function (s) { return h('option', { value: s }); }));
  function emit() { onchange(rows.map(function (r) { return { type: r.type, value: r.value, label: Object.assign({}, r.label) }; })); }
  var add = button({ variant: 'link', size: 'sm', icon: 'plus', label: t('act.add'), onclick: function () {
    rows.push({ type: 'url', value: '', label: {} });
    render();
    emit();
  } });
  function render() {
    clear(listEl);
    errors = [];
    add.hidden = rows.length >= 5;
    if (!rows.length) listEl.appendChild(h('div', { class: 'text-sm text-secondary-500 dark:text-secondary-400 border border-dashed border-secondary-300 dark:border-secondary-700 rounded-md px-3 py-4 text-center', text: t('act.empty') }));
    rows.forEach(function (row, idx) {
      var cell = function (labelKey, ctl) {
        return h('div', { class: 'min-w-0' }, h('div', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mb-1', text: t(labelKey) }), ctl);
      };
      var typeSel = selectInput(row.type, [{ value: 'url', label: t('act.url') }, { value: 'goto', label: t('act.goto') }], function (v) { row.type = v; render(); emit(); }, { placeholder: false, label: t('act.type') });
      var val = textInput(row.value, { ltr: true, mono: true, label: t('act.value'), placeholder: row.type === 'url' ? 'https://' : 'shop', oninput: function (v) { row.value = v.trim(); emit(); } });
      if (row.type === 'goto') val.setAttribute('list', listId);
      var label = translatedInput(row.label, { label: t('act.label'), oninput: function (v) { row.label = v; emit(); } });
      var err = h('p', { class: 'text-xs text-error-600 dark:text-error-400 eco-items-err', hidden: true });
      errors.push({ row: row, el: err, label: label });
      listEl.appendChild(h('div', { class: 'border border-secondary-200 dark:border-secondary-700 rounded-md p-3', 'data-action-row': '' },
        h('div', { class: 'eco-actions-row' },
          cell('act.type', typeSel),
          cell('act.value', val),
          h('div', { class: 'min-w-0 eco-actions-label' }, h('div', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mb-1', text: t('act.label') }), label),
          h('div', { class: 'eco-items-remove' }, button({ variant: 'danger', size: 'iconLg', icon: 'trash', title: t('remove'), onclick: function () { rows.splice(idx, 1); render(); emit(); } }))),
        h('p', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mt-1.5', text: t(row.type === 'url' ? 'act.url.hint' : 'act.goto.hint') }),
        err));
    });
  }
  render();
  var el = h('div', {}, listEl, datalist, h('div', { class: 'mt-2' }, add));
  function show(e, msg, code) {
    e.el.textContent = msg;
    e.el.hidden = !msg;
    e.el.parentElement.classList.toggle('eco-row-invalid', !!msg);
    e.label.markLang(code || null);
  }
  el.validate = function () {
    var bad = false;
    errors.forEach(function (e) {
      var r = e.row;
      var msg = '';
      var hit = trCheck(r.label, { required: true, max: 64 });
      if (hit) msg = t('act.label') + ': ' + t('code.' + hit.code, { lang: langName(hit.lang) });
      else if (!r.value) msg = t('act.value') + ': ' + t('err.required');
      else if (r.type === 'url' && !/^https?:\/\/\S+$/i.test(r.value)) msg = t('code.INVALID_ACTION');
      show(e, msg, hit ? hit.lang : null);
      if (msg) bad = true;
    });
    return bad ? t('err.form') : null;
  };
  el.showServerError = function (err) {
    if (!err || !/label$/.test(String(err.field || ''))) return false;
    var target = errors.filter(function (e) { return trCheck(e.row.label, { required: true, max: 64 }); })[0] || errors[0];
    if (!target) return false;
    var code = trServerLang(err, target.row.label, { max: 64 });
    show(target, t('act.label') + ': ' + errorText(err, code), code);
    target.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return true;
  };
  return el;
}

var ITEM_ACTIONS = { currency: ['add', 'random'], meta: ['add', 'set'], storage: ['give'], item: ['give'], achievement: ['give'], tag: ['give', 'set'], booster: ['give', 'set'], chest: ['open'] };

function itemsEditor(value, onchange) {
  var rows = (value || []).map(function (r) { return Object.assign({}, r); });
  var listEl = h('div', { class: 'flex flex-col gap-2' });
  var errors = [];
  function emit() { onchange(rows.map(function (r) { return Object.assign({}, r); })); }
  function render() {
    clear(listEl);
    errors = [];
    if (!rows.length) listEl.appendChild(h('div', { class: 'text-sm text-secondary-500 dark:text-secondary-400 border border-dashed border-secondary-300 dark:border-secondary-700 rounded-md px-3 py-4 text-center', text: t('f.items.empty') }));
    rows.forEach(function (row, idx) {
      var typeSel = selectInput(row.type, ['currency', 'meta', 'item', 'achievement', 'tag', 'booster', 'chest', 'storage'].map(function (k) { return { value: k, label: t('item.' + k) }; }), function (v) {
        row.type = v;
        row.key = '';
        row.action = (ITEM_ACTIONS[v] || ['add'])[0];
        row.value = v === 'storage' ? {} : v === 'booster' ? { multiplier: 2, minutes: 60 } : v === 'item' || v === 'achievement' || v === 'chest' ? 1 : v === 'tag' ? 30 : 0;
        render();
        emit();
      }, { placeholder: false, label: t('f.item.type') });
      var keyCtl;
      if (row.type === 'storage') {
        keyCtl = textInput(row.key, { ltr: true, mono: true, label: t('f.item.key'), oninput: function (v) { row.key = v.trim(); emit(); } });
      } else if (row.type === 'item') {
        keyCtl = refPicker({ resource: 'items', valueKey: 'key', value: row.key, required: true, label: t('f.item.key'), onchange: function (v) { row.key = v || ''; emit(); } });
        keyCtl.setAttribute('data-item-picker', '');
      } else if (row.type === 'achievement') {
        keyCtl = refPicker({ resource: 'achievements', valueKey: 'key', value: row.key, required: true, label: t('f.item.key'), onchange: function (v) { row.key = v || ''; emit(); } });
        keyCtl.setAttribute('data-achievement-picker', '');
      } else if (row.type === 'chest') {
        keyCtl = refPicker({ resource: 'chance-games', valueKey: 'key', value: row.key, required: true, label: t('f.item.key'), onchange: function (v) { row.key = v || ''; emit(); } });
        keyCtl.setAttribute('data-chest-picker', '');
      } else if (row.type === 'tag') {
        keyCtl = refPicker({ resource: 'tags', api: baseApi, filter: { keyType: 'user' }, valueKey: 'key', value: row.key, required: true, label: t('f.item.key'), onchange: function (v) { row.key = v || ''; emit(); } });
        keyCtl.setAttribute('data-tag-picker', '');
      } else {
        keyCtl = refPicker({ resource: row.type === 'meta' || row.type === 'booster' ? 'metas' : 'currencies', valueKey: 'key', value: row.key, required: true, label: t('f.item.key'), onchange: function (v) { row.key = v || ''; emit(); } });
      }
      var actSel = selectInput(row.action, (ITEM_ACTIONS[row.type] || ['add']).map(function (k) { return { value: k, label: t((row.type === 'tag' || row.type === 'booster' ? 'action.tag.' : 'action.') + k) }; }), function (v) {
        row.action = v;
        if (row.type === 'currency') { row.value = v === 'random' ? { min: 1, max: 10 } : 0; render(); }
        emit();
      }, { placeholder: false, label: t('f.item.action') });
      var valCtl;
      if (row.type === 'item' || row.type === 'achievement') {
        valCtl = h('div', { class: 'text-sm text-secondary-600 dark:text-secondary-300 py-2', text: t('item.' + row.type + '.once') });
      } else if (row.type === 'storage') {
        valCtl = textInput(row.value == null ? '{}' : JSON.stringify(row.value), { ltr: true, mono: true, label: t('f.item.value'), oninput: function (v) {
          try { row.value = JSON.parse(v); row._bad = false; } catch (e) { row._bad = true; }
          emit();
        } });
      } else if (row.type === 'booster') {
        var bv = row.value && typeof row.value === 'object' ? row.value : { multiplier: 2, minutes: 60 };
        row.value = bv;
        valCtl = h('div', { class: 'flex flex-col gap-1', 'data-booster-value': '' },
          numberInput(bv.multiplier, { int: false, label: t('item.booster.multiplier'), oninput: function (v) { bv.multiplier = parseNumber(v, false); emit(); } }),
          numberInput(bv.minutes, { int: true, label: t('item.booster.minutes'), oninput: function (v) { bv.minutes = parseNumber(v, true); emit(); } }),
          h('span', { class: 'text-xs text-secondary-500 dark:text-secondary-400', text: t('item.booster.hint') }));
      } else if (row.type === 'currency' && row.action === 'random') {
        var rv = row.value && typeof row.value === 'object' ? row.value : { min: 1, max: 10 };
        row.value = rv;
        valCtl = h('div', { class: 'flex flex-col gap-1', 'data-random-value': '' },
          numberInput(rv.min, { int: true, label: t('item.random.min'), oninput: function (v) { rv.min = parseNumber(v, true); emit(); } }),
          numberInput(rv.max, { int: true, label: t('item.random.max'), oninput: function (v) { rv.max = parseNumber(v, true); emit(); } }),
          h('span', { class: 'text-xs text-secondary-500 dark:text-secondary-400', text: t('item.random.hint') }));
      } else if (row.type === 'chest') {
        valCtl = h('div', { class: 'flex flex-col gap-1', 'data-chest-value': '' }, numberInput(row.value, { int: true, label: t('item.chest.times'), oninput: function (v) { row.value = parseNumber(v, true); emit(); } }),
          h('span', { class: 'text-xs text-secondary-500 dark:text-secondary-400', text: t('item.chest.hint') }));
      } else if (row.type === 'tag') {
        valCtl = h('div', { class: 'flex flex-col gap-1' }, numberInput(row.value, { int: false, label: t('item.tag.days'), oninput: function (v) { row._raw = v; row.value = parseNumber(v, false); emit(); } }),
          h('span', { class: 'text-xs text-secondary-500 dark:text-secondary-400', 'data-tag-days-hint': '', text: t('item.tag.days.hint') }));
      } else {
        valCtl = numberInput(row.value, { int: row.type === 'currency', label: t('f.item.value'), oninput: function (v) { row._raw = v; row.value = parseNumber(v, row.type === 'currency'); emit(); } });
      }
      var err = h('p', { class: 'text-xs text-error-600 dark:text-error-400 eco-items-err', hidden: true });
      errors.push({ row: row, el: err });
      var cell = function (labelKey, ctl) {
        return h('div', { class: 'min-w-0' }, h('div', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mb-1', text: t(labelKey) }), ctl);
      };
      listEl.appendChild(h('div', { class: 'border border-secondary-200 dark:border-secondary-700 rounded-md p-3' },
        h('div', { class: 'eco-items-row' },
          cell('f.item.type', typeSel),
          cell('f.item.key', keyCtl),
          cell('f.item.action', actSel),
          cell('f.item.value', valCtl),
          h('div', { class: 'eco-items-remove' }, button({ variant: 'danger', size: 'iconLg', icon: 'trash', title: t('remove'), onclick: function () { rows.splice(idx, 1); render(); emit(); } }))),
        err));
    });
  }
  var add = button({ variant: 'link', size: 'sm', icon: 'plus', label: t('add.row'), onclick: function () {
    rows.push({ type: 'currency', key: '', action: 'add', value: 0 });
    render();
    emit();
  } });
  render();
  var el = h('div', {}, listEl, h('div', { class: 'mt-2' }, add));
  el.validate = function () {
    var bad = false;
    errors.forEach(function (e) {
      var r = e.row;
      var msg = '';
      if (!r.key) msg = t('f.item.key') + ': ' + t('err.required');
      else if (r.type === 'storage' && (r._bad || r.value === null || typeof r.value !== 'object')) msg = t('err.json');
      else if (r.type === 'booster' && (!r.value || !(Number(r.value.multiplier) >= 1.01 && Number(r.value.multiplier) <= 100) || !(Number(r.value.minutes) >= 1 && Number(r.value.minutes) <= 525600))) msg = t('item.booster.range');
      else if (r.type === 'currency' && r.action === 'random' && (!r.value || !(Number(r.value.min) >= 0) || !(Number(r.value.max) >= Number(r.value.min)) || !(Number(r.value.max) > 0))) msg = t('item.random.range');
      else if (r.type === 'chest' && !(Number(r.value) >= 1 && Number(r.value) <= 20)) msg = t('item.chest.range');
      else if (r.type !== 'storage' && r.type !== 'item' && r.type !== 'achievement' && r.type !== 'booster' && !(r.type === 'currency' && r.action === 'random') && (r.value === null || r.value === undefined || isNaN(r.value))) msg = t('f.item.value') + ': ' + t('err.number');
      else if (r.type === 'tag' && (Number(r.value) < 0 || Number(r.value) > 36500)) msg = t('item.tag.days') + ': ' + t('item.tag.days.range');
      e.el.textContent = msg;
      e.el.hidden = !msg;
      e.el.parentElement.classList.toggle('eco-row-invalid', !!msg);
      if (msg) bad = true;
    });
    return bad ? t('err.form') : null;
  };
  return el;
}

function buildForm(fields, values, ctx) {
  var root = h('div', {});
  var entries = [];

  function addField(f, parent) {
    if (f.type === 'row') {
      var row = h('div', { class: 'eco-form-row' });
      f.fields.forEach(function (sub) { addField(sub, row); });
      var entryRow = { def: f, el: row, row: true };
      entries.push(entryRow);
      parent.appendChild(row);
      return;
    }
    if (f.type === 'heading') {
      var hd = h('div', { class: 'text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3 mt-1 pt-4 border-t border-secondary-200 dark:border-secondary-700', 'data-form-heading': f.label, text: t(f.label) });
      entries.push({ def: f, el: hd, row: true });
      parent.appendChild(hd);
      return;
    }
    var cur = getPath(values, f.name);
    var change = function (v) {
      setPath(values, f.name, v);
      if (entry.wrap.setError) entry.wrap.setError('');
      refresh();
    };
    var label = f.label ? t(f.label) : '';
    var control;
    var t2 = f.type || 'text';
    if (t2 === 'text' || t2 === 'key' || t2 === 'textarea' || t2 === 'code') {
      control = textInput(cur, { ltr: t2 === 'key' || t2 === 'code' || f.ltr, mono: t2 === 'key' || t2 === 'code', multiline: t2 === 'textarea', label: label, oninput: function (v) {
        if (t2 === 'key') v = v.trim();
        if (t2 === 'code') v = v.trim().toUpperCase();
        change(v);
      } });
      if (t2 === 'code') control.classList.add('uppercase');
      if (f.lockOnEdit && values.id) {
        control.readOnly = true;
        control.classList.add('eco-readonly');
      }
    } else if (t2 === 'json') {
      control = textInput(cur == null ? '' : JSON.stringify(cur, null, 2), { ltr: true, mono: true, multiline: true, rows: 5, label: label, oninput: function (v) {
        entry.raw = v;
        setPath(values, f.name, v);
        if (entry.wrap.setError) entry.wrap.setError('');
      } });
      entry = { raw: cur == null ? '' : JSON.stringify(cur) };
    } else if (t2 === 'number') {
      control = numberInput(cur, { int: f.int !== false, label: label, oninput: function (v) { change(v === '' ? null : v); } });
    } else if (t2 === 'bool') {
      control = toggle(cur, f.inline ? label : null, function (v) { change(v); });
    } else if (t2 === 'select') {
      control = selectInput(cur, f.options(), function (v) { change(f.noPlaceholder ? v : v || null); }, { label: label, placeholder: f.required || f.noPlaceholder ? false : t('none') });
      if (f.lockOnEdit && values.id) { var sel = control.matches && control.matches('select') ? control : control.querySelector && control.querySelector('select'); if (sel) sel.disabled = true; }
      if (f.required && (cur == null || cur === '')) { setPath(values, f.name, f.options()[0].value); }
    } else if (t2 === 'multi') {
      var set = (cur || []).slice();
      control = h('div', { class: 'k-choices eco-choices' });
      f.options().forEach(function (o) {
        control.appendChild(checkbox(set.indexOf(o.value) !== -1, o.label, function (on) {
          set = set.filter(function (x) { return x !== o.value; });
          if (on) set.push(o.value);
          var order = f.options().map(function (x) { return x.value; });
          set.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
          change(set.slice());
        }));
      });
    } else if (t2 === 'i18n') {
      control = translatedInput(cur, { name: f.name, label: label, multiline: f.multiline, markdown: f.markdown, rich: f.rich, counter: f.counter, rows: f.rows, max: f.max, oninput: function (v) {
        setPath(values, f.name, v);
        if (entry.wrap.setError) entry.wrap.setError('');
        control.markLang(null);
        if (ctx && ctx.onchange) ctx.onchange(values);
      } });
    } else if (t2 === 'ref') {
      control = refPicker({ resource: f.resource, api: f.api, valueKey: f.valueKey, filter: f.filter, value: cur, required: f.required, label: label, onchange: function (v) { change(v); } });
      if (f.quick) {
        var single = control;
        control = h('div', { class: 'eco-ref-row' }, single, quickCreate({ resource: f.resource, keyType: f.quick, onCreated: function (item) { single.select(item); } }));
      }
    } else if (t2 === 'refMulti') {
      control = refMulti({ resource: f.resource, api: f.api, filter: f.filter, value: cur, label: label, quick: f.quick, onchange: function (v) { change(v); } });
    } else if (t2 === 'image') {
      control = imageInput(cur, function (v) { change(v); });
    } else if (t2 === 'sound') {
      control = soundInput(cur, function (v) { change(v); });
    } else if (t2 === 'datetime') {
      control = dateInput(cur, function (v) { change(v); });
    } else if (t2 === 'items') {
      control = itemsEditor(cur, function (v) { setPath(values, f.name, v); if (entry.wrap.setError) entry.wrap.setError(''); });
    } else if (t2 === 'markdown') {
      control = markdownInput(cur, { ltr: f.ltr, rows: f.rows, max: f.max, label: label, oninput: function (v) { change(v); } });
    } else if (t2 === 'actions') {
      control = actionsEditor(cur, function (v) { setPath(values, f.name, v); if (entry.wrap.setError) entry.wrap.setError(''); });
    } else if (t2 === 'rows') {
      control = rowsEditor(cur, f, function (v) { setPath(values, f.name, v); if (entry.wrap.setError) entry.wrap.setError(''); if (f.refresh) refresh(); });
    } else if (t2 === 'links') {
      control = storeLinksEditor(cur, function (v) { setPath(values, f.name, v); if (entry.wrap.setError) entry.wrap.setError(''); });
    } else if (t2 === 'static') {
      control = h('div', { class: 'py-2 text-secondary-700 dark:text-secondary-200' }, f.render(values));
    } else if (t2 === 'custom') {
      control = f.build(cur, function (v) { change(v); }, values);
    }
    var entry = entry || {};
    entry.def = f;
    entry.control = control;
    if (t2 === 'bool' && f.inline) {
      var boolErr = h('p', { class: 'text-xs text-error-600 dark:text-error-400 mt-1', role: 'alert', hidden: true });
      entry.wrap = h('div', { class: 'mb-5 eco-field' }, control,
        f.hint ? h('p', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mt-1', text: t(f.hint) }) : null, boolErr);
      entry.wrap.setError = function (msg) {
        boolErr.textContent = msg || '';
        boolErr.hidden = !msg;
        entry.wrap.classList.toggle('eco-invalid', !!msg);
      };
    } else {
      var hintKey = f.lockOnEdit && values.id ? 'f.key.locked' : f.hint;
      entry.wrap = field(label, control, hintKey ? t(hintKey) : null, { optional: f.optional });
    }
    entries.push(entry);
    parent.appendChild(entry.wrap);
  }

  function refresh() {
    entries.forEach(function (e) {
      if (e.def.live && e.control) append(clear(e.control), e.def.render(values));
      if (e.def.sync && e.control && e.control.sync) e.control.sync(values);
      var visible = !e.def.when || e.def.when(values);
      var el = e.row ? e.el : e.wrap;
      el.hidden = !visible;
      if (!visible && !e.hidden && !e.row && e.wrap && e.wrap.setError) e.wrap.setError(null);
      e.hidden = !visible;
    });
    if (ctx && ctx.onchange) ctx.onchange(values);
  }

  function validate() {
    var first = null;
    var errs = 0;
    entries.forEach(function (e) {
      if (e.row || e.hidden) return;
      var f = e.def;
      var v = getPath(values, f.name);
      var msg = null;
      var t2 = f.type || 'text';
      if (t2 === 'json') {
        var raw = typeof v === 'string' ? v : (v == null ? '' : JSON.stringify(v));
        if (raw.trim() === '') setPath(values, f.name, f.empty !== undefined ? f.empty : {});
        else { try { setPath(values, f.name, JSON.parse(raw)); } catch (x) { msg = t('err.json'); } }
      } else if (t2 === 'number') {
        var n = parseNumber(v, f.int !== false);
        if (n === null) { if (f.required) msg = t('err.required'); setPath(values, f.name, null); }
        else if (isNaN(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) msg = t('err.number');
        else setPath(values, f.name, n);
      } else if (t2 === 'items' || t2 === 'actions' || t2 === 'links' || t2 === 'rows') {
        msg = e.control.validate();
      } else if (t2 === 'custom' && e.control.validate) {
        msg = e.control.validate();
      } else if (t2 === 'i18n') {
        var hit = trCheck(v, f);
        e.control.markLang(hit ? hit.lang : null);
        if (hit) msg = t('code.' + hit.code, { lang: langName(hit.lang) });
      } else if (f.required && (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length))) {
        msg = t('err.required');
      } else if (t2 === 'key' && v && !(f.keyRe || KEY_RE).test(v)) {
        msg = t(f.keyErr || (f.keyRe ? 'err.key' : 'err.key.general'));
      } else if (t2 === 'code' && v && !CODE_RE.test(v)) {
        msg = t('err.code');
      }
      if (!msg && f.check) msg = f.check(v, values);
      e.wrap.setError(msg);
      if (msg) { errs++; if (!first) first = e.wrap; }
    });
    if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return errs === 0;
  }

  function showServerError(err) {
    if (!err || !err.field) return false;
    var name = String(err.field).replace(/\[\d+\]/g, '').replace(/_([a-z])/g, function (m, c) { return c.toUpperCase(); });
    var best = null;
    entries.forEach(function (e) {
      if (e.row || e.hidden || !e.def.name) return;
      if (name === e.def.name || name.indexOf(e.def.name + '.') === 0 || e.def.name.indexOf(name + '.') === 0) { if (!best) best = e; }
    });
    if (!best) return false;
    if ((best.def.type === 'actions' || best.def.type === 'rows') && best.control.showServerError) return best.control.showServerError(err);
    if (best.def.type === 'custom' && best.control.showError && best.control.showError(String(err.field).split('.').slice(1).join('.'), errorText(err))) {
      best.wrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return true;
    }
    if (best.def.type === 'i18n') {
      var code = trServerLang(err, getPath(values, best.def.name), best.def);
      best.control.markLang(code);
      best.wrap.setError(errorText(err, code));
      best.wrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return true;
    }
    best.wrap.setError(errorText(err));
    best.wrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return true;
  }

  function payload() {
    var out = {};
    fields.forEach(function walk(f) {
      if (f.type === 'row') { f.fields.forEach(walk); return; }
      if (!f.name || f.readonly || f.type === 'static' || f.type === 'heading') return;
      var visible = !f.when || f.when(values);
      var v = getPath(values, f.name);
      if (!visible) v = f.empty !== undefined ? f.empty : null;
      if (f.type === 'actions' && Array.isArray(v)) v = v.map(function (r) { return { type: r.type, value: r.value, label: trClean(r.label) }; });
      if (f.type === 'i18n') v = trClean(v);
      if (f.type === 'links' && Array.isArray(v)) v = v.map(function (r) { return { store: r.store, url: r.url, label: trClean(r.label) }; });
      if (f.type === 'items' && Array.isArray(v)) v = v.map(function (r) { return { type: r.type, key: r.key, action: r.action, value: r.value }; });
      setPath(out, f.name, v === undefined ? null : v);
    });
    return out;
  }

  fields.forEach(function (f) { addField(f, root); });
  refresh();
  return { el: root, validate: validate, payload: payload, showServerError: showServerError };
}
