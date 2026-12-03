var SHAD_ROLES = ['manager', 'teacher', 'student', 'user'];
var SHAD_SERIES = ['daily', 'weekly', 'monthly'];
var SHAD_RANGES = [7, 30, 90];
var SHAD_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var SHAD_KNOWN_METRICS = ['visits', 'successful_logins', 'unique_users'];
var SHAD_SKIP_KEYS = ['bucket_start', 'bucket_end', 'label', 'link_id', 'id'];

ICONS.shad = '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>';

function shadLinkLines(text) {
  return String(text || '').split(/[\s,]+/).map(function (s) { return toLatinDigits(s).trim().toLowerCase(); }).filter(Boolean);
}

function shadLinkProblem(text) {
  var bad = shadLinkLines(text).filter(function (s) { return !SHAD_UUID_RE.test(s); });
  return bad.length ? t('shad.linkIds.bad', { id: bad[0] }) : null;
}

function shadPasswordInput(values, change) {
  var input = h('input', { type: 'password', class: INPUT_MD + ' font-mono text-sm', dir: 'ltr', 'data-ltr': '', autocomplete: 'new-password', spellcheck: 'false', 'aria-label': t('f.shad.password'),
    placeholder: values.passwordSet ? t('shad.password.keep', { hint: values.passwordHint || '' }) : t('shad.password.none'), 'data-shad-password': '' });
  input.addEventListener('input', function () { change(input.value); });
  return input;
}

function shadFields(values) {
  values.linkIdsText = (values.linkIds || []).join('\n');
  values.password = '';
  if (!values.roles) values.roles = SHAD_ROLES.slice();
  return [
    { name: 'isEnabled', type: 'bool', inline: true, label: 'f.shad.enabled', hint: 'f.shad.enabled.hint' },
    { type: 'heading', label: 'shad.merchant' },
    { name: 'baseUrl', type: 'text', ltr: true, label: 'f.shad.baseUrl', hint: 'f.shad.baseUrl.hint', required: true },
    { type: 'row', fields: [
      { name: 'username', type: 'text', ltr: true, label: 'f.shad.username', hint: 'f.shad.username.hint' },
      { name: 'password', type: 'custom', label: 'f.shad.password', hint: values.passwordSet ? 'f.shad.password.set' : 'f.shad.password.hint', build: function (cur, change, vals) { return shadPasswordInput(vals, change); } }
    ] },
    { name: 'timeoutSeconds', type: 'number', label: 'f.shad.timeout', hint: 'f.shad.timeout.hint', required: true, min: 2, max: 60 },
    { type: 'heading', label: 'shad.access' },
    { name: 'roles', type: 'multi', label: 'f.shad.roles', hint: 'f.shad.roles.hint', required: true, options: function () { return SHAD_ROLES.map(function (r) { return { value: r, label: t('shad.role.' + r) }; }); } },
    { name: 'linkIdsText', type: 'textarea', ltr: true, rows: 3, optional: true, label: 'f.shad.linkIds', hint: 'f.shad.linkIds.hint', check: function (v) { return shadLinkProblem(v); } },
    { type: 'heading', label: 'shad.accounts' },
    { name: 'identity', type: 'select', noPlaceholder: true, required: true, label: 'f.shad.identity', hint: 'f.shad.identity.hint', options: function () { return ['uuid', 'userHash'].map(function (v) { return { value: v, label: t('shad.identity.' + v) }; }); } },
    { name: 'nameEveryLogin', type: 'bool', inline: true, label: 'f.shad.nameEveryLogin', hint: 'f.shad.nameEveryLogin.hint' }
  ];
}

function shadPayload(p) {
  var out = {
    isEnabled: !!p.isEnabled,
    baseUrl: String(p.baseUrl || '').trim(),
    username: String(p.username || '').trim(),
    roles: p.roles || [],
    linkIds: shadLinkLines(p.linkIdsText),
    identity: p.identity || 'uuid',
    nameEveryLogin: !!p.nameEveryLogin,
    timeoutSeconds: p.timeoutSeconds
  };
  if (p.password) out.password = p.password;
  return out;
}

