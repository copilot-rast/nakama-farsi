Object.assign(PQ_TEXT.fa, { 'nav.dialogue': 'گفت‌وگوها', 'nav.dialogue-item': 'گفت‌وگو', 'nav.dialogue-sync': 'همگام‌سازی گفت‌وگوها' });
Object.assign(PQ_TEXT.en, { 'nav.dialogue': 'Dialogues', 'nav.dialogue-item': 'Dialogue', 'nav.dialogue-sync': 'Dialogue sync' });

PG_FAMS.dialogue = { key: 'dialogue', dialogue: true, api: '/dialogue', icon: 'chat', card: 'MissionDialogueCard', win: 'Dialogue Sync',
  list: '#/pp/dialogue', item: '#/pp/dialogue-item', sync: '#/pp/dialogue-sync',
  one: ['گفت‌وگو', 'Dialogue'], many: ['گفت‌وگوها', 'Dialogues'], neu: ['', ''], pfx: 'dialogue', itemPage: 'dialogue-item' };

var PD_LINES = '<Lines>k__BackingField';
var PD_WHO_F = '<CharactorName>k__BackingField';
var PD_TEXT_F = '<Decription>k__BackingField';
var PD_CLIP_F = '<Clip>k__BackingField';
var PD_PIC_F = '<SpriteImage>k__BackingField';
var PD_CLIPREF_F = '<ClipRef>k__BackingField';
var PD_IMGREF_F = '<ImageRef>k__BackingField';
var PD_MEDIA_API = '/v2/console/base/assets/addresses';
var PD_TYPE_F = '<Type>k__BackingField';
var PD_TYPE = { Scheduled: ['زمان‌بندی‌شده', 'Scheduled'], Intro: ['شروع مأموریت', 'Mission intro'], Triggered: ['با رسیدن به نقطه', 'At a trigger point'],
  SeenState: ['وقتی مجرم دیده شود', 'When the suspect is seen'], FirstTimeSeenState: ['اولین بار دیده شدن', 'First time seen'], EscapeState: ['وقتی مجرم فرار کند', 'When the suspect escapes'],
  MissionComplete: ['پایان موفق', 'Mission complete'], MissionFailed: ['شکست مأموریت', 'Mission failed'], Gethit: ['ضربه خوردن', 'Getting hit'], DoHit: ['ضربه زدن', 'Hitting'],
  TimeAlmostUp: ['وقت رو به تمام', 'Time almost up'], FreeRideOffered: ['پیشنهاد گشت آزاد', 'Free ride offered'], FreeRideStarted: ['شروع گشت آزاد', 'Free ride started'],
  DoShoot: ['شلیک کردن', 'Shooting'], GetShot: ['تیر خوردن', 'Getting shot'], EscortUnderAttack: ['حمله به اسکورت', 'Escort under attack'],
  EscortHostilesClose: ['دشمن نزدیک اسکورت', 'Hostiles near the escort'], EscortTooFar: ['دور شدن از اسکورت', 'Too far from the escort'], GunReload: ['پر کردن سلاح', 'Gun reload'],
  POI: ['رسیدن به مکان ویژه', 'Reaching a POI'], WeatherFreeRide: ['آب‌وهوا در گشت آزاد', 'Weather in free ride'], WeatherMission: ['آب‌وهوا در مأموریت', 'Weather in a mission'] };
var PD_WHO = { Arash: ['آرش', 'Arash'], Farhad: ['فرهاد', 'Farhad'], Shahin: ['شاهین', 'Shahin'], Sepehr: ['سپهر', 'Sepehr'], Omid: ['امید', 'Omid'],
  Comander: ['فرمانده', 'Commander'], Dispatcher: ['مرکز', 'Dispatcher'], other: ['دیگر', 'Other'] };
