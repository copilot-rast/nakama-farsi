Object.assign(PQ_TEXT.fa, { 'nav.story': 'فصل‌ها', 'nav.story-levels': 'مرحله‌ها', 'nav.story-missions': 'مأموریت‌ها', 'nav.story-sync': 'همگام‌سازی داستان', 'nav.story-chapter': 'فصل', 'nav.story-level': 'مرحله', 'nav.story-mission': 'مأموریت' });
Object.assign(PQ_TEXT.en, { 'nav.story': 'Chapters', 'nav.story-levels': 'Levels', 'nav.story-missions': 'Missions', 'nav.story-sync': 'Story sync', 'nav.story-chapter': 'Chapter', 'nav.story-level': 'Level', 'nav.story-mission': 'Mission' });

PG_FAMS.story = { key: 'story', story: true, api: '/story', icon: 'flag', card: 'LevelCard', win: 'Story Sync',
  list: '#/pp/story', item: '#/pp/story-level', sync: '#/pp/story-sync', levels: '#/pp/story-levels', missions: '#/pp/story-missions',
  one: ['داستان', 'Story'], many: ['داستان', 'Story'], neu: ['', ''], pfx: 'story', itemPage: 'story-level' };

var PS_MODE = { Target: ['رسیدن به هدف', 'Reach the target'], Capture: ['دستگیری', 'Capture'], Pursuit: ['تعقیب', 'Pursuit'], Escort: ['اسکورت', 'Escort'] };
var PS_ROUTE = { Base: ['عادی', 'Standard'], Race: ['مسابقه', 'Race'], Stealth: ['مخفیانه', 'Stealth'], Quest: ['مأموریت ویژه', 'Quest'] };
var PS_CHAPTER = { Main: ['اصلی', 'Main'], FreeRide: ['گشت آزاد', 'Free ride'], License: ['گواهی‌نامه', 'License'] };
var PS_ORDER = { Order: ['به ترتیب', 'In order'], Random: ['تصادفی', 'Random'] };
[PS_MODE, PS_ROUTE, PS_CHAPTER, PS_ORDER].forEach(function (m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[k] = m[k]; }); });

function psLabel(map, k) { var x = map[k]; return x ? gx(x[0], x[1]) : (k || '—'); }
var PS_PAGE = { chapter: 'story-chapter', level: 'story-level', mission: 'story-mission', 'Chapters.ChapterCard': 'story-chapter', 'Levels.LevelCard': 'story-level', 'Missions.MissionCard': 'story-mission' };
function psHref(assetId, kind, tab) { return '#/pp/' + (PS_PAGE[kind] || 'story-level') + '?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function psCoins(n) { return h('span', { class: 'gc-price' }, pgNum(n || 0), h('small', { text: gx(' سکه', ' coins') })); }
function psReward(x) {
  return h('span', { class: 'ps-reward' }, psCoins(x.coin),
    h('span', { class: 'gc-muted', text: gx(pgNum(x.gem || 0) + ' جم، ' + pgNum(x.xp || 0) + ' تجربه', (x.gem || 0) + ' gems · ' + (x.xp || 0) + ' XP') }));
}
function psName(it) { return it.name ? pgName(it.name) : it.file; }
function psCell(it, step) {
  var sub = it.id || it.file;
  var main = h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: psHref(it.assetId, it.kind), dir: 'auto', text: psName(it), 'data-ps-open': it.assetId }), sub !== psName(it) ? h('span', { class: 'gc-mono', dir: 'ltr', text: sub }) : null);
  return step ? h('div', { class: 'ps-cell' }, h('span', { class: 'ps-step', text: pgNum(step) }), main) : main;
}
function psOpens(n) { return n ? gx('باز از سطح ' + pgNum(n), 'Opens at level ' + n) : gx('از اول باز است', 'Open from the start'); }

var psStoryCache = null;
function psStory(force) {
  if (!psStoryCache || force) psStoryCache = gapi('GET', '/story').then(function (s) {
    s.byId = {};
    [s.chapters, s.levels, s.missions].forEach(function (l) { l.forEach(function (x) { s.byId[x.assetId] = x; pgCarNames[x.assetId] = psName(x); }); });
    return s;
  }).catch(function (err) { psStoryCache = null; throw err; });
  return psStoryCache;
}