function shadNotices(v, meta) {
  var box = h('div', { class: 'flex flex-col gap-2 mb-4', 'data-shad-notices': '' });
  if (!v.isEnabled) box.appendChild(notice('secondary', t('shad.notice.off')));
  else if (!meta.passwordSet && !v.password) box.appendChild(notice('warning', t('shad.notice.noPassword')));
  else box.appendChild(notice('success', t('shad.notice.on', { n: fmtNum(meta.accounts || 0), d: fmtNum(meta.last24h || 0) })));
  return box;
}

function shadTestBox(getValues) {
  var out = h('div', { class: 'mt-2', 'data-shad-test-result': '', 'aria-live': 'polite' });
  var btn = button({ variant: 'ghost', size: 'sm', icon: 'send', label: t('shad.test'), onclick: function () {
    var v = getValues() || {};
    var body = { baseUrl: String(v.baseUrl || '').trim(), username: String(v.username || '').trim(), timeoutSeconds: v.timeoutSeconds };
    if (v.password) body.password = v.password;
    setBusy(btn, true, t('shad.testing'));
    clear(out);
    pubApi('POST', '/shad/test', body).then(function (res) {
      setBusy(btn, false);
      clear(out).appendChild(notice('success', t('shad.test.ok', { ms: fmtNum(res.ms || 0) })));
    }, function (err) {
      setBusy(btn, false);
      clear(out).appendChild(notice('error', errorText(err)));
    });
  } });
  btn.setAttribute('data-shad-test', '');
  return h('div', { class: 'mb-5' },
    h('div', { class: 'flex flex-wrap items-center gap-3' }, btn, h('span', { class: 'text-xs text-secondary-500 dark:text-secondary-400', text: t('shad.test.hint') })),
    out);
}

function shadSettingsPane(box) {
  var meta = {};
  var last = {};
  var head = h('div', {});
  var tester = shadTestBox(function () { return last; });
  var page = apiPage(pubApi, '/shad/settings', null, function (values) {
    meta = { passwordSet: values.passwordSet, accounts: values.accounts, last24h: values.last24h };
    return shadFields(values);
  }, {
    id: 'shad',
    onchange: function (v, extra) {
      last = v;
      clear(head).appendChild(shadNotices(v, meta));
      if (extra && tester.parentNode !== extra) extra.appendChild(tester);
    },
    fixPayload: function (p) { return shadPayload(p); }
  });
  box.appendChild(head);
  box.appendChild(page.el);
  page.load();
}

function shadDay(d) {
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function shadRange(days, now) {
  var end = now ? new Date(now) : new Date();
  var start = new Date(end.getTime());
  start.setDate(start.getDate() - (days - 1));
  return { from: shadDay(start), to: shadDay(end) };
}

function shadRows(data) {
  if (Array.isArray(data)) return data.filter(function (r) { return r && typeof r === 'object'; });
  if (data && typeof data === 'object') {
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) if (Array.isArray(data[keys[i]])) return shadRows(data[keys[i]]);
  }
  return [];
}