var PD_WEATHER = { Clear: ['صاف', 'Clear'], Rain: ['باران', 'Rain'], Snow: ['برف', 'Snow'], Mist: ['مه', 'Mist'], Cloudy: ['ابری', 'Cloudy'], Storm: ['طوفان', 'Storm'], Dust: ['گردوخاک', 'Dust'] };
[PD_TYPE, PD_WHO, PD_WEATHER].forEach(function (m) { Object.keys(m).forEach(function (k) { if (!PG_ENUM_LABEL[k]) PG_ENUM_LABEL[k] = m[k]; }); });
var PD_PROBLEM = {
  noLines: ['جمله‌ای ندارد', 'Has no lines'],
  emptyLine: ['یک جمله نه متن دارد نه صدا', 'A line has neither text nor audio'],
  trigger: ['نوعش «با رسیدن به نقطه» است ولی نقطه ندارد', 'Triggered but has no trigger point'],
  repeat: ['کمترین مکث تکرار از بیشترین بزرگ‌تر است', 'The shortest repeat wait is longer than the longest'],
  noPack: ['صدا یا تصویر دارد ولی هیچ بستهٔ محتوایی فعال نیست', 'Has audio or pictures but no content pack is live'],
  missingAddress: ['صدا یا تصویری در بستهٔ فعال نیست', 'An audio or picture is not in the live pack']
};

