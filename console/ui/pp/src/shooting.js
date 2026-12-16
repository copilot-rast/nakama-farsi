Object.assign(PQ_TEXT.fa, { 'nav.weapon-shooting': 'شلیک و نشانه‌گیری', 'nav.weapon-shoot-item': 'رفتار شلیک' });
Object.assign(PQ_TEXT.en, { 'nav.weapon-shooting': 'Shooting and aiming', 'nav.weapon-shoot-item': 'Shooting behaviour' });

var PW_KIND = { ai: ['هوش مصنوعی', 'AI'], auto: ['بازیکن، خودکار', 'Player, auto'], manual: ['بازیکن، دستی', 'Player, manual'] };
var PW_PROBLEM = { aim: ['نشانه‌گیری ندارد', 'No aiming'], range: ['کمترینِ یک بازه از بیشترینش بیشتر است', 'A range minimum is above its maximum'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('EffectIntensity', { Light: ['کم', 'Light'], Medium: ['متوسط', 'Medium'], Heavy: ['زیاد', 'Heavy'] });
  L('AutoAimMode', { HardLock: ['قفل سخت', 'Hard lock'], SoftLock: ['قفل نرم', 'Soft lock'] });
})();

var pwCache = null;
function pwLoad(force) {
  if (!pwCache || force) pwCache = gapi('GET', '/shooting').catch(function (e) { pwCache = null; throw e; });
  return pwCache;
}
function pwHref(assetId, tab) { return '#/pp/weapon-shoot-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pwProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pw-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PW_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pwUsers(n, group, kind) {
  if (group === 'behaviour' && kind !== 'ai') return h('span', { class: 'gc-muted', text: gx('مدیر بازی', 'Game manager') });
  if (!n) return h('span', { class: 'gc-muted', text: gx('هیچ', 'None') });
  return group === 'behaviour' ? gx(pgNum(n) + ' نقش', n + ' roles') : gx(pgNum(n) + ' رفتار', n + ' behaviours');
}

function pwShootingPage(root) {
  var el = pgFrame(root, 'weapon-shooting');
  gcListSkeleton(el, false);
  pwLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var beh = res.behaviour || [], aims = res.aim || [];
    el.appendChild(gcHead(gx('شلیک و نشانه‌گیری', 'Shooting and aiming')));
    var conf = beh.concat(aims).reduce(function (n, x) { return n + (x.conflicts || 0); }, 0);
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx('رفتار شلیک', 'Shooting behaviours'), pgNum(beh.length), gx(pgNum(beh.filter(function (x) { return x.kind === 'ai'; }).length) + ' هوش مصنوعی، ' + pgNum(beh.filter(function (x) { return x.kind !== 'ai'; }).length) + ' بازیکن', beh.filter(function (x) { return x.kind === 'ai'; }).length + ' AI · ' + beh.filter(function (x) { return x.kind !== 'ai'; }).length + ' player')),
      pgKpi(gx('نشانه‌گیری', 'Aiming'), pgNum(aims.length)),
      pgKpi(gx('بی‌استفاده', 'Unused'), pgNum(s.unused || 0), s.unused ? gx('رفتار یا نشانه‌گیری‌ای که کسی ندارد', 'nobody uses them') : gx('همه به کار رفته‌اند', 'all in use')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.weapon.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(s.problems || 0),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : s.problems ? gx('مورد با ایراد', 'with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!beh.length && !aims.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Weapon Sync را باز کنید و Push بزنید.', 'Open Weapon Sync in Unity and press Push.') })));
      return;
    }
    var state = function (x) { return h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), pwProblems(x.problems)); };
    var name = function (x) { return h('a', { href: pwHref(x.assetId), dir: 'ltr', class: 'pa-wrap', text: x.name, 'data-pw-open': x.assetId }); };
    function panel(title, count, cols, rows, key) {
      return gcTablePanel(title, count, table(cols, rows, function (x) { location.hash = pwHref(x.assetId); }), key);
    }
    el.appendChild(panel(gx('رفتار شلیک', 'Shooting behaviours'), beh.length,
      [{ label: gx('رفتار', 'Behaviour') }, { label: gx('برای', 'For') }, { label: gx('نشانه‌گیری', 'Aiming') }, { label: gx('استفاده', 'Used by') }, { label: gx('وضعیت', 'State') }],
      beh.map(function (x) {
        return { id: x.assetId, item: x, cells: [name(x), h('span', { class: 'gc-chip', text: psLabel(PW_KIND, x.kind) }),
          x.extra.aimId ? h('a', { href: pwHref(x.extra.aimId), dir: 'ltr', class: 'gc-xs pa-wrap', text: x.extra.aim }) : h('span', { class: 'gc-muted', text: '—' }),
          pwUsers(x.extra.users, 'behaviour', x.kind), state(x)] };
      }), 'pw-behaviours'));
    el.appendChild(panel(gx('نشانه‌گیری', 'Aiming'), aims.length,
      [{ label: gx('نشانه‌گیری', 'Aiming') }, { label: gx('برای', 'For') }, { label: gx('هدف خودکار', 'Auto target') }, { label: gx('سرعت چرخش', 'Turn speed') }, { label: gx('استفاده', 'Used by') }, { label: gx('وضعیت', 'State') }],
      aims.map(function (x) {
        return { id: x.assetId, item: x, cells: [name(x), h('span', { class: 'gc-chip', text: psLabel(PW_KIND, x.kind) }),
          x.extra.auto === true || x.extra.auto === 1 ? gx('بله', 'Yes') : gx('خیر', 'No'), gx(pgNum(x.extra.turn || 0) + ' درجه در ثانیه', (x.extra.turn || 0) + '°/s'),
          pwUsers(x.extra.users, 'aim', x.kind), state(x)] };
      }), 'pw-aims'));
  }).catch(function (err) { pgFail(el, err); });
}

