Object.assign(PQ_TEXT.fa, { 'nav.environment': 'آب‌وهوا', 'nav.environment-traffic': 'ترافیک', 'nav.environment-cutscenes': 'میان‌پرده‌ها', 'nav.environment-sync': 'همگام‌سازی محیط', 'nav.environment-item': 'کارت محیط', 'nav.environment-table': 'جدول آب‌وهوا' });
Object.assign(PQ_TEXT.en, { 'nav.environment': 'Weather', 'nav.environment-traffic': 'Traffic', 'nav.environment-cutscenes': 'Cutscenes', 'nav.environment-sync': 'Environment sync', 'nav.environment-item': 'Environment card', 'nav.environment-table': 'Weather table' });

PG_FAMS.environment = { key: 'environment', environment: true, api: '/environment', icon: 'cloud', card: 'WeatherConfigCard', win: 'Environment Sync',
  list: '#/pp/environment', item: '#/pp/environment-item', sync: '#/pp/environment-sync',
  one: ['کارت محیط', 'Environment card'], many: ['آب‌وهوا، ترافیک و میان‌پرده', 'Weather, traffic and cutscenes'], neu: ['', ''], pfx: 'environment', itemPage: 'environment-item' };

var PE_SEASON = { Spring: ['بهار', 'Spring'], Summer: ['تابستان', 'Summer'], Autumn: ['پاییز', 'Autumn'], Winter: ['زمستان', 'Winter'] };
var PE_DAY = { Morning: ['صبح', 'Morning'], Noon: ['ظهر', 'Noon'], Afternoon: ['عصر', 'Afternoon'], Night: ['شب', 'Night'] };
var PE_CUT = { Intro: ['شروع', 'Intro'], Win: ['برد', 'Win'], Fail: ['باخت', 'Fail'], Broken: ['خرابی ماشین', 'Car broken'], OutOfFuel: ['تمام شدن سوخت', 'Out of fuel'],
  Location: ['رسیدن به نقطه', 'At a location'], UrgentService: ['امداد فوری', 'Urgent service'], OutOfTime: ['تمام شدن وقت', 'Out of time'] };
var PE_FOCUS = { Sequential: ['به نوبت', 'In turn'], Player: ['بازیکن', 'Player'], Hostile: ['دشمن', 'Hostile'], Random: ['تصادفی', 'Random'] };
[['Season', PE_SEASON], ['DayState', PE_DAY], ['CutSceneType', PE_CUT], ['CutSceneFocus', PE_FOCUS]].forEach(function (p) { Object.keys(p[1]).forEach(function (k) { PG_ENUM_LABEL[p[0] + ':' + k] = p[1][k]; }); });
var PE_KIND = { weather: { fa: 'آب‌وهوا', en: 'Weather', icon: 'cloud', page: 'environment' }, traffic: { fa: 'ترافیک', en: 'Traffic', icon: 'car', page: 'environment-traffic' },
  cutscene: { fa: 'میان‌پرده', en: 'Cutscene', icon: 'monitor', page: 'environment-cutscenes' } };
var PE_PROBLEM = { trigger: ['نوعش «رسیدن به نقطه» است ولی نقطه ندارد', 'Location type without a trigger point'], fog: ['شروع مه از پایانش دورتر است', 'Fog starts farther than it ends'] };

function peHref(assetId, tab) { return '#/pp/environment-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pePct(v) { return pgNum(Math.round((Number(v) || 0) * 100)) + gx('٪', '%'); }
function peMeter(v, label) {
  var p = Math.max(0, Math.min(1, Number(v) || 0));
  return h('div', { class: 'pe-meter', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(p * 100)), 'aria-label': label },
    h('span', { class: 'pe-meter-bar' }, h('span', { class: 'pe-meter-fill', style: 'inline-size:' + (p * 100) + '%' })), h('span', { class: 'pe-meter-n', text: pePct(p) }));
}
var PE_DAYLOOK = { Morning: { sky: { r: .62, g: .78, b: .92 }, ground: { r: .42, g: .4, b: .36 }, sun: { r: 1, g: .85, b: .6 }, top: 42 },
  Noon: { sky: { r: .45, g: .68, b: .95 }, ground: { r: .38, g: .4, b: .34 }, sun: { r: 1, g: .98, b: .88 }, top: 14 },
  Afternoon: { sky: { r: .86, g: .66, b: .48 }, ground: { r: .36, g: .3, b: .26 }, sun: { r: 1, g: .72, b: .42 }, top: 38 },
  Night: { sky: { r: .07, g: .1, b: .2 }, ground: { r: .08, g: .08, b: .1 }, sun: { r: .85, g: .88, b: .95 }, top: 20 } };