function pdHref(assetId, tab) { return '#/pp/dialogue-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pdWho(k) { return psLabel(PD_WHO, k); }
function pdFile(v) { return v && typeof v === 'object' ? String(v.path || v.$object || '').split('/').pop() : ''; }
function pdRef(v) { return v && typeof v === 'object' && (v.address || v.guid) ? v : null; }
function pdVoiced(l) { return !!(l && (pdRef(l[PD_CLIPREF_F]) || l[PD_CLIP_F])); }
function pdShort(a) { return String(a || '').split('/').pop(); }
function pdSize(n) { return n >= 1048576 ? gx(pgNum(n / 1048576, 1) + ' مگابایت', (Math.round(n / 104857.6) / 10) + ' MB') : gx(pgNum(Math.max(1, Math.round(n / 1024))) + ' کیلوبایت', Math.max(1, Math.round(n / 1024)) + ' KB'); }
function pdProblems(list) {
  if (!list || !list.length) return null;
  var t = function (p) { return PD_PROBLEM[p] ? gx(PD_PROBLEM[p][0], PD_PROBLEM[p][1]) : p; };
  return h('span', { class: 'gc-status gc-status--warn', 'data-pd-problems': list.join(','), title: list.map(t).join('\n') }, h('span', { class: 'gc-dot' }),
    list.length === 1 ? t(list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pdUses(uses) {
  if (!uses.length) return h('span', { class: 'gc-muted', text: gx('در هیچ مأموریتی نیست', 'Not in any mission') });
  var u = uses[0];
  return h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: psHref(u.assetId, 'mission'), dir: 'auto', text: u.name, 'data-pd-use': u.assetId }),
    h('span', { class: 'gc-muted gc-xs', text: (u.levelName ? u.levelName : '') + (uses.length > 1 ? gx(' و ' + pgNum(uses.length - 1) + ' مأموریت دیگر', ' and ' + (uses.length - 1) + ' more') : '') }));
}

function pdListPage(root) {
  var el = pgFrame(root, 'dialogue');
  var q = hashQuery();
  var st = { q: '', type: q.type || '', who: '', state: '' };
  gcListSkeleton(el, false);
  gapi('GET', '/dialogue').then(function (res) {
    clear(el);
    var s = res.stats || {};
    el.appendChild(gcHead(gx('گفت‌وگوها', 'Dialogues')));
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx('گفت‌وگوها', 'Dialogues'), pgNum(s.dialogues || 0), gx('در ' + pgNum(Object.keys(res.types || {}).length) + ' نوع', 'in ' + Object.keys(res.types || {}).length + ' types')),
      pgKpi(gx('جمله‌ها', 'Lines'), pgNum(s.lines || 0), s.lines && s.voiced === s.lines ? gx('همه صدا دارند', 'all voiced') : gx(pgNum(s.voiced || 0) + ' با صدا', (s.voiced || 0) + ' voiced')),
      pgKpi(gx('بدون مأموریت', 'Not in a mission'), pgNum(s.unused || 0), gx('هیچ مأموریتی پخششان نمی‌کند', 'no mission plays them')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), s.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.dialogue.sync, text: gx(pgNum(s.conflicts) + ' تعارض', s.conflicts + ' conflicts') }) : pgNum(s.problems || 0),
        s.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : s.problems ? gx('گفت‌وگو با ایراد', 'dialogues with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!res.dialogues.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز گفت‌وگویی از یونیتی نیامده', 'No dialogue from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Dialogue Sync را باز کنید و Push بزنید.', 'Open Dialogue Sync in Unity and press Push.') })));
      return;
    }
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام یا متن', 'Search name or text'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var tools = [
      pgSelect(st.type, [['', gx('همهٔ نوع‌ها', 'Any type')]].concat((res.allTypes || []).filter(function (t) { return res.types[t]; }).map(function (t) { return [t, psLabel(PD_TYPE, t) + ' · ' + pgNum(res.types[t])]; })), function (v) { st.type = v; draw(); }, { label: gx('نوع', 'Type'), path: 'filter-type' }),
      pgSelect('', [['', gx('همهٔ گوینده‌ها', 'Any speaker')]].concat((res.characters || []).map(function (c) { return [c, pdWho(c)]; })), function (v) { st.who = v; draw(); }, { label: gx('گوینده', 'Speaker'), path: 'filter-who' }),
      pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')], ['unused', gx('بدون مأموریت', 'Not in a mission')], ['problem', gx('با ایراد', 'With problems')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' })
    ];
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, tools)));
    var total = h('span', { class: 'gc-muted gc-xs' });
    var box = h('div', { class: 'gc-tablewrap gc-tablewrap--flush' });
    el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), box));
    function draw() {
      clear(box);
      var list = res.dialogues.filter(function (d) {
        if (st.type && d.type !== st.type) return false;
        if (st.who && d.characters.indexOf(st.who) === -1) return false;
        if (st.state === 'unused' ? d.uses.length : st.state === 'problem' ? !d.problems.length : st.state && d.state !== st.state) return false;
        if (st.q && (d.name + ' ' + d.first + ' ' + d.folder).toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      total.textContent = gx(pgNum(list.length) + ' گفت‌وگو', list.length + ' dialogues');
      var rows = list.map(function (d) {
        return { id: d.assetId, item: d, cells: [
          h('div', { class: 'gc-partcell gc-partcell--col pd-namecell' }, h('a', { href: pdHref(d.assetId), dir: 'ltr', class: 'pd-name', text: d.name, 'data-pd-open': d.assetId }),
            d.first ? h('span', { class: 'gc-muted gc-xs pd-first', dir: 'auto', text: (d.firstBy ? pdWho(d.firstBy) + ': ' : '') + d.first }) : null),
          h('span', { class: 'gc-chip', text: psLabel(PD_TYPE, d.type) }),
          h('div', { class: 'pd-who' }, d.characters.map(function (c) { return h('span', { class: 'pd-whochip', text: pdWho(c) }); })),
          pgNum(d.lines),
          pdUses(d.uses),
          h('div', { class: 'po-state' }, pgStateBadge(d.state, d.conflicts || d.pending), pdProblems(d.problems))] };
      });
      box.appendChild(rows.length ? table([{ label: gx('گفت‌وگو', 'Dialogue') }, { label: gx('نوع', 'Type') }, { label: gx('گوینده‌ها', 'Speakers') }, { label: gx('جمله', 'Lines') }, { label: gx('مأموریت', 'Mission') }, { label: gx('وضعیت', 'State') }], rows, function (d) { location.hash = pdHref(d.assetId); })
        : h('p', { class: 'gc-empty', text: gx('گفت‌وگویی با این فیلتر نیست.', 'No dialogue matches.') }));
    }
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

var PD_TABS = ['lines', 'settings', 'uses', 'sync', 'history'];

function pdItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'dialogue-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/dialogue/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    pdItemRender(el, res[0], res[1], res[2], PD_TABS.indexOf(q.tab) !== -1 ? q.tab : 'lines');
  }).catch(function (err) { pgFail(el, err); });
}