var PW_TABS = { behaviour: ['spec', 'aim', 'users', 'sync', 'history'], aim: ['spec', 'users', 'sync', 'history'] };

function pwItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'weapon-shoot-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/shooting/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    var tabs = PW_TABS[res[0].group] || PW_TABS.aim;
    pwItemRender(el, res[0], res[1], res[2], tabs.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function pwItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, d = card.data || {}, group = it.group, kind = it.kind;
  var B = function (k) { return d['<' + k + '>k__BackingField']; };
  var here = pwHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pwCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = (card.pending || []).length + ((it.aim && it.aim.pending) || []).length;
  var users = it.users || [];
  var typeLabel = (schema.byType[card.type] || {}).label;
  var kpis;
  if (group === 'behaviour') {
    var set = B('Settings') || {};
    var rng = function (k) { var r = set['<' + k + '>k__BackingField'] || {}; return r.Min == null ? '—' : gx(pgNum(r.Min) + ' تا ' + pgNum(r.Max) + ' ثانیه', r.Min + '–' + r.Max + ' s'); };
    kpis = kind === 'ai' ? [pgKpi(gx('مکث پیش از شلیک', 'Pause before firing'), rng('DelayBeforeShoot')), pgKpi(gx('طول رگبار', 'Burst length'), rng('SeamlessShootingTime')),
      pgKpi(gx('نشانه‌گیری', 'Aiming'), it.aim ? h('span', { dir: 'ltr', text: it.aim.name }) : '—'), pgKpi(gx('نقش‌ها', 'Roles'), pgNum(users.length))]
      : [pgKpi(gx('نشانه‌گیری', 'Aiming'), it.aim ? h('span', { dir: 'ltr', text: it.aim.name }) : '—'), pgKpi(gx('استفاده', 'Used by'), gx('مدیر بازی', 'Game manager'))];
  } else {
    kpis = [pgKpi(gx('هدف خودکار', 'Auto target'), B('AutoTarget') === true || B('AutoTarget') === 1 ? gx('بله', 'Yes') : gx('خیر', 'No')),
      pgKpi(gx('سرعت چرخش', 'Turn speed'), gx(pgNum(B('TurnSpeed') || 0) + ' درجه در ثانیه', (B('TurnSpeed') || 0) + '°/s')),
      pgKpi(gx('رفتارها', 'Behaviours'), pgNum(users.length))];
  }
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('aim'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('target'), h('a', { class: 'ps-up', href: '#/pp/weapon-shooting', text: gx('شلیک و نشانه‌گیری', 'Shooting and aiming') }), h('span', { class: 'ps-kind-sep', text: '·' }), h('span', { text: typeLabel ? gx(typeLabel.fa, typeLabel.en) : '' })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PW_KIND, kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), pwProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), aim: gx('نشانه‌گیری', 'Aiming'), users: group === 'behaviour' ? gx('نقش‌ها', 'Roles') : gx('رفتارها', 'Behaviours'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabs = PW_TABS[group].filter(function (t) { return t !== 'users' || group === 'aim' || kind === 'ai'; });
  var tabBar = pgTabs(tabs.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'users' ? users.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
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
  } else if (tab === 'aim') {
    if (!it.aim) body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('این رفتار نشانه‌گیری ندارد', 'This behaviour has no aiming') }),
      h('span', { class: 'gc-muted', text: gx('در زبانهٔ تنظیم‌ها یک نشانه‌گیری انتخاب کنید.', 'Pick an aiming in Settings.') })));
    else {
      body.appendChild(h('div', { class: 'gc-note', role: 'note' }, h('span', { text: gx('این نشانه‌گیری ممکن است مال چند رفتار باشد؛ هر تغییری اینجا روی همهٔ آن‌ها اثر دارد.', 'Other behaviours may share this aiming; a change here changes all of them.') }), ' ',
        h('a', { href: pwHref(it.aim.assetId, 'users'), 'data-pw-aimusers': '', text: gx('دیدن رفتارها', 'See the behaviours') })));
      body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(it.aim), refs, ctx) }]));
    }
  } else if (tab === 'users') {
    var href = function (u) { return u.kind === 'role' ? paHref(u.assetId) : pwHref(u.assetId); };
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'pw-users' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: group === 'behaviour' ? gx('نقش‌هایی که با این رفتار شلیک می‌کنند', 'Roles that fire with this behaviour') : gx('رفتارهایی که با این روش نشانه می‌گیرند', 'Behaviours that aim this way') }), users.length ? h('span', { class: 'gc-count', text: pgNum(users.length) }) : null),
      users.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: group === 'behaviour' ? gx('نقش', 'Role') : gx('رفتار', 'Behaviour') }], users.map(function (u) {
        return { id: u.assetId, item: u, cells: [h('a', { href: href(u), dir: 'ltr', class: 'pa-wrap', text: u.kind === 'role' ? paShort('role', u.name) : u.name })] };
      }), function (u) { location.hash = href(u); }))
        : h('p', { class: 'gc-empty', text: group === 'behaviour' ? gx('هیچ نقشی این رفتار را ندارد. در صفحهٔ نقش ماشین هوش مصنوعی، بخش سرنشین، آن را انتخاب کنید.', 'No role uses it. Pick it on an AI car role, under crew.') : gx('هیچ رفتاری این نشانه‌گیری را ندارد.', 'No behaviour uses this aiming.') }))));
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: it.aim }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}