var PE_HAZE = { Mist: { r: .8, g: .82, b: .85 }, Dust: { r: .78, g: .66, b: .48 }, Cloudy: { r: .65, g: .68, b: .72 }, Rain: { r: .45, g: .5, b: .55 }, Storm: { r: .3, g: .33, b: .38 }, Snow: { r: .9, g: .92, b: .95 } };
function peMix(a, b, t) { return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t }; }
function peSky(x, big) {
  var v;
  if (x.own) v = { sky: x.sky || { r: .7, g: .76, b: .8 }, ground: x.ground || { r: .3, g: .28, b: .26 }, sun: x.sun || { r: 1, g: .96, b: .84 }, fog: x.fog || { r: .75, g: .8, b: .85 }, fogOff: x.fogOff, top: 22, dim: false };
  else {
    var d = PE_DAYLOOK[x.day] || PE_DAYLOOK.Noon, hz = PE_HAZE[x.type];
    var night = x.day === 'Night';
    v = { sky: hz ? peMix(d.sky, night ? peMix(hz, d.sky, .7) : hz, .6) : d.sky, ground: d.ground, sun: d.sun, fog: hz ? (night ? peMix(hz, d.ground, .6) : hz) : null, fogOff: !hz, top: d.top, dim: !!hz && x.type !== 'Mist' && x.type !== 'Dust' };
  }
  var sky = pgRgb(v.sky), ground = pgRgb(v.ground), sun = pgRgb(v.sun);
  return h('div', { class: 'pe-sky' + (big ? ' pe-sky--big' : ''), 'aria-hidden': 'true', style: 'background:linear-gradient(to bottom,' + sky + ' 0%,' + sky + ' 52%,' + (v.fogOff ? ground : pgRgb(v.fog)) + ' 60%,' + ground + ' 100%)' },
    h('span', { class: 'pe-sun', style: 'inset-block-start:' + v.top + '%;background:' + sun + ';box-shadow:0 0 18px 4px ' + sun + (v.dim ? ';opacity:.35' : '') }));
}
function peHeroLook(d, tl) {
  var l = d.overrideCustomWeather || !tl ? (d.look || {}) : tl;
  return { own: !!d.overrideCustomWeather || !!tl, day: d.day, type: d.type, sky: l.ambientSkyColor, ground: l.ambientGroundColor, sun: l.lightColor, fog: l.fogColor, fogOff: l.fogDisabled };
}
function peWhen(x) { var sep = gx('، ', ' · '); return psLabel(PE_SEASON, x.season) + sep + psLabel(PE_DAY, x.day) + sep + psLabel(PD_WEATHER, x.type); }
function peProblems(list) {
  if (!list || !list.length) return null;
  var t = function (p) { return PE_PROBLEM[p] ? gx(PE_PROBLEM[p][0], PE_PROBLEM[p][1]) : p; };
  return h('span', { class: 'gc-status gc-status--warn', 'data-pe-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? t(list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}

var peCache = null;
function peLoad(force) {
  if (!peCache || force) peCache = gapi('GET', '/environment').catch(function (e) { peCache = null; throw e; });
  return peCache;
}

function peListPage(root, kind) {
  var page = PE_KIND[kind].page;
  var el = pgFrame(root, page);
  var st = { q: '', state: '' };
  gcListSkeleton(el, kind === 'weather' ? 'sky' : false);
  peLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[kind] || [];
    el.appendChild(gcHead(kind === 'weather' ? gx('آب‌وهوای مأموریت‌ها', 'Mission weather') : kind === 'traffic' ? gx('ترافیک', 'Traffic') : gx('میان‌پرده‌ها', 'Cutscenes')));
    var unused = all.filter(function (x) { return !x.uses.length && !(x.extra && x.extra.garage); }).length;
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    var conf = all.reduce(function (n, x) { return n + (x.conflicts || 0); }, 0);
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx('کارت‌ها', 'Cards'), pgNum(all.length), kind === 'weather' ? gx(pgNum(all.filter(function (x) { return x.extra.own; }).length) + ' با نمای خودش', all.filter(function (x) { return x.extra.own; }).length + ' with their own look')
        : kind === 'cutscene' ? gx(pgNum(all.filter(function (x) { return x.extra.live; }).length) + ' روی صحنهٔ زنده', all.filter(function (x) { return x.extra.live; }).length + ' over the live scene') : null),
      pgKpi(gx('در مأموریت‌ها', 'In missions'), pgNum(all.length - unused), unused ? gx(pgNum(unused) + ' کارت در هیچ مأموریتی نیست', unused + ' not in any mission') : gx('همه به کار رفته‌اند', 'all in use')),
      pgKpi(gx('کل محیط', 'All environment'), pgNum((s.weather || 0) + (s.traffic || 0) + (s.cutscene || 0)), gx(pgNum(s.weather || 0) + ' هوا، ' + pgNum(s.traffic || 0) + ' ترافیک، ' + pgNum(s.cutscene || 0) + ' میان‌پرده', (s.weather || 0) + ' weather · ' + (s.traffic || 0) + ' traffic · ' + (s.cutscene || 0) + ' cutscenes')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.environment.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز کارتی از یونیتی نیامده', 'No card from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Environment Sync را باز کنید و Push بزنید.', 'Open Environment Sync in Unity and press Push.') })));
      return;
    }
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام', 'Search name'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var stateSel = pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')], ['unused', gx('بدون مأموریت', 'Not in a mission')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' });
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, stateSel)));
    var box = h('div', {});
    el.appendChild(box);
    function draw() {
      clear(box);
      var list = all.filter(function (x) {
        if (st.state === 'unused' ? x.uses.length || (x.extra && x.extra.garage) : st.state && x.state !== st.state) return false;
        if (st.q && x.name.toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      if (!list.length) { box.appendChild(h('p', { class: 'gc-empty', text: gx('کارتی با این فیلتر نیست.', 'No card matches.') })); return; }
      if (kind === 'weather') {
        box.appendChild(h('div', { class: 'pe-grid' }, list.map(function (x) {
          return h('a', { class: 'pe-card', href: peHref(x.assetId), 'data-pp-row': x.assetId },
            peSky({ own: x.extra.own || x.extra.fromTable, day: x.extra.day, type: x.extra.type, sky: x.extra.sky, ground: x.extra.ground, sun: x.extra.sun, fog: x.extra.fog, fogOff: x.extra.fogOff }),
            h('div', { class: 'pe-card-body' },
              h('b', { class: 'pe-card-name', dir: 'ltr', text: x.name.replace(/^WeatherConfigCard_/, '') }),
              h('span', { class: 'gc-muted gc-xs', text: peWhen(x.extra) }),
              h('span', { class: 'gc-xs', text: x.extra.own ? gx('نمای خود کارت', 'Its own look') : x.extra.fromTable ? gx('از جدول آب‌وهوا', 'From the weather table') : gx('جدول این خانه را ندارد', 'Not in the weather table') }),
              h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), h('span', { class: 'gc-muted gc-xs', text: (x.extra.garage ? gx('آسمان گاراژ', 'Garage sky') + (x.uses.length ? gx('، ', ' · ') : '') : '') + (x.uses.length ? gx(pgNum(x.uses.length) + ' مأموریت', x.uses.length + ' missions') : x.extra.garage ? '' : gx('در هیچ مأموریتی نیست', 'Not in any mission')) }))));
        })));
        return;
      }
      var cols, rows;
      if (kind === 'traffic') {
        cols = [{ label: gx('کارت', 'Card') }, { label: gx('شلوغی', 'Density') }, { label: gx('تندی رانندگان', 'Aggressiveness') }, { label: gx('عابر پیاده', 'Pedestrians') }, { label: gx('مأموریت', 'Mission') }, { label: gx('وضعیت', 'State') }];
        rows = list.map(function (x) {
          return { id: x.assetId, item: x, cells: [h('a', { href: peHref(x.assetId), dir: 'ltr', text: x.name, 'data-pe-open': x.assetId }), peMeter(x.extra.density, gx('شلوغی', 'Density')), peMeter(x.extra.aggressiveness, gx('تندی', 'Aggressiveness')),
            x.extra.pedestrians ? gx('دارد', 'Yes') : h('span', { class: 'gc-muted', text: gx('ندارد', 'No') }), pdUses(x.uses), pgStateBadge(x.state, x.conflicts || x.pending)] };
        });
      } else {
        cols = [{ label: gx('میان‌پرده', 'Cutscene') }, { label: gx('نوع', 'Type') }, { label: gx('مدت', 'Duration') }, { label: gx('پخش', 'Playback') }, { label: gx('مأموریت', 'Mission') }, { label: gx('وضعیت', 'State') }];
        rows = list.map(function (x) {
          return { id: x.assetId, item: x, cells: [h('a', { href: peHref(x.assetId), dir: 'ltr', text: x.name.replace(/^CutSceneCard_/, ''), 'data-pe-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PE_CUT, x.extra.type) }),
            gx(pgNum(x.extra.duration || 0) + ' ثانیه', (x.extra.duration || 0) + ' s'),
            h('span', { class: 'gc-muted', text: (x.extra.live ? gx('روی صحنهٔ زنده', 'Over the live scene') : gx('بازی می‌ایستد', 'Pauses the game')) + (x.extra.skippable ? gx('، رد شدنی', ' · skippable') : '') }),
            pdUses(x.uses), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), peProblems(x.problems))] };
        });
      }
      box.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-tablewrap gc-tablewrap--flush' }, table(cols, rows, function (x) { location.hash = peHref(x.assetId); }))));
    }
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

function peWeatherPage(root) { peListPage(root, 'weather'); }
function peTrafficPage(root) { peListPage(root, 'traffic'); }
function peCutscenesPage(root) { peListPage(root, 'cutscene'); }

var PE_TABS = { weather: ['spec', 'uses', 'sync', 'history'], traffic: ['spec', 'uses', 'sync', 'history'], cutscene: ['spec', 'live', 'uses', 'sync', 'history'] };

function peItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'environment-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/environment/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    var tabs = PE_TABS[res[0].kind] || PE_TABS.weather;
    peItemRender(el, res[0], res[1], res[2], tabs.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function peItemRender(el, it, schema, refs, tab) {
  clear(el);
  var kind = it.kind, card = it.card, d = card.data || {}, K = PE_KIND[kind];
  var here = peHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); if (redraw) redraw(); } });
    return editors[view.assetId];
  }
  var redraw = null;
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); peCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = (card.pending || []).length + ((it.live && it.live.pending) || []).length;
  var uses = it.uses || [];
  var chip = kind === 'weather' ? peWhen(d) : kind === 'cutscene' ? psLabel(PE_CUT, d.cutSceneType) : null;
  var look = (!d.overrideCustomWeather && it.tableLook) || d.look || {};
  var kpis = kind === 'weather' ? [
    pgKpi(gx('نما', 'Look'), d.overrideCustomWeather ? gx('خود کارت', 'This card') : gx('جدول آب‌وهوا', 'Weather table'), d.overrideCustomWeather ? null : gx('مقدارهای پایین فقط پشتیبان‌اند', 'values below are only a fallback')),
    pgKpi(gx('نور', 'Light'), pgNum(look.lightIntensity == null ? 0 : look.lightIntensity), look.cloudy ? gx('ابری', 'cloudy') : null),
    pgKpi(gx('مه', 'Fog'), look.fogDisabled ? gx('ندارد', 'None') : gx(pgNum((look.fogDepth || {}).x || 0) + ' تا ' + pgNum((look.fogDepth || {}).y || 0) + ' متر', ((look.fogDepth || {}).x || 0) + ' to ' + ((look.fogDepth || {}).y || 0) + ' m')),
    pgKpi(gx('در مأموریت', 'In missions'), pgNum(uses.length))]
    : kind === 'traffic' ? [pgKpi(gx('شلوغی', 'Density'), pePct(d.density)), pgKpi(gx('تندی رانندگان', 'Aggressiveness'), pePct(d.aggressiveness)),
      pgKpi(gx('عابر پیاده', 'Pedestrians'), d.spawnPedestrians ? gx('دارد', 'Yes') : gx('ندارد', 'No')), pgKpi(gx('در مأموریت', 'In missions'), pgNum(uses.length))]
    : [pgKpi(gx('مدت', 'Duration'), gx(pgNum(d.duration || 0) + ' ثانیه', (d.duration || 0) + ' s'), d.delayStart ? gx('بعد از ' + pgNum(d.delayStart) + ' ثانیه مکث', 'after ' + d.delayStart + ' s') : null),
      pgKpi(gx('رد شدن', 'Skip'), d.skippable ? (d.skipAfter ? gx('بعد از ' + pgNum(d.skipAfter) + ' ثانیه', 'after ' + d.skipAfter + ' s') : gx('از اول', 'any time')) : gx('نمی‌شود', 'Not allowed')),
      pgKpi(gx('صحنه', 'Scene'), it.live ? gx('زنده', 'Live') : gx('بازی می‌ایستد', 'Paused')), pgKpi(gx('در مأموریت', 'In missions'), pgNum(uses.length))];
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part' + (kind === 'weather' ? ' pe-hero-top' : ' gc-hero-top--art') }, kind === 'weather' ? null : pgKindArt(kind),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon(K.icon), h('a', { class: 'ps-up', href: '#/pp/' + K.page, text: gx(K.fa, K.en) }), uses.length ? h('span', { class: 'ps-kind-sep', text: '·' }) : null,
          uses.length ? h('a', { class: 'ps-up', href: psHref(uses[0].assetId, 'mission'), 'data-pe-mission': uses[0].assetId }, gx('مأموریت: ', 'Mission: ') + uses[0].name + (uses.length > 1 ? gx(' و ' + pgNum(uses.length - 1) + ' دیگر', ' +' + (uses.length - 1)) : '')) : null),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', dir: 'ltr', text: card.name }), chip ? h('span', { class: 'gc-chip', text: chip }) : null),
        h('span', { class: 'gc-mono', dir: 'ltr', text: card.folder }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), peProblems(it.problems))),
      kind === 'weather' ? h('div', { class: 'pe-hero-sky', 'data-pe-sky': '' }, peSky(peHeroLook(d, it.tableLook), true)) : null),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), live: gx('صحنهٔ زنده', 'Live scene'), uses: gx('مأموریت‌ها', 'Missions'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabs = PE_TABS[kind];
  var tabBar = pgTabs(tabs.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'uses' ? uses.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: '' };
  if (tab === 'spec') {
    var ed = edFor(card);
    if (kind === 'weather') {
      if (!d.overrideCustomWeather) body.appendChild(h('div', { class: 'gc-note pe-note', role: 'note' },
        h('span', { text: it.tableLook ? gx('این کارت نمای خودش را ندارد. بازی نور، مه و افکت را از جدول آب‌وهوا، خانهٔ ' + psLabel(PE_SEASON, d.season) + '، ' + psLabel(PE_DAY, d.day) + '، می‌خواند. مقدارهای پایین فقط وقتی به کار می‌روند که جدول این هوا را نداشته باشد.', 'This card has no look of its own. The game reads light, fog and effect from the weather table cell ' + d.season + ' · ' + d.day + '. The values below are used only when the table has no such weather.')
          : gx('این کارت نمای خودش را ندارد و جدول آب‌وهوا هم این هوا را برای ' + psLabel(PE_SEASON, d.season) + '، ' + psLabel(PE_DAY, d.day) + ' ندارد؛ پس همین مقدارهای پایین به کار می‌روند.', 'This card has no look of its own and the weather table has no such weather for ' + d.season + ' · ' + d.day + ', so the values below are used.') }),
        ' ', h('a', { href: peTableHref(d.season + '/' + d.day), 'data-pe-tablelink': '', text: gx('باز کردن در جدول', 'Open in the table') })));
      var sky = el.querySelector('[data-pe-sky]');
      redraw = function () {
        var lk = ed.value('look') || {};
        var g = function (k) { var v = ed.value('look.' + k); return v === undefined ? lk[k] : v; };
        clear(sky);
        var same = ed.value('season') === d.season && ed.value('day') === d.day && ed.value('type') === d.type;
        sky.appendChild(peSky(!ed.value('overrideCustomWeather') && same && it.tableLook ? peHeroLook(d, it.tableLook) : { own: !!ed.value('overrideCustomWeather'), day: ed.value('day'), type: ed.value('type'), sky: g('ambientSkyColor'), ground: g('ambientGroundColor'), sun: g('lightColor'), fog: g('fogColor'), fogOff: g('fogDisabled') }, true));
      };
    }
    var groups = [{ label: '', secs: pgSections(ed, refs, ctx) }];
    body.appendChild(pgSpecLayout(groups));
    body.appendChild(h('p', { class: 'gc-muted gc-xs pe-foot', text: kind === 'cutscene' ? gx('پیش‌ساختهٔ میان‌پرده در یونیتی وصل می‌شود و اینجا دیده نمی‌شود.', 'The cutscene prefab is attached in Unity and is not shown here.') : '' }));
  } else if (tab === 'live') {
    if (!it.live) body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('این میان‌پرده روی صحنهٔ زنده پخش نمی‌شود', 'This cutscene does not play over the live scene') }),
      h('span', { class: 'gc-muted', text: gx('برای پخش روی بازی در حال اجرا، در زبانهٔ تنظیم‌ها یک «تنظیم صحنهٔ زنده» انتخاب کنید.', 'To play it over the running game, pick a live scene config in Settings.') })));
    else body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(it.live), refs, ctx) }]));
  } else if (tab === 'uses') {
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'environment-uses' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مأموریت‌هایی که این کارت را دارند', 'Missions that use this card') }), uses.length ? h('span', { class: 'gc-count', text: pgNum(uses.length) }) : null),
      uses.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مأموریت', 'Mission') }, { label: gx('مرحله', 'Level') }], uses.map(function (u) {
        return { id: u.assetId, item: u, cells: [h('a', { href: psHref(u.assetId, 'mission'), dir: 'auto', text: u.name }), u.level ? h('a', { href: psHref(u.level, 'level'), text: u.levelName || u.level }) : h('span', { class: 'gc-muted', text: '—' })] };
      }), function (u) { location.hash = psHref(u.assetId, 'mission'); }))
        : h('p', { class: 'gc-empty', text: gx('هیچ مأموریتی این کارت را ندارد. در صفحهٔ مأموریت، بخش کارت‌های وصل، انتخابش کنید.', 'No mission uses this card. Pick it in a mission page, under linked cards.') }))));
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: it.live }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}