function pdWhen(d) {
  var t = d[PD_TYPE_F] || 'Scheduled';
  if (t === 'Scheduled') return gx('ثانیهٔ ' + pgNum(d.time || 0) + ' از شروع', 'at ' + (d.time || 0) + ' s');
  if (t === 'Triggered') return (d.triggerLocationRef && d.triggerLocationRef.id) ? gx('در ' + pgNum(d.triggerDistance || 0) + ' متری نقطه', 'within ' + (d.triggerDistance || 0) + ' m') : gx('نقطه ندارد', 'no point');
  if (t === 'TimeAlmostUp') return gx(pgNum(Math.round((d.remainingTimeShare || 0) * 100)) + ' درصد آخر وقت', 'last ' + Math.round((d.remainingTimeShare || 0) * 100) + '%');
  if (t === 'POI') return psLabel(PO_TYPE, d.poiType);
  if (t === 'WeatherFreeRide' || t === 'WeatherMission') return psLabel(PD_WEATHER, d.weatherType);
  return null;
}

function pdItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, d = card.data || {};
  var here = pdHref(card.assetId);
  var ed = pgEditor(card, schema.byType[card.type], { onchange: function () { bar.refresh(); } });
  var bar = pgSaveBar(function () { return [ed]; }, function () { pgInvalidate(); pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var lines = d[PD_LINES] || [];
  var voiced = lines.filter(pdVoiced).length;
  var who = {};
  lines.forEach(function (l) { if (l && l[PD_WHO_F]) who[l[PD_WHO_F]] = true; });
  var uses = it.uses || [];
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('dialogue'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('chat'), gx('گفت‌وگو', 'Dialogue'), uses.length ? h('span', { class: 'ps-kind-sep', text: '·' }) : null,
          uses.length ? h('a', { class: 'ps-up', href: psHref(uses[0].assetId, 'mission'), 'data-pd-mission': uses[0].assetId }, gx('مأموریت: ', 'Mission: ') + uses[0].name) : null),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PD_TYPE, d[PD_TYPE_F] || 'Scheduled') })),
        h('span', { class: 'gc-mono', dir: 'ltr', text: card.folder }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), pdProblems(it.problems)))),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('جمله‌ها', 'Lines'), pgNum(lines.length), gx(pgNum(Object.keys(who).length) + ' گوینده', Object.keys(who).length + ' speakers')),
      pgKpi(gx('صدا', 'Audio'), lines.length && voiced === lines.length ? gx('همه', 'All') : gx(pgNum(voiced) + ' از ' + pgNum(lines.length), voiced + ' of ' + lines.length), voiced < lines.length ? gx('بقیه با مدت ثابت', 'the rest use a fixed duration') : null),
      pgKpi(gx('کی پخش می‌شود', 'When it plays'), psLabel(PD_TYPE, d[PD_TYPE_F] || 'Scheduled'), pdWhen(d)),
      pgKpi(gx('در مأموریت', 'In missions'), pgNum(uses.length), uses.length ? null : gx('هیچ مأموریتی پخشش نمی‌کند', 'no mission plays it')))));
  var labels = { lines: gx('جمله‌ها', 'Lines'), settings: gx('کی پخش شود', 'When it plays'), uses: gx('مأموریت‌ها', 'Missions'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PD_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'lines' ? lines.length : t === 'uses' ? uses.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (ed.dirty()) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if ((it.problems || []).length && (tab === 'lines' || tab === 'settings')) body.appendChild(pdProblemList(it.problems));
  if (tab === 'lines') {
    body.appendChild(pdLinesEditor(ed, it.media));
  } else if (tab === 'settings') {
    var setBox = h('div', {});
    body.appendChild(setBox);
    var shownType = null;
    var drawSettings = function () {
      var t = ed.value(PD_TYPE_F) || 'Scheduled';
      if (t === shownType) return;
      shownType = t;
      clear(setBox);
      setBox.appendChild(pgSpecLayout([{ label: '', secs: pgSections(ed, refs, { syncHref: here + '&tab=sync', carId: '', sections: pdSections(t) }) }]));
    };
    drawSettings();
    var prevChange = ed.onchange;
    ed.onchange = function () { prevChange(); drawSettings(); };
  } else if (tab === 'uses') {
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'dialogue-uses' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مأموریت‌هایی که این گفت‌وگو را پخش می‌کنند', 'Missions that play this dialogue') }), uses.length ? h('span', { class: 'gc-count', text: pgNum(uses.length) }) : null),
      uses.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مأموریت', 'Mission') }, { label: gx('مرحله', 'Level') }], uses.map(function (u) {
        return { id: u.assetId, item: u, cells: [h('a', { href: psHref(u.assetId, 'mission'), dir: 'auto', text: u.name }), u.level ? h('a', { href: psHref(u.level, 'level'), text: u.levelName || u.level }) : h('span', { class: 'gc-muted', text: '—' })] };
      }), function (u) { location.hash = psHref(u.assetId, 'mission'); }))
        : h('p', { class: 'gc-empty', text: gx('هیچ مأموریتی این گفت‌وگو را ندارد. در صفحهٔ مأموریت، بخش گفت‌وگوها، اضافه‌اش کنید.', 'No mission has this dialogue. Add it in a mission page, under dialogues.') }))));
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}

