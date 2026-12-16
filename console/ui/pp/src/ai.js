Object.assign(PQ_TEXT.fa, { 'nav.ai': 'ماشین‌های هوش مصنوعی', 'nav.ai-roles': 'نقش‌ها', 'nav.ai-drive': 'تنظیم رانندگی', 'nav.ai-freeride': 'مأموریت آزاد', 'nav.ai-sync': 'همگام‌سازی ماشین‌های هوش مصنوعی', 'nav.ai-item': 'ماشین هوش مصنوعی' });
Object.assign(PQ_TEXT.en, { 'nav.ai': 'AI cars', 'nav.ai-roles': 'Roles', 'nav.ai-drive': 'Drive settings', 'nav.ai-freeride': 'Free ride', 'nav.ai-sync': 'AI car sync', 'nav.ai-item': 'AI car' });

PG_FAMS.ai = { key: 'ai', ai: true, api: '/ai', icon: 'car', card: 'VehicleConfig', win: 'AI Car Sync',
  list: '#/pp/ai', item: '#/pp/ai-item', sync: '#/pp/ai-sync',
  one: ['ماشین هوش مصنوعی', 'AI car'], many: ['ماشین‌های هوش مصنوعی', 'AI cars'], neu: ['', ''], pfx: 'ai', itemPage: 'ai-item' };

var PA_ROLE = { Target: ['رسیدن به هدف', 'Reach a target'], Capture: ['دستگیری', 'Capture'], EscortEnemy: ['اسکورت دشمن', 'Enemy escort'], EscortFriend: ['اسکورت خودی', 'Friendly escort'],
  Pursuit: ['تعقیب', 'Pursuit'], Backup: ['نیروی کمکی', 'Backup'], Traffic: ['ترافیک', 'Traffic'] };
var PA_GROUP = { Enemy: ['دشمن', 'Enemy'], Traffic: ['ترافیک', 'Traffic'], Backup: ['نیروی کمکی', 'Backup'] };
var PA_START = { DriveImmediately: ['فوری راه می‌افتد', 'Drives at once'], WaitStopped: ['می‌ایستد تا بازیکن را ببیند', 'Waits for the player'], CruiseUntilPlayer: ['آرام می‌راند تا بازیکن را ببیند', 'Cruises until it sees the player'] };
var PA_PROBLEM = { role: ['نقش ندارد', 'No role'], model: ['تنظیم ماشین ندارد', 'No car settings'], zones: ['فاصلهٔ فرار از فاصلهٔ دیدن کمتر است', 'Escape distance is shorter than the seen distance'],
  path: ['مسیر را دنبال می‌کند ولی مسیر ندارد', 'Follows a path but has none'], gun: ['تیراندازی دارد ولی سلاح ندارد', 'Shoots but has no gun'],
  spawn: ['نزدیک‌ترین فاصله از دورترین بیشتر است', 'Nearest spawn is farther than the furthest'], share: ['کمترین سهم دشمن از بیشترین بیشتر است', 'Hostile share minimum is above the maximum'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('VehicleAIType', PA_ROLE);
  L('AIStartMode', PA_START);
  L('AIEndBehavior', { FullStop: ['کامل می‌ایستد', 'Full stop'], SlowDownOnly: ['فقط آهسته می‌شود', 'Slows down only'], KeepSpeedImpact: ['با همان سرعت می‌کوبد', 'Keeps speed and hits'] });
  L('DeathMode', { None: ['می‌ماند', 'Stays'], Disable: ['خاموش می‌شود', 'Disabled'], Destroy: ['از بین می‌رود', 'Destroyed'] });
  L('CharacterShootingType', { Random: ['تصادفی', 'Random'], Order: ['به نوبت', 'In turn'] });
  L('MissionTargetType', { Transform: ['نقطه در صحنه', 'Point in the scene'], Health: ['چیزی با جان', 'Something with health'], Position: ['جای ثابت', 'Fixed position'], VehicleConfig: ['ماشین هوش مصنوعی', 'AI car'] });
})();

