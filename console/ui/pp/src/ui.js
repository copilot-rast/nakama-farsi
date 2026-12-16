Object.assign(PQ_TEXT.fa, { 'nav.ui': 'صفحه‌ها', 'nav.ui-garage': 'گاراژ', 'nav.ui-map': 'نقشه', 'nav.ui-sync': 'همگام‌سازی رابط کاربری', 'nav.ui-item': 'کارت رابط کاربری' });
Object.assign(PQ_TEXT.en, { 'nav.ui': 'Screens', 'nav.ui-garage': 'Garage', 'nav.ui-map': 'Map', 'nav.ui-sync': 'User interface sync', 'nav.ui-item': 'User interface card' });

PG_FAMS.ui = { key: 'ui', ui: true, api: '/ui', icon: 'monitor', card: 'GameHudCard', win: 'UI Sync',
  list: '#/pp/ui', item: '#/pp/ui-item', sync: '#/pp/ui-sync',
  one: ['کارت رابط کاربری', 'User interface card'], many: ['رابط کاربری', 'User interface'], neu: ['', ''], pfx: 'ui', itemPage: 'ui-item' };

var PU_KIND = { hud: ['صفحهٔ بازی (HUD)', 'Game HUD'], popup: ['پنجرهٔ پیام', 'Message popup'], pause: ['منوی توقف', 'Pause menu'], result: ['نتیجهٔ مأموریت', 'Mission result'],
  stats: ['آمار و دستاوردها', 'Statistics'], bars: ['نوار جان دشمن‌ها', 'Enemy health bars'], garage: ['صفحهٔ گاراژ', 'Garage screen'], inspect: ['دوربین بازدید', 'Inspect camera'],
  category: ['دوربین دسته‌ها', 'Category camera'], preview: ['نمایش ماشین', 'Car preview'], session: ['ورود به گاراژ', 'Garage session'],
  map: ['صفحهٔ نقشه', 'Map screen'], page: ['کارت صفحهٔ نقشه', 'Map page card'], icons: ['نمادهای نقشه', 'Map icon manager'], icon: ['نماد نقشه', 'Map icon'] };
var PU_GROUP = { screens: { page: 'ui', fa: 'صفحه‌ها', en: 'Screens' }, garage: { page: 'ui-garage', fa: 'گاراژ', en: 'Garage' }, map: { page: 'ui-map', fa: 'نقشه', en: 'Map' } };
var PU_PROBLEM = { beat: ['تپش تند از تپش آرام کندتر است', 'The fast heartbeat is slower than the slow one'], format: ['پرسش مأموریت جای نام ({0}) ندارد', 'The mission question has no {0} for the name'],
  text: ['یکی از متن‌ها خالی است', 'A text is empty'], ids: ['شناسهٔ دستاورد خالی یا تکراری است', 'An achievement id is empty or repeated'],
  scale: ['کمترین اندازه یا فاصله از بیشترین بیشتر است', 'A min size or distance is above its max'], range: ['کمترین مقدار یک بازه از بیشترین بیشتر است', 'A range min is above its max'],
  page: ['کارت صفحهٔ نقشه ندارد', 'No map page card'], markers: ['نشان فصلی ندارد', 'No chapter markers'], icon: ['تصویر ندارد', 'No sprite'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('MapItemIconType', { Generic: ['عمومی', 'Generic'], Mission: ['مأموریت', 'Mission'], Garage: ['گاراژ', 'Garage'], Gas: ['پمپ بنزین', 'Gas station'], Parking: ['پارکینگ', 'Parking'],
    Police: ['پلیس', 'Police'], Enemy: ['دشمن', 'Enemy'], Collectible: ['جمع‌کردنی', 'Collectible'] });
  L('StatisticsIcon', { Distance: ['مسافت', 'Distance'], Jump: ['پرش', 'Jump'], Race: ['مسابقه', 'Race'], Drift: ['دریفت', 'Drift'], Destruction: ['تخریب', 'Destruction'], Time: ['زمان', 'Time'], Overtake: ['سبقت', 'Overtake'] });
  L('StatisticsReward', { Gem: ['الماس', 'Gem'], Coin: ['سکه', 'Coin'], Experience: ['تجربه', 'Experience'] });
  L('StatisticsTrophyTier', { Bronze: ['برنز', 'Bronze'], Silver: ['نقره', 'Silver'], Gold: ['طلا', 'Gold'], Platinum: ['پلاتین', 'Platinum'] });
})();