function pdSections(t) {
  var out = ['when'];
  if (t === 'Scheduled') out.push('schedule');
  if (t === 'TimeAlmostUp') out.push('timeup');
  if (t === 'Triggered') out.push('trigger');
  if (t === 'POI') out.push('poi');
  if (t === 'WeatherFreeRide' || t === 'WeatherMission') out.push('weather');
  out.push('repeat');
  return out;
}

function pdMediaNote(media) {
  if (!media) return h('div', { class: 'po-problems pd-media-note', role: 'status', 'data-pd-media': 'none' },
    h('b', { text: gx('هنوز هیچ بستهٔ محتوایی فعال نیست.', 'No content pack is live yet.') }),
    h('span', { text: gx(' صدا و تصویر جمله‌ها را وقتی می‌شود انتخاب کرد و شنید که تیم یونیتی در پنجرهٔ Content Publish بسته‌ای بسازد و فعال کند.', ' You can pick and hear line audio and pictures once the Unity team builds and activates a pack in the Content Publish window.') }),
    ' ', h('a', { href: '#/assets/packs', text: gx('بسته‌های محتوا', 'Content packs') }));
  return h('p', { class: 'gc-muted gc-xs pd-media-line', 'data-pd-media': media.packId },
    gx('صدا و تصویر از بستهٔ فعال ', 'Audio and pictures come from the live pack '), h('bdi', { dir: 'ltr', text: media.platform + ' · ' + media.version }),
    gx(' با ' + pgNum(media.addresses || 0) + ' آدرس', ', ' + (media.addresses || 0) + ' addresses'));
}

function pdMediaLookup(media, addresses) {
  if (!media || !addresses.length) return Promise.resolve({});
  return api('GET', PD_MEDIA_API + qs({ pack: media.packId, limit: 2000 }) + addresses.map(function (a) { return '&address=' + encodeURIComponent(a); }).join('')).then(function (res) {
    var out = {};
    (res.items || []).forEach(function (x) { out[x.address] = x; });
    return out;
  }).catch(function () { return {}; });
}

