Object.assign(PQ_TEXT.fa, { 'nav.poi': 'مکان‌های ویژه', 'nav.poi-item': 'مکان ویژه', 'nav.poi-sync': 'همگام‌سازی مکان‌ها' });
Object.assign(PQ_TEXT.en, { 'nav.poi': 'Points of interest', 'nav.poi-item': 'Point of interest', 'nav.poi-sync': 'POI sync' });

PG_FAMS.poi = { key: 'poi', poi: true, api: '/poi', icon: 'pin', card: 'POICard', win: 'POI Sync',
  list: '#/pp/poi', item: '#/pp/poi-item', sync: '#/pp/poi-sync',
  one: ['مکان ویژه', 'Point of interest'], many: ['مکان‌های ویژه', 'Points of interest'], neu: ['', ''], pfx: 'poi', itemPage: 'poi-item' };

var PO_TYPE = { PoliceStation: ['کلانتری', 'Police station'], GasStation: ['پمپ بنزین', 'Gas station'], Repair: ['تعمیرگاه', 'Repair shop'], Service: ['سرویس', 'Service'],
  CarWash: ['کارواش', 'Car wash'], ParkingHome: ['پارکینگ خانه', 'Home parking'], HeliPad: ['بالگردگاه', 'Helipad'], PostElectric: ['پست برق', 'Power substation'],
  PostGas: ['ایستگاه گاز', 'Gas station (pipeline)'], PostTelecommunications: ['مرکز مخابرات', 'Telecom centre'], EnemyCamp: ['اردوگاه دشمن', 'Enemy camp'],
  EnemyHeadquarter: ['مقر دشمن', 'Enemy HQ'], VillageNormal: ['روستا', 'Village'], VillageRuined: ['روستای ویران', 'Ruined village'], Factory: ['کارخانه', 'Factory'],
  Workshop: ['کارگاه', 'Workshop'], Plant: ['نیروگاه', 'Power plant'], Tunnel: ['تونل', 'Tunnel'], Outlook: ['دیدگاه', 'Lookout'], Treasure: ['گنج', 'Treasure'],
  MemorialStatue: ['بنای یادبود', 'Memorial'], Airport: ['فرودگاه', 'Airport'], Harbor: ['بندر', 'Harbour'], Garage: ['گاراژ', 'Garage'] };
var PO_HIDDEN = { AlwaysVisible: ['همیشه پیدا', 'Always visible'], HiddenUntilDiscovered: ['پنهان تا کشف', 'Hidden until found'], VisibleButLocked: ['پیدا ولی قفل', 'Visible but locked'] };
var PO_PROG = { Independent: ['همه با هم', 'All at once'], Sequential: ['به ترتیب فصل', 'In chapter order'] };
var PO_START = { Menu: ['از فهرست روی نقشه', 'From the map list'], Trigger: ['با رسیدن به نقطهٔ مرحله', 'By reaching the level point'] };
[PO_TYPE, PO_HIDDEN, PO_PROG, PO_START].forEach(function (m) { Object.keys(m).forEach(function (k) { if (!PG_ENUM_LABEL[k]) PG_ENUM_LABEL[k] = m[k]; }); });
var PO_PROBLEM = {
  asset: ['کارت شناسه وصل نیست', 'No identity card'],
  assetId: ['شناسهٔ کارت شناسه خالی است', 'The identity card has no id'],
  discoveryKey: ['پنهان است ولی کلید کشف ندارد', 'Hidden but has no discovery key'],
  helipad: ['محل فرود مشخص نیست', 'No landing zone'],
  spawn: ['جای ماشین بازیکن مشخص نیست', 'No player car spot'],
  treasure: ['یک گنج کارت یا نقطه ندارد', 'A treasure has no card or point']
};

