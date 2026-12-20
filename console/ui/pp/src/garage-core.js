var PG_BASE = '/pp/garage';
var pgSchemaCache = null;
var pgRefsCache = null;

function gx(fa, en) { return pqLang() === 'fa' ? fa : en; }
function gtx(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return v[pqLang()] || v.en || v.fa || '';
}

var pgMemo = {};
var pgMemoOn = false;

function gapi(method, path, body) {
  if (method !== 'GET') { pgMemo = {}; return api(method, PG_BASE + path, body); }
  if (pgMemoOn && Object.prototype.hasOwnProperty.call(pgMemo, path)) return Promise.resolve(pgMemo[path]);
  return api(method, PG_BASE + path, body).then(function (r) { pgMemo[path] = r; return r; });
}

function pgSchema(force) {
  if (pgSchemaCache && !force) return Promise.resolve(pgSchemaCache);
  return gapi('GET', '/schema').then(function (s) {
    var byType = {}, byShort = {};
    s.types.forEach(function (tp) { byType[tp.type] = tp; byShort[tp.short] = tp; });
    s.byType = byType;
    s.byShort = byShort;
    pgSchemaCache = s;
    return s;
  });
}

function pgRefs(force) {
  if (pgRefsCache && !force) return Promise.resolve(pgRefsCache);
  return gapi('GET', '/refs').then(function (r) { pgRefsCache = r; return r; });
}

function pgInvalidate() { pgRefsCache = null; }

function pgNum(n, max) {
  if (n == null || n === '') return '';
  var s = digits(Number(n).toLocaleString('en-US', { maximumFractionDigits: max == null ? 3 : max }));
  return pqLang() === 'fa' ? s.replace(/\./g, '٫').replace(/,/g, '٬') : s;
}

function pgPlain(s) {
  return String(s == null ? '' : s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٬,]/g, '').replace(/٫/g, '.').trim();
}

function pgDigitsIn(v) {
  if (v == null || v === '') return '';
  return pqLang() === 'fa' ? String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }).replace(/\./g, '٫') : String(v);
}

function pgCodeText(err) {
  var map = {
    GARAGE_FIELD_INVALID: gx('مقدار یک فیلد درست نیست', 'A field value is not valid'),
    GARAGE_UNKNOWN_FIELD: gx('این فیلد در کارت یونیتی نیست', 'This field is not on the Unity card'),
    GARAGE_FIELD_OWNED_BY_UNITY: gx('مالک این فیلد یونیتی است و از کنسول عوض نمی‌شود', 'Unity owns this field; the console cannot change it'),
    GARAGE_ID_LOCKED: gx('شناسه فقط هنگام ساخت تعیین می‌شود', 'The id is set only when the card is made'),
    GARAGE_VERSION_CHANGED: gx('این کارت در همین فاصله عوض شده است. صفحه را تازه کنید و دوباره ذخیره کنید', 'This card changed meanwhile. Reload and save again'),
    GARAGE_CAR_WAITS_FOR_UNITY: gx('ماشین تازه تا وقتی یونیتی مدلش را نفرستاده پنهان می‌ماند', 'A new car stays hidden until Unity sends its model'),
    GARAGE_ID_TAKEN: gx('این شناسه قبلاً استفاده شده است', 'This id is already used'),
    GARAGE_TEMPLATE_NOT_FOUND: gx('الگو پیدا نشد', 'Template not found'),
    GARAGE_SLOT_NOT_IN_CAR: gx('این اسلات مال این ماشین یا هلی‌کوپتر نیست', 'This slot is not on this vehicle'),
    GARAGE_CAR_NOT_FOUND: gx('ماشین یا هلی‌کوپتر پیدا نشد', 'Vehicle not found'),
    GARAGE_ENTRY_NOT_FOUND: gx('کارت پیدا نشد', 'Card not found'),
    GARAGE_PART_NOT_FOUND: gx('قطعه پیدا نشد', 'Part not found'),
    GARAGE_CONFLICT_CLOSED: gx('این تعارض قبلاً بسته شده است', 'This conflict is already closed'),
    GARAGE_TYPE_READ_ONLY: gx('این نوع کارت فقط خواندنی است', 'This card type is read-only'),
    GARAGE_NOTHING_TO_SAVE: gx('تغییری برای ذخیره نیست', 'Nothing to save'),
    GARAGE_CONFIRM_ID: gx('برای حذف، شناسه را درست بنویسید', 'Type the id to delete it')
  };
  var base = map[err && err.code] || errorText(err);
  if (err && err.field) base += ' (' + err.field + ')';
  return base;
}