function pdPicker(opts) {
  var picked = opts.value ? { address: opts.value.address, guid: opts.value.guid, type: opts.value.type } : null;
  var pickedItem = null;
  var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی آدرس یا فایل', 'Search address or file'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pd-pick-search': '' });
  var listBox = h('div', { class: 'pd-pick-list', role: 'radiogroup', 'aria-label': opts.title, 'data-pd-pick-list': '' });
  var foot = h('p', { class: 'gc-muted gc-xs pd-pick-foot' });
  var player = null;
  var timer = null;
  var seq = 0;
  function stop() { if (player) { player.pause(); player = null; } }
  function load() {
    var my = ++seq;
    clear(listBox);
    listBox.appendChild(h('p', { class: 'gc-muted gc-xs', text: gx('در حال خواندن…', 'Loading…') }));
    api('GET', PD_MEDIA_API + qs({ pack: opts.media.packId, type: opts.asset, q: search.value.trim(), limit: 100 })).then(function (res) {
      if (my !== seq) return;
      clear(listBox);
      var items = res.items || [];
      if (!items.length) { listBox.appendChild(h('p', { class: 'gc-empty', text: gx('آدرسی با این نوع در بستهٔ فعال نیست.', 'No address of this type in the live pack.') })); }
      items.forEach(function (x) {
        var radio = h('input', { type: 'radio', name: 'pd-pick', value: x.address, checked: !!(picked && picked.address === x.address), 'aria-label': x.address });
        radio.addEventListener('change', function () { picked = { address: x.address, guid: x.guid, type: x.type || opts.asset }; pickedItem = x; });
        var media = null;
        if (x.previewUrl && opts.asset === 'Texture2D') media = h('img', { class: 'pd-thumb', src: x.previewUrl, alt: '', loading: 'lazy' });
        if (x.previewUrl && opts.asset === 'AudioClip') media = pgBtn('', { icon: 'sound', title: gx('پخش', 'Play'), class: 'pg-icbtn', data: { 'pd-pick-play': x.address }, onclick: function (e) {
          e.preventDefault();
          var again = player && player.dataset.src === x.previewUrl;
          stop();
          if (again) return;
          player = new Audio(x.previewUrl);
          player.dataset.src = x.previewUrl;
          player.play().catch(function () { toast('error', gx('پخش نشد', 'Could not play')); });
        } });
        listBox.appendChild(h('label', { class: 'pd-pick', 'data-pd-pick': x.address }, radio,
          h('span', { class: 'pd-pick-main' }, h('span', { class: 'pd-pick-addr', dir: 'ltr', text: x.address }),
            h('span', { class: 'gc-muted gc-xs pd-pick-sub', dir: 'ltr', text: pdShort(x.assetPath) || x.guid }),
            x.size ? h('span', { class: 'gc-muted gc-xs', text: pdSize(x.size) }) : null), media));
      });
      foot.textContent = res.total > items.length ? gx(pgNum(items.length) + ' از ' + pgNum(res.total) + ' آدرس؛ برای بقیه جست‌وجو کنید.', items.length + ' of ' + res.total + ' addresses; search for the rest.') : gx(pgNum(res.total) + ' آدرس', res.total + ' addresses');
    }).catch(function (err) { if (my === seq) { clear(listBox); listBox.appendChild(h('p', { class: 'gc-empty', text: pgCodeText(err) })); } });
  }
  search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(load, 250); });
  var body = [h('p', { class: 'gc-muted gc-xs', text: gx('آدرس‌های بستهٔ فعال ', 'Addresses in the live pack ') }, h('bdi', { dir: 'ltr', text: opts.media.platform + ' · ' + opts.media.version })), search, listBox, foot];
  var close = pgDialog(opts.title, body, function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: function () { stop(); close(); } }),
      opts.value ? pgBtn(opts.clearLabel, { variant: 'danger', data: { 'pd-pick-clear': '' }, onclick: function () { stop(); close(); opts.onpick(null); } }) : null,
      pgBtn(gx('انتخاب', 'Pick'), { variant: 'primary', data: { 'pd-pick-ok': '' }, onclick: function () { stop(); if (!picked) { close(); return; } close(); opts.onpick(picked, pickedItem); } })];
  }, 'pd-pick');
  load();
  return close;
}