function poHref(assetId, tab) { return '#/pp/poi-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function poType(t) { return psLabel(PO_TYPE, t); }
function poProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-po-problems': list.join(','), title: list.map(function (p) { return PO_PROBLEM[p] ? gx(PO_PROBLEM[p][0], PO_PROBLEM[p][1]) : p; }).join('\n') },
    h('span', { class: 'gc-dot' }), list.length === 1 && PO_PROBLEM[list[0]] ? gx(PO_PROBLEM[list[0]][0], PO_PROBLEM[list[0]][1]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}

function poListPage(root) {
  var el = pgFrame(root, 'poi');
  var st = { q: '', type: '', state: '' };
  gcListSkeleton(el, false);
  gapi('GET', '/poi').then(function (res) {
    clear(el);
    var s = res.stats || {};
    var chapters = {};
    (res.chapters || []).forEach(function (c) { chapters[c.assetId] = c; });
    el.appendChild(gcHead(gx('مکان‌های ویژه', 'Points of interest')));
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx('مکان‌ها', 'Places'), pgNum(s.pois || 0), gx('در ' + pgNum(Object.keys(res.types || {}).length) + ' نوع', 'in ' + Object.keys(res.types || {}).length + ' types')),
      pgKpi(gx('با فصل', 'With a chapter'), pgNum(s.chapters || 0), gx('مأموریت‌ها همان‌جا شروع می‌شوند', 'missions start there')),
      pgKpi(gx('گنج‌ها', 'Treasures'), pgNum(s.treasures || 0)),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), s.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.poi.sync, text: gx(pgNum(s.conflicts) + ' تعارض', s.conflicts + ' conflicts') }) : pgNum(s.problems || 0),
        s.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : s.problems ? gx('مکان با ایراد', 'places with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!res.pois.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز مکانی از یونیتی نیامده', 'No place from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ POI Sync را باز کنید و Push بزنید.', 'Open POI Sync in Unity and press Push.') })));
      return;
    }
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام یا کلید', 'Search name or key'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var chips = h('div', { class: 'gc-seg gc-seg--wrap', role: 'group', 'aria-label': gx('نوع', 'Type') });
    function drawChips() {
      clear(chips);
      [['', gx('همه', 'All'), res.pois.length]].concat((res.allTypes || []).filter(function (t) { return res.types[t]; }).map(function (t) { return [t, poType(t), res.types[t]]; })).forEach(function (c) {
        chips.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (st.type === c[0] ? ' gc-seg-b--on' : ''), 'aria-pressed': st.type === c[0] ? 'true' : 'false', 'data-po-type': c[0] || 'all', onclick: function () { st.type = c[0]; drawChips(); draw(); } },
          c[1], h('span', { class: 'gc-seg-n', text: pgNum(c[2]) })));
      });
    }
    var stateSel = pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')], ['problem', gx('با ایراد', 'With problems')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' });
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, stateSel)));
    el.appendChild(h('div', { class: 'gc-row' }, chips));
    var total = h('span', { class: 'gc-muted gc-xs' });
    var box = h('div', { class: 'gc-tablewrap gc-tablewrap--flush' });
    el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), box));
    function draw() {
      clear(box);
      var list = res.pois.filter(function (p) {
        if (st.type && p.type !== st.type) return false;
        if (st.state === 'problem' ? !p.problems.length : st.state && p.state !== st.state) return false;
        if (st.q && (p.name + ' ' + p.key + ' ' + p.id + ' ' + p.file).toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      total.textContent = gx(pgNum(list.length) + ' مکان', list.length + ' places');
      var rows = list.map(function (p) {
        var ch = chapters[p.chapter];
        return { id: p.assetId, item: p, cells: [
          h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: poHref(p.assetId), dir: 'auto', text: pgName(p.name), 'data-po-open': p.assetId }), h('span', { class: 'gc-mono', dir: 'ltr', text: p.key || p.file })),
          h('span', { class: 'gc-chip', text: poType(p.type) }),
          ch ? h('a', { href: psHref(ch.assetId, 'chapter'), text: pgName(ch.name) || ch.id }) : h('span', { class: 'gc-muted', text: '—' }),
          h('span', { class: p.onMap ? '' : 'gc-muted', text: p.onMap ? psLabel(PO_HIDDEN, p.hidden) : gx('روی نقشه نیست', 'Not on the map') }),
          p.treasures ? pgNum(p.treasures) : h('span', { class: 'gc-muted', text: '—' }),
          h('div', { class: 'po-state' }, pgStateBadge(p.state, p.conflicts || p.pending), poProblems(p.problems))] };
      });
      box.appendChild(rows.length ? table([{ label: gx('مکان', 'Place') }, { label: gx('نوع', 'Type') }, { label: gx('فصل', 'Chapter') }, { label: gx('روی نقشه', 'On the map') }, { label: gx('گنج', 'Treasures') }, { label: gx('وضعیت', 'State') }], rows, function (p) { location.hash = poHref(p.assetId); })
        : h('p', { class: 'gc-empty', text: gx('مکانی با این فیلتر نیست.', 'No place matches.') }));
    }
    drawChips();
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