function psKpis(s) {
  var st = s.stats || {};
  return h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
    pgKpi(gx('فصل‌ها', 'Chapters'), pgNum(st.chapters || 0)),
    pgKpi(gx('مرحله‌ها', 'Levels'), pgNum(st.levels || 0), gx(pgNum(s.levels.filter(function (l) { return !l.parent; }).length) + ' بیرون از فصل', s.levels.filter(function (l) { return !l.parent; }).length + ' outside a chapter')),
    pgKpi(gx('مأموریت‌ها', 'Missions'), pgNum(st.missions || 0), gx(pgNum(s.missions.filter(function (m) { return m.extra.kind === 'helicopter'; }).length) + ' با هلی‌کوپتر', s.missions.filter(function (m) { return m.extra.kind === 'helicopter'; }).length + ' by helicopter')),
    pgKpi(gx('منتظر یونیتی', 'Waiting for Unity'), st.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.story.sync, text: gx(pgNum(st.conflicts) + ' تعارض', st.conflicts + ' conflicts') }) : pgNum(st.pending || 0),
      st.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : st.pending ? gx('کارت تغییرکرده', 'changed cards') : gx('همه همگام‌اند', 'All in sync'))));
}

function psBlank(el, s) {
  if (s.chapters.length || s.levels.length || s.missions.length) return false;
  el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز داستانی از یونیتی نیامده', 'No story from Unity yet') }),
    h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Story Sync را باز کنید و Push بزنید.', 'Open Story Sync in Unity and press Push.') })));
  return true;
}

function psChaptersPage(root) {
  var el = pgFrame(root, 'story');
  gcListSkeleton(el, false);
  psStory(true).then(function (s) {
    clear(el);
    el.appendChild(gcHead(gx('فصل‌ها', 'Chapters')));
    el.appendChild(psKpis(s));
    if (psBlank(el, s)) return;
    s.chapters.forEach(function (c) {
      var levels = c.links.map(function (id) { return s.byId[id]; }).filter(Boolean);
      var rows = levels.map(function (l, i) {
        return { id: l.assetId, item: l, cells: [psCell(l, i + 1), pgNum(l.links.length), psReward(l.extra), psLabel(PS_ROUTE, l.extra.route), pgStateBadge(l.state, l.conflicts || l.pending)] };
      });
      var missing = c.links.length - levels.length;
      el.appendChild(h('div', { class: 'gc-panel', 'data-ps-chapter': c.id },
        h('section', { class: 'gc-sec' },
          h('div', { class: 'gc-sec-head ps-chapter-head' },
            h('div', { class: 'ps-chapter-id' },
              h('div', { class: 'ps-chapter-name' }, h('a', { class: 'gc-sec-title', href: psHref(c.assetId, 'chapter'), text: psName(c) }), h('span', { class: 'gc-chip', text: psLabel(PS_CHAPTER, c.extra.type) })),
              h('span', { class: 'gc-muted gc-xs' }, h('span', { dir: 'ltr', class: 'gc-mono', text: c.id }), gx('، ', ' · '), psOpens(c.extra.levelNeeded), gx('، ', ' · '), gx(pgNum(c.extra.steps) + ' پلهٔ جایزه', c.extra.steps + ' reward steps'))),
            c.state !== 'synced' ? pgStateBadge(c.state, c.conflicts || c.pending) : null,
            h('span', { class: 'gc-count', text: gx(pgNum(levels.length) + ' مرحله', levels.length + ' levels') })),
          rows.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('نتیجه', 'Result') }, { label: gx('وضعیت', 'State') }], rows, function (l) { location.hash = psHref(l.assetId, 'level'); }))
            : h('p', { class: 'gc-empty', text: gx('این فصل مرحله ندارد.', 'This chapter has no levels.') }),
          missing > 0 ? gcNote(gx(pgNum(missing) + ' مرحلهٔ این فصل هنوز از یونیتی نیامده.', missing + ' levels of this chapter are not in from Unity yet.')) : null)));
    });
    var loose = s.levels.filter(function (l) { return !l.parent; });
    if (loose.length) {
      el.appendChild(h('div', { class: 'gc-panel', 'data-ps-chapter': '' }, h('section', { class: 'gc-sec' },
        h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مرحله‌های بیرون از فصل', 'Levels outside a chapter') }), h('span', { class: 'gc-count', text: pgNum(loose.length) })),
        h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('وضعیت', 'State') }],
          loose.map(function (l) { return { id: l.assetId, item: l, cells: [psCell(l), pgNum(l.links.length), psReward(l.extra), pgStateBadge(l.state, l.conflicts || l.pending)] }; }), function (l) { location.hash = psHref(l.assetId, 'level'); })))));
    }
  }).catch(function (err) { pgFail(el, err); });
}

