var CO_MODS = { cups: 'cups', trophies: 'trophies', clans: 'clans', boards: 'leaderboardx', campaign: 'campaign', quiz: 'quiz' };

function coOn(key) {
  return moduleOn(CO_MODS[key]);
}

function coPct(part, whole) {
  part = Number(part) || 0;
  whole = Number(whole) || 0;
  if (!whole) return '–';
  return fmtNum(Math.round(part / whole * 100)) + ovPct();
}

function coRows(rows, attr) {
  var box = h('ul', { class: 'k-po-list' });
  rows.forEach(function (r) {
    var n = Number(r.n) || 0;
    var inner = [h('span', { class: 'k-po-list-ic k-po-tone--' + (n ? r.tone : 'mute') }, kIcon(r.icon)),
      h('span', { class: 'k-po-list-text' }, kLabel(r.label, 'k-po-list-label'), r.sub ? h('span', { class: 'k-po-list-sub', text: r.sub }) : null),
      h('b', { class: 'k-po-list-num' + (n ? '' : ' k-po-list-num--zero'), text: poNum(n) })];
    if (r.href) inner.push(h('i', { class: 'k-ic k-po-list-go k-flip', html: kSvg('next') }));
    var a = { class: 'k-po-list-row' };
    a[attr] = r.key;
    if (r.href) a.href = r.href;
    box.appendChild(h('li', {}, h(r.href ? 'a' : 'div', a, inner)));
  });
  return box;
}

