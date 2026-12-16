Object.assign(PQ_TEXT.fa, { 'nav.effects': 'افکت‌ها', 'nav.effects-sound': 'صدا و موسیقی', 'nav.effects-damage': 'آسیب و پایداری', 'nav.effects-sync': 'همگام‌سازی افکت و صدا', 'nav.effects-item': 'کارت افکت و صدا' });
Object.assign(PQ_TEXT.en, { 'nav.effects': 'Effects', 'nav.effects-sound': 'Sound and music', 'nav.effects-damage': 'Damage and stability', 'nav.effects-sync': 'Effects and sound sync', 'nav.effects-item': 'Effects and sound card' });

PG_FAMS.effects = { key: 'effects', effects: true, api: '/effects', icon: 'sound', card: 'EffectConfig', win: 'Effects Sync',
  list: '#/pp/effects', item: '#/pp/effects-item', sync: '#/pp/effects-sync',
  one: ['کارت افکت و صدا', 'Effects and sound card'], many: ['افکت و صدا', 'Effects and sound'], neu: ['', ''], pfx: 'effects', itemPage: 'effects-item' };

var PF_KIND = { service: ['افکت‌های ذره‌ای', 'Particle effects'], scrape: ['جرقهٔ سایش', 'Scrape sparks'], crash: ['افکت تصادف', 'Crash effect'], smoke: ['دود و آتش آسیب', 'Damage smoke and fire'],
  audio: ['صدای افکت', 'Effect sound'], music: ['موسیقی بازی', 'Game music'], damage: ['آسیب تصادف', 'Crash damage'], stability: ['پایداری در تصادف', 'Crash stability'] };
var PF_GROUP = { fx: { page: 'effects', fa: 'افکت‌ها', en: 'Effects' }, sound: { page: 'effects-sound', fa: 'صدا و موسیقی', en: 'Sound and music' }, damage: { page: 'effects-damage', fa: 'آسیب و پایداری', en: 'Damage and stability' } };
var PF_PROBLEM = { duplicate: ['یک نوع و شدت دو بار آمده', 'A type and strength appear twice'], pool: ['تعداد آماده از بیشترین تعداد بیشتر است', 'Pool start is above pool max'],
  clips: ['صدایی ندارد', 'No clips'], pitch: ['کمترین زیر و بمی از بیشترین بیشتر است', 'Pitch min is above pitch max'], scrape: ['تنظیم جرقهٔ سایش ندارد', 'No scrape sparks settings'],
  steps: ['پله‌ها از جان زیاد به کم مرتب نیستند', 'Steps are not ordered from high to low health'], music: ['آهنگ گشت آزاد یا مأموریت ندارد', 'No free ride or mission music'],
  impulse: ['کمترین سرعت آسیب از سرعت بیشترین آسیب کمتر نیست', 'Min damage speed is not below the full damage speed'], upright: ['زاویهٔ شروع از زاویهٔ اثر کامل بیشتر است', 'Start angle is above the full angle'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('EffectType', { Hit: ['برخورد گلوله', 'Bullet hit'], Miss: ['خطای گلوله', 'Bullet miss'], VehicleCollision: ['تصادف دو ماشین', 'Car crash'], IndestructibleCollision: ['برخورد با مانع محکم', 'Solid obstacle hit'],
    DestructibleCollision: ['برخورد با مانع شکستنی', 'Breakable obstacle hit'], None: ['هیچ', 'None'], DoorDetach: ['کنده شدن در', 'Door comes off'], HelicopterCrash: ['سقوط هلی‌کوپتر', 'Helicopter crash'], PartDetach: ['کنده شدن قطعه', 'Part comes off'] });
  L('WorldTagType', { Player: ['بازیکن', 'Player'], EnemyCapture: ['دشمن دستگیری', 'Capture enemy'], EnemyEscort: ['دشمن اسکورت', 'Escort enemy'], EnemyPursuit: ['دشمن تعقیب', 'Pursuit enemy'], Backup: ['نیروی کمکی', 'Backup'],
    Traffic: ['ترافیک', 'Traffic'], EscortFriend: ['اسکورت خودی', 'Friendly escort'], Obstacle: ['مانع', 'Obstacle'], Road: ['جاده', 'Road'], Terrain: ['زمین', 'Terrain'], Non: ['بی‌نوع', 'None'], Bonus: ['جایزه', 'Bonus'] });
})();

var pfCache = null;
function pfLoad(force) {
  if (!pfCache || force) pfCache = gapi('GET', '/effects').catch(function (e) { pfCache = null; throw e; });
  return pfCache;
}
function pfHref(assetId, tab) { return '#/pp/effects-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pfProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pf-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PF_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pfOn(v) { return v === true || v === 1 ? gx('روشن', 'On') : v === false || v === 0 ? gx('خاموش', 'Off') : '—'; }
function pfSummary(x) {
  var e = x.extra || {};
  if (x.kind === 'service') return gx(pgNum(e.count || 0) + ' افکت', (e.count || 0) + ' effects');
  if (x.kind === 'audio') return gx(pgNum(e.count || 0) + ' صدا، بلندی ' + pgNum(e.volume == null ? 1 : e.volume), (e.count || 0) + ' clips · volume ' + (e.volume == null ? 1 : e.volume));
  if (x.kind === 'music') return gx(pgNum(e.count || 0) + ' آهنگ، بلندی ' + pgNum(e.volume == null ? 0.4 : e.volume), (e.count || 0) + ' tracks · volume ' + (e.volume == null ? 0.4 : e.volume));
  if (x.kind === 'smoke') return gx(pgNum(e.count || 0) + ' پله', (e.count || 0) + ' steps');
  if (x.kind === 'damage') return gx(pgNum(e.count || 0) + ' ضریب، کل ×' + pgNum(e.multiplier == null ? 1 : e.multiplier), (e.count || 0) + ' factors · ×' + (e.multiplier == null ? 1 : e.multiplier));
  return pfOn(e.on);
}

function pfListPage(root, group) {
  var G = PF_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  pfLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['fx', 'sound', 'damage'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.fx || 0) + (s.sound || 0) + (s.damage || 0)), gx(pgNum(s.fx || 0) + ' افکت، ' + pgNum(s.sound || 0) + ' صدا، ' + pgNum(s.damage || 0) + ' آسیب', (s.fx || 0) + ' effects · ' + (s.sound || 0) + ' sound · ' + (s.damage || 0) + ' damage')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.effects.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Effects Sync را باز کنید و Push بزنید.', 'Open Effects Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: pfHref(x.assetId), dir: 'ltr', text: x.name, 'data-pf-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PF_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: pfSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), pfProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = pfHref(x.assetId); }), 'pf-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function pfFxPage(root) { pfListPage(root, 'fx'); }
function pfSoundPage(root) { pfListPage(root, 'sound'); }
function pfDamagePage(root) { pfListPage(root, 'damage'); }

var PF_TABS = ['spec', 'sync', 'history'];

function pfItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'effects-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/effects/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    pfItemRender(el, res[0], res[1], res[2], PF_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function pfItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PF_GROUP[it.group];
  var here = pfHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pfCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt(it.group),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('sound'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PF_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), pfProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, pgKpi(gx('نوع', 'Kind'), psLabel(PF_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), pfSummary({ kind: it.kind, extra: it.extra })))));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PF_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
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