function psListPage(root, kind) {
  var el = pgFrame(root, kind === 'level' ? 'story-levels' : 'story-missions');
  var q = hashQuery();
  var st = { q: '', parent: q.parent || '', state: '', mode: '', vehicle: '' };
  gcListSkeleton(el, false);
  psStory(true).then(function (s) {
    clear(el);
    el.appendChild(gcHead(kind === 'level' ? gx('مرحله‌ها', 'Levels') : gx('مأموریت‌ها', 'Missions')));
    el.appendChild(psKpis(s));
    if (psBlank(el, s)) return;
    var all = kind === 'level' ? s.levels : s.missions;
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: kind === 'level' ? gx('جست‌وجوی نام یا شناسه', 'Search name or id') : gx('جست‌وجوی نام یا فایل', 'Search name or file'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var parents = kind === 'level' ? s.chapters : s.levels;
    var tools = [pgSelect(st.parent, [['', kind === 'level' ? gx('همهٔ فصل‌ها', 'All chapters') : gx('همهٔ مرحله‌ها', 'All levels')]].concat(parents.map(function (p) { return [p.assetId, psName(p)]; })), function (v) { st.parent = v; draw(); }, { label: kind === 'level' ? gx('فصل', 'Chapter') : gx('مرحله', 'Level'), path: 'filter-parent' })];
    if (kind === 'mission') {
      tools.push(pgSelect('', [['', gx('همهٔ وسیله‌ها', 'Any vehicle')], ['car', gx('ماشین', 'Car')], ['helicopter', gx('هلی‌کوپتر', 'Helicopter')]], function (v) { st.vehicle = v; draw(); }, { label: gx('وسیله', 'Vehicle'), path: 'filter-vehicle' }));
      tools.push(pgSelect('', [['', gx('همهٔ نوع‌ها', 'Any mode')]].concat(Object.keys(PS_MODE).map(function (k) { return [k, psLabel(PS_MODE, k)]; })), function (v) { st.mode = v; draw(); }, { label: gx('نوع', 'Mode'), path: 'filter-mode' }));
    }
    tools.push(pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' }));
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, tools)));
    var total = h('span', { class: 'gc-muted gc-xs' });
    var box = h('div', { class: 'gc-tablewrap gc-tablewrap--flush' });
    el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), box));
    function draw() {
      clear(box);
      var list = all.filter(function (x) {
        if (st.parent && x.parent !== st.parent) return false;
        if (st.state && x.state !== st.state) return false;
        if (st.mode && x.extra.mode !== st.mode) return false;
        if (st.vehicle && x.extra.kind !== st.vehicle) return false;
        if (st.q && (x.name + ' ' + x.id + ' ' + x.file).toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      total.textContent = kind === 'level' ? gx(pgNum(list.length) + ' مرحله', list.length + ' levels') : gx(pgNum(list.length) + ' مأموریت', list.length + ' missions');
      var parentCell = function (x) { var p = s.byId[x.parent]; return p ? h('a', { href: psHref(p.assetId, p.kind), text: psName(p) }) : h('span', { class: 'gc-muted', text: '—' }); };
      var rows = list.map(function (x) {
        if (kind === 'level') return { id: x.assetId, item: x, cells: [psCell(x), parentCell(x), x.order ? pgNum(x.order) : '—', pgNum(x.links.length), psReward(x.extra), psLabel(PS_ROUTE, x.extra.route), pgStateBadge(x.state, x.conflicts || x.pending)] };
        return { id: x.assetId, item: x, cells: [psCell(x), parentCell(x),
          x.extra.kind ? h('span', { class: 'gc-chip', text: x.extra.kind === 'helicopter' ? gx('هلی‌کوپتر', 'Helicopter') : gx('ماشین', 'Car') }) : h('span', { class: 'gc-muted', text: gx('بدون تنظیم', 'No settings') }),
          psLabel(PS_MODE, x.extra.mode),
          h('span', { class: 'gc-muted', text: gx(pgNum(x.extra.dialogues) + ' گفت‌وگو، ' + pgNum(x.extra.cutscenes) + ' میان‌پرده', x.extra.dialogues + ' dialogues · ' + x.extra.cutscenes + ' cutscenes') }),
          pgStateBadge(x.state, x.conflicts || x.pending)] };
      });
      var cols = kind === 'level' ? [{ label: gx('مرحله', 'Level') }, { label: gx('فصل', 'Chapter') }, { label: gx('ترتیب', 'Order') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('نتیجه', 'Result') }, { label: gx('وضعیت', 'State') }]
        : [{ label: gx('مأموریت', 'Mission') }, { label: gx('مرحله', 'Level') }, { label: gx('وسیله', 'Vehicle') }, { label: gx('نوع', 'Mode') }, { label: gx('روایت', 'Story') }, { label: gx('وضعیت', 'State') }];
      box.appendChild(rows.length ? table(cols, rows, function (x) { location.hash = psHref(x.assetId, x.kind); }) : h('p', { class: 'gc-empty', text: gx('موردی با این فیلتر نیست.', 'Nothing matches.') }));
    }
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

function psLevelsPage(root) { psListPage(root, 'level'); }
function psMissionsPage(root) { psListPage(root, 'mission'); }

var PS_TABS = {
  'Chapters.ChapterCard': ['spec', 'levels', 'progress', 'sync', 'history'],
  'Levels.LevelCard': ['spec', 'rewards', 'missions', 'sync', 'history'],
  'Missions.MissionCard': ['spec', 'vehicles', 'modes', 'sync', 'history']
};

function psItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, pqRoute() || 'story-level');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/story/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs(), psStory(false).catch(function () { return null; })]).then(function (res) {
    var it = res[0];
    var tabs = PS_TABS[it.card.type] || ['spec'];
    psItemRender(el, it, res[1], res[2], res[3], tabs.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function psItemSkeleton(el) {
  clear(el);
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, b('gc-sk-art'), h('div', { class: 'gc-hero-id' }, b('gc-sk-label'), b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-pill'))),
      h('div', { class: 'gc-kpis' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val')); }))),
    h('div', { class: 'gc-tabs' }, [0, 1, 2, 3, 4].map(function () { return b('gc-sk-tab'); })),
    h('div', { class: 'gc-spec' },
      h('div', { class: 'gc-nav' }, [0, 1, 2].map(function () { return b('gc-sk-navi'); })),
      h('div', { class: 'gc-panel' }, [0, 1].map(function () {
        return h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1, 2].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); })));
      })))));
}