var PE_SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
var PE_DAYS = ['Morning', 'Noon', 'Afternoon', 'Night'];
var PE_WTYPES = ['Clear', 'Rain', 'Snow', 'Mist', 'Cloudy', 'Storm', 'Dust'];
var PE_TABLE_TABS = ['table', 'start', 'effects', 'sync', 'history'];
var PE_TABLE_PROBLEM = {
  duplicate: function (p) { return gx('خانهٔ ' + peCellName(p.cell) + ' دو بار در جدول آمده است', peCellName(p.cell) + ' appears twice'); },
  fade: function (p) { return gx('در ' + peCellName(p.cell) + '، زمان رفتن «' + psLabel(PD_WEATHER, p.type) + '» از ماندنش بیشتر است', 'In ' + peCellName(p.cell) + ', ' + p.type + ' fades longer than it holds'); },
  empty: function (p) { return gx('در ' + peCellName(p.cell) + ' هیچ هوایی سهم بیشتر از صفر ندارد', 'No weather in ' + peCellName(p.cell) + ' has a share above 0'); },
  weights: function (p) { return gx('جمع سهم‌های ' + peCellName(p.cell) + ' ' + pePct(p.total) + ' است، نه ۱۰۰٪', peCellName(p.cell) + ' shares add up to ' + pePct(p.total) + ', not 100%'); },
  prefab: function (p) { return gx('هوای «' + psLabel(PD_WEATHER, p.type) + '» پری‌فب افکت ندارد', p.type + ' has no effect prefab'); }
};
function peCellName(cell) { var p = String(cell || '').split('/'); return psLabel(PE_SEASON, p[0]) + gx('، ', ' · ') + psLabel(PE_DAY, p[1]); }
function peTableHref(cell, tab) { return '#/pp/environment-table' + (cell || tab ? '?' : '') + [cell ? 'cell=' + encodeURIComponent(cell) : '', tab ? 'tab=' + tab : ''].filter(Boolean).join('&'); }
function peClone(v) { return JSON.parse(JSON.stringify(v == null ? null : v)); }
function peSetPath(obj, path, v) {
  var parts = path.split('.'), cur = obj;
  for (var i = 0; i < parts.length - 1; i++) { if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {}; cur = cur[parts[i]]; }
  cur[parts[parts.length - 1]] = v;
}
function peCellIssues(cell) {
  var out = [], total = 0, usable = false;
  (cell.slots || []).forEach(function (s) { var w = Number(s.weight) || 0; total += w; if (w > 0) usable = true; if ((Number(s.effectFadingTime) || 0) > (Number(s.duration) || 0)) out.push('fade'); });
  if (!usable) out.push('empty'); else if (Math.abs(total - 1) > 0.01) out.push('weights');
  return { list: out, total: total };
}
function peSlotSky(s) { var l = s.look || {}; return peSky({ own: true, sky: l.ambientSkyColor, ground: l.ambientGroundColor, sun: l.lightColor, fog: l.fogColor, fogOff: l.fogDisabled }); }

