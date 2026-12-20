function systemOverviewPage(container) {
  var frame = pageFrame(t('nav.system-overview'), t('desc.system-overview'));
  clear(container).appendChild(frame.el);
  var body = h('div', { class: 'k-po', 'data-system-overview': '' });
  frame.content.appendChild(body);
  var state = { data: null, field: 'storage', first: true };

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
      kCard({ title: t('co.chart.title'), desc: t('co.chart.desc'), actions: kSkeleton('240px', '32px'), body: chart }),
      kCard({ title: t('sv.status.title'), desc: t('sv.status.desc'), body: h('div', { class: 'k-po-reach' }, [0, 1, 2].map(function () { return h('div', { class: 'k-po-reach-item' }, kSkeleton('64px', '12px'), kSkeleton('48px', '24px')); })) })));
    var list = function (n) { return h('div', { class: 'k-po-skel-list' }, Array.apply(null, Array(n)).map(function () { return h('div', { class: 'k-po-skel-row' }, kSkeleton('24px', '24px'), kSkeleton('45%', '12px'), kSkeleton('32px', '12px')); })); };
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: list(7) }),
      kCard({ title: t('co.todo.title'), desc: t('co.todo.desc.none'), body: list(4) })));
  }

  function updateInfo(u) {
    var ahead = Number(u.aheadBy) || 0;
    if (u.status === 'ok') return { value: poNum(ahead), sub: ahead ? t('sv.update.ahead') : t('sv.update.current') };
    if (u.status === 'never') return { value: '–', sub: t('sv.update.never') };
    if (u.status === 'no_base') return { value: '–', sub: t('sv.update.noBase') };
    return { value: '–', sub: t('sv.update.problem') };
  }

  function render() {
    var d = state.data || {};
    var c = d.counts || {};
    var u = d.update || {};
    var days = d.daily || [];
    clear(body).removeAttribute('aria-busy');
    if (state.first) body.classList.add('k-po-in');

    body.appendChild(h('div', { class: 'k-po-kpis', 'data-sv-kpis': '' },
      poKpiLink(kKpi({ label: t('sv.kpi.storage'), value: poNum(c.storage7), icon: 'database', delta: poDelta(c.storage7, c.storagePrev7), hint: t('sv.kpi.storage.hint', { n: poNum(c.storage) }) }), '#/storage', 'storage'),
      poKpiLink(kKpi({ label: t('sv.kpi.data'), value: poNum(c.entryEdits7), icon: 'box', delta: poDelta(c.entryEdits7, c.entryEditsPrev7), hint: t('sv.kpi.data.hint', { n: poNum(c.entries) }) }), '#/assets/entries', 'data'),
      poKpiLink(kKpi({ label: t('sv.kpi.config'), value: poNum(c.configChanges7), icon: 'sliders', delta: poDelta(c.configChanges7, c.configChangesPrev7), hint: t('sv.kpi.config.hint', { n: poNum(c.activeConfigKeys) }) }), hashFor('remote-config'), 'config'),
      poKpiLink(kKpi({ label: t('sv.kpi.keys'), value: poNum(c.apiKeys), icon: 'key', hint: t('sv.kpi.keys.hint', { n: poNum(c.keysExpiring) }) }), '#/devkit/api-keys', 'keys')));

    var metrics = [{ value: 'storage', label: t('po.chart.storage') }, { value: 'data', label: t('po.chart.data') }, { value: 'config', label: t('po.chart.config') }, { value: 'groups', label: t('po.chart.groups') }];
    var chartHost = h('div', { class: 'k-po-chart-host' }, poChart(days, state.field));
    var seg = kSeg(metrics, state.field, function (v) {
      state.field = v;
      clear(chartHost).appendChild(poChart(days, v));
    }, t('co.chart.title'));
    seg.classList.add('k-seg--sm');
    seg.setAttribute('data-sv-metric', '');
    var up = updateInfo(u);
    var live = (c.liveDataPacks || 0) + (c.liveContentPacks || 0);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.chart.title'), desc: t('co.chart.desc'), actions: seg, body: chartHost }),
      kCard({ title: t('sv.status.title'), desc: t('sv.status.desc'), body: h('div', { class: 'k-po-reach' },
        puResult('update', t('sv.status.update'), up.sub, up.value),
        puResult('packs', t('sv.status.packs'), t('sv.status.packs.sub', { n: poNum((c.dataPacks || 0) + (c.contentPacks || 0)) }), poNum(live)),
        puResult('transfers', t('sv.status.transfers'), t('sv.status.transfers.sub'), poNum(c.transfers30))) })));

    var parts = [
      { key: 'updates', icon: 'refresh', tone: 'info', label: t('sv.part.updates'), n: u.aheadBy, sub: up.sub, href: hashFor('updates') },
      { key: 'config', icon: 'sliders', tone: 'info', label: t('sv.part.config'), n: c.configKeys, sub: t('sv.part.config.sub', { n: poNum(c.activeConfigKeys) }), href: hashFor('remote-config') },
      { key: 'data', icon: 'box', tone: 'ok', label: t('sv.part.data'), n: c.entries, sub: t('sv.part.data.sub', { n: poNum(c.entryEdits7) }), href: '#/assets/entries' },
      { key: 'packs', icon: 'upload', tone: 'ok', label: t('sv.part.packs'), n: (c.dataPacks || 0) + (c.contentPacks || 0), sub: t('sv.part.packs.sub', { n: poNum(live) }), href: '#/assets/packs' },
      { key: 'devkit', icon: 'code', tone: 'info', label: t('sv.part.devkit'), n: c.apiKeys, sub: t('sv.part.devkit.sub', { n: poNum(c.customErrors) }), href: '#/devkit/api-keys' },
      { key: 'storage', icon: 'database', tone: 'info', label: t('sv.part.storage'), n: c.storage, sub: t('sv.part.storage.sub', { n: poNum(c.collections) }), href: '#/storage' },
      { key: 'groups', icon: 'users', tone: 'ok', label: t('sv.part.groups'), n: c.groups, sub: t('sv.part.groups.sub', { n: poNum(c.groups7) }), href: '#/groups' }
    ];
    var problem = u.status && ['ok', 'never', 'no_base'].indexOf(u.status) === -1 ? 1 : 0;
    var todo = [
      { key: 'update', icon: 'refresh', tone: 'warn', label: t('sv.todo.update'), sub: t('sv.todo.update.sub'), n: u.status === 'ok' ? u.aheadBy : 0, href: hashFor('updates') },
      { key: 'check', icon: 'alert', tone: 'bad', label: t('sv.todo.check'), sub: t('sv.todo.check.sub'), n: problem, href: hashFor('updates') },
      { key: 'expiring', icon: 'clock', tone: 'warn', label: t('sv.todo.expiring'), sub: t('sv.todo.expiring.sub'), n: c.keysExpiring, href: '#/devkit/api-keys' },
      { key: 'expired', icon: 'key', tone: 'bad', label: t('sv.todo.expired'), sub: t('sv.todo.expired.sub'), n: c.keysExpired, href: '#/devkit/api-keys' }
    ];
    var waiting = todo.reduce(function (a, r) { return a + (Number(r.n) || 0); }, 0);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: coRows(parts, 'data-sv-part'), flush: true }),
      kCard({ title: t('co.todo.title'), desc: waiting ? t('co.todo.desc.n', { n: poNum(waiting) }) : t('co.todo.desc.none'), body: coRows(todo, 'data-sv-todo'), flush: true })));
    if (state.first) {
      state.first = false;
      setTimeout(function () { body.classList.remove('k-po-in'); }, 900);
    }
  }

  function load() {
    baseApi('GET', '/system/summary').then(function (d) {
      state.data = d;
      render();
    }, function (err) {
      clear(body).removeAttribute('aria-busy');
      body.appendChild(errorBlock(err, function () { skeleton(); load(); }));
    });
  }

  skeleton();
  load();
}

CUSTOM_PAGES['system-overview'] = function (root) { systemOverviewPage(root); };