function psItemRender(el, it, schema, refs, story, tab) {
  clear(el);
  var card = it.card;
  var type = card.type;
  var d = card.data || {};
  var here = psHref(card.assetId, card.type);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { psStoryCache = null; pgInvalidate(); pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = 0;
  [card, it.settings].concat(it.missions || [], Object.keys(it.missionSettings || {}).map(function (k) { return it.missionSettings[k]; })).forEach(function (v) { if (v) pending += (v.pending || []).length; });
  var me = story && story.byId[card.assetId];
  var name = type === 'Missions.MissionCard' ? (me ? psName(me) : card.name) : pgName(String(d.displayName || '').trim()) || card.name;
  var kindLabel = type === 'Chapters.ChapterCard' ? gx('فصل', 'Chapter') : type === 'Levels.LevelCard' ? gx('مرحله', 'Level') : gx('مأموریت', 'Mission');
  var chip = type === 'Chapters.ChapterCard' ? psLabel(PS_CHAPTER, d.type) : type === 'Missions.MissionCard' && it.settings ? (it.settings.type === 'Missions.MissionHelicopterSettingsCard' ? gx('هلی‌کوپتر', 'Helicopter') : gx('ماشین', 'Car')) : null;
  var up = it.parent ? h('a', { class: 'ps-up', href: psHref(it.parent.assetId, it.parent.type), 'data-ps-parent': it.parent.assetId }, (it.parent.type === 'Chapters.ChapterCard' ? gx('فصل: ', 'Chapter: ') : gx('مرحله: ', 'Level: ')) + (pgName(it.parent.name) || it.parent.file)) : null;
  var sumLine = open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0);
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt(type === 'Chapters.ChapterCard' ? 'chapter' : type === 'Levels.LevelCard' ? 'level' : 'mission'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('flag'), kindLabel, up ? h('span', { class: 'ps-kind-sep', text: '·' }) : null, up),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', text: name }), chip ? h('span', { class: 'gc-chip', text: chip }) : null),
        h('span', { class: 'gc-mono', dir: 'ltr', text: type === 'Missions.MissionCard' ? card.name : (d.id || card.assetId) }),
        sumLine)),
    h('div', { class: 'gc-kpis' }, psItemKpis(it, type, d))));
  var labels = { spec: gx('مشخصات', 'Specs'), levels: gx('مرحله‌ها', 'Levels'), progress: gx('جایزهٔ پیشرفت', 'Progress rewards'), rewards: gx('جایزه و ستاره', 'Rewards and stars'),
    missions: gx('مأموریت‌ها', 'Missions'), vehicles: gx('وسیله‌ها', 'Vehicles'), modes: gx('تنظیم هر نوع', 'Per mode'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PS_TABS[type].filter(function (t) { return t !== 'modes' || !it.settings || it.settings.type === 'Missions.MissionVehicleSettingsCard'; }).map(function (t) {
    return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'levels' ? (d.levels || []).length : t === 'missions' ? (it.missions || []).length : 0, tone: t === 'sync' ? 'bad' : null };
  }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: '' };
  var groups = [];
  function group(label, view, opts) {
    if (!view) { groups.push({ label: label, missing: true }); return; }
    var secs = pgSections(edFor(view), refs, Object.assign({}, ctx, opts || {}));
    var n = it.shared && it.shared[view.assetId];
    var tag = view !== card && n > 1 ? h('span', { class: 'gc-shared', 'data-pg-shared': view.assetId }, gx('مشترک بین ' + pgNum(n) + ' کارت', 'Shared by ' + n + ' cards')) : null;
    if (secs.length) groups.push({ label: label, secs: secs, tag: tag });
  }
  if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: it.settings }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  } else if (type === 'Chapters.ChapterCard') {
    if (tab === 'spec') { group('', card, { sections: ['identity', 'order'] }); body.appendChild(pgSpecLayout(groups)); }
    else if (tab === 'progress') { psProgress(body, edFor(card), refs, ctx); }
    else if (tab === 'levels') { psChapterLevels(body, it, edFor(card), refs, ctx, story); }
  } else if (type === 'Levels.LevelCard') {
    if (tab === 'spec') { group('', card, { sections: ['identity', 'result'] }); body.appendChild(pgSpecLayout(groups)); }
    else if (tab === 'rewards') { psRewards(body, edFor(card), refs, ctx); }
    else if (tab === 'missions') { psLevelMissions(body, it, edFor, refs, ctx, story); }
  } else {
    var sv = it.settings;
    if (tab === 'spec') {
      group(gx('کارت مأموریت', 'Mission card'), card);
      if (sv) group(gx('تنظیم مأموریت', 'Mission settings'), sv, { sections: ['main', 'guide'] });
      body.appendChild(pgSpecLayout(groups));
    } else if (tab === 'vehicles') {
      if (!sv) body.appendChild(h('div', { class: 'gc-panel' }, h('p', { class: 'gc-empty', text: gx('این مأموریت کارت تنظیم ندارد.', 'This mission has no settings card.') })));
      else { group('', sv, { sections: ['cars', 'helis'] }); body.appendChild(pgPanel(groups)); }
    } else if (tab === 'modes' && sv) {
      var mode = String((sv.data || {}).Mode || 'Target').toLowerCase();
      var keys = ['target', 'capture', 'pursuit', 'escort'].sort(function (a, b) { return (b === mode) - (a === mode); });
      var secs = [];
      keys.forEach(function (k) {
        pgSections(edFor(sv), refs, Object.assign({}, ctx, { sections: ['mode-' + k] })).forEach(function (s) {
          s.label += k === mode ? gx('، نوع همین مأموریت', ' · this mission\'s mode') : gx('، یونیتی نمی‌خواند', ' · not read by Unity');
          secs.push(s);
        });
      });
      body.appendChild(pgSpecLayout([{ label: '', secs: secs }]));
    }
  }
  bar.refresh();
}