function peTableSkeleton(el) {
  clear(el);
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top gc-hero-top--part' }, h('div', { class: 'gc-hero-id' }, b('gc-sk-label'), b('gc-sk-h1'), b('gc-sk-line'))),
      h('div', { class: 'gc-kpis' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val')); }))),
    h('div', { class: 'gc-tabs' }, [0, 1, 2, 3, 4].map(function () { return b('gc-sk-tab'); })),
    h('div', { class: 'pe-grid4' }, PE_SEASONS.map(function () {
      return h('div', { class: 'pe-row' }, b('gc-sk-label'), [0, 1, 2, 3].map(function () { return h('div', { class: 'pe-cell pe-cell--sk' }, b('gc-sk-line'), b('gc-sk-label')); }));
    }))));
}

function peTablePage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'environment-table');
  peTableSkeleton(el);
  Promise.all([gapi('GET', '/weather-table'), pgSchema(), pgRefs(), peLoad(true)]).then(function (res) {
    peTableRender(el, res[0], res[1], res[2], res[3], PE_TABLE_TABS.indexOf(q.tab) !== -1 ? q.tab : 'table', q.cell || 'Spring/Morning');
  }).catch(function (err) { pgFail(el, err); });
}

function peTableRender(el, res, schema, refs, env, tab, pick) {
  clear(el);
  if (!res.table) {
    el.appendChild(gcHead(gx('جدول آب‌وهوا', 'Weather table')));
    el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('جدول آب‌وهوا هنوز از یونیتی نیامده', 'The weather table has not come from Unity yet') }),
      h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Environment Sync را باز کنید و Push بزنید.', 'Open Environment Sync in Unity and press Push.') })));
    return;
  }
  var table = res.table, fx = res.effects, d = table.data || {};
  var ed = pgEditor(table, schema.byType[table.type], { onchange: function () { bar.refresh(); } });
  var editors = [ed];
  var bar = pgSaveBar(function () { return editors; }, function () { pgInvalidate(); peCache = null; pqMounted = null; pqSchedule(); });
  var work = peClone(d.weathers || []);
  var open = (res.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = (table.pending || []).length + ((fx && fx.pending) || []).length;
  var probs = res.problems || [];
  var slotCount = work.reduce(function (n, c) { return n + ((c && c.slots) || []).length; }, 0);
  var filled = PE_SEASONS.reduce(function (n, s) { return n + PE_DAYS.filter(function (dd) { return work.some(function (c) { return c.season === s && c.day === dd; }); }).length; }, 0);
  var gw = pgRefId(d.garageWeather);
  var gwRow = (env.weather || []).filter(function (x) { return x.assetId === gw; })[0];
  el.appendChild(gcHead(gx('جدول آب‌وهوا', 'Weather table')));
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part' },
      h('div', { class: 'gc-hero-id' },
        h('p', { class: 'gc-muted pe-lead', text: gx('هر بار که فصل یا وقتِ روز عوض می‌شود، بازی یکی از هواهای همان خانه را به نسبت سهمش انتخاب می‌کند. کارت‌های آب‌وهوایی که نمای خودشان را ندارند، نور و رنگ را از همین جدول می‌گیرند.', 'Each time the season or time of day changes, the game picks one weather of that cell by its share. Weather cards without their own look take light and colour from this table.') }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: peTableHref(null, 'sync'), class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0)))),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('خانه‌های پر', 'Filled cells'), gx(pgNum(filled) + ' از ۱۶', filled + ' of 16')),
      pgKpi(gx('هواها', 'Weathers'), pgNum(slotCount), gx('در همهٔ خانه‌ها', 'across all cells')),
      pgKpi(gx('شروع بازی', 'Game starts in'), psLabel(PE_SEASON, d.startingSeason) + gx('، ', ' · ') + psLabel(PE_DAY, d.startingDayTime)),
      pgKpi(gx('آسمان گاراژ', 'Garage sky'), gwRow ? h('a', { href: peHref(gwRow.assetId), dir: 'ltr', class: 'pe-kpi-link', text: gwRow.name.replace(/^WeatherConfigCard_/, '') }) : h('span', { class: 'gc-muted', text: gx('ندارد', 'None') })))));
  if (probs.length) el.appendChild(h('div', { class: 'po-problems', role: 'note', 'data-pe-table-problems': '' }, h('b', { text: gx('چیزهایی که بهتر است درست شوند', 'Worth fixing') }),
    h('ul', {}, probs.map(function (p) { return h('li', { 'data-pe-problem': p.code, text: PE_TABLE_PROBLEM[p.code] ? PE_TABLE_PROBLEM[p.code](p) : p.code }); }))));
  var labels = { table: gx('جدول', 'Table'), start: gx('شروع و گاراژ', 'Start and garage'), effects: gx('افکت هر هوا', 'Effect per weather'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PE_TABLE_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (ed.dirty()) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = peTableHref(tab === 'table' ? pick : null, tid);
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if (tab === 'table') peTableGrid(body, ed, work, schema, refs, pick);
  else if (tab === 'start') body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(ed, refs, { syncHref: peTableHref(null, 'sync'), carId: '', sections: ['start'] }) }]));
  else if (tab === 'effects') peEffectsView(body, fx, probs);
  else if (tab === 'sync') pgSyncView(body, table.assetId, { card: table, settings: fx }, schema);
  else pgHistoryView(body, { car: table.assetId });
  bar.refresh();
}