function competeOverviewPage(container) {
  var frame = pageFrame(t('nav.compete-overview'), t('desc.compete-overview'));
  clear(container).appendChild(frame.el);
  var body = h('div', { class: 'k-po', 'data-compete-overview': '' });
  frame.content.appendChild(body);
  var state = { data: null, field: null, first: true };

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
      kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: list(6) }),
      kCard({ title: t('co.todo.title'), desc: t('co.todo.desc.none'), body: list(5) })));
  }

  function render() {
    var d = state.data || {};
    var c = d.counts || {};
    var days = d.daily || [];
    clear(body).removeAttribute('aria-busy');
    if (state.first) body.classList.add('k-po-in');

    var kpis = h('div', { class: 'k-po-kpis', 'data-co-kpis': '' });
    if (coOn('cups')) kpis.appendChild(poKpiLink(kKpi({ label: t('co.kpi.cups'), value: poNum(c.cupsLive), icon: 'medal', hint: t('co.kpi.cups.hint', { n: poNum(c.cupsUpcoming) }) }), '#/cups/list', 'cups'));
    if (coOn('clans')) kpis.appendChild(poKpiLink(kKpi({ label: t('co.kpi.wars'), value: poNum(c.warsLive), icon: 'group', hint: t('co.kpi.wars.hint', { n: poNum(c.clans) }) }), '#/clans/rounds', 'wars'));
    if (coOn('campaign')) kpis.appendChild(poKpiLink(kKpi({ label: t('co.kpi.stages'), value: poNum(c.stagePlaysToday), icon: 'flag', delta: poDelta(c.stagePlaysToday, c.stagePlaysPrevDay), hint: t('po.kpi.yesterday', { n: poNum(c.stagePlaysPrevDay) }) }), '#/campaign/report', 'stages'));
    if (coOn('quiz')) kpis.appendChild(poKpiLink(kKpi({ label: t('co.kpi.quiz'), value: poNum(c.quizPlaysToday), icon: 'help', delta: poDelta(c.quizPlaysToday, c.quizPlaysPrevDay), hint: t('po.kpi.yesterday', { n: poNum(c.quizPlaysPrevDay) }) }), '#/quiz/stats', 'quiz'));
    if (kpis.children.length) body.appendChild(kpis);

    var metrics = [];
    if (coOn('campaign')) metrics.push({ value: 'stagePlays', label: t('po.chart.stagePlays') });
    if (coOn('quiz')) metrics.push({ value: 'quizPlays', label: t('po.chart.quizPlays') });
    if (coOn('boards')) metrics.push({ value: 'scores', label: t('po.chart.scores') });
    var reachItems = [];
    if (coOn('campaign')) reachItems.push(h('div', { class: 'k-po-reach-item', 'data-co-result': 'stageWins' }, h('span', { class: 'k-co-reach-text' }, kLabel(t('co.results.stageWins'), 'k-po-reach-label'), h('span', { class: 'k-po-list-sub', text: t('co.results.of', { a: poNum(c.stageWins30), b: poNum(c.stagePlays30) }) })), h('b', { class: 'k-po-reach-num', text: coPct(c.stageWins30, c.stagePlays30) })));
    if (coOn('quiz')) reachItems.push(h('div', { class: 'k-po-reach-item', 'data-co-result': 'quizPassed' }, h('span', { class: 'k-co-reach-text' }, kLabel(t('co.results.quizPassed'), 'k-po-reach-label'), h('span', { class: 'k-po-list-sub', text: t('co.results.of', { a: poNum(c.quizPassed30), b: poNum(c.quizPlays30) }) })), h('b', { class: 'k-po-reach-num', text: coPct(c.quizPassed30, c.quizPlays30) })));
    if (coOn('boards')) {
      var dl = poDelta(c.boardPlayers7, c.boardPlayersPrev7);
      reachItems.push(h('div', { class: 'k-po-reach-item', 'data-co-result': 'boardPlayers' }, h('span', { class: 'k-co-reach-text' }, kLabel(t('co.results.boardPlayers'), 'k-po-reach-label'), h('span', { class: 'k-po-list-sub', text: dl ? t('co.results.vsWeek', { d: dl.text }) : t('co.results.prevWeek', { n: poNum(c.boardPlayersPrev7) }) })), h('b', { class: 'k-po-reach-num', text: poNum(c.boardPlayers7) })));
    }
    if (metrics.length) {
      if (!state.field || !metrics.some(function (m) { return m.value === state.field; })) state.field = metrics[0].value;
      var chartHost = h('div', { class: 'k-po-chart-host' }, poChart(days, state.field));
      var seg = null;
      if (metrics.length > 1) {
        seg = kSeg(metrics, state.field, function (v) {
          state.field = v;
          clear(chartHost).appendChild(poChart(days, v));
        }, t('co.chart.title'));
        seg.classList.add('k-seg--sm');
        seg.setAttribute('data-co-metric', '');
      }
      body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
        kCard({ title: t('co.chart.title'), desc: t('co.chart.desc'), actions: seg, body: chartHost }),
        kCard({ title: t('co.results.title'), desc: t('co.results.desc'), body: h('div', { class: 'k-po-reach' }, reachItems) })));
    }

    var parts = [];
    if (coOn('cups')) parts.push({ key: 'cups', icon: 'medal', tone: 'info', label: t('co.part.cups'), n: c.cups, sub: t('co.part.cups.sub', { n: poNum(c.cupTemplates) }), href: '#/cups/list' });
    if (coOn('trophies')) parts.push({ key: 'trophies', icon: 'trophy', tone: 'warn', label: t('co.part.trophies'), n: c.leagues, sub: t('co.part.trophies.sub', { n: poNum(c.trophyPlayers) }), href: '#/trophies/leagues' });
    if (coOn('clans')) parts.push({ key: 'clans', icon: 'group', tone: 'ok', label: t('co.part.clans'), n: c.clans, sub: t('co.part.clans.sub', { n: poNum(c.warConfigs) }), href: '#/clans/list' });
    if (coOn('boards')) parts.push({ key: 'boards', icon: 'ladder', tone: 'info', label: t('co.part.boards'), n: c.boards, sub: t('co.part.boards.sub', { n: poNum(c.boardPlayers7) }), href: '#/leaderboardx/boards' });
    if (coOn('campaign')) parts.push({ key: 'campaign', icon: 'flag', tone: 'ok', label: t('co.part.campaign'), n: c.stages, sub: t('co.part.campaign.sub', { n: poNum(c.chapters) }), href: '#/campaign/stages' });
    if (coOn('quiz')) parts.push({ key: 'quiz', icon: 'help', tone: 'warn', label: t('co.part.quiz'), n: c.packs, sub: t('co.part.quiz.sub', { n: poNum(c.questions), d: poNum(c.duelsLive) }), href: '#/quiz/packs' });

    var todo = [];
    if (coOn('clans')) todo.push({ key: 'uploads', icon: 'image', tone: 'warn', label: t('co.todo.uploads'), n: c.uploadsPending, href: '#/clans/uploads' });
    if (coOn('quiz')) todo.push({ key: 'reports', icon: 'flag', tone: 'warn', label: t('co.todo.reports'), n: c.reportsOpen, href: '#/quiz/reports' });
    if (coOn('cups')) todo.push({ key: 'cupPayouts', icon: 'warn', tone: 'bad', label: t('co.todo.cupPayouts'), n: c.cupPayoutsFailed, href: '#/cups/list' });
    if (coOn('clans')) todo.push({ key: 'clanPayouts', icon: 'warn', tone: 'bad', label: t('co.todo.clanPayouts'), n: c.clanPayoutsFailed, href: '#/clans/rounds' });
    if (coOn('boards')) todo.push({ key: 'boardPayouts', icon: 'warn', tone: 'bad', label: t('co.todo.boardPayouts'), n: c.boardPayoutsFailed, href: '#/leaderboardx/winners' });
    var waiting = todo.reduce(function (a, r) { return a + (Number(r.n) || 0); }, 0);

    if (parts.length) {
      body.appendChild(h('div', { class: 'k-po-row k-po-row--main' },
        kCard({ title: t('co.parts.title'), desc: t('co.parts.desc'), body: coRows(parts, 'data-co-part'), flush: true }),
        kCard({ title: t('co.todo.title'), desc: waiting ? t('co.todo.desc.n', { n: poNum(waiting) }) : t('co.todo.desc.none'), body: coRows(todo, 'data-co-todo'), flush: true })));
    }
    if (!body.children.length) body.appendChild(kEmpty({ icon: 'trophy', title: t('co.empty.title'), hint: t('co.empty.hint') }));
    if (state.first) {
      state.first = false;
      setTimeout(function () { body.classList.remove('k-po-in'); }, 900);
    }
  }

  function load() {
    api('GET', '/compete/summary').then(function (d) {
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

CUSTOM_PAGES['compete-overview'] = function (root) { competeOverviewPage(root); };