function pdMediaSlot(kind, l, i, ctx) {
  var audio = kind === 'audio';
  var key = audio ? PD_CLIPREF_F : PD_IMGREF_F;
  var ref = pdRef(l[key]);
  var info = ref && ref.address ? ctx.found[ref.address] : null;
  var missing = ref && ctx.media && !info;
  var name = ref ? (ref.address ? pdShort(ref.address) : ref.guid.slice(0, 8)) : '';
  var title = ref ? (ref.address || ref.guid) + (missing ? ' · ' + gx('در بستهٔ فعال نیست', 'not in the live pack') : '') : '';
  var chip = ref ? h('span', { class: 'pd-file' + (missing ? ' pd-file--warn' : ''), title: title, 'data-pd-ref': kind + '-' + i }, pgIcon(missing ? 'alert' : audio ? 'sound' : 'image'), h('span', { dir: 'ltr', text: name }))
    : h('span', { class: 'pd-file pd-file--none', 'data-pd-ref': kind + '-' + i, text: audio ? gx('بی‌صدا', 'No audio') : gx('بی‌تصویر', 'No picture') });
  var preview = null;
  if (info && info.previewUrl && audio) preview = h('audio', { class: 'pd-audio', controls: true, preload: 'none', src: info.previewUrl, 'aria-label': gx('صدای جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' audio'), 'data-pd-audio': i });
  if (info && info.previewUrl && !audio) preview = h('img', { class: 'pd-thumb', src: info.previewUrl, alt: gx('تصویر جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' picture'), loading: 'lazy', 'data-pd-image': i });
  var btn = ctx.media ? pgBtn(ref ? gx('عوض کردن', 'Change') : audio ? gx('انتخاب صدا', 'Pick audio') : gx('انتخاب تصویر', 'Pick picture'), { class: 'pd-pickbtn', data: { 'pd-pick-open': kind + '-' + i }, onclick: function () {
    pdPicker({ media: ctx.media, asset: audio ? 'AudioClip' : 'Texture2D', value: ref, title: audio ? gx('صدای جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' audio') : gx('تصویر جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' picture'),
      clearLabel: audio ? gx('بدون صدا', 'No audio') : gx('بدون تصویر', 'No picture'),
      onpick: function (v, item) { if (item) ctx.found[item.address] = item; ctx.set(i, key, v); ctx.refresh(); } });
  } }) : null;
  var old = audio ? l[PD_CLIP_F] : l[PD_PIC_F];
  var oldChip = old ? h('span', { class: 'pd-file pd-file--old', title: gx('فیلد قدیمی ', 'Old field ') + (audio ? 'Clip' : 'SpriteImage') + ': ' + pdFile(old), 'data-pd-old': kind + '-' + i }, h('span', { text: gx('قدیمی', 'Old') }), h('span', { dir: 'ltr', text: pdFile(old) })) : null;
  return h('div', { class: 'pd-media', 'data-pd-media-slot': kind + '-' + i }, chip, preview, btn, oldChip);
}

function pdLinesEditor(ed, media) {
  var panel = h('div', { class: 'gc-panel', 'data-pg-card': 'dialogue-lines' });
  var sec = h('section', { class: 'gc-sec' });
  panel.appendChild(sec);
  var lineTp = ((ed.tp.fields || []).filter(function (f) { return f.name === PD_LINES; })[0] || {}).of || {};
  var defDur = ((lineTp.fields || []).filter(function (f) { return f.name === 'duaration'; })[0] || {}).default;
  var ctx = { media: media || null, found: {}, set: setLine, refresh: function () { lookup().then(draw); } };
  function list() { return (ed.value(PD_LINES) || []).slice(); }
  function commit(nl) { ed.change(PD_LINES, nl); draw(); }
  function setLine(i, key, v) { var nl = list(); nl[i] = Object.assign({}, nl[i] || {}); nl[i][key] = v; ed.change(PD_LINES, nl); }
  function lookup() {
    var want = [];
    list().forEach(function (l) { [PD_CLIPREF_F, PD_IMGREF_F].forEach(function (k) { var r = pdRef(l && l[k]); if (r && r.address && !ctx.found[r.address] && want.indexOf(r.address) === -1) want.push(r.address); }); });
    return pdMediaLookup(ctx.media, want).then(function (m) { Object.keys(m).forEach(function (a) { ctx.found[a] = m[a]; }); });
  }
  function draw() {
    clear(sec);
    var ls = list();
    sec.appendChild(h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('جمله‌ها به ترتیب پخش', 'Lines in playing order') }), ls.length ? h('span', { class: 'gc-count', text: pgNum(ls.length) }) : null));
    sec.appendChild(pdMediaNote(ctx.media));
    var ol = h('ol', { class: 'pd-lines' });
    ls.forEach(function (l, i) {
      l = l || {};
      var c = l[PD_WHO_F] || 'other';
      var ta = h('textarea', { class: PQ_INPUT + ' pd-text', rows: 2, dir: 'rtl', 'aria-label': gx('متن جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' text'), 'data-pd-text': i });
      ta.value = l[PD_TEXT_F] == null ? '' : String(l[PD_TEXT_F]);
      var fit = function () { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
      ta.addEventListener('input', function () { setLine(i, PD_TEXT_F, ta.value); fit(); });
      requestAnimationFrame(fit);
      var voiced = pdVoiced(l);
      var dur = l.duaration == null ? (defDur == null ? 3 : defDur) : l.duaration;
      ol.appendChild(h('li', { class: 'pd-line', 'data-pd-line': i },
        h('span', { class: 'pd-avatar', 'aria-hidden': 'true', text: pdWho(c).slice(0, 1) }),
        h('div', { class: 'pd-bubble' },
          h('div', { class: 'pd-line-head' },
            pgSelect(c, Object.keys(PD_WHO).map(function (k) { return [k, pdWho(k)]; }), function (v) { setLine(i, PD_WHO_F, v); draw(); }, { disabled: false, label: gx('گوینده جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' speaker'), path: 'line-who-' + i }),
            h('span', { class: 'gc-muted gc-xs', text: gx('جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1)) }),
            h('div', { class: 'pd-line-tools' },
              pgBtn('', { icon: 'up', title: gx('بالا', 'Up'), disabled: i === 0, class: 'pg-icbtn', onclick: function () { var nl = list(); var x = nl[i]; nl[i] = nl[i - 1]; nl[i - 1] = x; commit(nl); } }),
              pgBtn('', { icon: 'down', title: gx('پایین', 'Down'), disabled: i === ls.length - 1, class: 'pg-icbtn', onclick: function () { var nl = list(); var x = nl[i]; nl[i] = nl[i + 1]; nl[i + 1] = x; commit(nl); } }),
              pgBtn('', { icon: 'trash', title: gx('حذف', 'Remove'), class: 'pg-icbtn', data: { 'pd-remove': i }, onclick: function () { var nl = list(); nl.splice(i, 1); commit(nl); } }))),
          ta,
          h('div', { class: 'pd-line-foot' },
            pdMediaSlot('audio', l, i, ctx),
            pdMediaSlot('image', l, i, ctx),
            voiced ? h('span', { class: 'gc-muted gc-xs', text: gx('مدت از خود صدا خوانده می‌شود', 'Length comes from the audio') })
              : h('label', { class: 'pd-dur' }, h('span', { class: 'gc-xs', text: gx('مدت (ثانیه)', 'Duration (s)') }), pgNumInput(dur, function (n) { setLine(i, 'duaration', n); }, { label: gx('مدت جملهٔ ' + pgNum(i + 1), 'Line ' + (i + 1) + ' duration'), path: 'line-dur-' + i }))))));
    });
    sec.appendChild(ls.length ? ol : h('p', { class: 'gc-empty', text: gx('هنوز جمله‌ای ندارد.', 'No lines yet.') }));
    sec.appendChild(h('div', { class: 'pd-add' }, pgBtn(gx('جملهٔ تازه', 'New line'), { icon: 'plus', class: 'pg-add', data: { 'pd-add': '' }, onclick: function () {
      var nl = list();
      var last = nl[nl.length - 1] || {};
      var x = {};
      x[PD_WHO_F] = last[PD_WHO_F] || 'Arash';
      x[PD_TEXT_F] = '';
      x[PD_CLIPREF_F] = null;
      x[PD_IMGREF_F] = pdRef(last[PD_IMGREF_F]) && last[PD_WHO_F] === x[PD_WHO_F] ? last[PD_IMGREF_F] : null;
      x.duaration = defDur == null ? 3 : defDur;
      nl.push(x);
      commit(nl);
      var t = sec.querySelector('[data-pd-text="' + (nl.length - 1) + '"]');
      if (t) t.focus();
    } }), h('span', { class: 'gc-muted gc-xs', text: ctx.media ? gx('صدا و تصویر را از بستهٔ فعال انتخاب کنید. فایل تازه را تیم یونیتی در گروه Dialogue می‌گذارد و منتشر می‌کند.', 'Pick audio and pictures from the live pack. The Unity team adds new files to the Dialogue group and publishes them.')
      : gx('بعد از فعال شدن بستهٔ محتوا، صدا و تصویر را همین‌جا انتخاب می‌کنید.', 'Once a content pack is live, you pick audio and pictures here.') })));
  }
  draw();
  lookup().then(draw);
  return panel;
}

function pdProblemList(list) {
  return h('div', { class: 'po-problems', role: 'status', 'data-pd-problem-list': '' }, h('b', { text: gx('این گفت‌وگو درست پخش نمی‌شود تا این‌ها درست شوند:', 'This dialogue will not play right until these are fixed:') }),
    h('ul', {}, list.map(function (p) { return h('li', { text: PD_PROBLEM[p] ? gx(PD_PROBLEM[p][0], PD_PROBLEM[p][1]) : p }); })));
}