function pgIcon(name, cls) {
  var P = {
    car: '<path d="M5 17h14M3 17v-4l2-5h14l2 5v4"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2"/><path d="M21 4v5h-5M3 20v-5h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
    gauge: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    layers: '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    heli: '<path d="M3 5h14M10 5v3M4 12h3l2-4h7a4 4 0 0 1 0 8H9z"/><path d="M8 20h10"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4"/>',
    cloud: '<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M7 7h5"/>',
    store: '<path d="M4 9h16l-1-5H5zM5 9v11h14V9"/><path d="M9 20v-6h6v6"/>'
  };
  var s = h('span', { class: 'pg-ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || P.cube) + '</svg>';
  return s;
}

function pgBtn(label, opts) {
  opts = opts || {};
  var b = h('button', { type: 'button', class: PQ_BTN + pqBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title || null, onclick: opts.onclick });
  if (opts.icon) b.appendChild(pgIcon(opts.icon));
  b.appendChild(h('span', { class: 'k-label', text: label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function pgLinkBtn(label, href, opts) {
  opts = opts || {};
  var a = h('a', { href: href, class: PQ_BTN + pqBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : '') });
  if (opts.icon) a.appendChild(pgIcon(opts.icon));
  a.appendChild(h('span', { class: 'k-label', text: label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { a.setAttribute('data-' + k, opts.data[k]); });
  return a;
}

function pgBadge(text, tone, dot) {
  return h('span', { class: 'pg-badge pg-badge--' + (tone || 'muted') }, dot ? h('span', { class: 'pg-dot' }) : null, text);
}

function pgStateBadge(state, n) {
  var line = function (tone, text) { return h('span', { class: 'gc-status gc-state gc-status--' + tone, 'data-pg-state': state || 'synced' }, h('span', { class: 'gc-dot' }), text); };
  if (state === 'conflict') return line('bad', gx('تعارض', 'Conflict') + (n ? ' · ' + pgNum(n) : ''));
  if (state === 'waiting') return line('info', gx('منتظر مدل در یونیتی', 'Waiting for the Unity model'));
  if (state === 'pending') return line('warn', gx('تغییر در انتظار یونیتی', 'Change waiting for Unity') + (n ? ' · ' + pgNum(n) : ''));
  return line('ok', gx('همگام با یونیتی', 'In sync with Unity'));
}

function pgOwnerChip(owner) {
  if (owner === 'unity') return h('span', { class: 'pg-owner pg-owner--unity', title: gx('مالک: یونیتی', 'Owner: Unity') }, pgIcon('cube'), gx('یونیتی', 'Unity'));
  if (owner === 'console') return h('span', { class: 'pg-owner pg-owner--console', title: gx('مالک: کنسول', 'Owner: console') }, pgIcon('monitor'), gx('کنسول', 'Console'));
  return h('span', { class: 'pg-owner pg-owner--both', title: gx('هر دو طرف می‌توانند عوض کنند', 'Both sides may change it') }, gx('هر دو', 'Both'));
}

var PG_ENUM_LABEL = {};
var PG_CLASS = { SUV: ['شاسی بلند', 'SUV'], Pickup: ['پیکاپ', 'Pickup'], Sedan: ['سدان', 'Sedan'], Van: ['ون', 'Van'], Truck: ['کامیون', 'Truck'], Classic: ['کلاسیک', 'Classic'] };
function pgClass(c) { var x = PG_CLASS[c]; return x ? gx(x[0], x[1]) : (c || ''); }

function pgCarArt(id, small) {
  var box = h('div', { class: 'pg-art gc-ph' + (small ? ' pg-art--sm' : ''), 'aria-hidden': 'true' });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 50h-4a3 3 0 0 1-3-3v-9a4 4 0 0 1 3-4l16-4 14-13a8 8 0 0 1 6-2h46a8 8 0 0 1 6 3l11 12h20a10 10 0 0 1 10 9v8a3 3 0 0 1-3 3h-6"/>' +
    '<path d="M58 50h44"/><path d="M44 31h80M80 18v13"/>' +
    '<circle cx="36" cy="50" r="10"/><circle cx="124" cy="50" r="10"/></svg>';
  return box;
}

var PG_KIND_ART = {
  part: '<circle cx="80" cy="36" r="26"/><circle cx="80" cy="36" r="10"/><path d="M80 10v16M80 46v16M54 36h16M90 36h16"/>',
  poi: '<path d="M80 60S62 43 62 30a18 18 0 0 1 36 0c0 13-18 30-18 30z"/><circle cx="80" cy="30" r="6"/><path d="M52 66h56"/>',
  dialogue: '<rect x="36" y="8" width="58" height="32" rx="8"/><path d="M50 40l-4 10 12-10M48 20h34M48 28h22"/><path d="M100 30h16a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8h-2l4 9-14-9H90a8 8 0 0 1-8-8v-4"/>',
  chapter: '<path d="M62 66V8"/><path d="M62 10h42l-8 11 8 11H62"/>',
  level: '<circle cx="42" cy="58" r="5"/><path d="M47 58c18 0 18-22 36-22s18-18 30-18" stroke-dasharray="4 5"/><path d="M118 28V6h14l-4 5 4 5h-14"/>',
  mission: '<circle cx="80" cy="36" r="24"/><circle cx="80" cy="36" r="12"/><circle cx="80" cy="36" r="2.5"/><path d="M80 4v8M80 60v8M48 36h8M104 36h8"/>',
  aim: '<circle cx="80" cy="36" r="22"/><path d="M80 6v18M80 48v18M50 36h18M92 36h18"/><circle cx="80" cy="36" r="2"/>',
  fx: '<path d="M80 66c-14 0-22-9-22-21 0-11 9-17 12-29 7 6 9 13 9 19 3-3 5-6 5-11 9 7 18 15 18 23 0 12-8 19-22 19z"/><path d="M80 66c-5 0-8-4-8-8 0-5 4-8 6-13 4 4 10 8 10 13 0 4-3 8-8 8z"/>',
  sound: '<path d="M54 28h12l18-14v44L66 44H54z"/><path d="M94 26a14 14 0 0 1 0 20M103 17a26 26 0 0 1 0 38"/>',
  damage: '<path d="M80 6l26 9v19c0 17-12 28-26 32-14-4-26-15-26-32V15z"/><path d="M82 16l-8 15h12l-8 17"/>',
  ui: '<rect x="38" y="10" width="84" height="52" rx="6"/><path d="M48 20h18M104 20h8M48 52h64"/><circle cx="80" cy="36" r="7"/>',
  core: '<path d="M46 20h14M70 20h44M46 36h46M102 36h12M46 52h20M76 52h38"/><circle cx="65" cy="20" r="5"/><circle cx="97" cy="36" r="5"/><circle cx="71" cy="52" r="5"/>',
  role: '<circle cx="80" cy="22" r="11"/><path d="M58 62c0-13 10-22 22-22s22 9 22 22z"/><path d="M75 40l5 9 5-9"/>',
  drive: '<circle cx="80" cy="36" r="26"/><circle cx="80" cy="36" r="7"/><path d="M54 32c10-4 42-4 52 0M73 41l-7 19M87 41l7 19"/>',
  traffic: '<path d="M54 66L66 6M106 66L94 6"/><path d="M80 10v8M80 30v8M80 50v8"/>',
  cutscene: '<rect x="44" y="28" width="72" height="36" rx="4"/><path d="M44 28l3-16h70l-3 16M62 12l-4 16M82 12l-4 16M102 12l-4 16"/>',
  offers: '<rect x="44" y="12" width="72" height="48" rx="5"/><path d="M56 26h48M56 36h48M56 46h30"/>'
};

function pgKindArt(kind) {
  if (kind === 'car') return pgCarArt('');
  var box = h('div', { class: 'pg-art gc-ph', 'aria-hidden': 'true', 'data-pg-art': kind });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (PG_KIND_ART[kind] || PG_KIND_ART.core) + '</svg>';
  return box;
}

function pgBar(label, value, max, extra, unit) {
  var pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  var bonusPct = extra && max > 0 ? Math.max(0, Math.min(100 - pct, (extra / max) * 100)) : 0;
  return h('div', { class: 'pg-barrow' },
    h('span', { class: 'pg-barlabel', text: label }),
    h('span', { class: 'pg-bar', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': String(max), 'aria-valuenow': String(value), 'aria-label': label },
      h('span', { class: 'pg-bar-fill', style: 'width:' + pct + '%' }),
      bonusPct ? h('span', { class: 'pg-bar-bonus', style: 'width:' + bonusPct + '%' }) : null),
    h('span', { class: 'pg-barval' }, h('b', { text: pgNum(value, 1) }), extra ? ' ' : null, extra ? h('span', { class: 'pg-plus', dir: 'ltr', text: '+' + pgNum(extra, 1) }) : null, unit ? ' ' + unit : ''));
}

function pgStat(icon, tone, label, value, sub) {
  return h('div', { class: 'pg-stat' },
    h('span', { class: 'pg-stat-ic pg-tone--' + (tone || 'ok') }, pgIcon(icon)),
    h('span', { class: 'pg-stat-label', text: label }),
    h('span', { class: 'pg-stat-value' }, value),
    sub ? h('span', { class: 'pg-stat-sub' }, sub) : null);
}

function pgCrumbs(items) {
  var nav = h('nav', { class: 'pg-crumbs', 'aria-label': gx('مسیر', 'Breadcrumb') });
  items.forEach(function (it, i) {
    if (i) nav.appendChild(h('span', { class: 'pg-crumb-sep', 'aria-hidden': 'true', text: '›' }));
    nav.appendChild(it[1] ? h('a', { href: it[1], text: it[0] }) : h('span', { 'aria-current': 'page', text: it[0] }));
  });
  return nav;
}

function pgHead(icon, title, desc, actions, crumbs) {
  return h('div', { class: 'pg-head' },
    crumbs ? pgCrumbs(crumbs) : null,
    h('div', { class: 'pg-head-row' },
      h('span', { class: 'pg-head-ic' }, pgIcon(icon)),
      h('h1', { class: 'pg-title', text: title }),
      desc ? h('p', { class: 'pg-desc', text: desc }) : null,
      actions ? h('div', { class: 'pg-actions' }, actions) : null));
}

function pgFrame(root, page) {
  clear(root);
  var el = h('div', { class: 'pq-page pg-page flex flex-col flex-1 px-4 md:px-6 pb-6 max-w-[1600px] w-full mx-auto', 'data-pp-page': page });
  root.appendChild(el);
  return el;
}

function pgLoading(el) {
  clear(el);
  el.appendChild(h('div', { class: 'pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'pg-skel-line pg-skel-w40' }), h('div', { class: 'pg-skel-line pg-skel-w70' }),
    h('div', { class: 'pg-skel-grid' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'pg-skel-card' }); }))));
}

function pgFail(el, err) {
  clear(el);
  el.appendChild(notice('error', pgCodeText(err)));
}

function pgCard(title, sub, body, opts) {
  opts = opts || {};
  return h('section', { class: 'pg-card' + (opts.class ? ' ' + opts.class : ''), 'data-pg-card': opts.name || null },
    title ? h('div', { class: 'pg-card-head' },
      opts.icon ? h('span', { class: 'pg-card-ic pg-tone--' + (opts.tone || 'ok') }, pgIcon(opts.icon)) : null,
      h('div', { class: 'pg-card-titles' }, h('h2', { class: 'pg-card-title', text: title }), sub ? h('span', { class: 'pg-card-sub', dir: 'ltr', text: sub }) : null),
      opts.tools ? h('div', { class: 'pg-card-tools' }, opts.tools) : null) : null,
    h('div', { class: 'pg-card-body' }, body));
}

function pgVal(v) {
  if (v === undefined) return '—';
  if (v === null) return gx('خالی', 'empty');
  if (v === true) return gx('بله', 'yes');
  if (v === false) return gx('نه', 'no');
  if (typeof v === 'number') return pgNum(v);
  if (typeof v === 'string') { if (/^-?\d+(\.\d+)?$/.test(v)) return pgNum(Number(v)); return v === '' ? gx('خالی', 'empty') : v; }
  if (v && typeof v === 'object' && pgRefId(v)) return pgRefIndex[pgRefId(v)] ? pgRefLabel(pgRefIndex[pgRefId(v)]) : pgRefId(v);
  if (v && typeof v === 'object' && (v.$object || v.path)) return (v.path || v.$object).split('/').pop();
  if (v && typeof v === 'object' && 'guid' in v && 'address' in v) return v.address ? v.address.split('/').pop() : String(v.guid).slice(0, 8);
  if (Array.isArray(v)) return gx(pgNum(v.length) + ' مورد', v.length + ' items');
  if (v && typeof v === 'object' && 'r' in v && 'g' in v && 'b' in v) return pgHex(v);
  try { return JSON.stringify(v).slice(0, 80); } catch (e) { return String(v); }
}

function pgHex(c) {
  var x = function (n) { var v = Math.round(Math.max(0, Math.min(1, Number(n) || 0)) * 255); return (v < 16 ? '0' : '') + v.toString(16); };
  return '#' + x(c && c.r) + x(c && c.g) + x(c && c.b);
}

function pgRgb(c) { return 'rgb(' + ['r', 'g', 'b'].map(function (k) { return Math.round(Math.max(0, Math.min(1, Number(c && c[k]) || 0)) * 255); }).join(',') + ')'; }

function pgGet(doc, path) {
  var cur = doc;
  var parts = path.split('.');
  for (var i = 0; i < parts.length; i++) {
    if (!cur || typeof cur !== 'object' || !(parts[i] in cur)) return undefined;
    cur = cur[parts[i]];
  }
  return cur;
}

function pgSame(a, b) {
  if (typeof a === 'number' || typeof b === 'number') {
    var x = Number(a), y = Number(b);
    if (!isNaN(x) && !isNaN(y)) return Math.abs(x - y) <= Math.max(1e-6, Math.abs(x) * 1e-6);
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

var PG_STRUCT_GROUPS = {
  VehicleCameraProfile: [
    { label: ['جای دوربین', 'Placement'], fields: ['bindingMode', 'followOffset', 'lookOffset'] },
    { label: ['نرمی حرکت', 'Smoothing'], fields: ['positionDamping', 'rotationDamping', 'lookDamping', 'rotateWithFollowTargetDamping'] },
    { label: ['دریفت', 'Drift'], fields: ['driftRotationAngle', 'driftLerpStrength'] },
    { label: ['لرزش', 'Shake'], fields: ['maxCollisionShakeIntensity', 'handheldVibrationMultiplier'] }
  ]
};

var PG_INT_CHOICES = {
  'VehicleCameraProfile.bindingMode': [
    ['قفل روی هدف هنگام شروع', 'Lock to target on assign'],
    ['قفل روی هدف، بالای دنیا ثابت', 'Lock to target with world up'],
    ['قفل روی هدف بدون غلت', 'Lock to target, no roll'],
    ['قفل کامل روی هدف', 'Lock to target'],
    ['فضای دنیا', 'World space'],
    ['دنبال کردن ساده', 'Simple follow']
  ]
};

function pgLeaves(tp) {
  var out = [];
  (function walk(prefix, fields) {
    fields.forEach(function (f) {
      var p = prefix + f.name;
      if (f.type === 'struct' && f.fields && f.fields.length && f.unity !== 'WheelColliderLayerOverrides' && f.unity !== 'SceneIdReference') { walk(p + '.', f.fields); return; }
      out.push({ path: p, field: f, top: prefix ? prefix.slice(0, -1) : null });
    });
  })('', tp.fields);
  return out;
}

function pgLabel(f) {
  return gtx(f.label).replace(/\s*\([A-Za-z_<>.\s]+\)\s*$/, '');
}

function pgEditor(entry, tp, opts) {
  opts = opts || {};
  var ed = { entry: entry, tp: tp, set: {}, unset: {}, controls: {}, onchange: opts.onchange || function () {} };
  ed.value = function (path) { return path in ed.set ? ed.set[path] : (ed.unset[path] ? undefined : pgGet(entry.data, path)); };
  ed.change = function (path, v) {
    if (v === undefined) { delete ed.set[path]; ed.unset[path] = true; }
    else if (pgSame(v, pgGet(entry.data, path))) { delete ed.set[path]; delete ed.unset[path]; }
    else { ed.set[path] = v; delete ed.unset[path]; }
    var c = ed.controls[path];
    if (c) c.classList.toggle('pg-f--dirty', path in ed.set || !!ed.unset[path]);
    ed.onchange();
  };
  ed.dirty = function () { return Object.keys(ed.set).length + Object.keys(ed.unset).length; };
  ed.reset = function () { ed.set = {}; ed.unset = {}; };
  ed.body = function () { return { baseVersion: entry.version, set: ed.set, unset: Object.keys(ed.unset) }; };
  ed.save = function () { return gapi('PUT', '/entries/' + encodeURIComponent(entry.assetId), ed.body()); };
  return ed;
}

function pgSaveAll(editors) {
  var list = editors.filter(function (e) { return e && e.dirty(); });
  var done = [];
  var chain = Promise.resolve();
  list.forEach(function (e) { chain = chain.then(function () { return e.save().then(function (r) { done.push(e.entry.assetId); return r; }); }); });
  return chain.then(function () { return done; });
}

function pgNumInput(value, onchange, opts) {
  opts = opts || {};
  var el = h('input', { type: 'text', inputmode: opts.int ? 'numeric' : 'decimal', class: PQ_INPUT + ' pg-num' + (pqLang() === 'fa' ? ' pg-num--fa' : ''), dir: 'ltr', value: pgDigitsIn(value), 'aria-label': opts.label || null, disabled: !!opts.disabled, 'data-pg-path': opts.path || null });
  el.addEventListener('change', function () {
    var raw = pgPlain(el.value);
    if (raw === '') { onchange(opts.nullable ? null : 0); return; }
    var n = Number(raw);
    if (isNaN(n)) { el.classList.add('pg-input--bad'); return; }
    el.classList.remove('pg-input--bad');
    el.value = pgDigitsIn(raw);
    onchange(n);
  });
  return el;
}

function pgSelect(value, options, onchange, opts) {
  opts = opts || {};
  var el = h('select', { class: 'k-input pg-select', 'aria-label': opts.label || null, disabled: !!opts.disabled, 'data-pg-path': opts.path || null });
  options.forEach(function (o) { el.appendChild(h('option', { value: o[0], text: o[1] })); });
  el.value = value == null ? '' : String(value);
  el.addEventListener('change', function () { onchange(el.value); });
  return el;
}

function pgToggle(value, onchange, opts) {
  opts = opts || {};
  var el = h('input', { type: 'checkbox', role: 'switch', class: 'pg-switch', checked: !!value, disabled: !!opts.disabled, 'aria-label': opts.label || null, 'data-pg-path': opts.path || null });
  var lbl = h('span', { class: 'pg-switch-text', text: value ? gx('بله', 'Yes') : gx('نه', 'No') });
  el.addEventListener('change', function () { lbl.textContent = el.checked ? gx('بله', 'Yes') : gx('نه', 'No'); onchange(el.checked); });
  return h('label', { class: 'pg-switch-wrap' }, el, lbl);
}

var pgCarNames = {};

function pgName(n) { return /[\u0600-\u06FF]/.test(n || '') ? digits(n) : (n || ''); }
var pgRefIndex = {};
var pgGuidIndex = {};
function pgRefId(v) {
  if (!v || typeof v !== 'object') return '';
  if (v.$asset) return v.$asset;
  var r = v.$object ? pgGuidIndex[String(v.$object).split(':')[0]] : null;
  return r ? r.assetId : '';
}

function pgRefParse(name) {
  var n = String(name || '');
  var m = n.match(/^(?:VehicleSetting_Player-|Vehicle ?Performance_Player-|VehicleServiceCard_|VehicleConsumption_|HelicopterSetting_|Helicopter ?Performance_)(.+)$/);
  if (m) return { car: m[1] };
  m = n.match(/^AssetCollection_([^_]+)_(ActiveItems|BoughtItems)$/);
  if (m) return { car: m[1], list: m[2] };
  m = n.match(/^AssetCollection_([^_]+)_/);
  if (m) return { car: m[1] };
  return {};
}

function pgRefLabel(r) {
  pgRefIndex[r.assetId] = r;
  if (r.guid) pgGuidIndex[r.guid] = r;
  var p = pgRefParse(r.name);
  var car = p.car && pgCarNames[p.car] ? pgName(pgCarNames[p.car]) : (p.car || '');
  if (p.list) return car + ' · ' + (p.list === 'ActiveItems' ? gx('قطعه‌های نصب‌شده', 'Fitted parts') : gx('قطعه‌های خریده‌شده', 'Bought parts'));
  if (car && r.title) return r.title + ' · ' + car;
  if (car) return car;
  return r.title || r.key || r.name;
}

var PG_REF_HOME = { GarageCard: '#/pp/core-item' };
var PG_REF_TAB = { VehicleServiceCard: 'services', AssetCollectionCard: 'slots', VehiclePartDetachConfig: 'damage' };

function pgRefLink(f, id, ctx) {
  if (!id) return null;
  var r = pgRefIndex[id];
  if (!r) return null;
  var p = pgRefParse(r.name);
  var short = '';
  (f.ref || []).forEach(function (t) { var s = pgSchemaCache && pgSchemaCache.byType[t] ? pgSchemaCache.byType[t].short : t; if (((pgRefsCache && pgRefsCache.refs && pgRefsCache.refs[s]) || []).some(function (x) { return x.assetId === id; })) short = s; });
  var car = p.car && pgCarNames[p.car] ? p.car : ctx.carId;
  var home = PG_REF_HOME[short];
  if (!car && !home) return null;
  var tab = PG_REF_TAB[short] || 'spec';
  if (short === 'AssetCollectionCard' && !p.list) return null;
  var href = home ? home + '?id=' + encodeURIComponent(id) : pgFam().item + '?id=' + encodeURIComponent(car) + '&tab=' + tab;
  return h('a', { class: 'gc-ref-open', href: href, 'data-pg-ref-open': id, text: gx('باز کردن', 'Open'), onclick: function (e) {
    var sec = home ? null : document.querySelector('[data-gc-entry="' + id + '"]');
    if (!sec) return;
    e.preventDefault();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  } });
}

function pgRefOptions(refs, f, value) {
  var opts = [['', gx('— خالی —', '— none —')]];
  var seen = {};
  (f.ref || []).forEach(function (t) {
    var short = pgSchemaCache && pgSchemaCache.byType[t] ? pgSchemaCache.byType[t].short : t;
    ((refs && refs.refs && refs.refs[short]) || []).forEach(function (r) {
      if (seen[r.assetId]) return;
      seen[r.assetId] = true;
      opts.push([r.assetId, pgRefLabel(r)]);
    });
  });
  var lab = opts.slice(1);
  var cnt = {};
  lab.forEach(function (o) { cnt[o[1]] = (cnt[o[1]] || 0) + 1; });
  lab.forEach(function (o) { if (cnt[o[1]] > 1) { var r = pgRefIndex[o[0]]; if (r) o[1] += ' · ' + r.name; } });
  var id = value && value.$asset;
  if (id && !seen[id]) opts.push([id, id]);
  return opts;
}

function pgControl(ed, path, f, refs, disabled) {
  var v = ed.value(path);
  var set = function (nv) { ed.change(path, nv); };
  var label = gtx(f.label);
  switch (f.type) {
    case 'string':
      var si = h('input', { type: 'text', class: PQ_INPUT, value: v == null ? '' : String(v), disabled: disabled, 'aria-label': label, 'data-pg-path': path, dir: /name|Name|title|key|Id|id/.test(f.name) && !/Persian/.test(f.name) ? 'auto' : null });
      si.addEventListener('input', function () { set(si.value); });
      return si;
    case 'text':
      var ta = h('textarea', { class: PQ_INPUT, rows: 2, disabled: disabled, 'aria-label': label, 'data-pg-path': path });
      ta.value = v == null ? '' : String(v);
      ta.addEventListener('input', function () { set(ta.value); });
      return ta;
    case 'int': case 'long':
      return pgNumInput(v, set, { int: true, disabled: disabled, label: label, path: path });
    case 'enumraw':
      if (typeof v === 'string') {
        var es = h('input', { type: 'text', class: PQ_INPUT, dir: 'ltr', value: v, disabled: disabled, 'aria-label': label, 'data-pg-path': path });
        es.addEventListener('change', function () { var t = es.value.trim(); set(/^-?\d+$/.test(t) ? Number(t) : t); });
        return es;
      }
      return pgNumInput(v, set, { int: true, disabled: disabled, label: label, path: path });
    case 'float': case 'double':
      return pgNumInput(v, set, { disabled: disabled, label: label, path: path });
    case 'bool':
      return pgToggle(v === true || v === 1, set, { disabled: disabled, label: label, path: path });
    case 'enum':
      var eo = (f.options || []).map(function (o) { var el = PG_ENUM_LABEL[(f.unity || '') + ':' + o] || PG_ENUM_LABEL[o]; return [o, PG_CLASS[o] ? pgClass(o) + ' · ' + o : PG_GUN_CLASS[o] ? pgGunClass(o) + ' · ' + o : el ? gx(el[0], el[1]) + ' · ' + o : o]; });
      if (v != null && typeof v === 'number') {
        var ni = f.values ? f.values.indexOf(v) : v;
        if (ni >= 0 && ni === Math.floor(ni) && (f.options || [])[ni] !== undefined) v = f.options[ni];
        else eo.unshift([String(v), String(v)]);
      }
      return pgSelect(v, eo, set, { disabled: disabled, label: label, path: path });
    case 'flags':
      var cur = typeof v === 'number' ? v : 0;
      if (typeof v === 'string') (f.bits || []).forEach(function (b) { if (v.split(/[,|]\s*/).indexOf(b.name) !== -1) cur |= b.value; });
      var box = h('div', { class: 'pg-flags', role: 'group', 'aria-label': label, 'data-pg-path': path });
      (f.bits || []).forEach(function (b) {
        var cb = h('input', { type: 'checkbox', checked: (cur & b.value) === b.value && b.value !== 0, disabled: disabled });
        cb.addEventListener('change', function () { cur = cb.checked ? (cur | b.value) : (cur & ~b.value); set(cur); });
        box.appendChild(h('label', { class: 'pg-flag' }, cb, h('span', { dir: 'ltr', text: b.name })));
      });
      return box;
    case 'layermask':
      return pgLayerMask(v, set, f, disabled, label, path);
    case 'gradient':
      return pgGradient(v, set, disabled, label, path);
    case 'ref':
      var ro = pgRefOptions(refs, f, v);
      var rid = pgRefId(v);
      if (v && v.$object && !rid) ro.push(['__obj', String(v.path || v.$object).split('/').pop()]);
      return pgSelect(rid || (v && v.$object ? '__obj' : ''), ro, function (id) { set(id === '__obj' || (id && id === rid) ? v : id ? { $asset: id } : null); }, { disabled: disabled, label: label, path: path });
    case 'object':
      var known = (refs && refs.objects && refs.objects[ed.tp.short + '.' + path]) || [];
      var oo = [['', gx('— خالی —', '— none —')]];
      var map = {};
      var base = function (x) { return String(x || '').split('/').pop().replace(/\.(asset|prefab|png|mat|physicMaterial)$/i, ''); };
      known.forEach(function (o, i) { map['o' + i] = o.value; oo.push(['o' + i, base(o.path) || gx('فایل یونیتی', 'Unity file') + ' ' + String(o.value.$object || o.value.$asset || '').slice(0, 6)]); });
      var curKey = '';
      Object.keys(map).forEach(function (k) { if (pgSame(map[k], v)) curKey = k; });
      if (v && !curKey) { map.cur = v; oo.push(['cur', base(v.path) || gx('فایل بدون مسیر', 'File without a path')]); curKey = 'cur'; }
      return pgSelect(curKey, oo, function (k) { set(k ? map[k] : null); }, { disabled: disabled, label: label, path: path });
    case 'color':
      var cv = Object.assign({ r: 1, g: 1, b: 1, a: 1 }, v || {});
      var hdr = ['r', 'g', 'b'].some(function (k) { return Number(cv[k]) > 1; });
      var pick = h('input', { type: 'color', class: 'pg-color-pick', value: pgHex(cv), disabled: disabled, 'aria-label': label, 'data-pg-path': path });
      var hex = h('span', { class: 'pg-color-hex', dir: 'ltr', text: pgHex(cv) });
      pick.addEventListener('input', function () {
        var m = /^#(..)(..)(..)$/.exec(pick.value);
        if (!m) return;
        cv = Object.assign({}, cv, { r: Math.round(parseInt(m[1], 16) / 255 * 1000) / 1000, g: Math.round(parseInt(m[2], 16) / 255 * 1000) / 1000, b: Math.round(parseInt(m[3], 16) / 255 * 1000) / 1000 });
        hex.textContent = pick.value;
        set(cv);
      });
      return h('label', { class: 'pg-color' }, pick, hex, hdr ? h('span', { class: 'gc-muted gc-xs', text: gx('روشن‌تر از سفید', 'brighter than white') }) : null);
    case 'vector2': case 'vector3':
      var axes = f.type === 'vector2' ? ['x', 'y'] : ['x', 'y', 'z'];
      var vec = Object.assign({}, v || {});
      return h('div', { class: 'pg-vec', 'data-pg-path': path }, axes.map(function (ax) {
        return h('label', { class: 'pg-vec-ax' }, h('span', { class: 'pg-vec-k pg-vec-k--' + ax, dir: 'ltr', text: ax.toUpperCase() }), pgNumInput(vec[ax] || 0, function (n) { vec[ax] = n; set(Object.assign({}, vec)); }, { disabled: disabled, label: label + ' ' + ax }));
      }));
    case 'list':
      return pgListControl(ed, path, f, refs, disabled);
    case 'curve':
      return pgCurveControl(v, set, disabled, label, path);
    case 'struct':
      var sv = Object.assign({}, v || {});
      if (f.unity === 'SceneIdReference') {
        var sc = h('input', { type: 'text', class: PQ_INPUT, value: sv.id == null ? '' : String(sv.id), disabled: disabled, 'aria-label': label, 'data-pg-path': path, dir: 'ltr', placeholder: 'SceneId' });
        sc.addEventListener('input', function () { sv.id = sc.value; set(Object.assign({}, sv)); });
        return sc;
      }
      var subCtl = function (sf) {
        var fake = { value: function () { return sv[sf.name]; }, change: function (_, nv) { sv[sf.name] = nv; set(Object.assign({}, sv)); }, tp: ed.tp };
        var pick = PG_INT_CHOICES[f.unity + '.' + sf.name];
        if (pick) return pgSelect(String(sv[sf.name] == null ? (sf.default == null ? '' : sf.default) : sv[sf.name]), pick.map(function (c, i) { return [String(i), pgNum(i) + ' · ' + gx(c[0], c[1])]; }), function (k) { fake.change(null, Number(k)); }, { disabled: disabled, label: pgLabel(sf), path: sf.name });
        return pgControl(fake, sf.name, sf, refs, disabled);
      };
      var groups = PG_STRUCT_GROUPS[f.unity];
      if (groups) {
        var byName = {};
        (f.fields || []).forEach(function (sf) { byName[sf.name] = sf; });
        var used = {};
        var blocks = groups.map(function (g) {
          var fs = g.fields.map(function (n) { return byName[n]; }).filter(Boolean);
          fs.forEach(function (sf) { used[sf.name] = true; });
          if (!fs.length) return null;
          return h('section', { class: 'gc-sgroup' }, h('h4', { class: 'gc-sgroup-h', text: gx(g.label[0], g.label[1]) }),
            fs.map(function (sf) { return h('label', { class: 'gc-srow' }, h('span', { class: 'gc-srow-label', text: pgLabel(sf) }), subCtl(sf)); }));
        });
        var rest = (f.fields || []).filter(function (sf) { return !used[sf.name]; });
        if (rest.length) blocks.push(h('section', { class: 'gc-sgroup' }, h('h4', { class: 'gc-sgroup-h', text: gx('سایر', 'Other') }),
          rest.map(function (sf) { return h('label', { class: 'gc-srow' }, h('span', { class: 'gc-srow-label', text: pgLabel(sf) }), subCtl(sf)); })));
        return h('div', { class: 'gc-sgroups', 'data-pg-path': path }, blocks);
      }
      return h('div', { class: 'gc-struct', 'data-pg-path': path }, (f.fields || []).map(function (sf) {
        return h('label', { class: 'gc-sub' }, h('span', { class: 'gc-sub-label', text: pgLabel(sf) }), subCtl(sf));
      }));
    default:
      return h('span', { class: 'gc-readonly', dir: 'ltr', 'data-pg-path': path, text: pgVal(v) });
  }
}

function pgLayerMask(v, set, f, disabled, label, path) {
  var cur = Number(v) | 0;
  var named = (f.bits || []).reduce(function (m, b) { return m | b.value; }, 0);
  var box = h('div', { class: 'pg-flags pg-layers', role: 'group', 'aria-label': label, 'data-pg-path': path });
  var boxes = [];
  var extra = h('span', { class: 'gc-muted gc-xs pg-layers-extra' });
  function paint() {
    boxes.forEach(function (x) { x.cb.checked = (cur & x.b.value) !== 0; });
    var rest = 0;
    for (var i = 0; i < 32; i++) if ((cur & (1 << i)) && !(named & (1 << i))) rest++;
    extra.textContent = rest ? gx('و ' + pgNum(rest) + ' لایهٔ بی‌نام', 'and ' + rest + ' unnamed layers') : '';
  }
  function put(n) { cur = n | 0; paint(); set(cur); }
  (f.bits || []).forEach(function (b) {
    var cb = h('input', { type: 'checkbox', disabled: disabled, 'data-pg-layer': b.name });
    cb.addEventListener('change', function () { put(cb.checked ? (cur | b.value) : (cur & ~b.value)); });
    boxes.push({ cb: cb, b: b });
    box.appendChild(h('label', { class: 'pg-flag' }, cb, h('span', { dir: 'ltr', text: b.name })));
  });
  var tools = h('div', { class: 'pg-layers-tools' },
    h('button', { type: 'button', class: 'gc-link', disabled: disabled, 'data-pg-layers': 'all', text: gx('همه', 'All'), onclick: function () { put(-1); } }),
    h('button', { type: 'button', class: 'gc-link', disabled: disabled, 'data-pg-layers': 'none', text: gx('هیچ', 'None'), onclick: function () { put(0); } }),
    extra);
  paint();
  return h('div', { class: 'pg-layers-wrap' }, box, tools);
}

function pgGradAt(keys, t, pick, fixed) {
  var ks = keys.slice().sort(function (a, b) { return a.time - b.time; });
  if (!ks.length) return pick(null);
  if (t <= ks[0].time) return pick(ks[0]);
  for (var i = 1; i < ks.length; i++) {
    if (t <= ks[i].time) {
      if (fixed) return pick(ks[i]);
      var a = ks[i - 1], b = ks[i], u = b.time > a.time ? (t - a.time) / (b.time - a.time) : 1;
      var pa = pick(a), pb = pick(b);
      return pa.map(function (x, j) { return x + (pb[j] - x) * u; });
    }
  }
  return pick(ks[ks.length - 1]);
}

function pgGradCss(g) {
  var fixed = Number(g.mode) === 1;
  var stops = [];
  for (var i = 0; i <= 40; i++) {
    var t = i / 40;
    var c = pgGradAt(g.colorKeys || [], t, function (k) { return k ? ['r', 'g', 'b'].map(function (n) { return Math.max(0, Math.min(1, Number(k.color && k.color[n]) || 0)) * 255; }) : [255, 255, 255]; }, fixed);
    var a = pgGradAt(g.alphaKeys || [], t, function (k) { return [k ? Number(k.alpha) : 1]; }, fixed)[0];
    stops.push('rgba(' + c.map(Math.round).join(',') + ',' + (Math.round(a * 1000) / 1000) + ') ' + (t * 100).toFixed(1) + '%');
  }
  return 'linear-gradient(to right,' + stops.join(',') + ')';
}

function pgPct(t) { return Math.round(Number(t) * 1000) / 10; }

function pgGradient(v, set, disabled, label, path) {
  var g = v && typeof v === 'object' ? v : { mode: 0, colorKeys: [{ color: { r: 1, g: 1, b: 1, a: 1 }, time: 0 }], alphaKeys: [{ alpha: 1, time: 0 }] };
  var cols = (g.colorKeys || []).map(function (k) { return Object.assign({}, k, { color: Object.assign({}, k.color) }); });
  var alps = (g.alphaKeys || []).map(function (k) { return Object.assign({}, k); });
  var box = h('div', { class: 'pg-grad', 'data-pg-path': path, role: 'group', 'aria-label': label });
  var bar = h('div', { class: 'pg-grad-bar', dir: 'ltr', 'data-pg-grad-bar': '' });
  var fill = h('div', { class: 'pg-grad-fill' });
  bar.appendChild(fill);
  var rows = h('div', { class: 'pg-grad-rows' });
  function cur() { return Object.assign({}, g, { colorKeys: cols.slice(), alphaKeys: alps.slice() }); }
  function paint() { fill.style.backgroundImage = pgGradCss(cur()); }
  function commit() { g = cur(); paint(); set(g); }
  function timeInput(k, n, list) {
    var alpha = list === 'alphaKeys';
    return pgNumInput(pgPct(k.time), function (x) { k.time = Math.max(0, Math.min(100, x)) / 100; commit(); }, { disabled: disabled, label: gx('جای ' + (alpha ? 'شفافیت ' : 'رنگ ') + pgNum(n) + ' (٪)', 'Position of ' + (alpha ? 'opacity ' : 'colour ') + n + ' (%)'), path: path + '.' + list + '[' + (n - 1) + '].time' });
  }
  function removeBtn(list, i) {
    return disabled ? null : pgBtn('', { icon: 'trash', class: 'pg-icbtn', title: gx('حذف', 'Remove'), disabled: list.length <= 1, onclick: function () { list.splice(i, 1); commit(); draw(); } });
  }
  function draw() {
    clear(rows);
    rows.appendChild(h('div', { class: 'pg-grad-head' }, h('span', { text: gx('رنگ‌ها', 'Colours') }), h('span', { class: 'gc-muted gc-xs', text: gx('جای روی نوار (٪)', 'Position on the bar (%)') })));
    cols.forEach(function (k, i) {
      var pick = h('input', { type: 'color', class: 'pg-color-pick', value: pgHex(k.color), disabled: disabled, 'aria-label': gx('رنگ ', 'Colour ') + pgNum(i + 1), 'data-pg-grad-color': i });
      var hex = h('span', { class: 'pg-color-hex', dir: 'ltr', text: pgHex(k.color) });
      pick.addEventListener('input', function () {
        var m = /^#(..)(..)(..)$/.exec(pick.value);
        if (!m) return;
        k.color = Object.assign({}, k.color, { r: Math.round(parseInt(m[1], 16) / 255 * 1000) / 1000, g: Math.round(parseInt(m[2], 16) / 255 * 1000) / 1000, b: Math.round(parseInt(m[3], 16) / 255 * 1000) / 1000 });
        hex.textContent = pick.value;
        commit();
      });
      rows.appendChild(h('div', { class: 'pg-grad-row', 'data-pg-grad-key': 'color' }, h('label', { class: 'pg-color' }, pick, hex), timeInput(k, i + 1, 'colorKeys'), removeBtn(cols, i)));
    });
    if (!disabled && cols.length < 8) rows.appendChild(pgBtn(gx('رنگ تازه', 'Add colour'), { icon: 'plus', class: 'pg-add', data: { 'pg-grad-add': 'color' }, onclick: function () {
      var last = cols[cols.length - 1];
      cols.push({ color: Object.assign({ r: 1, g: 1, b: 1, a: 1 }, last && last.color), time: 1 });
      commit();
      draw();
    } }));
    rows.appendChild(h('div', { class: 'pg-grad-head' }, h('span', { text: gx('شفافیت', 'Opacity') }), h('span', { class: 'gc-muted gc-xs', text: gx('۰ شفاف، ۱ پررنگ', '0 clear, 1 solid') })));
    alps.forEach(function (k, i) {
      rows.appendChild(h('div', { class: 'pg-grad-row', 'data-pg-grad-key': 'alpha' },
        pgNumInput(k.alpha, function (x) { k.alpha = Math.max(0, Math.min(1, x)); commit(); }, { disabled: disabled, label: gx('شفافیت ', 'Opacity ') + pgNum(i + 1), path: path + '.alphaKeys[' + i + '].alpha' }),
        timeInput(k, i + 1, 'alphaKeys'), removeBtn(alps, i)));
    });
    if (!disabled && alps.length < 8) rows.appendChild(pgBtn(gx('شفافیت تازه', 'Add opacity'), { icon: 'plus', class: 'pg-add', data: { 'pg-grad-add': 'alpha' }, onclick: function () {
      alps.push({ alpha: 1, time: 1 });
      commit();
      draw();
    } }));
  }
  var mode = pgSelect(String(Number(g.mode) || 0), [['0', gx('نرم', 'Blend')], ['1', gx('پله‌ای', 'Fixed')], ['2', gx('نرم با رنگ دیداری', 'Perceptual blend')]], function (m) { g.mode = Number(m); commit(); }, { disabled: disabled, label: gx('نوع آمیختن', 'Blend mode'), path: path + '.mode' });
  box.appendChild(bar);
  box.appendChild(h('div', { class: 'pg-grad-scale', dir: 'ltr' }, h('span', { text: gx('خالی', 'Empty') }), h('span', { text: gx('پر', 'Full') })));
  box.appendChild(h('label', { class: 'pg-grad-mode' }, h('span', { class: 'gc-muted gc-xs', text: gx('نوع آمیختن', 'Blend mode') }), mode));
  box.appendChild(rows);
  paint();
  draw();
  return box;
}

function pgCurveSamples(keys) {
  var ks = (keys || []).filter(function (k) { return k && isFinite(k.time) && isFinite(k.value); }).slice().sort(function (a, b) { return a.time - b.time; });
  if (!ks.length) return [];
  if (ks.length === 1) return [[ks[0].time, ks[0].value], [ks[0].time + 1, ks[0].value]];
  var pts = [];
  for (var i = 0; i < ks.length - 1; i++) {
    var a = ks[i], b = ks[i + 1], dt = b.time - a.time;
    var m0 = isFinite(a.outTangent) ? a.outTangent : 0, m1 = isFinite(b.inTangent) ? b.inTangent : 0;
    var step = !isFinite(a.outTangent) || !isFinite(b.inTangent);
    for (var j = 0; j <= 24; j++) {
      var t = j / 24, t2 = t * t, t3 = t2 * t;
      var y = step ? a.value : (2 * t3 - 3 * t2 + 1) * a.value + (t3 - 2 * t2 + t) * dt * m0 + (-2 * t3 + 3 * t2) * b.value + (t3 - t2) * dt * m1;
      pts.push([a.time + t * dt, y]);
    }
  }
  return pts;
}

function pgCurveSvg(keys, w, ht, big) {
  var pts = pgCurveSamples(keys);
  var svg = '<svg viewBox="0 0 ' + w + ' ' + ht + '" preserveAspectRatio="none" aria-hidden="true">';
  if (!pts.length) return svg + '</svg>' + (big ? '<span class="gc-curve-empty">' + gx('نقطه‌ای نیست', 'No points') + '</span>' : '');
  var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  if (y0 > 0) y0 = 0;
  if (y1 < 0) y1 = 0;
  if (y1 - y0 < 1e-6) y1 = y0 + 1;
  if (x1 - x0 < 1e-6) x1 = x0 + 1;
  var padL = big ? 44 : 8, padR = big ? 16 : 8, padT = big ? 14 : 8, padB = big ? 26 : 8;
  var X = function (x) { return padL + (x - x0) / (x1 - x0) * (w - padL - padR); };
  var Y = function (y) { return ht - padB - (y - y0) / (y1 - y0) * (ht - padT - padB); };
  var pc = function (v, tot) { return (v / tot * 100).toFixed(2) + '%'; };
  var labels = '';
  var n = big ? 4 : 2;
  for (var i = 0; i <= n; i++) {
    var gy = y0 + (y1 - y0) * i / n, gx0 = x0 + (x1 - x0) * i / n;
    svg += '<line class="gc-curve-grid" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + Y(gy).toFixed(1) + '" y2="' + Y(gy).toFixed(1) + '"/>';
    svg += '<line class="gc-curve-grid" x1="' + X(gx0).toFixed(1) + '" x2="' + X(gx0).toFixed(1) + '" y1="' + padT + '" y2="' + (ht - padB) + '"/>';
    if (big) {
      labels += '<span class="gc-curve-lb gc-curve-lb--y" style="right:calc(' + pc(w - padL, w) + ' + 8px);top:' + pc(Y(gy), ht) + '">' + pgNum(gy, 2) + '</span>';
      labels += '<span class="gc-curve-lb gc-curve-lb--x" style="left:' + pc(X(gx0), w) + ';top:' + pc(ht - padB + 6, ht) + '">' + pgNum(gx0, 2) + '</span>';
    }
  }
  var base = Y(Math.max(y0, Math.min(0, y1)));
  svg += '<line class="gc-curve-axis" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + base.toFixed(1) + '" y2="' + base.toFixed(1) + '"/>';
  var line = pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
  svg += '<polygon class="gc-curve-area" points="' + X(pts[0][0]).toFixed(1) + ',' + base.toFixed(1) + ' ' + line + ' ' + X(pts[pts.length - 1][0]).toFixed(1) + ',' + base.toFixed(1) + '"/>';
  svg += '<polyline class="gc-curve-line" points="' + line + '"/>';
  (keys || []).forEach(function (k) {
    if (!isFinite(k.time) || !isFinite(k.value)) return;
    var c = X(k.time).toFixed(1) + '" y1="' + Y(k.value).toFixed(1) + '" x2="' + X(k.time).toFixed(1) + '" y2="' + Y(k.value).toFixed(1);
    svg += '<line class="gc-curve-dot" x1="' + c + '"/><line class="gc-curve-dot-in" x1="' + c + '"/>';
  });
  return svg + '</svg>' + labels;
}

function pgCurveControl(v, set, disabled, label, path) {
  var cur = v && typeof v === 'object' ? v : { keys: [] };
  var keys = (cur.keys || []).slice();
  var box = h('div', { class: 'gc-curve', 'data-pg-path': path });
  var plot = h('div', { class: 'gc-curve-plot' });
  plot.innerHTML = pgCurveSvg(keys, 320, 88);
  var range = function (ks) {
    if (!ks.length) return gx('بدون نقطه', 'No points');
    var vs = ks.map(function (k) { return k.value; });
    return gx(pgNum(ks.length) + ' نقطه، ' + pgNum(Math.min.apply(null, vs)) + ' تا ' + pgNum(Math.max.apply(null, vs)), ks.length + ' points · ' + pgNum(Math.min.apply(null, vs)) + ' to ' + pgNum(Math.max.apply(null, vs)));
  };
  box.appendChild(plot);
  box.appendChild(h('div', { class: 'gc-curve-foot' },
    h('span', { class: 'gc-curve-sum', text: range(keys) }),
    disabled ? null : h('button', { type: 'button', class: 'gc-link', text: gx('ویرایش', 'Edit'), onclick: function () { pgCurveDialog(label, cur, function (nv) { set(nv); cur = nv; keys = nv.keys.slice(); plot.innerHTML = pgCurveSvg(keys, 320, 88); box.querySelector('.gc-curve-sum').textContent = range(keys); }); } })));
  return box;
}

function pgCurveDialog(label, cur, done) {
  var keys = (cur.keys || []).map(function (k) { return Object.assign({}, k); });
  var plot = h('div', { class: 'gc-curve-plot gc-curve-plot--lg' });
  var rows = h('div', { class: 'gc-keys' });
  function redraw() { plot.innerHTML = pgCurveSvg(keys, 480, 200, true); }
  function live(el, put) {
    el.addEventListener('input', function () {
      var raw = pgPlain(el.value);
      if (raw === '' || isNaN(Number(raw))) return;
      put(Number(raw));
      redraw();
    });
    return el;
  }
  function draw() {
    clear(rows);
    rows.appendChild(h('div', { class: 'gc-keys-head' }, h('span', { text: '#' }), h('span', { text: gx('زمان', 'Time') }), h('span', { text: gx('مقدار', 'Value') }), h('span')));
    keys.forEach(function (k, i) {
      rows.appendChild(h('div', { class: 'gc-keys-row' },
        h('span', { class: 'gc-keys-n', text: pgNum(i + 1) }),
        live(pgNumInput(k.time, function (n) { k.time = n; redraw(); }, { label: gx('زمان', 'Time') + ' ' + (i + 1) }), function (n) { k.time = n; }),
        live(pgNumInput(k.value, function (n) { k.value = n; redraw(); }, { label: gx('مقدار', 'Value') + ' ' + (i + 1) }), function (n) { k.value = n; }),
        pgBtn('', { icon: 'trash', class: 'pg-icbtn', title: gx('حذف نقطه', 'Remove point'), disabled: keys.length <= 1, onclick: function () { keys.splice(i, 1); draw(); redraw(); } })));
    });
  }
  draw();
  redraw();
  pgDialog(label, [plot, rows, pgBtn(gx('نقطهٔ تازه', 'Add point'), { icon: 'plus', class: 'gc-addkey', onclick: function () {
    var last = keys[keys.length - 1] || { time: 0, value: 0 };
    keys.push({ time: Number(last.time) + 1, value: Number(last.value), inTangent: 0, outTangent: 0, inWeight: 0, outWeight: 0, weightedMode: 0 });
    draw();
    redraw();
  } })], function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('اعمال', 'Apply'), { variant: 'primary', onclick: function () {
      keys.sort(function (a, b) { return a.time - b.time; });
      done(Object.assign({}, cur, { keys: keys }));
      close();
    } })];
  }, 'curve');
}

function pgListControl(ed, path, f, refs, disabled) {
  var list = (ed.value(path) || []).slice();
  var of = f.of || { type: 'string' };
  if (of.type === 'float' || of.type === 'double' || of.type === 'int' || of.type === 'long') return pgNumList(list, function (nl) { ed.change(path, nl); }, of, disabled, gtx(f.label), path);
  var box = h('div', { class: 'pg-list', 'data-pg-path': path });
  function commit() { ed.change(path, list.slice()); draw(); }
  function itemControl(i) {
    var item = list[i];
    if (of.type === 'struct') {
      var obj = Object.assign({}, item || {});
      return h('div', { class: 'pg-list-struct' }, (of.fields || []).map(function (sf) {
        var fake = { value: function () { return obj[sf.name]; }, change: function (_, nv) { obj[sf.name] = nv; list[i] = Object.assign({}, obj); ed.change(path, list.slice()); }, tp: ed.tp };
        return h('label', { class: 'pg-mini' }, h('span', { class: 'pg-mini-label', text: gtx(sf.label) }), pgControl(fake, sf.name, sf, refs, disabled));
      }));
    }
    var fake1 = { value: function () { return list[i]; }, change: function (_, nv) { list[i] = nv; ed.change(path, list.slice()); }, tp: ed.tp };
    return pgControl(fake1, '', of, refs, disabled);
  }
  function draw() {
    clear(box);
    list.forEach(function (_, i) {
      box.appendChild(h('div', { class: 'pg-list-row' },
        h('span', { class: 'pg-list-n', text: pgNum(i + 1) }),
        h('div', { class: 'pg-list-ctl' }, itemControl(i)),
        disabled ? null : h('div', { class: 'pg-list-tools' },
          pgBtn('', { icon: 'up', title: gx('بالا', 'Up'), disabled: i === 0, class: 'pg-icbtn', onclick: function () { var x = list[i]; list[i] = list[i - 1]; list[i - 1] = x; commit(); } }),
          pgBtn('', { icon: 'trash', title: gx('حذف', 'Remove'), class: 'pg-icbtn', onclick: function () { list.splice(i, 1); commit(); } }))));
    });
    if (!list.length) box.appendChild(h('p', { class: 'pg-muted', text: gx('خالی', 'Empty') }));
    if (!disabled) box.appendChild(pgBtn(gx('افزودن', 'Add'), { icon: 'plus', class: 'pg-add', onclick: function () {
      var nv = of.type === 'struct' ? {} : of.type === 'ref' ? null : (of.type === 'float' || of.type === 'double' || of.type === 'int' || of.type === 'long') ? 0 : of.type === 'bool' ? false : '';
      if (of.type === 'struct') (of.fields || []).forEach(function (sf) { if (sf.default !== undefined) nv[sf.name] = sf.default; });
      list.push(nv);
      commit();
    } }));
  }
  draw();
  return box;
}

function pgNumList(list, onchange, of, disabled, label, path) {
  var box = h('div', { class: 'gc-nums', 'data-pg-path': path });
  function draw() {
    clear(box);
    list.forEach(function (v, i) {
      box.appendChild(h('span', { class: 'gc-num' },
        pgNumInput(v, function (n) { list[i] = n; onchange(list.slice()); }, { int: of.type === 'int' || of.type === 'long', disabled: disabled, label: label + ' ' + (i + 1) }),
        disabled ? null : h('button', { type: 'button', class: 'gc-num-x', 'aria-label': gx('حذف', 'Remove'), text: '×', onclick: function () { list.splice(i, 1); onchange(list.slice()); draw(); } })));
    });
    if (!disabled) box.appendChild(h('button', { type: 'button', class: 'gc-num-add', 'aria-label': gx('افزودن', 'Add'), onclick: function () { list.push(list.length ? list[list.length - 1] : 0); onchange(list.slice()); draw(); } }, pgIcon('plus')));
  }
  draw();
  return box;
}

function pgField(ed, leaf, refs, ctx) {
  ctx = ctx || {};
  var f = leaf.field;
  var entry = ed.entry;
  var owner = (entry.owners && entry.owners[leaf.path]) || 'both';
  var locked = f.locked || (ed.tp.idField && f.name === ed.tp.idField) || ctx.readOnly;
  var disabled = !!(locked || owner === 'unity');
  var held = (entry.hold || []).indexOf(leaf.path) !== -1;
  var pending = (entry.pending || []).indexOf(leaf.path) !== -1;
  var label = pgLabel(f);
  var ctl = pgControl(ed, leaf.path, f, refs, disabled);
  var refSlot = null;
  if (f.type === 'ref') {
    refSlot = h('span', { class: 'gc-ref-slot' });
    var paint = function (id) { clear(refSlot); var a = pgRefLink(f, id, ctx); if (a) refSlot.appendChild(a); };
    paint(pgRefId(ed.value(leaf.path)));
    ctl.addEventListener('change', function () { paint(ctl.value === '__obj' ? '' : ctl.value); });
  }
  var wide = f.type === 'list' || f.type === 'text' || f.type === 'flags' || f.type === 'layermask' || f.type === 'gradient' || (f.type === 'struct' && f.unity !== 'SceneIdReference');
  var tip = (f.unity ? f.unity + ' ' : '') + leaf.path + (f.min != null && f.max != null ? ' · ' + f.min + '…' + f.max : f.min != null ? ' · ≥ ' + f.min : '');
  var wrap = h('div', { class: 'gc-f' + (wide ? ' gc-f--wide' : '') + (f.type === 'curve' ? ' gc-f--curve' : '') + (held ? ' pg-f--held' : ''), 'data-pg-field': leaf.path },
    h('div', { class: 'gc-f-top' },
      h('span', { class: 'gc-f-label', title: tip, text: label }),
      pending ? h('span', { class: 'gc-dot gc-dot--warn', title: gx('هنوز به یونیتی نرسیده', 'Not in Unity yet') }) : null,
      disabled ? h('span', { class: 'gc-lock', title: owner === 'unity' ? gx('فقط از یونیتی عوض می‌شود', 'Changed only in Unity') : gx('قفل', 'Locked') }, pgIcon('lock')) : null,
      refSlot),
    ctl,
    held ? h('a', { class: 'gc-held', href: ctx.syncHref || pgFam().sync, text: gx('تعارض با یونیتی', 'Conflict with Unity') }) : null);
  ed.controls[leaf.path] = wrap;
  return wrap;
}

function pgSections(ed, refs, opts) {
  opts = opts || {};
  var tp = ed.tp;
  var leaves = pgLeaves(tp).filter(function (l) { return !opts.only || opts.only.indexOf(l.path.split('.')[0]) !== -1; });
  var secs = (tp.sections && tp.sections.length ? tp.sections : [{ key: '', label: tp.label }]);
  var out = [];
  var used = {};
  secs.forEach(function (sec) {
    if (opts.sections && opts.sections.indexOf(sec.key) === -1) return;
    var mine = leaves.filter(function (l) {
      var top = tp.fields.filter(function (x) { return x.name === l.path.split('.')[0]; })[0];
      var sk = (l.field.section || (top && top.section) || '');
      return sk === sec.key || (!sk && sec === secs[0]);
    });
    if (!mine.length) return;
    mine.forEach(function (l) { used[l.path] = true; });
    out.push({ id: tp.short + '-' + (sec.key || 'main'), entry: ed.entry.assetId, label: gtx(sec.label), fields: mine.map(function (l) { return pgField(ed, l, refs, opts); }) });
  });
  var rest = opts.sections ? [] : leaves.filter(function (l) { return !used[l.path]; });
  if (rest.length) out.push({ id: tp.short + '-rest', entry: ed.entry.assetId, label: gx('سایر', 'Other'), fields: rest.map(function (l) { return pgField(ed, l, refs, opts); }) });
  return out;
}

function pgSecNode(sec, extra) {
  return h('section', { class: 'gc-sec', id: 'gc-' + sec.id, 'data-pg-card': sec.id, 'data-gc-entry': sec.entry || null },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: sec.label }), extra || null),
    h('div', { class: 'gc-grid' }, sec.fields));
}

function pgForm(ed, refs, opts) {
  opts = opts || {};
  var tp = ed.tp;
  var leaves = pgLeaves(tp).filter(function (l) { return !opts.only || opts.only.indexOf(l.path.split('.')[0]) !== -1; });
  var sections = (tp.sections && tp.sections.length ? tp.sections : [{ key: '', label: tp.label }]).slice();
  var out = [];
  var used = {};
  sections.forEach(function (sec) {
    if (opts.sections && opts.sections.indexOf(sec.key) === -1) return;
    var mine = leaves.filter(function (l) {
      var top = tp.fields.filter(function (x) { return x.name === l.path.split('.')[0]; })[0];
      var s = (l.field.section || (top && top.section) || '');
      return s === sec.key || (!s && sec === sections[0]);
    });
    if (!mine.length) return;
    mine.forEach(function (l) { used[l.path] = true; });
    var grid = h('div', { class: 'pg-grid' }, mine.map(function (l) { return pgField(ed, l, refs, opts); }));
    out.push(opts.flat ? grid : pgCard(gtx(sec.label), opts.sub || (tp.short + ' · ' + (ed.entry.name || '')), grid, { icon: opts.icon || 'cube', name: tp.short + '.' + sec.key }));
  });
  var rest = opts.sections ? [] : leaves.filter(function (l) { return !used[l.path]; });
  if (rest.length) {
    var g2 = h('div', { class: 'pg-grid' }, rest.map(function (l) { return pgField(ed, l, refs, opts); }));
    out.push(opts.flat ? g2 : pgCard(gx('سایر فیلدها', 'Other fields'), tp.short, g2, { icon: 'cube' }));
  }
  var extra = Object.keys(ed.entry.data || {}).filter(function (k) { return !tp.fields.some(function (f) { return f.name === k; }) && k.indexOf('m_') !== 0; });
  if (extra.length && !opts.only && !opts.sections) {
    out.push(pgCard(gx('فیلدهای دیگر یونیتی (فقط نمایش)', 'Other Unity fields (view only)'), tp.short,
      h('dl', { class: 'pg-dl' }, extra.map(function (k) { return [h('dt', { dir: 'ltr', text: k }), h('dd', { dir: 'ltr', text: pgVal(ed.entry.data[k]) })]; })), { icon: 'lock', tone: 'muted' }));
  }
  return out;
}

function pgSaveBar(editors, onsaved, extra) {
  var count = h('span', { class: 'pg-savebar-count', 'aria-live': 'polite' });
  var save = pgBtn(gx('ذخیره', 'Save'), { variant: 'primary', data: { 'pg-save': '' } });
  var discard = pgBtn(gx('لغو', 'Discard'), { data: { 'pg-discard': '' } });
  var title = gx('تغییرات ذخیره نشده‌اند', 'Unsaved changes');
  var bar = h('div', { class: 'pg-savebar gc-savebar', role: 'region', 'aria-label': title, hidden: true },
    pgIcon('alert', 'gc-savebar-ic'),
    h('div', { class: 'gc-savebar-text' }, h('strong', { class: 'gc-savebar-title', text: title }), count),
    h('div', { class: 'pg-savebar-btns' }, discard, save, extra || null));
  bar.refresh = function () {
    var n = editors().reduce(function (s, e) { return s + (e ? e.dirty() : 0); }, 0);
    bar.hidden = !n;
    count.textContent = gx(pgNum(n) + ' تغییر؛ پیش از رفتن ذخیره کنید', n + ' change' + (n === 1 ? '' : 's') + '; save before you leave');
  };
  save.addEventListener('click', function () {
    busy(save, true);
    pgSaveAll(editors()).then(function (done) {
      toast('success', gx('ذخیره شد', 'Saved'));
      onsaved(done);
    }).catch(function (err) {
      toast('error', pgCodeText(err));
      var c = err && err.field && document.querySelector('[data-pg-field="' + String(err.field).replace(/"/g, '') + '"]');
      if (c) { c.classList.add('pg-f--error'); c.scrollIntoView({ block: 'center' }); }
    }).then(function () { busy(save, false); });
  });
  discard.addEventListener('click', function () { onsaved([]); });
  return bar;
}

function pgDialog(title, body, actions, name) {
  var root;
  function close() { root.remove(); document.removeEventListener('keydown', key); }
  function key(e) { if (e.key === 'Escape' && !document.querySelector('.k-pop-layer')) close(); }
  var box = h('div', { class: 'pg-dialog k-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-pg-dialog': name || '' },
    h('div', { class: 'k-modal-head' }, h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title })), pqIconBtn('close', gx('بستن', 'Close'), function () { close(); }, 'pg-icbtn')),
    h('div', { class: 'k-modal-body pg-dialog-body' }, body),
    h('div', { class: 'k-modal-foot pg-dialog-foot' }, actions(close)));
  var holder = h('div', { class: 'k-dialog-holder' }, box);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) close(); });
  root = h('div', { class: 'k-layer', 'data-l10n-skip': '', 'data-pp': 'dialog', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(root);
  pqKitify(root);
  document.addEventListener('keydown', key);
  var first = box.querySelector('.k-modal-body input:not([type=hidden]), .k-modal-body .k-select-btn, .k-modal-body textarea');
  if (first) first.focus();
  return close;
}

function pgTime(v) { return v ? pgWhen(v) : '—'; }

function pgDate(v) { var d = new Date(v); return isNaN(d) ? null : d; }

function pgSameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

function pgDay(v) {
  var d = pgDate(v);
  if (!d) return '';
  var now = new Date();
  var y = new Date(now.getTime() - 86400000);
  if (pgSameDay(d, now)) return gx('امروز', 'Today');
  if (pgSameDay(d, y)) return gx('دیروز', 'Yesterday');
  try { return d.toLocaleDateString(pqLang() === 'fa' ? 'fa-IR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d.toISOString().slice(0, 10); }
}

function pgClock(v) {
  var d = pgDate(v);
  if (!d) return '';
  try { return d.toLocaleTimeString(pqLang() === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); } catch (e) { return d.toISOString().slice(11, 16); }
}

function pgWhen(v) {
  if (!pgDate(v)) return '—';
  return pgDay(v) + gx('، ساعت ', ', ') + pgClock(v);
}

function pgActor(a) {
  if (!a) return '';
  var m = String(a).match(/^([a-z-]+):(.*)$/);
  if (!m) return a;
  var k = m[1], r = m[2].trim();
  if (k === 'console') return r || gx('کنسول', 'Console');
  if (k === 'unity-sync') return gx('یونیتی', 'Unity') + (r ? ' · ' + r : '');
  if (k === 'editor') return /^garage import/.test(r) ? gx('ورود از پروژهٔ یونیتی', 'Unity project import') : gx('ادیتور یونیتی', 'Unity editor');
  return r || a;
}

var pgLabelCache = {};

function pgFieldLabel(type, path) {
  var sc = pgSchemaCache;
  if (!sc) return path;
  var tp = sc.byType[type] || sc.byShort[type];
  if (!tp) return path;
  var map = pgLabelCache[tp.type];
  if (!map) {
    map = pgLabelCache[tp.type] = {};
    pgLeaves(tp).forEach(function (l) { map[l.path] = pgLabel(l.field); });
    tp.fields.forEach(function (f) { if (!map[f.name]) map[f.name] = pgLabel(f); });
  }
  if (map[path]) return map[path];
  var top = String(path).split('.')[0];
  return map[top] ? map[top] + ' › ' + String(path).slice(top.length + 1) : path;
}

function pgTabs(tabs, active, onpick) {
  var bar = h('div', { class: 'pg-tabs', role: 'tablist' });
  tabs.forEach(function (tb) {
    var on = tb.id === active;
    var b = h('button', { type: 'button', role: 'tab', class: 'pg-tab' + (on ? ' pg-tab--on' : ''), 'aria-selected': on ? 'true' : 'false', 'data-pg-tab': tb.id, onclick: function () { var before = location.hash; pgMemoOn = true; onpick(tb.id); if (location.hash === before) pgMemoOn = false; } },
      tb.icon ? pgIcon(tb.icon) : null, h('span', { text: tb.label }), tb.count ? h('span', { class: 'pg-tab-count' + (tb.tone ? ' pg-tab-count--' + tb.tone : ''), text: pgNum(tb.count) }) : null);
    bar.appendChild(b);
  });
  return bar;
}

function pgGo(hash) { if (location.hash !== hash) location.hash = hash; else { pqMounted = null; pqSchedule(); } }