function psItemKpis(it, type, d) {
  if (type === 'Chapters.ChapterCard') {
    var gems = (d.chapterProgress || []).reduce(function (s, x) { return s + (Number(x && x.gem) || 0); }, 0);
    return [pgKpi(gx('مرحله‌ها', 'Levels'), pgNum((d.levels || []).length)), pgKpi(gx('باز شدن', 'Opens'), d.levelNeeded ? gx('سطح ', 'Level ') + pgNum(d.levelNeeded) : gx('از اول', 'From the start')),
      pgKpi(gx('پلهٔ پیشرفت', 'Progress steps'), pgNum((d.chapterProgress || []).length)), pgKpi(gx('جم پیشرفت', 'Progress gems'), pgNum(gems))];
  }
  if (type === 'Levels.LevelCard') {
    var r = d.reward || {};
    return [pgKpi(gx('سکه', 'Coins'), pgNum(r['<Coin>k__BackingField'] || 0), gx('با سه ستاره', 'with three stars')), pgKpi(gx('جم', 'Gems'), pgNum(r['<Gem>k__BackingField'] || 0)),
      pgKpi(gx('تجربه', 'XP'), pgNum(r['<Xp>k__BackingField'] || 0)), pgKpi(gx('مأموریت‌ها', 'Missions'), pgNum((it.missions || []).length), psLabel(PS_ROUTE, d.resultRoute))];
  }
  var sd = (it.settings && it.settings.data) || {};
  var ts = sd['<TargetSetting>k__BackingField'] || {};
  return [pgKpi(gx('نوع', 'Mode'), psLabel(PS_MODE, sd.Mode), sd.TargetOrderType ? psLabel(PS_ORDER, sd.TargetOrderType) : null),
    pgKpi(gx('زمان', 'Timer'), ts.timer != null ? gx(pgNum(ts.timer) + ' ثانیه', ts.timer + ' s') : '—'),
    pgKpi(gx('گفت‌وگو', 'Dialogues'), pgNum((d.Dialogues || []).length)), pgKpi(gx('میان‌پرده', 'Cutscenes'), pgNum((d.CutScenes || []).length))];
}