function peTableGrid(body, ed, work, schema, refs, pick) {
  var slotType = ((schema.byType[ed.entry.type].fields.filter(function (f) { return f.name === 'weathers'; })[0] || {}).of || {}).fields || [];
  var slotsField = slotType.filter(function (f) { return f.name === 'slots'; })[0];
  var slotFields = (slotsField && slotsField.of && slotsField.of.fields) || [];
  var grid = h('div', { class: 'pe-grid4', role: 'grid', 'aria-label': gx('جدول آب‌وهوا', 'Weather table') });
  var panel = h('section', { class: 'gc-panel pe-cellpanel', 'data-pe-cellpanel': '', 'aria-live': 'polite' });
  body.appendChild(grid);
  body.appendChild(panel);
  function cellOf(key) { var p = key.split('/'); for (var i = 0; i < work.length; i++) { if (work[i] && work[i].season === p[0] && work[i].day === p[1]) return work[i]; } return null; }
  function commit() { ed.change('weathers', peClone(work)); drawGrid(); }
  function drawGrid() {
    clear(grid);
    grid.appendChild(h('div', { class: 'pe-row pe-row--head', role: 'row' }, h('span', { class: 'pe-rowlabel', role: 'columnheader' }), PE_DAYS.map(function (dd) { return h('span', { class: 'pe-colhead', role: 'columnheader', text: psLabel(PE_DAY, dd) }); })));
    PE_SEASONS.forEach(function (s) {
      grid.appendChild(h('div', { class: 'pe-row', role: 'row' }, h('span', { class: 'pe-rowlabel', role: 'rowheader', text: psLabel(PE_SEASON, s) }), PE_DAYS.map(function (dd) {
        var key = s + '/' + dd, cell = cellOf(key), slots = (cell && cell.slots) || [];
        var iss = cell ? peCellIssues(cell) : { list: [], total: 0 };
        var btn = h('button', { type: 'button', class: 'pe-cell' + (key === pick ? ' is-on' : '') + (!cell ? ' pe-cell--none' : ''), role: 'gridcell', 'aria-pressed': key === pick ? 'true' : 'false', 'data-pe-cell': key,
          'aria-label': peCellName(key) + '، ' + (slots.length ? slots.map(function (x) { return psLabel(PD_WEATHER, x.type) + ' ' + pePct(x.weight); }).join('، ') : gx('خالی', 'empty')) + (iss.list.length ? gx('، ایراد دارد', ', has a problem') : '') },
          h('span', { class: 'pe-cell-day', text: psLabel(PE_DAY, dd) }),
          h('span', { class: 'pe-stack', 'aria-hidden': 'true' }, slots.length ? slots.map(function (x) {
            var l = x.look || {};
            return h('span', { class: 'pe-seg', style: 'flex-grow:' + Math.max(0.0001, Number(x.weight) || 0) + ';background:linear-gradient(to bottom,' + pgRgb(l.ambientSkyColor) + ' 0 55%,' + pgRgb(l.ambientGroundColor) + ' 55% 100%)' });
          }) : null),
          h('span', { class: 'pe-cell-types' }, slots.length ? slots.map(function (x) { return psLabel(PD_WEATHER, x.type) + ' ' + pePct(x.weight); }).join(gx('، ', ' · ')) : gx('بدون هوا', 'No weather')),
          iss.list.length ? h('span', { class: 'pe-cell-warn', title: gx('ایراد دارد', 'Has a problem') }, pgIcon('alert')) : null);
        btn.addEventListener('click', function () { pick = key; history.replaceState(null, '', peTableHref(key)); drawGrid(); drawPanel(); });
        return btn;
      })));
    });
  }
  function slotEditor(cell, i) {
    var s = cell.slots[i];
    function change(path, v) { peSetPath(s, path, v); commit(); drawPanel(true); }
    var fake = { value: function (p) { return pgGet(s, p); }, change: function (p, v) { peSetPath(s, p, v); commit(); }, tp: ed.tp };
    var head = h('div', { class: 'pe-slot-head' },
      h('div', { class: 'pe-slot-sky' }, peSlotSky(s)),
      h('label', { class: 'gc-f pe-slot-type' }, h('span', { class: 'gc-f-label', text: gx('هوا', 'Weather') }),
        pgSelect(s.type, PE_WTYPES.map(function (t) { return [t, psLabel(PD_WEATHER, t)]; }), function (v) { change('type', v); }, { label: gx('هوا', 'Weather'), path: 'slot-type-' + i })),
      h('div', { class: 'pe-slot-tools' },
        pgBtn('', { icon: 'up', title: gx('بالا', 'Up'), disabled: i === 0, class: 'pg-icbtn', onclick: function () { var x = cell.slots[i]; cell.slots[i] = cell.slots[i - 1]; cell.slots[i - 1] = x; commit(); drawPanel(); } }),
        pgBtn('', { icon: 'down', title: gx('پایین', 'Down'), disabled: i === cell.slots.length - 1, class: 'pg-icbtn', onclick: function () { var x = cell.slots[i]; cell.slots[i] = cell.slots[i + 1]; cell.slots[i + 1] = x; commit(); drawPanel(); } }),
        pgBtn('', { icon: 'trash', title: gx('حذف', 'Remove'), class: 'pg-icbtn', onclick: function () { cell.slots.splice(i, 1); commit(); drawPanel(); } })));
    var pct = Math.round((Number(s.weight) || 0) * 100);
    var range = h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(pct), class: 'pe-range', 'aria-label': gx('سهم', 'Share'), 'data-pe-weight': String(i) });
    var out = h('output', { class: 'pe-range-n', text: pePct(pct / 100) });
    range.addEventListener('input', function () { out.textContent = pePct(Number(range.value) / 100); s.weight = Math.round(Number(range.value)) / 100; commit(); drawSum(); });
    var timing = h('div', { class: 'pe-slot-timing' }, [['intro', gx('آمدن (ثانیه)', 'Fade in (s)')], ['duration', gx('ماندن (ثانیه)', 'Hold (s)')], ['effectFadingTime', gx('رفتن (ثانیه)', 'Fade out (s)')]].map(function (p) {
      return h('label', { class: 'gc-f' }, h('span', { class: 'gc-f-label', text: p[1] }), pgNumInput(s[p[0]], function (v) { s[p[0]] = v; commit(); drawSum(); }, { label: p[1], path: 'slot-' + p[0] + '-' + i }));
    }));
    var lookF = slotFields.filter(function (f) { return f.name === 'look'; })[0];
    var optF = slotFields.filter(function (f) { return f.name === 'option'; })[0];
    var effF = optF && (optF.fields || []).filter(function (f) { return f.name === 'effect'; })[0];
    function group(title, prefix, fields) {
      return h('div', { class: 'pe-slot-group' }, h('h4', { class: 'pe-slot-group-title', text: title }), h('div', { class: 'pe-slot-fields' }, (fields || []).map(function (f) {
        return h('div', { class: 'gc-f' + (f.type === 'vector3' || f.type === 'vector2' ? ' pe-f--vec' : '') }, h('div', { class: 'gc-f-top' }, h('span', { class: 'gc-f-label', text: pgLabel(f) })), pgControl(fake, prefix + f.name, f, {}, false));
      })));
    }
    var lookSky = (lookF && lookF.fields || []).filter(function (f) { return f.section !== 'fog'; });
    var lookFog = (lookF && lookF.fields || []).filter(function (f) { return f.section === 'fog'; });
    var details = h('details', { class: 'pe-slot-more' }, h('summary', { text: gx('نور، مه و افکت', 'Light, fog and effect') }),
      group(gx('نور و آسمان', 'Light and sky'), 'look.', lookSky), group(gx('مه', 'Fog'), 'look.', lookFog), effF ? group(gx('افکت', 'Effect'), 'option.effect.', effF.fields) : null);
    return h('li', { class: 'pe-slot', 'data-pe-slot': String(i) }, head,
      h('div', { class: 'pe-slot-share' }, h('span', { class: 'gc-f-label', text: gx('سهم', 'Share') }), range, out), timing, details);
  }
  var sumNode = null;
  function drawSum() {
    if (!sumNode) return;
    var cell = cellOf(pick);
    var iss = cell ? peCellIssues(cell) : { list: [], total: 0 };
    clear(sumNode);
    var bad = iss.list.indexOf('weights') !== -1 || iss.list.indexOf('empty') !== -1;
    sumNode.appendChild(h('span', { class: 'gc-status ' + (bad ? 'gc-status--warn' : 'gc-status--ok'), 'data-pe-sum': String(Math.round(iss.total * 100)) }, h('span', { class: 'gc-dot' }), gx('جمع سهم‌ها ' + pePct(iss.total), 'Shares add up to ' + pePct(iss.total))));
    if (bad && iss.total > 0) sumNode.appendChild(pgBtn(gx('سهم‌ها را ۱۰۰٪ کن', 'Make it 100%'), { class: 'pe-fix', data: { 'pe-fix': '' }, onclick: function () {
      cell.slots.forEach(function (x) { x.weight = Math.round((Number(x.weight) || 0) / iss.total * 1000) / 1000; });
      commit(); drawPanel();
    } }));
    if (iss.list.indexOf('fade') !== -1) sumNode.appendChild(h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('یک هوا زودتر از رفتنش تمام می‌شود', 'A weather ends before it fades out')));
  }
  function drawPanel(keepOpen) {
    var openIdx = keepOpen ? Array.prototype.map.call(panel.querySelectorAll('details[open]'), function (x) { return x.closest('[data-pe-slot]').getAttribute('data-pe-slot'); }) : [];
    clear(panel);
    var cell = cellOf(pick);
    panel.appendChild(h('div', { class: 'gc-sec-head pe-cellpanel-head' }, h('h2', { class: 'gc-sec-title', text: peCellName(pick) }), sumNode = h('div', { class: 'pe-sum' })));
    if (!cell) {
      panel.appendChild(h('div', { class: 'gc-blank pe-cell-empty' }, h('b', { text: gx('این خانه هنوز هوایی ندارد', 'This cell has no weather yet') }),
        h('span', { class: 'gc-muted', text: gx('بدون آن، بازی در این فصل و ساعت از هوای پیش‌فرض کد استفاده می‌کند.', 'Without it, the game uses the code default for this season and time.') }),
        pgBtn(gx('ساختن این خانه', 'Create this cell'), { icon: 'plus', variant: 'primary', data: { 'pe-create': '' }, onclick: function () {
          var p = pick.split('/');
          var proto = work.length && work[0].slots && work[0].slots[0] ? peClone(work[0].slots[0]) : { intro: 40, effectFadingTime: 30, duration: 120, look: {}, option: { effect: { intensity: 0, startDelay: 0, duration: 0, loop: true, lightingSupport: false } } };
          proto.type = 'Clear'; proto.weight = 1;
          work.push({ season: p[0], day: p[1], slots: [proto] });
          commit(); drawPanel();
        } })));
      return;
    }
    drawSum();
    var list = h('ol', { class: 'pe-slots' }, cell.slots.map(function (_, i) { return slotEditor(cell, i); }));
    panel.appendChild(list);
    openIdx.forEach(function (i) { var dd = panel.querySelector('[data-pe-slot="' + i + '"] details'); if (dd) dd.open = true; });
    var used = cell.slots.map(function (x) { return x.type; });
    var free = PE_WTYPES.filter(function (t) { return used.indexOf(t) === -1; });
    panel.appendChild(h('div', { class: 'pd-add' }, pgBtn(gx('افزودن هوا به این خانه', 'Add a weather to this cell'), { icon: 'plus', class: 'pg-add', disabled: !free.length, data: { 'pe-add': '' }, onclick: function () {
      var proto = peClone(cell.slots[0] || {});
      proto.type = free[0]; proto.weight = 0;
      cell.slots.push(proto); commit(); drawPanel();
    } }), h('span', { class: 'gc-muted gc-xs', text: gx('هوای تازه با سهم صفر اضافه می‌شود؛ بعد سهم‌ها را تنظیم کنید.', 'A new weather starts at 0%; then set the shares.') })));
  }
  drawGrid();
  drawPanel();
}