var PA_KIND = { car: { fa: 'ماشین‌ها', en: 'Cars', page: 'ai', strip: /^VehicleConfig_/ }, role: { fa: 'نقش‌ها', en: 'Roles', page: 'ai-roles', strip: /^VehicleAIConfig[_-]/ },
  drive: { fa: 'تنظیم رانندگی', en: 'Drive settings', page: 'ai-drive', strip: null } };

function paHref(assetId, tab) { return '#/pp/ai-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function paShort(kind, name) { var k = PA_KIND[kind]; return k && k.strip ? String(name || '').replace(k.strip, '') : String(name || ''); }
function paProblems(list) {
  if (!list || !list.length) return null;
  var t = function (p) { return PA_PROBLEM[p] ? gx(PA_PROBLEM[p][0], PA_PROBLEM[p][1]) : p; };
  return h('span', { class: 'gc-status gc-status--warn', 'data-pa-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? t(list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function paEnum(v, map) { var k = Object.keys(map); return typeof v === 'number' && k[v] !== undefined ? k[v] : v; }
function paKmh(v) { return v == null || v === '' ? '—' : gx(pgNum(v) + ' کیلومتر', v + ' km/h'); }

var paCache = null;
function paLoad(force) {
  if (!paCache || force) paCache = gapi('GET', '/ai').catch(function (e) { paCache = null; throw e; });
  return paCache;
}

function paListPage(root, kind) {
  var K = PA_KIND[kind];
  var el = pgFrame(root, K.page);
  var st = { q: '', state: '', group: '' };
  gcListSkeleton(el, false);
  paLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[kind] || [];
    el.appendChild(gcHead(kind === 'car' ? gx('ماشین‌های هوش مصنوعی', 'AI cars') : gx(K.fa, K.en)));
    var used = function (x) { return kind === 'car' ? x.uses.length > 0 : (x.extra.cars || 0) > 0; };
    var unused = all.filter(function (x) { return !used(x); }).length;
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    var conf = all.reduce(function (n, x) { return n + (x.conflicts || 0); }, 0);
    var groups = {};
    all.forEach(function (x) { if (x.extra.group) groups[x.extra.group] = (groups[x.extra.group] || 0) + 1; });
    var first = kind === 'car' ? pgKpi(gx('ماشین‌ها', 'Cars'), pgNum(all.length), Object.keys(groups).map(function (g) { return psLabel(PA_GROUP, g) + ' ' + pgNum(groups[g]); }).join(gx('، ', ' · ')) || null)
      : kind === 'role' ? pgKpi(gx('نقش‌ها', 'Roles'), pgNum(all.length), gx(pgNum(all.filter(function (x) { return x.extra.gun; }).length) + ' با تیراندازی', all.filter(function (x) { return x.extra.gun; }).length + ' shoot'))
        : pgKpi(gx('تنظیم‌ها', 'Settings'), pgNum(all.length));
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      first,
      kind === 'car' ? pgKpi(gx('در مأموریت‌ها', 'In missions'), pgNum(all.length - unused), unused ? gx(pgNum(unused) + ' ماشین هدف هیچ مأموریتی نیست', unused + ' not a target of any mission') : gx('همه به کار رفته‌اند', 'all in use'))
        : pgKpi(gx('به کار رفته', 'In use'), pgNum(all.length - unused), unused ? gx(pgNum(unused) + ' مورد را هیچ ماشینی ندارد', unused + ' not used by any car') : gx('همه به کار رفته‌اند', 'all in use')),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.car || 0) + (s.role || 0) + (s.drive || 0)), gx(pgNum(s.car || 0) + ' ماشین، ' + pgNum(s.role || 0) + ' نقش، ' + pgNum(s.drive || 0) + ' تنظیم', (s.car || 0) + ' cars · ' + (s.role || 0) + ' roles · ' + (s.drive || 0) + ' settings')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.ai.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('مورد با ایراد', 'with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ AI Car Sync را باز کنید و Push بزنید.', 'Open AI Car Sync in Unity and press Push.') })));
      return;
    }
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام', 'Search name'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var stateSel = pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')], ['unused', kind === 'car' ? gx('بدون مأموریت', 'Not in a mission') : gx('بدون ماشین', 'Not used')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' });
    var tools = [stateSel];
    if (kind === 'car' && Object.keys(groups).length > 1) tools.unshift(pgSelect('', [['', gx('همهٔ گروه‌ها', 'Any group')]].concat(Object.keys(groups).map(function (g) { return [g, psLabel(PA_GROUP, g)]; })), function (v) { st.group = v; draw(); }, { label: gx('گروه', 'Group'), path: 'filter-group' }));
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, tools)));
    var box = h('div', {});
    el.appendChild(box);
    function draw() {
      clear(box);
      var list = all.filter(function (x) {
        if (st.state === 'unused' ? used(x) : st.state && x.state !== st.state) return false;
        if (st.group && x.extra.group !== st.group) return false;
        if (st.q && x.name.toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      if (!list.length) { box.appendChild(h('p', { class: 'gc-empty', text: gx('موردی با این فیلتر نیست.', 'Nothing matches.') })); return; }
      var cols, rows;
      var name = function (x) { return h('a', { href: paHref(x.assetId), dir: 'ltr', text: paShort(kind, x.name), 'data-pa-open': x.assetId }); };
      var state = function (x) { return h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), paProblems(x.problems)); };
      if (kind === 'car') {
        cols = [{ label: gx('ماشین', 'Car') }, { label: gx('نقش', 'Role') }, { label: gx('مدل', 'Model') }, { label: gx('بیشترین سرعت', 'Top speed') }, { label: gx('جان', 'Health') }, { label: gx('شروع', 'Start') }, { label: gx('مأموریت', 'Mission') }, { label: gx('وضعیت', 'State') }];
        rows = list.map(function (x) {
          return { id: x.assetId, item: x, cells: [name(x), x.extra.role ? h('span', { class: 'gc-chip', text: psLabel(PA_ROLE, x.extra.role) }) : h('span', { class: 'gc-muted', text: '—' }),
            x.extra.model ? h('span', { dir: 'ltr', class: 'gc-xs', text: String(x.extra.model).replace(/^VehicleSettings?_?/, '') }) : h('span', { class: 'gc-muted', text: '—' }),
            paKmh(x.extra.speed), x.extra.health == null ? '—' : pgNum(x.extra.health), h('span', { class: 'gc-muted gc-xs', text: x.extra.start ? psLabel(PA_START, x.extra.start) : '—' }), pdUses(x.uses), state(x)] };
        });
      } else if (kind === 'role') {
        cols = [{ label: gx('نقش', 'Role') }, { label: gx('نوع', 'Type') }, { label: gx('نقطهٔ شروع', 'Spawn point') }, { label: gx('مسیر', 'Path') }, { label: gx('سرنشین و سلاح', 'Crew and gun') }, { label: gx('ماشین‌ها', 'Cars') }, { label: gx('وضعیت', 'State') }];
        rows = list.map(function (x) {
          return { id: x.assetId, item: x, cells: [name(x), h('span', { class: 'gc-chip', text: psLabel(PA_ROLE, x.extra.type) }),
            x.extra.spawn ? h('span', { dir: 'ltr', class: 'gc-xs', text: x.extra.spawn }) : h('span', { class: 'gc-muted', text: '—' }),
            x.extra.path ? gx('دنبال مسیر', 'Follows a path') : h('span', { class: 'gc-muted', text: gx('آزاد', 'Free') }),
            h('span', { class: 'gc-muted', text: (x.extra.crew ? gx(pgNum(x.extra.crew) + ' سرنشین', x.extra.crew + ' crew') : gx('بی‌سرنشین', 'No crew')) + (x.extra.gun ? gx('، تیراندازی', ' · shoots') : '') }),
            x.extra.cars ? pgNum(x.extra.cars) : h('span', { class: 'gc-muted', text: gx('هیچ', 'None') }), state(x)] };
        });
      } else {
        cols = [{ label: gx('تنظیم', 'Settings') }, { label: gx('شعاع رسیدن', 'Reach radius') }, { label: gx('سرعت در پیچ', 'Corner speed') }, { label: gx('گیر افتادن بعد از', 'Stuck after') }, { label: gx('ماشین‌ها', 'Cars') }, { label: gx('وضعیت', 'State') }];
        rows = list.map(function (x) {
          return { id: x.assetId, item: x, cells: [name(x), gx(pgNum(x.extra.reach || 0) + ' متر', (x.extra.reach || 0) + ' m'), paKmh(x.extra.corner), gx(pgNum(x.extra.stuck || 0) + ' ثانیه', (x.extra.stuck || 0) + ' s'),
            x.extra.cars ? pgNum(x.extra.cars) : h('span', { class: 'gc-muted', text: gx('هیچ', 'None') }), state(x)] };
        });
      }
      box.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-tablewrap gc-tablewrap--flush' }, table(cols, rows, function (x) { location.hash = paHref(x.assetId); }))));
    }
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

function paCarsPage(root) { paListPage(root, 'car'); }
function paRolesPage(root) { paListPage(root, 'role'); }
function paDrivePage(root) { paListPage(root, 'drive'); }

var PA_TABS = { car: ['spec', 'role', 'camera', 'uses', 'sync', 'history'], role: ['spec', 'cars', 'sync', 'history'], drive: ['spec', 'cars', 'sync', 'history'] };

function paItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'ai-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/ai/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    var tabs = PA_TABS[res[0].kind] || PA_TABS.car;
    paItemRender(el, res[0], res[1], res[2], tabs.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function paItemRender(el, it, schema, refs, tab) {
  clear(el);
  var kind = it.kind, card = it.card, d = card.data || {}, K = PA_KIND[kind];
  var here = paHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); paCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = [card, it.role, it.settings, it.camera].reduce(function (n, v) { return n + ((v && v.pending) || []).length; }, 0);
  var uses = it.uses || [], cars = it.cars || [];
  var cfg = d.aiConfig || {}, mb = cfg.missionBehavior || {}, body0 = cfg.bodyPower || {};
  var startMode = paEnum(mb.startMode, PA_START), dType = paEnum(d.type, PA_ROLE);
  var role = it.role ? (it.role.data || {}) : null;
  var group = (card.folder || '').indexOf('Vehicle Config/') !== -1 ? String(card.folder).split('/').pop() : '';
  var chip = kind === 'car' ? (role ? psLabel(PA_ROLE, paEnum(role.type, PA_ROLE)) : null) : kind === 'role' ? psLabel(PA_ROLE, dType) : null;
  var kpis = kind === 'car' ? [
    pgKpi(gx('بیشترین سرعت', 'Top speed'), paKmh(cfg.speedMax), cfg.speedMultiplier && cfg.speedMultiplier !== 1 ? gx('ضریب ' + pgNum(cfg.speedMultiplier), '×' + cfg.speedMultiplier) : null),
    pgKpi(gx('جان', 'Health'), pgNum(body0.health == null ? 0 : body0.health), body0.antiBulletPercent ? gx(pgNum(body0.antiBulletPercent) + '٪ ضد گلوله', body0.antiBulletPercent + '% bulletproof') : null),
    pgKpi(gx('شروع', 'Start'), startMode != null && startMode !== '' ? psLabel(PA_START, startMode) : '—', mb.seenZone != null ? gx('بازیکن را از ' + pgNum(mb.seenZone) + ' متری می‌بیند', 'sees the player within ' + mb.seenZone + ' m') : null),
    pgKpi(gx('هدف در مأموریت', 'Target in missions'), pgNum(uses.length))]
    : kind === 'role' ? [pgKpi(gx('نقش', 'Role'), psLabel(PA_ROLE, dType)), pgKpi(gx('نقطهٔ شروع', 'Spawn point'), (d.enemySpawnPointSceneRef || {}).id ? h('span', { dir: 'ltr', text: d.enemySpawnPointSceneRef.id }) : gx('جای ثابت', 'Fixed position')),
      pgKpi(gx('سرنشین', 'Crew'), pgNum((d.characters || []).length), d.allowGun ? gx('تیراندازی دارد', 'shoots') : null), pgKpi(gx('ماشین‌ها', 'Cars'), pgNum(cars.length))]
      : [pgKpi(gx('شعاع رسیدن', 'Reach radius'), gx(pgNum(d.meetPointRadius || 0) + ' متر', (d.meetPointRadius || 0) + ' m')), pgKpi(gx('سرعت در پیچ', 'Corner speed'), paKmh(d.idealSpeedKmhOnCurve)),
        pgKpi(gx('گیر افتادن بعد از', 'Stuck after'), gx(pgNum(d.stuckEnterTime || 0) + ' ثانیه', (d.stuckEnterTime || 0) + ' s')), pgKpi(gx('ماشین‌ها', 'Cars'), pgNum(cars.length))];
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt(kind),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('car'), h('a', { class: 'ps-up', href: '#/pp/' + K.page, text: gx(K.fa, K.en) }), group ? h('span', { class: 'ps-kind-sep', text: '·' }) : null, group ? h('span', { text: psLabel(PA_GROUP, group) }) : null,
          kind === 'car' && it.role ? h('span', { class: 'ps-kind-sep', text: '·' }) : null, kind === 'car' && it.role ? h('a', { class: 'ps-up', href: paHref(it.role.assetId), 'data-pa-role': it.role.assetId, dir: 'ltr', text: paShort('role', it.role.name) }) : null),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: paShort(kind, card.name) }), chip ? h('span', { class: 'gc-chip', text: chip }) : null),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), paProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), role: gx('نقش', 'Role'), camera: gx('دوربین', 'Camera'), uses: gx('مأموریت‌ها', 'Missions'), cars: gx('ماشین‌ها', 'Cars'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabs = PA_TABS[kind];
  var tabBar = pgTabs(tabs.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'uses' ? uses.length : t === 'cars' ? cars.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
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
    body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(card), refs, ctx) }]));
  } else if (tab === 'role') {
    if (!it.role) body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('این ماشین نقش ندارد', 'This car has no role') }),
      h('span', { class: 'gc-muted', text: gx('در زبانهٔ تنظیم‌ها، بخش «ماشین، نقش و رانندگی»، یک نقش انتخاب کنید.', 'Pick a role in Settings, under car, role and driving.') })));
    else {
      body.appendChild(h('div', { class: 'gc-note', role: 'note' }, h('span', { text: gx('این نقش ممکن است مال چند ماشین باشد؛ هر تغییری اینجا روی همهٔ آن‌ها اثر دارد.', 'Other cars may share this role; a change here changes all of them.') }), ' ',
        h('a', { href: paHref(it.role.assetId, 'cars'), 'data-pa-rolecars': '', text: gx('دیدن ماشین‌ها', 'See the cars') })));
      body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(it.role), refs, ctx) }]));
    }
  } else if (tab === 'camera') {
    var shared = (it.shared || {})[it.camera ? it.camera.assetId : ''] || 0;
    var csecs = it.camera ? pgSections(edFor(it.camera), refs, ctx) : [];
    if (csecs.length) body.appendChild(pgPanel([{ label: gx('تنظیم دوربین', 'Camera settings'), secs: csecs, tag: shared > 1 ? h('span', { class: 'gc-shared', 'data-pg-shared': it.camera.assetId, title: gx('تغییر این بخش روی همهٔ آن‌ها اثر دارد', 'A change here affects all of them') }, gx('مشترک با ' + pgNum(shared) + ' ماشین', 'Shared by ' + shared + ' cars')) : null }]));
    else body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('این ماشین تنظیم دوربین ندارد', 'This car has no camera settings') }),
      h('span', { class: 'gc-muted', text: gx('تنظیم ماشینِ این ماشین در یونیتی دوربینی ندارد، یا با یک ماشین بازیکن مشترک است و از صفحهٔ همان ماشین ویرایش می‌شود.', 'Its vehicle settings in Unity have no camera, or they are shared with a player car and edited from that car.') })));
  } else if (tab === 'uses') {
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'ai-uses' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مأموریت‌هایی که این ماشین هدفشان است', 'Missions that target this car') }), uses.length ? h('span', { class: 'gc-count', text: pgNum(uses.length) }) : null),
      uses.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مأموریت', 'Mission') }, { label: gx('مرحله', 'Level') }], uses.map(function (u) {
        return { id: u.assetId, item: u, cells: [h('a', { href: psHref(u.assetId, 'mission'), dir: 'auto', text: u.name }), u.level ? h('a', { href: psHref(u.level, 'level'), text: u.levelName || u.level }) : h('span', { class: 'gc-muted', text: '—' })] };
      }), function (u) { location.hash = psHref(u.assetId, 'mission'); }))
        : h('p', { class: 'gc-empty', text: gx('هیچ مأموریتی این ماشین را هدف نگرفته. در صفحهٔ مأموریت، بخش هدف‌ها، نوع «ماشین هوش مصنوعی» را بگذارید و این ماشین را انتخاب کنید.', 'No mission targets this car. In a mission settings page, add a target of type AI car and pick it.') }))));
  } else if (tab === 'cars') {
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'ai-cars' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: kind === 'role' ? gx('ماشین‌هایی که این نقش را دارند', 'Cars with this role') : gx('ماشین‌هایی که این تنظیم را دارند', 'Cars with these settings') }), cars.length ? h('span', { class: 'gc-count', text: pgNum(cars.length) }) : null),
      cars.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('ماشین', 'Car') }, { label: gx('گروه', 'Group') }], cars.map(function (c) {
        return { id: c.assetId, item: c, cells: [h('a', { href: paHref(c.assetId), dir: 'ltr', text: paShort('car', c.name) }), c.group ? psLabel(PA_GROUP, c.group) : h('span', { class: 'gc-muted', text: '—' })] };
      }), function (c) { location.hash = paHref(c.assetId); }))
        : h('p', { class: 'gc-empty', text: kind === 'role' ? gx('هیچ ماشینی این نقش را ندارد.', 'No car uses this role.') : gx('هیچ ماشینی این تنظیم را ندارد؛ ماشین‌ها با تنظیم پیش‌فرض بازی می‌رانند.', 'No car uses these settings; cars drive with the game default.') }))));
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: it.role, service: it.settings, camera: it.camera }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}

