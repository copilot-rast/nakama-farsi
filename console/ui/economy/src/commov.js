function communityOverviewPage(container) {
  var frame = pageFrame(t('nav.community-overview'), t('desc.community-overview'));
  clear(container).appendChild(frame.el);
  var body = h('div', { class: 'k-po', 'data-community-overview': '' });
  frame.content.appendChild(body);
  var state = { data: null, field: 'messages', first: true };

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
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: list(7) }),
      kCard({ title: t('co.todo.title'), desc: t('co.todo.desc.none'), body: list(5) })));
  }

  function minutes(n) {
    if (n === undefined || n === null) return '–';
    return n < 60 ? t('cv.min', { n: poNum(n) }) : t('cv.hour', { n: poNum(Math.round(n / 6) / 10) });
  }

  function render() {
    var d = state.data || {};
    var c = d.counts || {};
    var days = d.daily || [];
    clear(body).removeAttribute('aria-busy');
    if (state.first) body.classList.add('k-po-in');
    var openReports = (c.openReports || 0) + (c.openPlayerReports || 0);

    body.appendChild(h('div', { class: 'k-po-kpis', 'data-cv-kpis': '' },
      poKpiLink(kKpi({ label: t('cv.kpi.messages'), value: poNum(c.messagesToday), icon: 'chat', delta: poDelta(c.messagesToday, c.messagesPrevDay), hint: t('po.kpi.yesterday', { n: poNum(c.messagesPrevDay) }) }), hashFor('chat-messages', null, { from: 'player' }), 'messages'),
      poKpiLink(kKpi({ label: t('cv.kpi.reports'), value: poNum(openReports), icon: 'flag', hint: t('cv.kpi.reports.hint', { n: poNum(c.reports7) }) }), hashFor('reports', null, { status: 'open' }), 'reports'),
      poKpiLink(kKpi({ label: t('cv.kpi.tickets'), value: poNum(c.waitingTickets), icon: 'mail', hint: t('cv.kpi.tickets.hint', { n: poNum(c.overdueTickets) }) }), hashFor('tickets', null, { status: 'waiting' }), 'tickets'),
      poKpiLink(kKpi({ label: t('cv.kpi.chats'), value: poNum(c.waitingChats), icon: 'users', hint: t('cv.kpi.chats.hint', { n: poNum(d.agentsOnline || 0) }) }), hashFor('live-chat'), 'chats')));

    var metrics = [{ value: 'messages', label: t('po.chart.messages') }, { value: 'reports', label: t('po.chart.reports') }, { value: 'tickets', label: t('po.chart.tickets') }, { value: 'chats', label: t('po.chart.chats') }];
    var chartHost = h('div', { class: 'k-po-chart-host' }, poChart(days, state.field));
    var seg = kSeg(metrics, state.field, function (v) {
      state.field = v;
      clear(chartHost).appendChild(poChart(days, v));
    }, t('co.chart.title'));
    seg.classList.add('k-seg--sm');
    seg.setAttribute('data-cv-metric', '');
    var dl = poDelta(c.senders7, c.sendersPrev7);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.chart.title'), desc: t('co.chart.desc'), actions: seg, body: chartHost }),
      kCard({ title: t('co.results.title'), desc: t('co.results.desc'), body: h('div', { class: 'k-po-reach' },
        puResult('answer', t('cv.results.answer'), t('cv.results.answer.sub', { n: poNum(c.tickets30) }), minutes(d.avgFirstResponseMinutes)),
        puResult('handled', t('cv.results.handled'), t('co.results.of', { a: poNum(c.resolved30), b: poNum(c.reports30) }), puRate(c.resolved30, c.reports30)),
        puResult('senders', t('cv.results.senders'), dl ? t('co.results.vsWeek', { d: dl.text }) : t('co.results.prevWeek', { n: poNum(c.sendersPrev7) }), poNum(c.senders7))) })));

    var parts = [
      { key: 'reports', icon: 'flag', tone: 'warn', label: t('cv.part.reports'), n: c.reports, sub: t('cv.part.reports.sub', { n: poNum(c.reports7) }), href: hashFor('reports') },
      { key: 'words', icon: 'filter', tone: 'info', label: t('cv.part.words'), n: c.words, sub: t('cv.part.words.sub', { n: poNum(c.activeWords) }), href: hashFor('chat-words') },
      { key: 'quota', icon: 'chat', tone: 'info', label: t('cv.part.quota'), n: c.quotaRules, sub: t('cv.part.quota.sub', { n: poNum(c.quotaBlocked7) }), href: hashFor('chat-quota') },
      { key: 'stickers', icon: 'image', tone: 'ok', label: t('cv.part.stickers'), n: c.stickerPacks, sub: t('cv.part.stickers.sub', { n: poNum(c.activeStickerPacks), m: poNum(c.matchChats) }), href: hashFor('sticker-packs') },
      { key: 'voice', icon: 'activity', tone: 'ok', label: t('cv.part.voice'), n: c.voiceRooms, sub: t('cv.part.voice.sub'), href: hashFor('voice-rooms') },
      { key: 'tickets', icon: 'mail', tone: 'info', label: t('cv.part.tickets'), n: c.tickets, sub: t('cv.part.tickets.sub', { n: poNum(c.openTickets) }), href: hashFor('tickets') },
      { key: 'chats', icon: 'users', tone: 'info', label: t('cv.part.chats'), n: c.activeChats, sub: t('cv.part.chats.sub', { n: poNum(c.chats7) }), href: hashFor('live-chat') }
    ];
    var todo = [
      { key: 'reports', icon: 'flag', tone: 'warn', label: t('cv.todo.reports'), n: c.openReports, href: hashFor('reports', null, { status: 'open' }) },
      { key: 'players', icon: 'user', tone: 'warn', label: t('cv.todo.players'), n: c.openPlayerReports, href: hashFor('player-reports', null, { status: 'active' }) },
      { key: 'overdue', icon: 'clock', tone: 'bad', label: t('cv.todo.overdue'), sub: t('cv.todo.overdue.sub'), n: c.overdueTickets, href: hashFor('tickets', null, { status: 'waiting', overdue: 'true' }) },
      { key: 'unassigned', icon: 'mail', tone: 'warn', label: t('cv.todo.unassigned'), n: c.unassignedTickets, href: hashFor('tickets', null, { status: 'active', assignee: 'none' }) },
      { key: 'chats', icon: 'users', tone: 'warn', label: t('cv.todo.chats'), n: c.waitingChats, href: hashFor('live-chat') }
    ];
    var waiting = todo.reduce(function (a, r) { return a + (Number(r.n) || 0); }, 0);
    body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: coRows(parts, 'data-cv-part'), flush: true }),
      kCard({ title: t('co.todo.title'), desc: waiting ? t('co.todo.desc.n', { n: poNum(waiting) }) : t('co.todo.desc.none'), body: coRows(todo, 'data-cv-todo'), flush: true })));
    if (state.first) {
      state.first = false;
      setTimeout(function () { body.classList.remove('k-po-in'); }, 900);
    }
  }

  function load() {
    baseApi('GET', '/community/summary').then(function (d) {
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

CUSTOM_PAGES['community-overview'] = function (root) { communityOverviewPage(root); };
