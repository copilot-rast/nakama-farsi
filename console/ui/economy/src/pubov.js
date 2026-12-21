function puRate(part, whole) {
  part = Number(part) || 0;
  whole = Number(whole) || 0;
  if (!whole) return '–';
  var v = part / whole * 100;
  return fmtNum(v < 10 && v > 0 ? Math.round(v * 10) / 10 : Math.round(v)) + ovPct();
}

function puResult(key, label, sub, value) {
  return h('div', { class: 'k-po-reach-item', 'data-pu-result': key }, h('span', { class: 'k-co-reach-text' }, kLabel(label, 'k-po-reach-label'), h('span', { class: 'k-po-list-sub', text: sub })), h('b', { class: 'k-po-reach-num', text: value }));
}

function publicationOverviewPage(container) {
  var frame = pageFrame(t('nav.publication-overview'), t('desc.publication-overview'));
  clear(container).appendChild(frame.el);
  var body = h('div', { class: 'k-po', 'data-publication-overview': '' });
  frame.content.appendChild(body);
  var state = { data: null, field: 'sent', first: true };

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
      kCard({ title: t('co.results.title'), desc: t('co.results.desc'), body: h('div', { class: 'k-po-reach' }, [0, 1, 2].map(function () { return h('div', { class: 'k-po-reach-item' }, kSkeleton('64px', '12px'), kSkeleton('48px', '24px')); })) })));
    var list = function (n) { return h('div', { class: 'k-po-skel-list' }, Array.apply(null, Array(n)).map(function () { return h('div', { class: 'k-po-skel-row' }, kSkeleton('24px', '24px'), kSkeleton('45%', '12px'), kSkeleton('32px', '12px')); })); };
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: list(8) }),
      kCard({ title: t('co.todo.title'), desc: t('co.todo.desc.none'), body: list(6) })));
  }

  function render() {
    var d = state.data || {};
    var c = d.counts || {};
    var days = d.daily || [];
    clear(body).removeAttribute('aria-busy');
    if (state.first) body.classList.add('k-po-in');

    body.appendChild(h('div', { class: 'k-po-kpis', 'data-pu-kpis': '' },
      poKpiLink(kKpi({ label: t('pu.kpi.news'), value: poNum(c.publishedNews), icon: 'file', hint: t('pu.kpi.news.hint', { n: poNum(c.scheduledNews) }) }), '#/publication/content/news', 'news'),
      poKpiLink(kKpi({ label: t('pu.kpi.sent'), value: poNum(c.sentToday), icon: 'send', delta: poDelta(c.sentToday, c.sentPrevDay), hint: t('po.kpi.yesterday', { n: poNum(c.sentPrevDay) }) }), '#/publication/messages/notifications', 'sent'),
      poKpiLink(kKpi({ label: t('pu.kpi.views'), value: poNum(c.viewsToday), icon: 'eye', delta: poDelta(c.viewsToday, c.viewsPrevDay), hint: t('po.kpi.yesterday', { n: poNum(c.viewsPrevDay) }) }), '#/publication/ads/banners', 'views'),
      poKpiLink(kKpi({ label: t('pu.kpi.comments'), value: poNum(c.pendingComments), icon: 'chat', hint: t('pu.kpi.comments.hint', { n: poNum(c.comments7) }) }), '#/publication/content/comments', 'comments')));

    var metrics = [{ value: 'sent', label: t('po.chart.sent') }, { value: 'views', label: t('po.chart.views') }, { value: 'comments', label: t('po.chart.comments') }, { value: 'readers', label: t('po.chart.readers') }];
    var chartHost = h('div', { class: 'k-po-chart-host' }, poChart(days, state.field));
    var seg = kSeg(metrics, state.field, function (v) {
      state.field = v;
      clear(chartHost).appendChild(poChart(days, v));
    }, t('co.chart.title'));
    seg.classList.add('k-seg--sm');
    seg.setAttribute('data-pu-metric', '');
    var dl = poDelta(c.readers7, c.readersPrev7);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.chart.title'), desc: t('co.chart.desc'), actions: seg, body: chartHost }),
      kCard({ title: t('co.results.title'), desc: t('co.results.desc'), body: h('div', { class: 'k-po-reach' },
        puResult('opened', t('pu.results.opened'), t('co.results.of', { a: poNum(c.opened30), b: poNum(c.sent30) }), puRate(c.opened30, c.sent30)),
        puResult('clicks', t('pu.results.clicks'), t('co.results.of', { a: poNum(c.clicks30), b: poNum(c.views30) }), puRate(c.clicks30, c.views30)),
        puResult('readers', t('pu.results.readers'), dl ? t('co.results.vsWeek', { d: dl.text }) : t('co.results.prevWeek', { n: poNum(c.readersPrev7) }), poNum(c.readers7))) })));

    var parts = [
      { key: 'news', icon: 'file', tone: 'info', label: t('pu.part.news'), n: c.news, sub: t('pu.part.news.sub', { n: poNum(c.newsSources) }), href: '#/publication/content/news' },
      { key: 'faqs', icon: 'help', tone: 'ok', label: t('pu.part.faqs'), n: c.faqs, sub: t('pu.part.faqs.sub', { n: poNum(c.activeFaqs) }), href: '#/publication/content/faqs' },
      { key: 'comments', icon: 'chat', tone: 'info', label: t('pu.part.comments'), n: c.comments, sub: t('pu.part.comments.sub', { n: poNum(c.reactions7) }), href: '#/publication/content/comments' },
      { key: 'banners', icon: 'image', tone: 'warn', label: t('pu.part.banners'), n: c.banners, sub: t('pu.part.banners.sub', { n: poNum(c.liveBanners), p: poNum(c.placements) }), href: '#/publication/ads/banners' },
      { key: 'sponsors', icon: 'star', tone: 'warn', label: t('pu.part.sponsors'), n: c.sponsors, sub: t('pu.part.sponsors.sub', { n: poNum(c.liveSponsors) }), href: '#/publication/ads/sponsors' },
      { key: 'notifications', icon: 'bell', tone: 'ok', label: t('pu.part.notifications'), n: c.notifications, sub: t('pu.part.notifications.sub', { n: poNum(c.notifications7d) }), href: '#/publication/messages/notifications' },
      { key: 'auto', icon: 'bolt', tone: 'info', label: t('pu.part.auto'), n: c.allAutoRules, sub: t('pu.part.auto.sub', { n: poNum(c.autoRules), s: poNum(c.autoSent7) }), href: '#/publication/messages/auto' },
      { key: 'categories', icon: 'list', tone: 'ok', label: t('pu.part.categories'), n: c.categories, sub: t('pu.part.categories.sub', { n: poNum(c.pushDevices) }), href: '#/publication/messages/categories' }
    ];
    var todo = [
      { key: 'review', icon: 'file', tone: 'warn', label: t('pu.todo.review'), n: c.pendingNews, href: '#/publication/content/news/review' },
      { key: 'comments', icon: 'chat', tone: 'warn', label: t('pu.todo.comments'), n: c.pendingComments, href: '#/publication/content/comments' },
      { key: 'failed', icon: 'warn', tone: 'bad', label: t('pu.todo.failed'), n: c.failedNotices, href: '#/publication/messages/notifications' },
      { key: 'ingest', icon: 'warn', tone: 'bad', label: t('pu.todo.ingest'), sub: t('pu.todo.ingest.sub'), n: c.ingestFailed7, href: '#/publication/content/news/log' },
      { key: 'banners', icon: 'clock', tone: 'warn', label: t('pu.todo.banners'), sub: t('pu.todo.banners.sub'), n: c.bannersEnding, href: '#/publication/ads/banners' },
      { key: 'sponsors', icon: 'clock', tone: 'warn', label: t('pu.todo.sponsors'), sub: t('pu.todo.sponsors.sub'), n: c.sponsorsEnding, href: '#/publication/ads/sponsors' }
    ];
    var waiting = todo.reduce(function (a, r) { return a + (Number(r.n) || 0); }, 0);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: coRows(parts, 'data-pu-part'), flush: true }),
      kCard({ title: t('co.todo.title'), desc: waiting ? t('co.todo.desc.n', { n: poNum(waiting) }) : t('co.todo.desc.none'), body: coRows(todo, 'data-pu-todo'), flush: true })));
    if (state.first) {
      state.first = false;
      setTimeout(function () { body.classList.remove('k-po-in'); }, 900);
    }
  }

  function load() {
    pubApi('GET', '/summary').then(function (d) {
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

CUSTOM_PAGES['publication-overview'] = function (root) { publicationOverviewPage(root); };
