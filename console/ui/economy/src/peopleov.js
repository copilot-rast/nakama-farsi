var PO_PLATFORM_ICON = { android: 'game', ios: 'game', web: 'globe', windows: 'grid', mac: 'grid', linux: 'grid' };

function poNum(n) {
  return fmtNum(Number(n) || 0, { maximumFractionDigits: 0 });
}

function poDelta(today, prev) {
  today = Number(today) || 0;
  prev = Number(prev) || 0;
  if (!prev) return null;
  var pct = Math.round((today - prev) / prev * 100);
  return { dir: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat', text: (pct > 0 ? '+' : pct < 0 ? '−' : '') + fmtNum(Math.abs(pct)) + '%' };
}

function poCountry(code) {
  if (!code) return t('po.unknown');
  try {
    return new Intl.DisplayNames([locale()], { type: 'region' }).of(code.toUpperCase()) || code;
  } catch (e) {
    return code;
  }
}

function poPlatform(key) {
  if (!key) return t('po.unknown');
  return has('po.platform.' + key) ? t('po.platform.' + key) : key;
}

function poDayLabel(day) {
  var d = new Date(day + 'T12:00:00');
  if (isNaN(d.getTime())) return day;
  return new Intl.DateTimeFormat(locale(), dateOpts({ day: 'numeric', month: 'long' })).format(d);
}

function poChart(days, field) {
  var max = Math.max.apply(null, days.map(function (d) { return Number(d[field]) || 0; }).concat([1]));
  var nice = poNice(max);
  var box = h('div', { class: 'k-po-chart', 'data-po-chart': field });
  var grid = h('div', { class: 'k-po-chart-grid', 'aria-hidden': 'true' });
  [1, 0.5, 0].forEach(function (k) {
    grid.appendChild(h('div', { class: 'k-po-chart-line' }, h('span', { class: 'k-po-chart-tick', text: poNum(nice * k) })));
  });
  box.appendChild(grid);
  var bars = h('div', { class: 'k-po-chart-bars', role: 'img', 'aria-label': t('po.chart.' + field) });
  var tip = h('div', { class: 'k-po-chart-tip', hidden: true });
  days.forEach(function (d, i) {
    var v = Number(d[field]) || 0;
    var col = h('div', { class: 'k-po-chart-col' + (i === days.length - 1 ? ' k-po-chart-col--today' : ''), style: '--v:' + (v / nice).toFixed(4) + ';--i:' + i, 'data-day': d.day },
      h('span', { class: 'k-po-chart-bar' }));
    col.addEventListener('mouseenter', function () {
      tip.hidden = false;
      clear(tip).appendChild(h('span', { class: 'k-po-chart-tip-day', text: poDayLabel(d.day) }));
      tip.appendChild(h('b', { text: poNum(v) }));
      var r = col.getBoundingClientRect();
      var br = bars.getBoundingClientRect();
      tip.style.insetInlineStart = (document.documentElement.dir === 'rtl' ? br.right - r.right : r.left - br.left) + r.width / 2 + 'px';
    });
    bars.appendChild(col);
  });
  bars.addEventListener('mouseleave', function () { tip.hidden = true; });
  box.appendChild(bars);
  box.appendChild(tip);
  var axis = h('div', { class: 'k-po-chart-axis', 'aria-hidden': 'true' });
  [0, Math.floor(days.length / 2), days.length - 1].forEach(function (i) {
    if (days[i]) axis.appendChild(h('span', { text: i === days.length - 1 ? t('po.today') : poDayLabel(days[i].day) }));
  });
  box.appendChild(axis);
  return box;
}

function poNice(max) {
  if (max <= 4) return 4;
  var p = Math.pow(10, Math.floor(Math.log10(max)));
  var steps = [1, 2, 2.5, 5, 10];
  for (var i = 0; i < steps.length; i++) if (steps[i] * p >= max) return steps[i] * p;
  return 10 * p;
}

function poShares(list, label, icon) {
  if (!list.length) return kEmpty({ icon: 'chart', title: t('po.shares.empty'), hint: t('po.shares.emptyHint') });
  var total = list.reduce(function (a, x) { return a + (Number(x.players) || 0); }, 0) || 1;
  var max = Math.max.apply(null, list.map(function (x) { return Number(x.players) || 0; }).concat([1]));
  var box = h('ul', { class: 'k-po-shares' });
  list.forEach(function (x, i) {
    var n = Number(x.players) || 0;
    box.appendChild(h('li', { class: 'k-po-share', style: '--w:' + (n / max).toFixed(4) + ';--i:' + i },
      h('div', { class: 'k-po-share-row' },
        h('span', { class: 'k-po-share-name' }, icon ? kIcon(icon(x.key)) : null, kLabel(label(x.key))),
        h('span', { class: 'k-po-share-num' }, h('b', { text: poNum(n) }), h('span', { text: fmtNum(Math.round(n / total * 100)) + '%' }))),
      h('span', { class: 'k-po-share-track' }, h('span', { class: 'k-po-share-fill' }))));
  });
  return box;
}

function poSafety(tt) {
  var rows = [
    { key: 'suspended', icon: 'ban', tone: 'bad', n: tt.suspended, href: hashFor('restrictions', null, { kind: 'suspend', status: 'active' }) },
    { key: 'muted', icon: 'lock', tone: 'warn', n: tt.muted, href: hashFor('restrictions', null, { kind: 'mute', status: 'active' }) },
    { key: 'warned30', icon: 'warn', tone: 'mute', n: tt.warned30, href: hashFor('restrictions', null, { kind: 'warn' }) },
    { key: 'openReports', icon: 'flag', tone: 'info', n: tt.openReports, href: pageAllowed('player-reports') ? hashFor('player-reports') : null },
    { key: 'pendingDeletions', icon: 'trash', tone: 'mute', n: tt.pendingDeletions, href: null }
  ];
  var box = h('ul', { class: 'k-po-list' });
  rows.forEach(function (r) {
    var inner = [h('span', { class: 'k-po-list-ic k-po-tone--' + r.tone }, kIcon(r.icon)), kLabel(t('po.safety.' + r.key), 'k-po-list-label'), h('b', { class: 'k-po-list-num', text: poNum(r.n) })];
    if (r.href) inner.push(h('i', { class: 'k-ic k-po-list-go k-flip', html: kSvg('next') }));
    box.appendChild(h('li', {}, r.href ? h('a', { class: 'k-po-list-row', href: r.href, 'data-po-safety': r.key }, inner) : h('div', { class: 'k-po-list-row', 'data-po-safety': r.key }, inner)));
  });
  return box;
}

function poAgo(iso) {
  var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 3600) return t('up.ago.min', { n: Math.max(1, Math.round(s / 60)) });
  if (s < 86400) return t('up.ago.hour', { n: Math.round(s / 3600) });
  if (s < 86400 * 30) return t('up.ago.day', { n: Math.round(s / 86400) });
  return fmtDate(iso, false);
}