var PO_TABS = ['spec', 'chapter', 'treasures', 'scene', 'sync', 'history'];

function poItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'poi-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/poi/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    poItemRender(el, res[0], res[1], res[2], PO_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function poItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, d = card.data || {}, asset = it.asset, ad = (asset && asset.data) || {};
  var here = poHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = (card.pending || []).length + ((asset && asset.pending) || []).length;
  var name = pgName(String(ad.title || '').trim()) || card.name;
  var price = (ad.prices || []).reduce(function (n, p) { return n + (Number(p && p.amount) || 0); }, 0);
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('poi'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('pin'), gx('مکان ویژه', 'Point of interest'), it.chapter ? h('span', { class: 'ps-kind-sep', text: '·' }) : null,
          it.chapter ? h('a', { class: 'ps-up', href: psHref(it.chapter.assetId, 'chapter'), 'data-po-chapter': it.chapter.assetId }, gx('فصل: ', 'Chapter: ') + (pgName(it.chapter.name) || it.chapter.id)) : null),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', text: name }), h('span', { class: 'gc-chip', text: poType(d.type) })),
        h('span', { class: 'gc-mono', dir: 'ltr', text: ad.key || card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), poProblems(it.problems)))),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('روی نقشه', 'On the map'), d.showOnMap === false || d.showOnMap === 0 ? gx('نه', 'No') : psLabel(PO_HIDDEN, d.hiddenBehavior), d.canPathFind ? gx('با مسیریابی', 'with routing') : null),
      pgKpi(gx('فصل', 'Chapter'), it.chapter ? gx(pgNum(it.chapter.levels.length) + ' مرحله', it.chapter.levels.length + ' levels') : gx('ندارد', 'None'), it.chapter ? psLabel(PO_START, d.missionStartMode) : null),
      pgKpi(gx('گنج‌ها', 'Treasures'), pgNum((it.treasures || []).length), d.treasureRequiresDiscovery ? gx('بعد از کشف', 'after discovery') : null),
      pgKpi(gx('قیمت', 'Price'), price ? h('span', {}, pgNum(price), h('small', { text: gx(' سکه', ' coins') })) : gx('رایگان', 'Free')))));
  var labels = { spec: gx('مشخصات', 'Specs'), chapter: gx('فصل و مرحله‌ها', 'Chapter and levels'), treasures: gx('گنج‌ها', 'Treasures'), scene: gx('نقطه‌های صحنه', 'Scene points'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PO_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'treasures' ? (it.treasures || []).length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: '' };
  var secs = function (view, keys, only) { return view ? pgSections(edFor(view), refs, Object.assign({}, ctx, keys ? { sections: keys } : {}, only ? { only: only } : {})) : []; };
  if (tab === 'spec') {
    var groups = [];
    if (asset) groups.push({ label: '', secs: secs(asset, ['core', 'prices']) });
    groups.push({ label: '', secs: secs(card, ['identity', 'map', 'discovery']) });
    var lay = pgSpecLayout(groups);
    if ((it.problems || []).length) body.appendChild(poProblemList(it.problems));
    body.appendChild(lay);
  } else if (tab === 'chapter') {
    body.appendChild(pgPanel([{ label: '', secs: secs(card, ['chapter']) }]));
    var lv = (it.chapter && it.chapter.levels) || [];
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'poi-levels' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مرحله‌های این مکان', 'Levels at this place') }), lv.length ? h('span', { class: 'gc-count', text: pgNum(lv.length) }) : null),
      lv.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('نقطهٔ شروع در صحنه', 'Start point in the scene') }], lv.map(function (l, i) {
        return { id: l.assetId, item: l, cells: [psCell({ assetId: l.assetId, kind: 'level', name: l.name, id: l.id }, i + 1), h('span', { class: 'gc-mono', dir: 'ltr', text: l.spawn || '—' })] };
      }), function (l) { location.hash = psHref(l.assetId, 'level'); }))
        : h('p', { class: 'gc-empty', text: gx('این مکان فصل ندارد؛ مأموریتی از اینجا شروع نمی‌شود.', 'No chapter here; no mission starts at this place.') }))));
  } else if (tab === 'treasures') {
    var tr = it.treasures || [];
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'poi-treasures' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('گنج‌های این مکان', 'Treasures here') }), tr.length ? h('span', { class: 'gc-count', text: pgNum(tr.length) }) : null),
      tr.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('گنج', 'Treasure') }, { label: gx('نقطه در صحنه', 'Scene point') }], tr.map(function (t) {
        return { id: 't' + t.index, cells: [t.assetId ? h('div', { class: 'gc-partcell gc-partcell--col' }, h('span', { dir: 'auto', text: pgName(t.title) || t.file }), h('span', { class: 'gc-mono', dir: 'ltr', text: t.key || t.file })) : h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('کارت ندارد', 'No card')),
          t.point ? h('span', { class: 'gc-mono', dir: 'ltr', text: t.point }) : h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('نقطه ندارد', 'No point'))] };
      })))
        : h('p', { class: 'gc-empty', text: gx('این مکان گنج ندارد.', 'No treasures here.') }))));
    body.appendChild(pgPanel([{ label: '', secs: secs(card, ['treasures']).map(function (x) { x.label = gx('ویرایش گنج‌ها', 'Edit treasures'); return x; }) }]));
  } else if (tab === 'scene') {
    var sc = secs(card, ['scene']).concat(d.type === 'HeliPad' ? secs(card, ['helipad']) : []);
    var lay2 = sc.length > 1 ? pgSpecLayout([{ label: '', secs: sc }]) : h('div', {}, pgPanel([{ label: '', secs: sc }]));
    poLead(lay2, h('p', { class: 'gc-note po-note' }, gx('این شناسه‌ها باید با SceneId همان شیء در صحنهٔ یونیتی یکی باشند.', 'These ids must match the SceneId of the object in the Unity scene.')));
    body.appendChild(lay2);
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: asset }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}

function poProblemList(list) {
  return h('div', { class: 'po-problems', role: 'status', 'data-po-problem-list': '' }, h('b', { text: gx('یونیتی این مکان را نمی‌پذیرد تا این‌ها درست شوند:', 'Unity rejects this place until these are fixed:') }),
    h('ul', {}, list.map(function (p) { return h('li', { text: PO_PROBLEM[p] ? gx(PO_PROBLEM[p][0], PO_PROBLEM[p][1]) : p }); })));
}

function poLead(lay, node) {
  var sec = lay.querySelector('.gc-panel .gc-sec');
  if (!sec) { lay.querySelector('.gc-panel').prepend(node); return; }
  var head = sec.querySelector('.gc-sec-title');
  sec.insertBefore(node, head ? head.nextSibling : sec.firstChild);
}
