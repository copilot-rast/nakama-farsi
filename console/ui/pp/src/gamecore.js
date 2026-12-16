Object.assign(PQ_TEXT.fa, { 'nav.core': 'تنظیمات بازی', 'nav.core-garage': 'گاراژ و فروشگاه', 'nav.core-institute': 'آموزشگاه', 'nav.core-sync': 'همگام‌سازی تنظیمات کلی', 'nav.core-item': 'کارت تنظیمات کلی' });
Object.assign(PQ_TEXT.en, { 'nav.core': 'Game settings', 'nav.core-garage': 'Garage and shops', 'nav.core-institute': 'Institute', 'nav.core-sync': 'Game settings sync', 'nav.core-item': 'Game settings card' });

PG_FAMS.core = { key: 'core', ui: true, api: '/core', icon: 'settings', card: 'GameDatabaseCard', win: 'Core Sync',
  list: '#/pp/core', item: '#/pp/core-item', sync: '#/pp/core-sync',
  one: ['کارت تنظیمات کلی', 'Game settings card'], many: ['تنظیمات کلی بازی', 'Game settings'], neu: ['', ''], pfx: 'core', itemPage: 'core-item' };

var PC_KIND = { database: ['پایگاه دادهٔ بازی', 'Game database'], statistics: ['قاعده‌های آمار', 'Statistics rules'], backup: ['نیروی کمکی', 'Backup'], streaming: ['بارگذاری شهر', 'World streaming'],
  follow: ['دوربین دنبال‌کننده', 'Follow camera'], cutscenes: ['میان‌پرده‌های عمومی', 'General cutscenes'], testers: ['دستگاه‌های آزمایشگر', 'Tester devices'],
  garagecard: ['کارت گاراژ', 'Garage card'], shop: ['درگاه فروشگاه‌ها', 'Shop hub'], guns: ['نمایشگاه اسلحه', 'Gun gallery'], quiz: ['آموزشگاه و آزمون', 'Institute quiz'] };
var PC_GROUP = { game: { page: 'core', fa: 'تنظیمات بازی', en: 'Game settings' }, garage: { page: 'core-garage', fa: 'گاراژ و فروشگاه', en: 'Garage and shops' }, institute: { page: 'core-institute', fa: 'آموزشگاه', en: 'Institute' } };
var PC_PROBLEM = { empty: ['فهرستش خالی است', 'Its list is empty'], xp: ['امتیاز سطح‌ها از کم به زیاد نیست', 'Level XP is not increasing'], backup: ['شناسهٔ ماشین کمکی خالی یا تکراری است', 'A backup car id is empty or repeated'],
  starter: ['هلیکوپتر شروع در فهرست هلیکوپترها نیست', 'The starter helicopter is not in the list'], ids: ['شناسه خالی یا تکراری است', 'An id is empty or repeated'],
  lod: ['تعداد امتیازها با تعداد سطح‌ها جور نیست یا ترتیبش درست نیست', 'Scores do not match the level count or order'], range: ['کمترین مقدار یک بازه از بیشترین بیشتر است', 'A range min is above its max'],
  format: ['پیام خرید یا باز کردن قفل جای {0} یا {1} ندارد', 'A buy or unlock message lacks {0} or {1}'], links: ['به شناسه‌ای اشاره می‌کند که وجود ندارد', 'Points to an id that does not exist'],
  level: ['پاسخ درست لازم یا تعداد سؤال یک آزمون بیش از اندازه است', 'A test needs more answers or questions than it has'], answers: ['سؤالی هست که دقیقاً یک پاسخ درست ندارد', 'A question does not have exactly one right answer'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('MissionContentType', { Link: ['پیوند', 'Link'], Text: ['متن', 'Text'], Slideshow: ['اسلاید', 'Slideshow'], Video: ['ویدیو', 'Video'] });
  L('InstituteContentType', { Image: ['تصویر', 'Image'], Video: ['ویدیو', 'Video'], Sound: ['صدا', 'Sound'], Text: ['متن', 'Text'], Url: ['نشانی', 'URL'], File: ['فایل', 'File'] });
})();