function poRecent(list) {
  if (!list.length) return kEmpty({ icon: 'users', title: t('po.recent.empty') });
  var box = h('ul', { class: 'k-po-list' });
  list.forEach(function (p) {
    var name = p.displayName || p.username || String(p.id).slice(0, 8);
    box.appendChild(h('li', {}, h('a', { class: 'k-po-list-row', href: '#/players/' + encodeURIComponent(p.id), 'data-po-recent': p.id },
      h('span', { class: 'k-po-avatar', 'aria-hidden': 'true', text: name.charAt(0).toUpperCase() }),
      h('span', { class: 'k-po-list-text' }, kLabel(name, 'k-po-list-label'), p.displayName && p.username ? h('span', { class: 'k-po-list-sub', dir: 'ltr', text: p.username }) : null),
      h('span', { class: 'k-po-list-time', text: poAgo(p.createdAt) }))));
  });
  return box;
}

function peopleOverviewPage(container) {
  var frame = pageFrame(t('nav.people.area'), t('desc.players-overview'));
  clear(container).appendChild(frame.el);
  var body = h('div', { class: 'k-po', 'data-players-overview': '' });
  frame.content.appendChild(body);
  var state = { data: null, online: null, field: 'activePlayers', first: true };

  function skeleton() {
    clear(body).setAttribute('aria-busy', 'true');
    var kpis = h('div', { class: 'k-po-kpis' });
    for (var i = 0; i < 4; i++) kpis.appendChild(h('div', { class: 'k-kpi k-po-skel-kpi' },
      h('div', { class: 'k-kpi-top' }, kSkeleton('96px', '14px'), kSkeleton('32px', '32px')),
      h('div', { class: 'k-kpi-value' }, kSkeleton('72px', '28px')),
      h('div', { class: 'k-kpi-foot' }, kSkeleton('120px', '12px'))));
    body.appendChild(kpis);
    var chart = h('div', { class: 'k-po-chart k-po-chart--skel' }, h('div', { class: 'k-po-chart-bars' }, Array.apply(null, Array(30)).map(function (_, i) {
      return h('div', { class: 'k-po-chart-col', style: '--v:' + (0.25 + 0.55 * Math.abs(Math.sin(i * 0.7))).toFixed(3) }, h('span', { class: 'k-po-chart-bar k-skel' }));
    })));
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('po.chart.title'), body: chart }),
      kCard({ title: t('po.reach.title'), body: h('div', { class: 'k-po-reach' }, [0, 1, 2].map(function () { return h('div', { class: 'k-po-reach-item' }, kSkeleton('64px', '12px'), kSkeleton('48px', '24px')); })) })));
    body.appendChild(h('div', { class: 'k-po-row k-po-row--three' }, [0, 1, 2].map(function () {
      return kCard({ title: ' ', body: h('div', { class: 'k-po-skel-list' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'k-po-skel-row' }, kSkeleton('24px', '24px'), kSkeleton('45%', '12px'), kSkeleton('32px', '12px')); })) });
    })));
  }

  function render() {
    var d = state.data;
    var tt = d.totals || {};
    var days = d.days || [];
    clear(body).removeAttribute('aria-busy');
    if (state.first) body.classList.add('k-po-in');
    var kpis = h('div', { class: 'k-po-kpis', 'data-po-kpis': '' });
    kpis.appendChild(poKpiLink(kKpi({ label: t('po.kpi.players'), value: poNum(tt.players), icon: 'users', hint: t('po.kpi.players.hint', { n: poNum(tt.active30) }) }), hashFor('players'), 'players'));
    kpis.appendChild(poKpiLink(kKpi({ label: t('po.kpi.new'), value: poNum(tt.newToday), icon: 'user', delta: poDelta(tt.newToday, tt.newYesterday), hint: t('po.kpi.yesterday', { n: poNum(tt.newYesterday) }) }), null, 'new'));
    kpis.appendChild(poKpiLink(kKpi({ label: t('po.kpi.active'), value: poNum(tt.activeToday), icon: 'activity', delta: poDelta(tt.activeToday, tt.activeYesterday), hint: t('po.kpi.yesterday', { n: poNum(tt.activeYesterday) }) }), hashFor('activity', null, { kind: 'signin' }), 'active'));
    var online = kKpi({ label: t('po.kpi.online'), value: state.online === null ? '–' : poNum(state.online), icon: 'globe', hint: t('po.kpi.online.hint') });
    online.querySelector('.k-kpi-foot').insertBefore(h('span', { class: 'k-po-live', 'aria-hidden': 'true' }), online.querySelector('.k-kpi-foot').firstChild);
    kpis.appendChild(poKpiLink(online, null, 'online'));
    body.appendChild(kpis);

    var chartHost = h('div', { class: 'k-po-chart-host' }, poChart(days, state.field));
    var seg = kSeg([{ value: 'activePlayers', label: t('po.chart.activePlayers') }, { value: 'newPlayers', label: t('po.chart.newPlayers') }], state.field, function (v) {
      state.field = v;
      clear(chartHost).appendChild(poChart(days, v));
    }, t('po.chart.title'));
    seg.classList.add('k-seg--sm');
    seg.setAttribute('data-po-metric', '');
    var sum = days.reduce(function (a, x) { return a + (Number(x.newPlayers) || 0); }, 0);
    var dau = Number(tt.activeToday) || 0;
    var mau = Number(tt.active30) || 0;
    var reach = h('div', { class: 'k-po-reach' },
      poReach(t('po.reach.today'), tt.activeToday),
      poReach(t('po.reach.week'), tt.active7),
      poReach(t('po.reach.month'), tt.active30),
      h('div', { class: 'k-po-reach-foot' },
        h('div', { class: 'k-po-reach-row' }, kLabel(t('po.reach.stick')), h('b', { text: mau ? fmtNum(Math.round(dau / mau * 100)) + '%' : '–' })),
        h('div', { class: 'k-po-reach-row' }, kLabel(t('po.reach.new30')), h('b', { text: poNum(sum) }))));
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('po.chart.title'), desc: t('po.chart.desc'), actions: seg, body: chartHost }),
      kCard({ title: t('po.reach.title'), desc: t('po.reach.desc'), body: reach })));

    body.appendChild(h('div', { class: 'k-po-row k-po-row--three' },
      kCard({ title: t('po.platforms.title'), desc: t('po.shares.desc'), body: poShares(d.platforms || [], poPlatform, function (k) { return PO_PLATFORM_ICON[k] || 'grid'; }) }),
      kCard({ title: t('po.countries.title'), desc: t('po.shares.desc'), body: poShares(d.countries || [], poCountry, null) }),
      kCard({ title: t('po.safety.title'), desc: t('po.safety.desc'), body: poSafety(tt), flush: true })));

    body.appendChild(kCard({ title: t('po.recent.title'), actions: kButton({ variant: 'ghost', size: 'sm', label: t('po.recent.all'), onclick: function () { go('players'); } }), body: poRecent(d.recent || []), flush: true }));
    if (state.first) {
      state.first = false;
      setTimeout(function () { body.classList.remove('k-po-in'); }, 900);
    }
  }

  function load() {
    var status = consoleApi('GET', '/status').then(function (s) {
      return (s && s.nodes || []).reduce(function (n, x) { return n + Number(x.session_count || x.sessionCount || 0); }, 0);
    }, function () { return null; });
    Promise.all([baseApi('GET', '/players-overview'), status]).then(function (r) {
      state.data = r[0];
      state.online = r[1];
      render();
    }, function (err) {
      clear(body).removeAttribute('aria-busy');
      body.appendChild(errorBlock(err, function () { skeleton(); load(); }));
    });
  }

  skeleton();
  load();
}

function poReach(label, n) {
  return h('div', { class: 'k-po-reach-item' }, kLabel(label, 'k-po-reach-label'), h('b', { class: 'k-po-reach-num', text: poNum(n) }));
}

function poKpiLink(kpi, href, key) {
  kpi.setAttribute('data-po-kpi', key);
  if (!href) return kpi;
  var a = h('a', { class: 'k-po-kpi-link', href: href, 'data-po-kpi-link': key });
  a.appendChild(kpi);
  return a;
}

CUSTOM_PAGES['players-overview'] = function (root) { peopleOverviewPage(root); };