function psProgress(body, ed, refs, ctx) {
  var leaf = pgLeaves(ed.tp).filter(function (l) { return l.path === 'chapterProgress'; })[0];
  body.appendChild(pgSpecLayout([{ label: '', secs: [{ id: 'ps-progress', label: gx('پله‌های جایزهٔ فصل', 'Chapter reward steps'), fields: [
    h('p', { class: 'gc-f-hint gc-f--wide', text: gx('بازیکن با رسیدن پیشرفت فصل به هر درصد، جم همان پله را می‌گیرد.', 'When chapter progress reaches each percent, the player gets that step\'s gems.') }),
    pgField(ed, leaf, refs, ctx)] }] }]));
}

function psChapterLevels(body, it, ed, refs, ctx, story) {
  var leaf = pgLeaves(ed.tp).filter(function (l) { return l.path === 'levels'; })[0];
  var rows = (it.levels || []).map(function (l, i) {
    var x = story && story.byId[l.assetId];
    return { id: l.assetId, item: l, cells: [psCell(x || { assetId: l.assetId, kind: 'level', name: l.name, id: l.id, file: l.file }, i + 1),
      x ? pgNum(x.links.length) : '—', x ? psReward(x.extra) : '—', x ? pgStateBadge(x.state, x.conflicts || x.pending) : '—'] };
  });
  body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'chapter-levels' }, h('section', { class: 'gc-sec' },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('ترتیب مرحله‌ها در بازی', 'Level order in the game') }), h('span', { class: 'gc-count', text: pgNum(rows.length) })),
    rows.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('وضعیت', 'State') }], rows, function (l) { location.hash = psHref(l.assetId, 'level'); }))
      : h('p', { class: 'gc-empty', text: gx('این فصل مرحله ندارد.', 'This chapter has no levels.') }))));
  body.appendChild(pgPanel([{ label: '', secs: [{ id: 'ps-levels-edit', label: gx('ویرایش فهرست', 'Edit the list'), fields: [pgField(ed, leaf, refs, ctx)] }] }]));
}