var pcCache = null;
function pcLoad(force) {
  if (!pcCache || force) pcCache = gapi('GET', '/core').catch(function (e) { pcCache = null; throw e; });
  return pcCache;
}
function pcHref(assetId, tab) { return '#/pp/core-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pcProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pc-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PC_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pcSummary(x) {
  var e = x.extra || {};
  var n = function (v) { return v == null ? 0 : v; };
  if (x.kind === 'database') return gx(pgNum(n(e.cars)) + ' ماشین، ' + pgNum(n(e.guns)) + ' اسلحه، ' + pgNum(n(e.helicopters)) + ' هلیکوپتر، ' + pgNum(n(e.chapters)) + ' فصل', n(e.cars) + ' cars · ' + n(e.guns) + ' guns · ' + n(e.helicopters) + ' helicopters · ' + n(e.chapters) + ' chapters');
  if (x.kind === 'testers') return gx(pgNum(n(e.count)) + ' آزمایشگر، ' + (e.on === false ? 'خاموش' : 'روشن'), n(e.count) + ' testers · ' + (e.on === false ? 'off' : 'on'));
  if (x.kind === 'cutscenes') return gx(pgNum(n(e.count)) + ' میان‌پرده', n(e.count) + ' cutscenes');
  if (x.kind === 'backup') return gx(pgNum(n(e.calls)) + ' درخواست در هر مأموریت', n(e.calls) + ' calls per mission');
  if (x.kind === 'streaming') return gx('بارگذاری تا ' + pgNum(n(e.range)) + ' متر، ' + pgNum(n(e.levels)) + ' سطح جزئیات', 'Loads ' + n(e.range) + ' m · ' + n(e.levels) + ' detail levels');
  if (x.kind === 'shop' || x.kind === 'guns') return gx(pgNum(n(e.count)) + ' دسته', n(e.count) + ' categories');
  if (x.kind === 'quiz') return gx(pgNum(n(e.questions)) + ' سؤال، ' + pgNum(n(e.levels)) + ' آزمون، ' + pgNum(n(e.institutes)) + ' آموزشگاه', n(e.questions) + ' questions · ' + n(e.levels) + ' tests · ' + n(e.institutes) + ' institutes');
  return '—';
}

function pcListPage(root, group) {
  var G = PC_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  pcLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['game', 'garage', 'institute'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.game || 0) + (s.garage || 0) + (s.institute || 0)), gx(pgNum(s.game || 0) + ' بازی، ' + pgNum(s.garage || 0) + ' گاراژ و فروشگاه، ' + pgNum(s.institute || 0) + ' آموزشگاه', (s.game || 0) + ' game · ' + (s.garage || 0) + ' garage and shops · ' + (s.institute || 0) + ' institute')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.core.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Core Sync را باز کنید و Push بزنید.', 'Open Core Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: pcHref(x.assetId), dir: 'ltr', text: x.name, 'data-pc-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PC_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: pcSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), pcProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = pcHref(x.assetId); }), 'pc-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function pcGamePage(root) { pcListPage(root, 'game'); }
function pcGaragePage(root) { pcListPage(root, 'garage'); }
function pcInstitutePage(root) { pcListPage(root, 'institute'); }

var PC_TABS = ['spec', 'sync', 'history'];

function pcItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'core-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/core/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    pcItemRender(el, res[0], res[1], res[2], PC_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function pcItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PC_GROUP[it.group];
  var here = pcHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pcCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var kpis = [pgKpi(gx('نوع', 'Kind'), psLabel(PC_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), pcSummary({ kind: it.kind, extra: it.extra }))];
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('core'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('settings'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PC_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), pcProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PC_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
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