function peEffectsView(body, fx, probs) {
  if (!fx) { body.appendChild(h('p', { class: 'gc-empty', text: gx('کارت افکت‌های آب‌وهوا هنوز از یونیتی نیامده.', 'The weather effects card has not come from Unity yet.') })); return; }
  var rows = (fx.data && fx.data.effectPrefabs) || [];
  var byType = {};
  rows.forEach(function (r) { if (r && r.type) byType[r.type] = r; });
  body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'weather-effects' }, h('section', { class: 'gc-sec' },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('پری‌فب افکت هر هوا', 'Effect prefab per weather') })),
    h('p', { class: 'gc-muted gc-xs pe-foot', text: gx('پری‌فب‌ها در یونیتی وصل می‌شوند و اینجا فقط دیده می‌شوند. هوای صاف افکت ندارد.', 'Prefabs are attached in Unity and only shown here. Clear weather has no effect.') }),
    h('div', { class: 'gc-tablewrap' }, table([{ label: gx('هوا', 'Weather') }, { label: gx('پری‌فب', 'Prefab') }], PE_WTYPES.filter(function (t) { return t !== 'Clear'; }).map(function (t) {
      var r = byType[t], path = r && r.prefab && (r.prefab.path || r.prefab.$object);
      return { id: t, item: r, cells: [psLabel(PD_WEATHER, t), path ? h('span', { class: 'gc-mono pe-path', dir: 'ltr', text: String(path).split('/').pop() , title: String(path) }) : h('span', { class: 'gc-status gc-status--warn', 'data-pe-noprefab': t }, h('span', { class: 'gc-dot' }), gx('پری‌فب ندارد', 'No prefab'))] };
    }), null)))));
}