function shadMetrics(rows) {
  var seen = {};
  var out = [];
  rows.forEach(function (r) {
    Object.keys(r).forEach(function (k) {
      if (seen[k] || SHAD_SKIP_KEYS.indexOf(k) !== -1) return;
      if (typeof r[k] === 'number') { seen[k] = true; out.push(k); }
    });
  });
  out.sort(function (a, b) {
    var ia = SHAD_KNOWN_METRICS.indexOf(a), ib = SHAD_KNOWN_METRICS.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  return out;
}

function shadSummaryTiles(data) {
  var src = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  if (src.totals && typeof src.totals === 'object') src = src.totals;
  return shadMetrics([src]).map(function (k) { return { key: k, value: src[k] }; });
}

function shadMetricLabel(k) {
  return has('shad.metric.' + k) ? t('shad.metric.' + k) : k.replace(/_/g, ' ');
}

function shadPeriodLabel(r) {
  if (lang() === 'fa' && r.label) return String(r.label);
  return String(r.bucket_start || r.label || '').slice(0, 10);
}

function shadReportSkeleton() {
  return h('div', { 'data-shad-skeleton': '' },
    h('div', { class: 'grid grid-cols-3 gap-3 mb-4' }, [0, 1, 2].map(function () {
      return h('div', { class: 'rounded-md border border-secondary-200 dark:border-secondary-700 px-3 py-2' }, bar('50%', 'h-3 mb-2'), bar('35%', 'h-6'));
    })),
    card(h('div', { class: 'p-4' }, bar('30%', 'h-4 mb-3'), bar('100%', 'h-40'))),
    h('div', { class: 'mt-4' }, card(h('div', { class: 'p-4 flex flex-col gap-2' }, bar('90%'), bar('80%'), bar('85%'), bar('70%')))));
}

function shadSeriesTable(rows, metrics, firstLabel) {
  var cols = [{ label: firstLabel }].concat(metrics.map(function (m) { return { label: shadMetricLabel(m), align: 'end' }; }));
  return table(cols, rows.map(function (r) {
    return { item: r, cells: [h('span', { class: 'whitespace-nowrap', text: r.link_id ? String(r.name || r.title || r.link_id) : shadPeriodLabel(r) })].concat(metrics.map(function (m) {
      return h('span', { class: 'tabular-nums', text: fmtNum(r[m] || 0) });
    })) };
  }));
}

function shadReportsPane(box, settings) {
  var st = { days: 30, series: 'daily', link: '' };
  var body = h('div', { 'data-shad-reports': '' });
  var links = (settings && settings.linkIds) || [];
  var controls = h('div', { class: 'flex flex-wrap items-center gap-3 mb-4' },
    segmented(SHAD_RANGES.map(function (d) { return { value: String(d), label: t('shad.range', { n: fmtNum(d) }) }; }), String(st.days), function (v) { st.days = Number(v); load(); }, t('shad.range.label')),
    segmented(SHAD_SERIES.map(function (s) { return { value: s, label: t('shad.series.' + s) }; }), st.series, function (v) { st.series = v; load(); }, t('shad.series.label')),
    links.length ? h('div', { class: 'max-w-full', style: 'width:16rem', 'data-shad-link-filter': '' }, selectInput('', [{ value: '', label: t('shad.link.all') }].concat(links.map(function (l) { return { value: l, label: l }; })), function (v) { st.link = v || ''; load(); }, { label: t('shad.link.label'), placeholder: false })) : null,
    refreshButton(function () { load(); }));
  box.appendChild(controls);
  box.appendChild(body);
  var seq = 0;
  function q(extra) {
    var r = shadRange(st.days);
    var p = { from: r.from, to: r.to };
    if (st.link) p.linkId = st.link;
    return qs(Object.assign(p, extra || {}));
  }
  function load() {
    var my = ++seq;
    clear(body).appendChild(shadReportSkeleton());
    Promise.all([pubApi('GET', '/shad/reports/summary' + q()), pubApi('GET', '/shad/reports/' + st.series + q()), pubApi('GET', '/shad/reports/links' + q())]).then(function (all) {
      if (my !== seq || !body.isConnected) return;
      paint(all[0], all[1], all[2]);
    }, function (err) {
      if (my !== seq) return;
      clear(body).appendChild(errorBlock(err, load));
    });
  }
  function paint(sum, series, perLink) {
    clear(body);
    var tiles = shadSummaryTiles(sum && sum.data);
    body.appendChild(h('div', { class: 'grid grid-cols-3 gap-3 mb-4', 'data-shad-summary': '' }, tiles.length ? tiles.map(function (x) {
      var tile = statTile(shadMetricLabel(x.key), x.value);
      tile.setAttribute('data-shad-metric', x.key);
      return tile;
    }) : [h('p', { class: 'text-sm text-secondary-500', text: t('shad.report.empty') })]));
    var rows = shadRows(series && series.data);
    var metrics = shadMetrics(rows);
    var chartCard = h('div', { class: 'p-4', 'data-shad-series': st.series },
      h('h3', { class: 'font-medium mb-3', text: t('shad.series.title.' + st.series) }));
    if (!rows.length || !metrics.length) chartCard.appendChild(emptyBlock(t('shad.report.empty'), t('shad.report.empty.hint')));
    else chartCard.appendChild(inLineChart({ name: 'shad-' + st.series, title: t('shad.series.title.' + st.series), labels: rows.map(shadPeriodLabel), series: metrics.map(function (m) { return { key: m, name: shadMetricLabel(m), values: rows.map(function (r) { return Number(r[m] || 0); }) }; }) }));
    body.appendChild(card(chartCard));
    if (rows.length && metrics.length) body.appendChild(h('div', { class: 'mt-4', 'data-shad-table': '' }, shadSeriesTable(rows, metrics, t('shad.col.period'))));
    var lrows = shadRows(perLink && perLink.data);
    var lmetrics = shadMetrics(lrows);
    if (lrows.length && lmetrics.length) {
      body.appendChild(h('h3', { class: 'font-medium mt-6 mb-2', text: t('shad.links.title') }));
      body.appendChild(h('div', { 'data-shad-links': '' }, shadSeriesTable(lrows, lmetrics, t('shad.col.link'))));
    }
  }
  load();
}

function shadPage(container, query) {
  var tab = query && query.tab === 'reports' ? 'reports' : 'settings';
  var frame = tabFrame(t('desc.shad'));
  clear(container).appendChild(frame.el);
  var pane = h('div', {});
  var settings = null;
  var tabs = segmented([{ value: 'settings', label: t('shad.tab.settings') }, { value: 'reports', label: t('shad.tab.reports') }], tab, function (v) {
    tab = v;
    replaceHash(hashFor('shad', null, v === 'reports' ? { tab: 'reports' } : {}));
    paint();
  }, t('tab.shad'), 'md');
  tabs.setAttribute('data-shad-tabs', '');
  frame.content.appendChild(h('div', { class: 'mb-4' }, tabs));
  frame.content.appendChild(pane);
  function paint() {
    clear(pane);
    if (tab === 'settings') { shadSettingsPane(pane); return; }
    if (settings) { shadReportsPane(pane, settings); return; }
    pane.appendChild(shadReportSkeleton());
    pubApi('GET', '/shad/settings').then(function (res) {
      settings = res || {};
      if (tab !== 'reports') return;
      clear(pane);
      if (!settings.passwordSet || !settings.username) pane.appendChild(notice('warning', t('shad.report.noCreds')));
      else shadReportsPane(pane, settings);
    }, function (err) { clear(pane).appendChild(errorBlock(err, paint)); });
  }
  paint();
}

function shadPlayerCell(p) {
  if (!p || !p.shad) return null;
  var name = [p.shad.firstName, p.shad.lastName].filter(Boolean).join(' ');
  return h('div', { class: 'min-w-0', 'data-player-shad': p.shad.role || '' },
    h('div', { class: 'text-xs text-secondary-500 dark:text-secondary-400 mb-1', text: t('pc.shad') }),
    h('div', { class: 'flex flex-wrap items-center gap-2 text-sm' },
      tag(has('shad.role.' + p.shad.role) ? t('shad.role.' + p.shad.role) : String(p.shad.role || ''), 'secondary'),
      name ? h('span', { class: 'truncate', text: name }) : null),
    p.shad.lastLoginAt ? h('p', { class: 'text-xs text-secondary-500 mt-1', text: t('pc.shad.last', { date: fmtDate(p.shad.lastLoginAt, true) }) }) : null);
}