var puCache = null;
function puLoad(force) {
  if (!puCache || force) puCache = gapi('GET', '/ui').catch(function (e) { puCache = null; throw e; });
  return puCache;
}
function puHref(assetId, tab) { return '#/pp/ui-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function puProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pu-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PU_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function puIconType(v) {
  var name = typeof v === 'number' ? ['Generic', 'Mission', 'Garage', 'Gas', 'Parking', 'Police', 'Enemy', 'Collectible'][v] : v;
  var l = PG_ENUM_LABEL['MapItemIconType:' + name];
  return l ? gx(l[0], l[1]) : name || '—';
}
function puSummary(x) {
  var e = x.extra || {};
  if (x.kind === 'stats') return gx(pgNum(e.count || 0) + ' دستاورد', (e.count || 0) + ' achievements');
  if (x.kind === 'page') return gx(pgNum(e.count || 0) + ' نشان فصل', (e.count || 0) + ' chapter markers');
  if (x.kind === 'icon') return puIconType(e.type);
  if (x.kind === 'result') return gx('رفتن خودکار پس از ' + pgNum(e.seconds == null ? 30 : e.seconds) + ' ثانیه', 'Auto next after ' + (e.seconds == null ? 30 : e.seconds) + ' s');
  if (x.kind === 'pause') return e.text || '—';
  if (e.volume != null) return gx('بلندی صدا ' + pgNum(e.volume), 'Volume ' + e.volume);
  return '—';
}

function puListPage(root, group) {
  var G = PU_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  puLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['screens', 'garage', 'map'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.screens || 0) + (s.garage || 0) + (s.map || 0)), gx(pgNum(s.screens || 0) + ' صفحه، ' + pgNum(s.garage || 0) + ' گاراژ، ' + pgNum(s.map || 0) + ' نقشه', (s.screens || 0) + ' screens · ' + (s.garage || 0) + ' garage · ' + (s.map || 0) + ' map')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.ui.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ UI Sync را باز کنید و Push بزنید.', 'Open UI Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: puHref(x.assetId), dir: 'ltr', text: x.name, 'data-pu-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PU_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: puSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), puProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = puHref(x.assetId); }), 'pu-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function puScreensPage(root) { puListPage(root, 'screens'); }
function puGaragePage(root) { puListPage(root, 'garage'); }
function puMapPage(root) { puListPage(root, 'map'); }

var PU_TABS = ['spec', 'sync', 'history'];

function puItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'ui-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/ui/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    puItemRender(el, res[0], res[1], res[2], PU_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function puItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PU_GROUP[it.group];
  var here = puHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); puCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var uses = it.uses || [];
  var kpis = [pgKpi(gx('نوع', 'Kind'), psLabel(PU_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), puSummary({ kind: it.kind, extra: it.extra }))];
  if (it.kind === 'page') {
    kpis.push(pgKpi(gx('استفاده در', 'Used by'), uses.length ? h('span', { class: 'pu-uses' }, uses.map(function (u) { return h('a', { href: puHref(u.assetId), dir: 'ltr', text: u.name }); })) : gx('هیچ صفحه‌ای', 'No screen')));
  }
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('ui'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('monitor'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PU_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), puProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PU_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if (tab === 'spec') body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(card), refs, { syncHref: here + '&tab=sync', carId: '' }) }]));
  else if (tab === 'sync') pgSyncView(body, card.assetId, { card: card }, schema);
  else if (tab === 'history') pgHistoryView(body, { car: card.assetId });
  bar.refresh();
}