var PA_FR_TABS = ['offers', 'levels', 'sync', 'history'];

function paFreeRidePage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'ai-freeride');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/free-ride'), pgSchema(), pgRefs()]).then(function (res) {
    paFreeRideRender(el, res[0], res[1], res[2], PA_FR_TABS.indexOf(q.tab) !== -1 ? q.tab : 'offers');
  }).catch(function (err) { pgFail(el, err); });
}

function paFreeRideRender(el, res, schema, refs, tab) {
  clear(el);
  el.appendChild(gcHead(gx('مأموریت آزاد', 'Free ride')));
  if (!res.config && !res.repo) {
    el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('تنظیم مأموریت آزاد هنوز از یونیتی نیامده', 'Free ride settings have not come from Unity yet') }),
      h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ AI Car Sync را باز کنید و Push بزنید.', 'Open AI Car Sync in Unity and press Push.') })));
    return;
  }
  var here = '#/pp/ai-freeride';
  var editors = [];
  var edOf = function (v) { if (!v) return null; var e = pgEditor(v, schema.byType[v.type], { onchange: function () { bar.refresh(); } }); editors.push(e); return e; };
  var cfgEd = edOf(res.config), repoEd = edOf(res.repo);
  var bar = pgSaveBar(function () { return editors; }, function () { pgInvalidate(); paCache = null; pqMounted = null; pqSchedule(); });
  var d = (res.config && res.config.data) || {};
  var share = d.hostileShare || {};
  var open = (res.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = ((res.config && res.config.pending) || []).length + ((res.repo && res.repo.pending) || []).length;
  var levels = res.levels || [];
  var sec = function (v) { return gx(pgNum(v || 0) + ' ثانیه', (v || 0) + ' s'); };
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('offers'),
      h('div', { class: 'gc-hero-id' },
        h('p', { class: 'gc-muted pe-lead', text: gx('در رانندگی آزاد، بازی هر چند وقت یک مأموریت از مرحله‌های این فهرست پیشنهاد می‌دهد و دشمن را در فاصلهٔ مناسبی از بازیکن می‌سازد. زمان‌ها و فاصله‌ها از همین صفحه خوانده می‌شوند.', 'During free driving the game offers a mission from the levels below every so often and spawns the hostile at a fitting distance from the player. Times and distances come from this page.') }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '?tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), paProblems(res.problems)))),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('مرحله‌ها', 'Levels'), pgNum(levels.length), gx(pgNum(levels.reduce(function (n, l) { return n + (l.missions || 0); }, 0)) + ' مأموریت', levels.reduce(function (n, l) { return n + (l.missions || 0); }, 0) + ' missions')),
      pgKpi(gx('اولین پیشنهاد', 'First offer'), sec(d.secondsBeforeFirstOffer), gx('بعد هر ' + pgNum(d.secondsBetweenOffers || 0) + ' ثانیه', 'then every ' + (d.secondsBetweenOffers || 0) + ' s')),
      pgKpi(gx('زمان تصمیم', 'Time to decide'), sec(d.secondsToDecide), d.autoAcceptWithin ? gx('در ' + pgNum(d.autoAcceptWithin) + ' متری خودکار پذیرفته می‌شود', 'auto-accepted within ' + d.autoAcceptWithin + ' m') : null),
      pgKpi(gx('فاصلهٔ دشمن', 'Hostile distance'), gx(pgNum(d.nearestSpawnDistance || 0) + ' تا ' + pgNum(d.furthestSpawnDistance || 0) + ' متر', (d.nearestSpawnDistance || 0) + ' to ' + (d.furthestSpawnDistance || 0) + ' m'),
        share.x != null ? gx('سهم دشمن ' + pgNum(share.x) + ' تا ' + pgNum(share.y), 'hostile share ' + share.x + ' to ' + share.y) : null))));
  var labels = { offers: gx('پیشنهاد و فاصله‌ها', 'Offers and distances'), levels: gx('مرحله‌ها', 'Levels'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PA_FR_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'levels' ? levels.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (editors.some(function (e) { return e.dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '?tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '?tab=sync', carId: '' };
  if (tab === 'offers') {
    if (cfgEd) body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(cfgEd, refs, ctx) }]));
    else body.appendChild(h('p', { class: 'gc-empty', text: gx('تنظیم پیشنهادها از یونیتی نیامده.', 'The offer settings have not come from Unity.') }));
  } else if (tab === 'levels') {
    if (levels.length) body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'freeride-levels' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مرحله‌هایی که پیشنهاد می‌شوند', 'Levels that are offered') }), h('span', { class: 'gc-count', text: pgNum(levels.length) })),
      h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت‌ها', 'Missions') }], levels.map(function (l) {
        return { id: l.assetId, item: l, cells: [h('a', { href: psHref(l.assetId, 'level'), dir: 'auto', text: l.title || l.name }), pgNum(l.missions || 0)] };
      }), function (l) { location.hash = psHref(l.assetId, 'level'); })))));
    if (repoEd) body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(repoEd, refs, ctx) }]));
  } else if (tab === 'sync') {
    pgSyncView(body, (res.config || res.repo).assetId, { card: res.config || res.repo, settings: res.config ? res.repo : null }, schema);
  } else {
    pgHistoryView(body, { car: (res.config || res.repo).assetId });
  }
  bar.refresh();
}