function psRewards(body, ed, refs, ctx) {
  var secs = pgSections(ed, refs, Object.assign({}, ctx, { sections: ['reward', 'stars'] }));
  var preview = h('div', { class: 'ps-stars', 'data-ps-stars': '' });
  function draw() {
    clear(preview);
    var B = function (k) { return Number(ed.value('reward.<' + k + '>k__BackingField')) || 0; };
    var rows = [['oneStarReward', 1], ['twoStarReward', 2], ['threeStarReward', 3]].map(function (x) {
      var f = Number(ed.value('reward.' + x[0]));
      if (isNaN(f)) f = 0;
      return { id: 's' + x[1], cells: [h('span', { class: 'ps-star-n', 'aria-label': gx(pgNum(x[1]) + ' ستاره', x[1] + ' stars') }, '★'.repeat(x[1])), psCoins(Math.round(B('Coin') * f)), pgNum(Math.round(B('Gem') * f)), pgNum(Math.round(B('Xp') * f)), gx(pgNum(Math.round(f * 100)) + '٪', Math.round(f * 100) + '%')] };
    });
    preview.appendChild(table([{ label: gx('ستاره', 'Stars') }, { label: gx('سکه', 'Coins') }, { label: gx('جم', 'Gems') }, { label: gx('تجربه', 'XP') }, { label: gx('سهم', 'Share') }], rows));
  }
  var prevOn = ed.onchange;
  ed.onchange = function () { prevOn(); draw(); };
  draw();
  secs.splice(1, 0, { id: 'ps-preview', label: gx('بازیکن چه می‌گیرد', 'What the player gets'), fields: [h('div', { class: 'gc-f gc-f--wide' }, preview)] });
  body.appendChild(pgSpecLayout([{ label: '', secs: secs }]));
}

function psLevelMissions(body, it, edFor, refs, ctx, story) {
  var ms = it.missions || [];
  if (!ms.length) { body.appendChild(h('div', { class: 'gc-panel' }, h('p', { class: 'gc-empty', text: gx('این مرحله مأموریت ندارد.', 'This level has no missions.') }))); return; }
  var groups = [];
  ms.forEach(function (m, i) {
    var x = story && story.byId[m.assetId];
    var label = (ms.length > 1 ? pgNum(i + 1) + '. ' : '') + (x ? psName(x) : m.name);
    var secs = pgSections(edFor(m), refs, Object.assign({}, ctx, { sections: ['links'] }));
    var sv = it.missionSettings && it.missionSettings[m.assetId];
    if (sv) secs = secs.concat(pgSections(edFor(sv), refs, Object.assign({}, ctx, { sections: ['main', 'guide'] })));
    secs.forEach(function (s) { s.id = 'm' + i + '-' + s.id; });
    groups.push({ label: label, secs: secs, tag: h('a', { class: 'gc-link', href: psHref(m.assetId, 'mission'), 'data-ps-open': m.assetId, text: gx('صفحهٔ مأموریت', 'Mission page') }) });
  });
  body.appendChild(pgSpecLayout(groups));
}
