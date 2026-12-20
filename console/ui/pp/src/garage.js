Object.assign(PQ_TEXT.fa, {
  'nav.garage': 'ماشین‌ها', 'nav.garage-parts': 'قطعه‌ها', 'nav.garage-sync': 'همگام‌سازی با یونیتی', 'nav.garage-settings': 'تنظیمات ماشین',
  'nav.garage-car': 'ماشین', 'nav.garage-part': 'قطعه', 'nav.garage-new-car': 'ماشین جدید', 'nav.garage-new-part': 'قطعهٔ جدید'
});
Object.assign(PQ_TEXT.en, {
  'nav.garage': 'Cars', 'nav.garage-parts': 'Parts', 'nav.garage-sync': 'Unity sync', 'nav.garage-settings': 'Car settings',
  'nav.garage-car': 'Car', 'nav.garage-part': 'Part', 'nav.garage-new-car': 'New car', 'nav.garage-new-part': 'New part'
});
Object.assign(PQ_TEXT.fa, {
  'nav.heli': 'هلی‌کوپترها', 'nav.heli-parts': 'قطعه‌های هلی‌کوپتر', 'nav.heli-sync': 'همگام‌سازی هلی‌کوپتر', 'nav.heli-settings': 'تنظیمات هلی‌کوپتر',
  'nav.heli-item': 'هلی‌کوپتر', 'nav.heli-part': 'قطعهٔ هلی‌کوپتر', 'nav.heli-new': 'هلی‌کوپتر جدید', 'nav.heli-new-part': 'قطعهٔ جدید هلی‌کوپتر'
});
Object.assign(PQ_TEXT.en, {
  'nav.heli': 'Helicopters', 'nav.heli-parts': 'Helicopter parts', 'nav.heli-sync': 'Helicopter sync', 'nav.heli-settings': 'Helicopter settings',
  'nav.heli-item': 'Helicopter', 'nav.heli-part': 'Helicopter part', 'nav.heli-new': 'New helicopter', 'nav.heli-new-part': 'New helicopter part'
});
Object.assign(PQ_TEXT.fa, { 'nav.weapon': 'سلاح‌ها', 'nav.weapon-sync': 'همگام‌سازی سلاح', 'nav.weapon-settings': 'تنظیمات سلاح', 'nav.weapon-item': 'سلاح', 'nav.weapon-new': 'سلاح جدید' });
Object.assign(PQ_TEXT.en, { 'nav.weapon': 'Weapons', 'nav.weapon-sync': 'Weapon sync', 'nav.weapon-settings': 'Weapon settings', 'nav.weapon-item': 'Weapon', 'nav.weapon-new': 'New weapon' });

var PG_GUN_CLASS = { Handgun: ['کلت', 'Handgun'], MachineGun: ['مسلسل', 'Machine gun'], HeavyMachineGun: ['مسلسل سنگین', 'Heavy machine gun'], Shotgun: ['شاتگان', 'Shotgun'] };
function pgGunClass(c) { var x = PG_GUN_CLASS[c]; return x ? gx(x[0], x[1]) : (c || gx('بدون تنظیم', 'No config')); }
function pgKindClass(c) { return pgFam().gun ? pgGunClass(c) : pgClass(c); }
var PG_GUN_STATS = [
  { key: 'power', field: 'Power', fa: 'قدرت', en: 'Power' },
  { key: 'rate', field: 'RateOfFire', fa: 'سرعت شلیک', en: 'Fire rate', short: ['شلیک', 'Rate'], unit: ['در ثانیه', 'per second'] },
  { key: 'magazine', field: 'MagazineCapacity', fa: 'خشاب', en: 'Magazine', unit: ['گلوله', 'rounds'], int: true },
  { key: 'range', field: 'EffectiveRange', fa: 'برد', en: 'Range', unit: ['متر', 'metres'] },
  { key: 'reload', field: 'ReloadTime', fa: 'زمان پر کردن', en: 'Reload', unit: ['ثانیه', 'seconds'], lower: true }
];
function pgGunMeters(w, bars) {
  var st = (w && w.stats) || {};
  return PG_GUN_STATS.filter(function (x) { return !x.lower; }).map(function (x) {
    var v = st[x.key] || { base: 0, max: 0 };
    return pgBar(x.short ? gx(x.short[0], x.short[1]) : gx(x.fa, x.en), v.base, bars[x.key], Math.max(0, v.max - v.base));
  });
}
function pgGunLevels(w) { var n = 0; PG_GUN_STATS.forEach(function (x) { var v = w && w.stats && w.stats[x.key]; if (v && v.levels > n) n = v.levels; }); return n; }

function pgGunArt(id, small) {
  var box = h('div', { class: 'pg-art gc-ph' + (small ? ' pg-art--sm' : ''), 'aria-hidden': 'true' });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20 22h96l6-6h18v14H120l-4 4H72l-6 4"/><path d="M66 38l-8 24H38l8-28"/><path d="M76 34l4 12h-14"/><path d="M26 22v-6h10v6"/><path d="M128 30h12"/></svg>';
  return box;
}


var PG_FAMS = {
  car: { key: 'car', heli: false, api: '/cars', icon: 'car', card: 'VehicleCard', win: 'Car Sync',
    list: '#/pp/garage', item: '#/pp/garage-car', parts: '#/pp/garage-parts', part: '#/pp/garage-part', sync: '#/pp/garage-sync', settings: '#/pp/garage-settings', add: '#/pp/garage-new-car', addPart: '#/pp/garage-new-part',
    one: ['ماشین', 'Car'], many: ['ماشین‌ها', 'Cars'], neu: ['ماشین جدید', 'New car'] },
  helicopter: { key: 'helicopter', heli: true, api: '/helicopters', icon: 'heli', card: 'HelicopterCard', win: 'Helicopter Sync',
    list: '#/pp/heli', item: '#/pp/heli-item', parts: '#/pp/heli-parts', part: '#/pp/heli-part', sync: '#/pp/heli-sync', settings: '#/pp/heli-settings', add: '#/pp/heli-new', addPart: '#/pp/heli-new-part',
    one: ['هلی‌کوپتر', 'Helicopter'], many: ['هلی‌کوپترها', 'Helicopters'], neu: ['هلی‌کوپتر جدید', 'New helicopter'], pfx: 'heli', itemPage: 'heli-item' },
  weapon: { key: 'weapon', heli: false, gun: true, api: '/weapons', icon: 'target', card: 'GunCard', win: 'Weapon Sync',
    list: '#/pp/weapon', item: '#/pp/weapon-item', sync: '#/pp/weapon-sync', settings: '#/pp/weapon-settings', add: '#/pp/weapon-new',
    one: ['سلاح', 'Weapon'], many: ['سلاح‌ها', 'Weapons'], neu: ['سلاح جدید', 'New weapon'], pfx: 'weapon', itemPage: 'weapon-item' }
};
PG_FAMS.car.pfx = 'garage';
PG_FAMS.car.itemPage = 'garage-car';
function pgFam() { return /^#\/pp\/heli/.test(location.hash) ? PG_FAMS.helicopter : /^#\/pp\/weapon/.test(location.hash) ? PG_FAMS.weapon : /^#\/pp\/story/.test(location.hash) && PG_FAMS.story ? PG_FAMS.story : /^#\/pp\/poi/.test(location.hash) && PG_FAMS.poi ? PG_FAMS.poi : /^#\/pp\/dialogue/.test(location.hash) && PG_FAMS.dialogue ? PG_FAMS.dialogue : /^#\/pp\/environment/.test(location.hash) && PG_FAMS.environment ? PG_FAMS.environment : /^#\/pp\/ai/.test(location.hash) && PG_FAMS.ai ? PG_FAMS.ai : /^#\/pp\/effects/.test(location.hash) && PG_FAMS.effects ? PG_FAMS.effects : /^#\/pp\/ui/.test(location.hash) && PG_FAMS.ui ? PG_FAMS.ui : /^#\/pp\/core/.test(location.hash) && PG_FAMS.core ? PG_FAMS.core : PG_FAMS.car; }
function pgF(k) { var f = pgFam(); return gx(f[k][0], f[k][1]); }

function pgCrumbBase() { var f = pgFam(); return [[gx('بازی', 'Game'), '#/'], [pgF('one'), f.list]]; }

function gcHead(title, actions) {
  return h('div', { class: 'pg-head gc-head' }, h('div', { class: 'gc-head-row' }, h('h1', { class: 'gc-title', text: title }), actions && actions.length ? h('div', { class: 'gc-actions' }, actions) : null));
}

function gcListSkeleton(el, tiles, btn) {
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-head-row' }, b('gc-sk-h1'), btn ? b('gc-sk-btn') : null),
    h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val'), b('gc-sk-line')); }))),
    h('div', { class: 'gc-toolbar' }, b('gc-sk-search'), b('gc-sk-seg')),
    tiles === 'sky' ? h('div', { class: 'pe-grid' }, [0, 1, 2, 3, 4, 5].map(function () {
      return h('div', { class: 'pe-card' }, h('div', { class: 'pe-sky gc-sk gc-sk-sky' }), h('div', { class: 'pe-card-body' }, b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-line')));
    })) : tiles ? h('div', { class: 'gc-tiles' }, [0, 1, 2, 3, 4, 5, 6, 7].map(function () {
      return h('div', { class: 'gc-tile' }, h('div', { class: 'gc-tile-art' }, b('gc-sk-art')), h('div', { class: 'gc-tile-body' }, b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-input'), b('gc-sk-line')));
    })) : h('div', { class: 'gc-panel' }, h('div', { class: 'gc-sk-rows gc-sk-rows--table' }, [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return b('gc-sk-input'); })))));
}

function pgCarsPage(root) {
  var fam = pgFam();
  var el = pgFrame(root, fam.pfx);
  var state = { q: '', cls: '', sync: '', sort: 'level' };
  gcListSkeleton(el, true, true);
  gapi('GET', '/overview' + qs({ family: fam.key })).then(function (ov) {
    clear(el);
    var st = ov.stats || {};
    ov.cars.forEach(function (c) { pgCarNames[c.id] = c.persianName || c.englishName || c.id; });
    el.appendChild(gcHead(pgF('many'), [pgLinkBtn(pgF('neu'), fam.add, { icon: 'plus', variant: 'primary', data: { 'pg-new-car': '' } })]));
    var last = ov.lastUnity || {};
    var waiting = (st.pending || 0) + (st.waiting || 0);
    var classes = {};
    if (!fam.heli) ov.cars.forEach(function (c) { classes[c.class] = (classes[c.class] || 0) + 1; });
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(pgF('many'), pgNum(st.cars || 0), fam.gun ? gx('در ' + pgNum(Object.keys(classes).length) + ' نوع', 'in ' + Object.keys(classes).length + ' classes') : gx(pgNum(st.parts || 0) + ' کارت قطعه', (st.parts || 0) + ' part cards')),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(st.synced || 0), last.at ? gx('آخرین ارسال: ', 'Last push: ') + pgWhen(last.at) : gx('یونیتی هنوز چیزی نفرستاده', 'Unity has not pushed yet')),
      pgKpi(gx('منتظر یونیتی', 'Waiting for Unity'), pgNum(waiting), st.waiting ? gx(pgNum(st.waiting) + ' منتظر مدل', st.waiting + ' wait for a model') : null),
      pgKpi(gx('تعارض', 'Conflicts'), st.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: fam.sync, text: pgNum(st.conflicts) }) : pgNum(0), st.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : null))));
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام یا شناسه', 'Search name or id'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    var chips = h('div', { class: 'gc-seg', role: 'group', 'aria-label': gx('کلاس', 'Class') });
    function drawChips() {
      clear(chips);
      [['', gx('همه', 'All'), ov.cars.length]].concat(Object.keys(classes).sort().map(function (k) { return [k, pgKindClass(k), classes[k]]; })).forEach(function (c) {
        chips.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (state.cls === c[0] ? ' gc-seg-b--on' : ''), 'aria-pressed': state.cls === c[0] ? 'true' : 'false', 'data-pg-class': c[0] || 'all', onclick: function () { state.cls = c[0]; drawChips(); draw(); } },
          c[1], h('span', { class: 'gc-seg-n', text: pgNum(c[2]) })));
      });
    }
    var syncSel = pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['waiting', gx('منتظر مدل', 'Waiting for a model')], ['conflict', gx('تعارض', 'Conflict')]], function (v) { state.sync = v; draw(); }, { label: gx('وضعیت', 'State') });
    var sortSel = pgSelect('level', [['level', gx('ترتیب: سطح باز شدن', 'Sort: unlock level')], ['price', gx('ترتیب: قیمت', 'Sort: price')], ['name', gx('ترتیب: نام', 'Sort: name')]].concat(fam.gun ? [['power', gx('ترتیب: قدرت', 'Sort: power')]] : []), function (v) { state.sort = v; draw(); }, { label: gx('ترتیب', 'Sort') });
    search.addEventListener('input', function () { state.q = search.value.trim().toLowerCase(); draw(); });
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, fam.heli ? null : chips, h('div', { class: 'gc-toolbar-end' }, syncSel, sortSel)));
    var grid = h('div', { class: 'gc-tiles', 'data-pg-cars': '' });
    el.appendChild(grid);
    function draw() {
      clear(grid);
      var list = ov.cars.filter(function (c) {
        if (state.cls && c.class !== state.cls) return false;
        if (state.sync && c.state !== state.sync) return false;
        if (state.q && (c.id + ' ' + c.persianName + ' ' + c.englishName).toLowerCase().indexOf(state.q) === -1) return false;
        return true;
      });
      list.sort(function (a, b) {
        if (state.sort === 'price') return a.coin - b.coin;
        if (state.sort === 'power') return ((b.weapon && b.weapon.stats.power.max) || 0) - ((a.weapon && a.weapon.stats.power.max) || 0);
        if (state.sort === 'name') return (a.persianName || a.id).localeCompare(b.persianName || b.id, 'fa');
        return a.unlockLevel - b.unlockLevel || a.id.localeCompare(b.id);
      });
      if (!ov.cars.length) grid.appendChild(h('div', { class: 'gc-blank' }, pgArt(''), h('b', { text: gx('هنوز ' + pgF('one') + 'ی از یونیتی نیامده', 'No ' + pgF('one').toLowerCase() + ' from Unity yet') }), h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ ' + fam.win + ' را باز کنید و Push بزنید.', 'Open ' + fam.win + ' in Unity and press Push.') })));
      else if (!list.length) grid.appendChild(h('p', { class: 'gc-empty', text: gx(pgF('one') + 'ی با این فیلتر نیست.', 'No ' + pgF('one').toLowerCase() + ' matches.') }));
      list.forEach(function (c) { grid.appendChild(pgCarTile(c, ov.bars)); });
    }
    drawChips();
    draw();
    if ((ov.drafts || []).length) el.appendChild(pgDrafts(ov.drafts));
  }).catch(function (err) { pgFail(el, err); });
}

function pgHeliArt(id, small) {
  var box = h('div', { class: 'pg-art gc-ph' + (small ? ' pg-art--sm' : ''), 'aria-hidden': 'true' });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M30 8h100M80 8v10"/><path d="M58 18h40a22 22 0 0 1 22 22v2a10 10 0 0 1-10 10H62a16 16 0 0 1-16-16v-2a16 16 0 0 1 12-16z"/>' +
    '<path d="M46 34H14l-6-10"/><path d="M64 52l-4 10M104 52l4 10M50 62h70"/><path d="M98 20v16h20"/></svg>';
  return box;
}

function pgArt(id, small) { var f = pgFam(); return f.heli ? pgHeliArt(id, small) : f.gun ? pgGunArt(id, small) : pgCarArt(id, small); }

function pgTileState(c) {
  if (c.state === 'conflict') return h('span', { class: 'gc-status gc-status--bad' }, h('span', { class: 'gc-dot' }), gx(pgNum(c.conflicts || 1) + ' تعارض', (c.conflicts || 1) + ' conflicts'));
  if (c.state === 'waiting') return h('span', { class: 'gc-status gc-status--info' }, h('span', { class: 'gc-dot' }), gx('منتظر مدل', 'Waiting for a model'));
  if (c.state === 'pending') return h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx(pgNum(c.pending || 1) + ' تغییر منتظر یونیتی', (c.pending || 1) + ' changes wait for Unity'));
  return null;
}

function pgCarTile(c, bars) {
  var fam = pgFam();
  var name = c.persianName || c.englishName || c.id;
  var meters = fam.gun ? pgGunMeters(c.weapon, bars) : fam.heli ? [
    pgBar(gx('سرعت', 'Speed'), c.speed, bars.speed, 0),
    pgBar(gx('مانور', 'Maneuver'), c.maneuver || 0, bars.maneuver, 0),
    pgBar(gx('سلامت', 'Health'), c.health || 0, bars.health, 0)
  ] : [
    pgBar(gx('سرعت', 'Speed'), c.speed, bars.speed, 0),
    pgBar(gx('نیترو', 'Nitro'), c.nitro, bars.nitro, 0),
    pgBar(gx('آفرود', 'Off-road'), Math.round(c.offroad * 100), bars.offroad, 0)
  ];
  var hidden = fam.gun ? !c.weapon || !c.hasModel : fam.heli ? !c.hasModel : c.hidden;
  return h('a', { class: 'gc-tile', href: fam.item + '?id=' + encodeURIComponent(c.assetId), 'data-pg-car': c.id },
    h('div', { class: 'gc-tile-art' }, pgArt(c.id), hidden ? h('span', { class: 'gc-chip gc-tile-flag', text: fam.gun ? (c.weapon ? gx('بدون ظاهر', 'No visual') : gx('بدون تنظیم', 'No config')) : fam.heli ? gx('بدون مدل', 'No model') : gx('پنهان', 'Hidden') }) : null),
    h('div', { class: 'gc-tile-body' },
      h('div', { class: 'gc-tile-name' }, h('h3', { text: pgName(name) }), fam.heli || (fam.gun && !c.class) ? null : h('span', { class: 'gc-chip', text: pgKindClass(c.class) })),
      h('span', { class: 'gc-mono', dir: 'ltr', text: c.id }),
      pgTileState(c),
      h('div', { class: 'gc-hero-bars pg-bars' }, meters)),
    h('div', { class: 'gc-tile-foot' },
      c.coin > 0 ? h('span', { class: 'gc-price' }, pgNum(c.coin), h('small', { text: gx(' سکه', ' coins') })) : h('span', { class: 'gc-price', text: gx('رایگان', 'Free') }),
      h('span', { class: 'gc-tile-meta' }, h('span', { text: gx('سطح ', 'Level ') + pgNum(c.unlockLevel) }), fam.gun ? h('span', { text: gx(pgNum(pgGunLevels(c.weapon)) + ' پلهٔ ارتقا', pgGunLevels(c.weapon) + ' upgrade steps') }) : h('span', { text: gx(pgNum(c.slotParts) + ' قطعه', c.slotParts + ' parts') }))));
}

function pgDrafts(drafts) {
  var rows = drafts.map(function (d) {
    return { id: d.name, cells: [h('div', {}, h('div', { dir: 'ltr', class: 'gc-strong', text: d.name }), h('div', { class: 'gc-mono', dir: 'ltr', text: d.folder })), pgNum(d.cards), h('span', { dir: 'ltr', class: 'gc-muted', text: d.subfolders.join(', ') })] };
  });
  return h('div', { class: 'gc-panel', 'data-pg-card': 'drafts' }, h('section', { class: 'gc-sec' },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('پیش‌نویس‌های یونیتی', 'Unity drafts') }), h('span', { class: 'gc-count', text: pgNum(drafts.length) }), h('span', { class: 'gc-muted gc-xs', text: gx('کارت قطعه دارند ولی کارت ' + pgF('one') + ' ندارند، فقط دیدنی', 'Part cards without a ' + pgF('one').toLowerCase() + ' card · view only') })),
    h('div', { class: 'gc-tablewrap' }, table([{ label: gx('پوشه', 'Folder') }, { label: gx('کارت قطعه', 'Part cards') }, { label: gx('زیرپوشه‌ها', 'Subfolders') }], rows))));
}

var PG_CAR_TABS = ['spec', 'slots', 'services', 'sale', 'camera', 'damage', 'sync', 'history'];
var PG_HELI_TABS = ['spec', 'camera', 'sound', 'slots', 'sale', 'missions', 'sync', 'history'];
var PG_GUN_TABS = ['spec', 'look', 'sound', 'upgrades', 'sale', 'sync', 'history'];

function pgCarPage(root) {
  var fam = pgFam();
  var q = hashQuery();
  var id = q.id || '';
  var all = fam.gun ? PG_GUN_TABS : fam.heli ? PG_HELI_TABS : PG_CAR_TABS;
  var tab = all.indexOf(q.tab) !== -1 ? q.tab : 'spec';
  var el = pgFrame(root, fam.itemPage);
  pgCarSkeleton(el);
  Promise.all([gapi('GET', fam.api + '/' + encodeURIComponent(id)), pgSchema(), pgRefs(), gapi('GET', '/overview' + qs({ family: fam.key })).catch(function () { return { cars: [] }; })]).then(function (res) {
    (res[3].cars || []).forEach(function (c) { pgCarNames[c.id] = c.persianName || c.englishName || c.id; });
    pgCarRender(el, res[0], res[1], res[2], tab);
  }).catch(function (err) { pgFail(el, err); });
}

function pgCarSkeleton(el) {
  clear(el);
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top' }, b('gc-sk-art'), h('div', { class: 'gc-hero-id' }, b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-pill'))),
      h('div', { class: 'gc-kpis' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val')); }))),
    h('div', { class: 'gc-tabs' }, [0, 1, 2, 3, 4, 5].map(function () { return b('gc-sk-tab'); })),
    h('div', { class: 'gc-spec' },
      h('div', { class: 'gc-nav' }, [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return b('gc-sk-navi'); })),
      h('div', { class: 'gc-panel' }, [0, 1].map(function () {
        return h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1, 2, 3, 4, 5].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); })));
      })))));
}

function pgStatusLine(sum, open) {
  if (open) return h('span', { class: 'gc-status gc-status--bad' }, h('span', { class: 'gc-dot' }), gx(pgNum(open) + ' تعارض با یونیتی', open + ' conflicts with Unity'));
  if (sum.waitingUnity) return h('span', { class: 'gc-status gc-status--info' }, h('span', { class: 'gc-dot' }), gx('منتظر مدل از یونیتی', 'Waiting for the Unity model'));
  if (sum.pending) return h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx(pgNum(sum.pending) + ' تغییر هنوز به یونیتی نرسیده', sum.pending + ' changes not in Unity yet'));
  return h('span', { class: 'gc-status gc-status--ok' }, h('span', { class: 'gc-dot' }), gx('همگام با یونیتی', 'In sync with Unity'));
}

function pgKpi(label, value, sub) {
  return h('div', { class: 'gc-kpi' }, h('span', { class: 'gc-kpi-label', text: label }), h('span', { class: 'gc-kpi-val' }, value), sub ? h('span', { class: 'gc-kpi-sub', text: sub }) : null);
}

function pgCarRender(el, car, schema, refs, tab) {
  clear(el);
  var fam = pgFam();
  var sum = car.summary;
  var name = sum.persianName || sum.englishName || sum.id;
  var here = fam.item + '?id=' + encodeURIComponent(sum.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  function reload(nextTab) {
    pgInvalidate();
    var q = hashQuery();
    var h2 = here + '&tab=' + (nextTab || q.tab || tab);
    if (location.hash !== h2) { location.hash = h2; return; }
    pqMounted = null;
    pqSchedule();
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { reload(); });
  var openConf = (car.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var bonus = car.bonus || {};
  var bars = car.bars || {};
  var meters = fam.gun ? pgGunMeters(sum.weapon, bars) : fam.heli ? [
    pgBar(gx('سرعت', 'Speed'), sum.speed, bars.speed, bonus.UpgradeSpeed || 0),
    pgBar(gx('مانور', 'Maneuver'), sum.maneuver || 0, bars.maneuver, bonus.UpgradeManeuver || 0),
    pgBar(gx('سلامت', 'Health'), sum.health || 0, bars.health, 0)
  ] : [
    pgBar(gx('سرعت', 'Speed'), sum.speed, bars.speed, bonus.UpgradeSpeed || 0),
    pgBar(gx('نیترو', 'Nitro'), sum.nitro, bars.nitro, bonus.UpgradeNitro || 0),
    pgBar(gx('آفرود', 'Off-road'), Math.round(sum.offroad * 100), bars.offroad, bonus.UpgradeOffroad || 0)
  ];
  var actions = h('div', { class: 'gc-actions' },
    pgLinkBtn(gx('کپی', 'Duplicate'), fam.add + '?template=' + encodeURIComponent(sum.assetId), { icon: 'copy' }),
    pgBtn('', { icon: 'trash', class: 'pg-icbtn gc-del', title: gx('حذف ', 'Delete ') + pgF('one').toLowerCase(), data: { 'pg-delete-car': '' }, onclick: function () { pgDeleteCar(sum); } }));
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top' },
      pgArt(sum.id),
      h('div', { class: 'gc-hero-id' },
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', text: pgName(name) }), fam.heli || (fam.gun && !sum.class) ? null : h('span', { class: 'gc-chip', text: pgKindClass(sum.class) })),
        h('span', { class: 'gc-mono', dir: 'ltr', text: sum.id }),
        openConf.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine(sum, openConf.length)) : pgStatusLine(sum, 0)),
      h('div', { class: 'gc-hero-bars pg-bars' }, meters),
      actions),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('قیمت', 'Price'), sum.coin ? h('span', {}, pgNum(sum.coin), h('small', { text: gx(' سکه', ' coins') })) : gx('رایگان', 'Free')),
      pgKpi(gx('باز شدن', 'Unlock'), gx('سطح ', 'Level ') + pgNum(sum.unlockLevel), sum.unlockGem ? gx('زودتر با ' + pgNum(sum.unlockGem) + ' جم', 'Early for ' + sum.unlockGem + ' gems') : null),
      fam.gun ? pgKpi(gx('ارتقای کامل', 'Full upgrade'), sum.weapon && sum.weapon.cost ? h('span', {}, pgNum(sum.weapon.cost), h('small', { text: gx(' سکه', ' coins') })) : gx('رایگان', 'Free'), gx(pgNum(pgGunLevels(sum.weapon)) + ' پله در هر ویژگی', pgGunLevels(sum.weapon) + ' steps per stat'))
        : pgKpi(gx('قطعه‌ها', 'Parts'), pgNum(sum.slotParts), gx('در ' + pgNum(sum.slots) + ' اسلات', 'in ' + sum.slots + ' slots')),
      fam.gun ? pgKpi(gx('ظاهر در بازی', 'Look in game'), sum.hasModel ? gx('دارد', 'Yes') : gx('ندارد', 'No')) : fam.heli ? pgKpi(gx('مدل', 'Model'), sum.hasModel ? gx('دارد', 'Yes') : gx('ندارد', 'No')) : pgKpi(gx('در گاراژ', 'In garage'), sum.hidden ? gx('پنهان', 'Hidden') : gx('دیده می‌شود', 'Shown')))));
  var tabs = fam.gun ? [
    { id: 'spec', label: gx('مشخصات', 'Specs') }, { id: 'look', label: gx('ظاهر', 'Look') }, { id: 'sound', label: gx('صدا', 'Sound') }, { id: 'upgrades', label: gx('ارتقا', 'Upgrades') }, { id: 'sale', label: gx('فروش', 'Sale') },
    { id: 'sync', label: gx('همگام‌سازی', 'Sync'), count: openConf.length, tone: 'bad' }, { id: 'history', label: gx('تاریخچه', 'History') }
  ] : fam.heli ? [
    { id: 'spec', label: gx('مشخصات', 'Specs') }, { id: 'camera', label: gx('دوربین', 'Camera') }, { id: 'sound', label: gx('صدا و سلاح', 'Sound and guns') },
    { id: 'slots', label: gx('قطعه‌ها', 'Parts'), count: sum.slots }, { id: 'sale', label: gx('فروش', 'Sale') },
    { id: 'missions', label: gx('مأموریت‌ها', 'Missions') }, { id: 'sync', label: gx('همگام‌سازی', 'Sync'), count: openConf.length, tone: 'bad' }, { id: 'history', label: gx('تاریخچه', 'History') }
  ] : [
    { id: 'spec', label: gx('مشخصات', 'Specs') }, { id: 'slots', label: gx('قطعه‌ها', 'Parts'), count: sum.slots }, { id: 'services', label: gx('سرویس', 'Service') },
    { id: 'sale', label: gx('فروش', 'Sale') }, { id: 'camera', label: gx('دوربین', 'Camera') }, { id: 'damage', label: gx('آسیب', 'Damage') },
    { id: 'sync', label: gx('همگام‌سازی', 'Sync'), count: openConf.length, tone: 'bad' }, { id: 'history', label: gx('تاریخچه', 'History') }
  ];
  var tabBar = pgTabs(tabs, tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: sum.assetId };
  var sharedTag = function (v) {
    var n = v && (car.shared[v.assetId] || 0);
    return n > 1 ? h('span', { class: 'gc-shared', 'data-pg-shared': v.assetId, title: gx('تغییر این بخش روی همهٔ آن‌ها اثر دارد', 'A change here affects all of them') }, gx('مشترک با ' + pgNum(n) + ' ' + pgF('one'), 'Shared by ' + n + ' ' + pgF('many').toLowerCase())) : null;
  };
  var groups = [];
  function group(label, view, opts) {
    if (!view) { groups.push({ label: label, missing: true }); return; }
    var secs = pgSections(edFor(view), refs, Object.assign({}, ctx, opts || {}));
    if (secs.length) groups.push({ label: label, secs: secs, tag: sharedTag(view) });
  }
  if (tab === 'spec') {
    if (fam.gun) {
      group(gx('کارت', 'Card'), car.card, { only: ['id', 'englishName', 'persianName', 'description', 'logo', 'cover', 'config'] });
      group(gx('تنظیم سلاح', 'Gun config'), car.settings, { sections: ['main', 'look'] });
    } else if (fam.heli) {
      group(gx('کارت', 'Card'), car.card, { only: ['id', 'englishName', 'persianName', 'description', 'logo', 'settings', 'activeItems', 'boughtItems'] });
      group(gx('تنظیمات', 'Settings'), car.settings, { sections: ['main', 'links'] });
      group(gx('پرواز', 'Flight'), car.performance);
    } else {
      group(gx('کارت', 'Card'), car.card, { only: ['Id', 'EnglishName', 'Persianname', 'Description', 'Logo', 'vehicleSettings', 'serviceCard', 'activeItems', 'boughtItems'] });
      group(gx('تنظیمات', 'Settings'), car.settings);
      group(gx('عملکرد', 'Performance'), car.performance);
      group(gx('مصرف', 'Consumption'), car.consumption);
    }
    body.appendChild(pgSpecLayout(groups));
  } else if (fam.heli && (tab === 'camera' || tab === 'sound')) {
    group(tab === 'camera' ? gx('دوربین', 'Camera') : gx('صدا و سلاح', 'Sound and guns'), car.settings, { sections: tab === 'camera' ? ['camera'] : ['sound', 'guns'] });
    if (tab === 'camera' && car.camera) group(gx('تنظیم دوربین', 'Camera settings'), car.camera);
    body.appendChild(pgPanel(groups));
  } else if (fam.gun && (tab === 'look' || tab === 'sound')) {
    var sub = tab === 'look' ? car.visual : car.audio;
    if (sub) { group(tab === 'look' ? gx('ظاهر سلاح', 'Gun look') : gx('صدای سلاح', 'Gun sound'), sub); body.appendChild(pgPanel(groups)); }
    else body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: tab === 'look' ? gx('این سلاح تنظیم ظاهر ندارد', 'This weapon has no look settings') : gx('این سلاح تنظیم صدا ندارد', 'This weapon has no sound settings') }),
      h('span', { class: 'gc-muted', text: gx('در زبانهٔ مشخصات، بخش ظاهر و صدا، یکی انتخاب کنید.', 'Pick one in Specs, under look and sound.') })));
  } else if (fam.gun && tab === 'upgrades') {
    pgGunUpgrades(body, car, edFor);
  } else if (fam.heli && tab === 'missions') {
    pgMissionsTab(body, car);
  } else if (tab === 'slots') {
    pgSlotsTab(body, car, schema, refs, edFor, reload);
  } else if (tab === 'services') {
    group(gx('سرویس', 'Service'), car.service);
    body.appendChild(pgPanel(groups));
  } else if (tab === 'sale') {
    var ced = edFor(car.card);
    var keys = fam.gun ? ['priceCoin', 'unlockGemPrice', 'requiredLevel'] : fam.heli ? ['coin', 'unlockGem', 'unlockLevel'] : ['coin', 'unlockGem', 'unlockLevel', 'isHidden'];
    var fields = pgLeaves(ced.tp).filter(function (l) { return keys.indexOf(l.path) !== -1; }).map(function (l) { return pgField(ced, l, refs, ctx); });
    body.appendChild(pgPanel([{ label: '', secs: [{ id: 'sale', label: gx('فروش و باز شدن', 'Sale and unlock'), fields: fields }] }]));
  } else if (tab === 'camera') {
    if (car.camera) { group(gx('تنظیم دوربین', 'Camera settings'), car.camera); body.appendChild(pgPanel(groups)); }
    else body.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('این ماشین تنظیم دوربین ندارد', 'This car has no camera settings') }),
      h('span', { class: 'gc-muted', text: gx('در زبانهٔ مشخصات، بخش کارت‌های وصل، یک تنظیم دوربین انتخاب کنید.', 'Pick camera settings in Specs, under linked cards.') })));
  } else if (tab === 'damage') {
    group(gx('آسیب', 'Damage'), car.detach);
    body.appendChild(pgPanel(groups));
  } else if (tab === 'sync') {
    pgSyncView(body, sum.assetId, car, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: sum.assetId });
  }
  bar.refresh();
}

function pgGunUpgrades(body, car, edFor) {
  if (!car.settings) { body.appendChild(h('div', { class: 'gc-panel' }, h('p', { class: 'gc-empty', text: gx('این سلاح کارت تنظیم ندارد؛ در یونیتی یک GunConfig به آن وصل کنید.', 'This weapon has no gun config; link a GunConfig in Unity.') }))); return; }
  var ed = edFor(car.settings);
  var bars = car.bars || {};
  var shared = car.shared && car.shared[car.settings.assetId] > 1 ? car.shared[car.settings.assetId] : 0;
  var secs = PG_GUN_STATS.map(function (st) {
    var path = '<Setting>k__BackingField.<' + st.field + '>k__BackingField.steps';
    var holder = h('div', { class: 'gc-f gc-f--wide' });
    var sumLine = h('span', { class: 'gc-muted gc-xs gc-ladder-sum' });
    function steps() { var v = ed.value(path); return Array.isArray(v) ? v.map(function (x) { return { value: Number(x.value) || 0, coinPrice: Number(x.coinPrice) || 0 }; }) : []; }
    function put(list) { ed.change(path, list); draw(); }
    function draw() {
      var list = steps();
      clear(holder);
      clear(sumLine);
      var cost = list.reduce(function (a, x) { return a + x.coinPrice; }, 0);
      if (list.length) {
        sumLine.appendChild(h('span', { text: gx('پایه ', 'Base ') + pgNum(list[0].value, 2) }));
        sumLine.appendChild(h('span', { class: 'gc-arrow', text: '\u00a0←\u00a0' }));
        sumLine.appendChild(h('span', { text: gx('بیشینه ', 'Max ') + pgNum(list[list.length - 1].value, 2) }));
        sumLine.appendChild(h('span', { class: 'gc-sep', text: '،\u00a0' }));
        sumLine.appendChild(h('span', { text: gx('هزینهٔ کل ' + pgNum(cost) + ' سکه', 'Total ' + cost + ' coins') }));
      }
      var max = bars[st.key] || 1;
      var rows = list.map(function (x, i) {
        var pct = Math.max(0, Math.min(100, (x.value / max) * 100));
        return h('div', { class: 'gc-ladder-row', 'data-pg-step': String(i) },
          h('span', { class: 'gc-ladder-n' }, i === 0 ? gx('پایه', 'Base') : gx('پلهٔ ' + pgNum(i), 'Step ' + i)),
          pgNumInput(x.value, function (v) { var l = steps(); l[i].value = v; put(l); }, { label: gx(st.fa + '، پله ' + i, st.en + ', step ' + i), int: !!st.int }),
          pgNumInput(x.coinPrice, function (v) { var l = steps(); l[i].coinPrice = Math.max(0, Math.round(v)); put(l); }, { label: gx('قیمت پله ' + i, 'Price of step ' + i), int: true }),
          h('span', { class: 'pg-bar gc-ladder-bar', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': String(max), 'aria-valuenow': String(x.value), 'aria-label': gx(st.fa, st.en) }, h('span', { class: 'pg-bar-fill', style: 'width:' + pct + '%' })),
          i > 0 && i === list.length - 1 ? pgBtn('', { icon: 'trash', class: 'pg-icbtn gc-del', title: gx('حذف آخرین پله', 'Remove the last step'), data: { 'pg-step-del': st.key }, onclick: function () { var l = steps(); l.pop(); put(l); } }) : h('span'));
      });
      holder.appendChild(h('div', { class: 'gc-ladder', 'data-pg-ladder': st.key },
        h('div', { class: 'gc-ladder-row gc-ladder-head' }, h('span', { text: gx('پله', 'Step') }), h('span', { text: st.unit ? gx('مقدار (' + st.unit[0] + ')', 'Value (' + st.unit[1] + ')') : gx('مقدار', 'Value') }), h('span', { text: gx('قیمت (سکه)', 'Price (coins)') }), h('span', { text: st.lower ? gx('کمتر بهتر است', 'Lower is better') : '' }), h('span')),
        rows,
        h('button', { type: 'button', class: 'gc-link gc-addline', 'data-pg-step-add': st.key, text: gx('+ پله', '+ Step'), onclick: function () {
          var l = steps();
          var last = l[l.length - 1] || { value: 0, coinPrice: 0 };
          var prev = l[l.length - 2] || { value: last.value, coinPrice: 0 };
          l.push({ value: Math.round((last.value + (last.value - prev.value)) * 100) / 100, coinPrice: last.coinPrice + Math.max(0, last.coinPrice - prev.coinPrice) });
          put(l);
        } })));
    }
    draw();
    return { id: 'up-' + st.key, label: gx(st.fa, st.en), fields: [sumLine, holder] };
  });
  var groups = [{ label: '', secs: secs }];
  var lay = pgSpecLayout(groups);
  if (shared) lay.querySelector('.gc-panel').prepend(h('p', { class: 'gc-note gc-ladder-shared', 'data-pg-shared': car.settings.assetId }, gx('این تنظیم بین ' + pgNum(shared) + ' سلاح مشترک است؛ تغییر روی همه اثر دارد.', 'This config is shared by ' + shared + ' weapons; a change affects all of them.')));
  body.appendChild(lay);
}

function pgPanel(groups) {
  var panel = h('div', { class: 'gc-panel' });
  groups.forEach(function (g) {
    if (g.missing) { panel.appendChild(h('p', { class: 'gc-empty', text: gx(g.label + ': کارتی وصل نیست', g.label + ': no card linked') })); return; }
    g.secs.forEach(function (sec, i) { panel.appendChild(pgSecNode(sec, i === 0 ? g.tag : null)); });
  });
  return panel;
}

function pgSpecLayout(groups) {
  var nav = h('nav', { class: 'gc-nav', 'aria-label': gx('بخش‌ها', 'Sections') });
  var panel = h('div', { class: 'gc-panel' });
  groups.forEach(function (g) {
    if (g.label) nav.appendChild(h('div', { class: 'gc-nav-group', text: g.label }));
    if (g.missing) { panel.appendChild(h('p', { class: 'gc-empty', text: gx(g.label + ': کارتی وصل نیست', g.label + ': no card linked') })); return; }
    if (g.label) panel.appendChild(h('div', { class: 'gc-group-head' }, h('h2', { class: 'gc-group-title', text: g.label }), g.tag));
    g.secs.forEach(function (sec) {
      nav.appendChild(h('a', { class: 'gc-nav-item', href: '#gc-' + sec.id, 'data-gc-nav': sec.id, text: sec.label, onclick: function (e) {
        e.preventDefault();
        var t = document.getElementById('gc-' + sec.id);
        if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        Array.prototype.forEach.call(nav.querySelectorAll('.gc-nav-item'), function (x) { x.classList.toggle('gc-nav-item--on', x === e.currentTarget); });
      } }));
      panel.appendChild(pgSecNode(sec));
    });
  });
  var first = nav.querySelector('.gc-nav-item');
  if (first) first.classList.add('gc-nav-item--on');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id.replace(/^gc-/, '');
        Array.prototype.forEach.call(nav.querySelectorAll('.gc-nav-item'), function (x) { x.classList.toggle('gc-nav-item--on', x.getAttribute('data-gc-nav') === id); });
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    setTimeout(function () { Array.prototype.forEach.call(panel.querySelectorAll('.gc-sec'), function (sec) { io.observe(sec); }); }, 0);
  }
  return h('div', { class: 'gc-spec' }, nav, panel);
}

function pgMissionsTab(body, car) {
  var ms = car.missions || [];
  var role = { accepted: [gx('پذیرفته', 'Accepted'), 'ok'], any: [gx('همه پذیرفته', 'All accepted'), 'ok'], excluded: [gx('کنار گذاشته', 'Excluded'), 'bad'] };
  var rows = ms.map(function (m) {
    var r = role[m.role] || [m.role || '—', 'muted'];
    return { id: m.assetId, cells: [h('b', { dir: 'ltr', text: m.name || m.assetId }), pgBadge(r[0], r[1], true), m.manualControl == null ? '—' : (m.manualControl ? gx('بله', 'yes') : gx('نه', 'no'))] };
  });
  body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'missions' }, rows.length ? table([{ label: gx('مأموریت', 'Mission') }, { label: gx('این هلی‌کوپتر', 'This helicopter') }, { label: gx('کنترل دستی', 'Manual control') }], rows)
    : h('p', { class: 'gc-empty', text: gx('مأموریت هلی‌کوپتری نیست', 'No helicopter missions') })));
}

var PG_SLOT_GROUP = { Customization: ['ظاهر', 'Looks'], Upgrade: ['ارتقا', 'Upgrades'] };

function pgSlotsTab(body, car, schema, refs, edFor, reload) {
  var slots = car.slots || [];
  var q = hashQuery();
  var pick = slots.filter(function (s) { return s.assetId === q.slot; })[0] || slots[0];
  var nav = h('nav', { class: 'gc-nav', 'aria-label': gx('اسلات‌ها', 'Slots') });
  nav.appendChild(h('div', { class: 'gc-nav-top' }, h('span', { class: 'gc-nav-group', text: gx('اسلات‌ها', 'Slots') }),
    h('button', { type: 'button', class: 'gc-link', 'data-pg-add-slot': '', onclick: function () { pgNewSlotDialog(car, refs, reload); } }, gx('+ اسلات', '+ Slot'))));
  var groups = {};
  slots.forEach(function (s) { (groups[s.group || ''] = groups[s.group || ''] || []).push(s); });
  Object.keys(groups).forEach(function (g) {
    var gl = PG_SLOT_GROUP[g];
    nav.appendChild(h('div', { class: 'gc-nav-group', text: gl ? gx(gl[0], gl[1]) : (g || gx('سایر', 'Other')) }));
    groups[g].forEach(function (s) {
      var on = pick && pick.assetId === s.assetId;
      nav.appendChild(h('a', { class: 'gc-nav-item gc-slot' + (on ? ' gc-nav-item--on' : ''), 'aria-current': on ? 'true' : null, 'data-pg-slot': s.name,
        href: pgFam().item + '?id=' + encodeURIComponent(car.summary.assetId) + '&tab=slots&slot=' + encodeURIComponent(s.assetId) },
        h('span', { text: s.title || s.name }), h('span', { class: 'gc-count', text: pgNum(s.items.length) })));
    });
  });
  var main = h('div', { class: 'gc-panel gc-slotmain' });
  body.appendChild(h('div', { class: 'gc-spec' }, nav, main));
  if (!pick) { main.appendChild(h('p', { class: 'gc-empty', text: gx('اسلاتی نیست', 'No slots') })); return; }
  var fitted = pick.parts.filter(function (p) { return p.fitted; })[0];
  main.appendChild(h('div', { class: 'gc-slothead', 'data-pg-card': 'slot' },
    h('div', { class: 'gc-slothead-id' },
      h('h2', { class: 'gc-group-title', text: pick.title || pick.name }),
      h('span', { class: 'gc-chip', text: pick.selection === 'Multiple' ? gx('چندتایی', 'Multiple') : gx('یکی', 'Single') }),
      fitted ? h('span', { class: 'gc-kpi-sub', text: gx('نصب: ', 'Fitted: ') + fitted.title }) : null),
    h('div', { class: 'gc-actions' },
      pgBtn(gx('تنظیمات اسلات', 'Slot settings'), { onclick: function () { pgSlotDialog(pick, schema, refs, reload); } }),
      pgLinkBtn(gx('قطعهٔ تازه', 'New part'), pgFam().addPart + '?car=' + encodeURIComponent(car.summary.assetId) + '&slot=' + encodeURIComponent(pick.assetId), { icon: 'plus', variant: 'primary', data: { 'pg-new-part': '' } }))));
  var rows = pick.parts.map(function (p, i) {
    var state = p.conflict ? h('span', { class: 'gc-status gc-status--bad' }, h('span', { class: 'gc-dot' }), gx('تعارض', 'Conflict'))
      : p.waitingUnity ? h('span', { class: 'gc-status gc-status--info' }, h('span', { class: 'gc-dot' }), gx('منتظر مدل', 'Needs model'))
      : p.pendingPull ? h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('در راه یونیتی', 'To Unity')) : null;
    return { id: p.assetId, item: p, cells: [
      h('div', { class: 'gc-partcell' }, h('a', { href: pgFam().part + '?id=' + encodeURIComponent(p.assetId), dir: 'ltr', text: p.title }), p.fitted ? h('span', { class: 'gc-fitted', text: gx('نصب', 'Fitted') }) : null, state),
      p.level ? pgNum(p.level) : '—',
      p.priced ? h('span', { class: 'gc-price' }, pgNum(p.price)) : h('span', { class: 'gc-muted', text: gx('رایگان', 'Free') }),
      pgParams(p.params),
      h('div', { class: 'gc-rowtools' },
        pgBtn(p.fitted ? gx('برداشتن', 'Unfit') : gx('نصب', 'Fit'), { class: 'gc-smbtn', data: { 'pg-fit': p.assetId }, onclick: function () { pgFit(car, pick, p, reload); } }),
        pgBtn('', { icon: 'up', class: 'pg-icbtn', title: gx('بالا', 'Up'), disabled: i === 0, onclick: function () { pgMoveInSlot(pick, i, -1, reload); } }),
        pgBtn('', { icon: 'down', class: 'pg-icbtn', title: gx('پایین', 'Down'), disabled: i === pick.parts.length - 1, onclick: function () { pgMoveInSlot(pick, i, 1, reload); } }),
        pgBtn('', { icon: 'x', class: 'pg-icbtn', title: gx('بیرون از اسلات', 'Out of the slot'), onclick: function () { pgRemoveFromSlot(pick, p, reload); } }))
    ] };
  });
  main.appendChild(h('div', { class: 'gc-tablewrap', 'data-pg-card': 'slot-parts' },
    rows.length ? table([{ label: gx('قطعه', 'Part') }, { label: gx('سطح', 'Level') }, { label: gx('قیمت', 'Price') }, { label: gx('افزایش', 'Boost') }, { label: '' }], rows) : h('p', { class: 'gc-empty', text: gx('این اسلات خالی است', 'This slot is empty') }),
    h('div', { class: 'gc-tablefoot' }, h('button', { type: 'button', class: 'gc-link', onclick: function () { pgAddExisting(car, pick, reload); } }, gx('+ افزودن قطعهٔ موجود', '+ Add an existing part')))));
}

function pgSlotDialog(slot, schema, refs, reload) {
  gapi('GET', '/entries/' + encodeURIComponent(slot.assetId)).then(function (res) {
    var view = res.entry;
    var ed = pgEditor(view, schema.byType[view.type], {});
    var secs = pgSections(ed, refs, { only: ['title', 'description', 'selectionType', 'emptySupport', 'tags', 'category', 'owner', 'assetCollectionOwner', 'contents'] });
    var box = h('div', { class: 'gc-dialog-form' }, secs.map(function (s) { return h('div', { class: 'gc-grid gc-grid--2' }, s.fields); }));
    pgDialog(slot.title || slot.name, box, function (close) {
      return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('ذخیره', 'Save'), { variant: 'primary', onclick: function (e) {
        if (!ed.dirty()) { close(); return; }
        busy(e.currentTarget, true);
        ed.save().then(function () { close(); toast('success', gx('ذخیره شد', 'Saved')); reload('slots'); }).catch(function (err) { toast('error', pgCodeText(err)); });
      } })];
    }, 'slot-settings');
  }).catch(function (err) { toast('error', pgCodeText(err)); });
}

function pgParams(params) {
  var keys = Object.keys(params || {});
  if (!keys.length) return h('span', { class: 'gc-muted', text: '—' });
  return h('span', { class: 'pg-params' }, keys.map(function (k) { return h('span', { class: 'pg-param', dir: 'ltr', text: k.replace(/^Upgrade/, '') + ' ' + (params[k] >= 0 ? '+' : '') + pgNum(params[k]) }); }));
}

function pgPartState(p) {
  if (p.conflict) return h('span', { class: 'gc-status gc-status--bad' }, h('span', { class: 'gc-dot' }), gx('تعارض', 'Conflict'));
  if (p.waitingUnity) return h('span', { class: 'gc-status gc-status--info' }, h('span', { class: 'gc-dot' }), gx('منتظر مدل', 'Waiting for a model'));
  if (p.pendingPull) return h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('منتظر یونیتی', 'Waiting for Unity'));
  return h('span', { class: 'gc-status gc-status--ok' }, h('span', { class: 'gc-dot' }), gx('همگام', 'In sync'));
}

function pgEntryWrite(id, mutate) {
  return gapi('GET', '/entries/' + encodeURIComponent(id)).then(function (res) {
    var e = res.entry;
    var set = mutate(JSON.parse(JSON.stringify(e.data)));
    return gapi('PUT', '/entries/' + encodeURIComponent(id), { baseVersion: e.version, set: set });
  });
}

function pgMoveInSlot(slot, i, dir, reload) {
  pgEntryWrite(slot.assetId, function (d) {
    var items = d.items || [];
    var j = i + dir;
    var x = items[i]; items[i] = items[j]; items[j] = x;
    return { items: items };
  }).then(function () { reload(); }).catch(function (err) { toast('error', pgCodeText(err)); });
}

function pgRemoveFromSlot(slot, part, reload) {
  confirmBox(gx('«' + part.title + '» از این اسلات بیرون برود؟ کارت قطعه حذف نمی‌شود.', 'Take "' + part.title + '" out of this slot? The card stays.'), gx('بیرون ببر', 'Remove')).then(function (ok) {
    if (!ok) return;
    pgEntryWrite(slot.assetId, function (d) { return { items: (d.items || []).filter(function (r) { return !(r && r.$asset === part.assetId); }) }; })
      .then(function () { reload(); }).catch(function (err) { toast('error', pgCodeText(err)); });
  });
}

function pgFit(car, slot, part, reload) {
  if (!car.active) { toast('error', gx('کارت ActiveItems به این ' + pgF('one') + ' وصل نیست.', 'No ActiveItems card is linked.')); return; }
  pgEntryWrite(car.active.assetId, function (d) {
    var items = d.items || [];
    var mine = {};
    slot.items.forEach(function (x) { mine[x] = true; });
    if (part.fitted) items = items.filter(function (r) { return !(r && r.$asset === part.assetId); });
    else {
      if (slot.selection !== 'Multiple') items = items.filter(function (r) { return !(r && mine[r.$asset]); });
      items.push({ $asset: part.assetId });
    }
    return { items: items };
  }).then(function () { reload(); }).catch(function (err) { toast('error', pgCodeText(err)); });
}

function pgAddExisting(car, slot, reload) {
  gapi('GET', '/parts' + qs({ car: car.summary.assetId, all: '1', size: 500, family: pgFam().key })).then(function (res) {
    var inSlot = {};
    slot.items.forEach(function (x) { inSlot[x] = true; });
    var opts = res.parts.filter(function (p) { return !inSlot[p.assetId]; });
    var sel = pgSelect('', [['', gx('— یک قطعه —', '— a part —')]].concat(opts.map(function (p) { return [p.assetId, p.title + ' · ' + p.fileName + (p.slot ? ' · ' + p.slot : '')]; })), function () {}, { label: gx('قطعه', 'Part') });
    pgDialog(gx('افزودن قطعهٔ موجود', 'Add an existing part'), [field(gx('قطعه', 'Part'), sel, gx('قطعه‌های همین ' + pgF('one') + ' که در این اسلات نیستند.', 'Parts of this ' + pgF('one').toLowerCase() + ' that are not in this slot.'))], function (close) {
      return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('افزودن', 'Add'), { variant: 'primary', onclick: function () {
        if (!sel.value) return;
        pgEntryWrite(slot.assetId, function (d) { var it = d.items || []; it.push({ $asset: sel.value }); return { items: it }; })
          .then(function () { close(); reload(); }).catch(function (err) { toast('error', pgCodeText(err)); });
      } })];
    }, 'add-existing');
  }).catch(function (err) { toast('error', pgCodeText(err)); });
}

function pgNewSlotDialog(car, refs, reload) {
  var name = h('input', { type: 'text', class: PQ_INPUT, dir: 'ltr', placeholder: 'Upgrade_Spoiler', 'data-pg-slot-name': '' });
  var title = h('input', { type: 'text', class: PQ_INPUT, 'data-pg-slot-title': '' });
  var selType = pgSelect('Single', [['Single', gx('یکی (Single)', 'Single')], ['Multiple', gx('چندتایی (Multiple)', 'Multiple')]], function () {}, { label: 'selectionType' });
  var tags = h('div', { class: 'pg-flags' }, ((refs.refs && refs.refs.TagCard) || []).map(function (tg) { return h('label', { class: 'pg-flag' }, h('input', { type: 'checkbox', value: tg.assetId }), h('span', { dir: 'ltr', text: tg.key || tg.name })); }));
  pgDialog(gx('اسلات تازه', 'New slot'), [
    field(gx('نام فایل اسلات', 'Slot file name'), name, gx('در نام فایل می‌آید: AssetCollection_<' + pgF('one') + '>_<نام>', 'Goes into the file name: AssetCollection_<' + pgF('one').toLowerCase() + '>_<name>')),
    field(gx('عنوان', 'Title'), title), field(gx('نوع انتخاب', 'Selection'), selType), field(gx('تگ‌ها', 'Tags'), tags, gx('یک تگ گروه (Upgrade یا Customization) و یک تگ اسلات بزنید.', 'Pick a group tag (Upgrade or Customization) and a slot tag.'))
  ], function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('ساختن', 'Create'), { variant: 'primary', data: { 'pg-slot-create': '' }, onclick: function () {
      var picked = Array.prototype.filter.call(tags.querySelectorAll('input:checked'), function () { return true; }).map(function (i) { return { $asset: i.value }; });
      gapi('POST', '/slots', { car: car.summary.assetId, name: name.value.trim(), data: { title: title.value, selectionType: selType.value, tags: picked } })
        .then(function () { close(); toast('success', gx('اسلات ساخته شد', 'Slot created')); reload('slots'); }).catch(function (err) { toast('error', pgCodeText(err)); });
    } })];
  }, 'new-slot');
}

function pgDeleteCar(sum) {
  var inp = h('input', { type: 'text', class: PQ_INPUT, dir: 'ltr', 'data-pg-confirm-id': '' });
  pgDialog(gx('حذف ', 'Delete ') + pgF('one').toLowerCase(), [
    notice('warning', pgFam().heli ? gx('کارت هلی‌کوپتر، تنظیم، عملکرد، اسلات‌ها و قطعه‌هایی که فقط مال این هلی‌کوپترند حذف می‌شوند (طبق تنظیمات). عملکرد مشترک با هلی‌کوپتر دیگر می‌ماند. یونیتی در pull بعدی همین را می‌گیرد.', 'The helicopter card, settings, performance, slots and parts used only by this helicopter are deleted (per settings). A performance shared with another helicopter stays. Unity gets the delete on the next pull.')
      : gx('کارت ماشین، تنظیم، عملکرد، مصرف، سرویس، اسلات‌ها و قطعه‌هایی که فقط مال این ماشین‌اند حذف می‌شوند (طبق تنظیمات). یونیتی در pull بعدی همین را می‌گیرد.', 'The car card, settings, performance, consumption, service, slots and parts used only by this car are deleted (per settings). Unity gets the delete on the next pull.')),
    field(gx('برای تأیید، شناسه را بنویسید: ', 'Type the id to confirm: ') + sum.id, inp)
  ], function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('حذف', 'Delete'), { variant: 'danger', data: { 'pg-confirm-delete': '' }, onclick: function () {
      gapi('DELETE', pgFam().api + '/' + encodeURIComponent(sum.assetId) + qs({ confirm: inp.value.trim() })).then(function () { close(); toast('success', gx('حذف شد', 'Deleted')); location.hash = pgFam().list; })
        .catch(function (err) { toast('error', pgCodeText(err)); });
    } })];
  }, 'delete-car');
}

function pgSyncSkeleton(box) {
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  box.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--3' }, [0, 1, 2].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val'), b('gc-sk-line')); }))),
    h('div', { class: 'gc-panel' }, [0, 1].map(function () {
      return h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-sk-rows' }, [0, 1, 2].map(function () { return b('gc-sk-input'); })));
    }))));
}

function pgPendingCount(s) {
  var n = 0;
  s.pending.forEach(function (p) { n += p.create ? 1 : (p.changes.length || p.fields.length); });
  return n + s.deletes.length;
}

function pgCardKind(short) {
  var tp = pgSchemaCache && pgSchemaCache.byShort[short];
  return tp ? gtx(tp.label) : short;
}

function pgCardWho(c, withCar) {
  var kind = pgCardKind(c.short || (pgSchemaCache && pgSchemaCache.byType[c.type] ? pgSchemaCache.byType[c.type].short : c.type));
  var car = c.carId || (c.cars && c.cars[0]) || '';
  return withCar && car ? pgName(pgCarNames[car] || car) + ' · ' + kind : kind;
}

function pgSyncView(body, carId, car, schema) {
  var box = h('div', { class: 'gc-sync' });
  body.appendChild(box);
  pgSyncSkeleton(box);
  var many = !carId;
  gapi('GET', '/sync' + qs({ car: carId, family: pgFam().key })).then(function (s) {
    clear(box);
    var lu = s.lastUnity || {}, lc = s.lastConsole || {};
    var waiting = pgPendingCount(s);
    box.appendChild(h('div', { class: 'gc-hero gc-sync-sum' }, h('div', { class: 'gc-kpis gc-kpis--3' },
      pgKpi(gx('آخرین ارسال از یونیتی', 'Last push from Unity'), lu.at ? pgWhen(lu.at) : '—', pgActor(lu.actor)),
      pgKpi(gx('آخرین تغییر در کنسول', 'Last console change'), lc.at ? pgWhen(lc.at) : '—', pgActor(lc.actor)),
      pgKpi(gx('منتظر یونیتی', 'Waiting for Unity'), waiting ? gx(pgNum(waiting) + ' تغییر', waiting + ' changes') : gx('چیزی نمانده', 'Nothing'), s.conflicts.length ? gx(pgNum(s.conflicts.length) + ' تعارض باز', s.conflicts.length + ' open conflicts') : null))));
    var panel = h('div', { class: 'gc-panel' });
    box.appendChild(panel);
    if (s.conflicts.length) {
      panel.appendChild(h('section', { class: 'gc-sec', 'data-pg-card': 'conflicts' },
        h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('تعارض با یونیتی', 'Conflicts with Unity') }), h('span', { class: 'gc-count gc-count--bad', text: pgNum(s.conflicts.length) })),
        h('div', { class: 'gc-confs' }, s.conflicts.map(function (c) { return pgConflictCard(c, function () { pqMounted = null; pqSchedule(); }, many); }))));
    }
    panel.appendChild(pgNextPull(s, many));
    if (car) panel.appendChild(pgOwnerTable(car, schema, s));
  }).catch(function (err) { clear(box); pgFail(box, err); });
}

function pgConflictCard(c, done, many) {
  var pick = 'console';
  var whole = c.field === '*';
  var keep = h('input', { type: 'checkbox', 'data-pg-owner-keep': '' });
  var keepText = function () { return pick === 'console' ? gx('از این به بعد این فیلد فقط از کنسول عوض شود', 'From now on only the console changes this field') : gx('از این به بعد این فیلد فقط از یونیتی عوض شود', 'From now on only Unity changes this field'); };
  var keepLabel = h('span', { text: keepText() });
  function side(id, value, who, at) {
    var r = h('input', { type: 'radio', class: 'gc-pick-r', name: 'pgc-' + c.id, value: id, checked: id === pick, 'data-pg-pick': id });
    r.addEventListener('change', function () { pick = id; keepLabel.textContent = keepText(); });
    var shown = whole ? (id === 'unity' ? gx('کارت حذف شود', 'Delete the card') : gx('کارت بماند', 'Keep the card')) : pgVal(value);
    return h('label', { class: 'gc-pick' }, r,
      h('span', { class: 'gc-pick-side', text: id === 'console' ? gx('کنسول', 'Console') : gx('یونیتی', 'Unity') }),
      h('span', { class: 'gc-pick-val', dir: 'auto', text: shown }),
      h('span', { class: 'gc-pick-meta' }, h('span', { dir: 'auto', text: pgActor(who) }), at ? ' · ' + pgWhen(at) : ''));
  }
  var apply = pgBtn(gx('ثبت انتخاب', 'Apply'), { variant: 'primary', data: { 'pg-resolve': String(c.id) }, onclick: function () {
    busy(apply, true);
    gapi('POST', '/conflicts/' + c.id + '/resolve', { winner: pick, owner: keep.checked }).then(function () { toast('success', gx('تعارض بسته شد', 'Conflict closed')); done(); })
      .catch(function (err) { toast('error', pgCodeText(err)); busy(apply, false); });
  } });
  return h('div', { class: 'gc-conf', 'data-pg-conflict': c.field },
    h('div', { class: 'gc-conf-head' },
      h('b', { class: 'gc-conf-name', title: c.name + '.' + c.field, text: whole ? gx('کل کارت', 'Whole card') : pgFieldLabel(c.type, c.field) }),
      h('span', { class: 'gc-muted', text: pgCardWho(c, many) + (whole ? '' : gx('، مقدار قبلی ', ' · was ') + pgVal(c.base)) })),
    h('div', { class: 'gc-picks', role: 'radiogroup', 'aria-label': gx('کدام بماند', 'Which one stays') }, side('console', c.console, c.consoleActor, c.consoleAt), side('unity', c.unity, c.unityActor, c.createdAt)),
    h('div', { class: 'gc-conf-foot' }, whole ? h('span') : h('label', { class: 'gc-check' }, keep, keepLabel), apply));
}

function pgArrow() { return pqLang() === 'fa' ? ' ← ' : ' → '; }

function pgNextPull(s, many) {
  var rows = [];
  s.pending.slice(0, 80).forEach(function (p) {
    var who = pgCardWho(p, many);
    if (p.create) { rows.push({ id: p.assetId, cells: [h('span', { text: who }), h('span', { text: gx('کارت تازه', 'New card') }), h('span', { class: 'gc-muted', text: '—' }), h('span', { text: gx('در یونیتی ساخته می‌شود', 'Made in Unity') })] }); return; }
    var list = p.changes.length ? p.changes : p.fields.map(function (f) { return { field: f }; });
    list.forEach(function (ch) {
      rows.push({ id: p.assetId + '.' + ch.field, cells: [
        h('span', { text: who }),
        h('span', { title: ch.field, text: pgFieldLabel(p.type, ch.field) }),
        h('span', { class: 'gc-muted', dir: 'auto', text: 'unity' in ch ? pgVal(ch.unity) : '—' }),
        h('b', { dir: 'auto', text: 'server' in ch ? pgVal(ch.server) : gx('تغییر کرده', 'Changed') })] });
    });
  });
  s.deletes.forEach(function (d) { rows.push({ id: d.assetId, cells: [h('span', { text: pgCardWho(d, many) }), h('span', { text: gx('کل کارت', 'Whole card') }), h('span', { class: 'gc-muted', text: '—' }), h('b', { class: 'gc-neg', text: gx('حذف می‌شود', 'Deleted') })] }); });
  var sec = h('section', { class: 'gc-sec', 'data-pg-card': 'next-pull' },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('منتظر pull یونیتی', 'Waiting for the Unity pull') }), rows.length ? h('span', { class: 'gc-count', text: pgNum(rows.length) }) : null));
  sec.appendChild(rows.length ? h('div', { class: 'gc-tablewrap', 'data-pg-pull': '' }, table([{ label: gx('کارت', 'Card') }, { label: gx('فیلد', 'Field') }, { label: gx('الان در یونیتی', 'Now in Unity') }, { label: gx('بعد از pull', 'After the pull') }], rows))
    : h('p', { class: 'gc-empty', text: gx('همهٔ تغییرها به یونیتی رسیده.', 'Unity has every change.') }));
  return sec;
}

function pgOwnerTable(car, schema, s) {
  var mode = 'changed';
  var views = ['card', 'settings', 'performance', 'consumption', 'service', 'detach', 'camera'].map(function (k) { return car[k]; }).filter(Boolean);
  var holder = h('div', {});
  var seg = h('div', { class: 'gc-seg', role: 'group', 'aria-label': gx('نمایش', 'Show') });
  [['changed', gx('تغییرکرده', 'Changed')], ['all', gx('همه', 'All')]].forEach(function (o) {
    seg.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (mode === o[0] ? ' gc-seg-b--on' : ''), 'aria-pressed': mode === o[0] ? 'true' : 'false', 'data-pg-owner-mode': o[0], text: o[1], onclick: function () {
      mode = o[0];
      Array.prototype.forEach.call(seg.children, function (x) { var on = x.getAttribute('data-pg-owner-mode') === mode; x.classList.toggle('gc-seg-b--on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      draw();
    } }));
  });
  function draw() {
    clear(holder);
    var rows = [];
    views.forEach(function (v) {
      var tp = schema.byType[v.type];
      if (!tp) return;
      pgLeaves(tp).forEach(function (l) {
        var held = (v.hold || []).indexOf(l.path) !== -1;
        var pend = (v.pending || []).indexOf(l.path) !== -1;
        var owner = (v.owners && v.owners[l.path]) || s.defaultOwner;
        if (mode === 'changed' && !held && !pend && !(s.owners && s.owners[tp.short + '.' + l.path])) return;
        var dot = held ? h('span', { class: 'gc-dot gc-dot--bad', title: gx('تعارض', 'Conflict') }) : pend ? h('span', { class: 'gc-dot gc-dot--warn', title: gx('منتظر یونیتی', 'Waiting for Unity') }) : null;
        rows.push({ id: tp.short + '.' + l.path, cells: [
          h('div', { class: 'gc-ownf' }, dot, h('div', {}, h('div', { title: tp.short + '.' + l.path, text: pgLabel(l.field) }), h('div', { class: 'gc-muted gc-xs', text: gtx(tp.label) }))),
          pgOwnerSeg(tp.short, l.path, owner),
          h('span', { dir: 'auto', text: pgVal(pgGet(v.data, l.path)) }),
          h('span', { dir: 'auto', class: 'gc-muted', text: v.unity ? pgVal(pgGet(v.unity, l.path)) : '—' })] });
      });
    });
    holder.appendChild(rows.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('فیلد', 'Field') }, { label: gx('چه کسی عوضش کند', 'Who changes it') }, { label: gx('کنسول', 'Console') }, { label: gx('یونیتی', 'Unity') }], rows))
      : h('p', { class: 'gc-empty', text: gx('هیچ فیلدی تغییر نکرده یا مالک جدا ندارد.', 'No field is changed or has its own owner.') }));
  }
  draw();
  return h('section', { class: 'gc-sec', 'data-pg-card': 'owners' },
    h('div', { class: 'gc-sec-head gc-sec-head--tools' }, h('h3', { class: 'gc-sec-title', text: gx('فیلدها', 'Fields') }), seg),
    holder);
}

function pgOwnerSeg(short, path, owner) {
  var seg = h('div', { class: 'gc-seg gc-seg--sm', role: 'radiogroup', 'aria-label': gx('چه کسی ', 'Who changes ') + path, 'data-pg-owner': short + '.' + path });
  [['both', gx('هر دو', 'Both')], ['console', gx('کنسول', 'Console')], ['unity', gx('یونیتی', 'Unity')]].forEach(function (o) {
    var b = h('button', { type: 'button', role: 'radio', class: 'gc-seg-b' + (owner === o[0] ? ' gc-seg-b--on' : ''), 'aria-checked': owner === o[0] ? 'true' : 'false', 'data-owner': o[0], text: o[1] });
    b.addEventListener('click', function () {
      gapi('PUT', '/owners', { type: short, field: path, owner: o[0] }).then(function () {
        Array.prototype.forEach.call(seg.children, function (x) { var on = x === b; x.classList.toggle('gc-seg-b--on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
        toast('success', gx('ذخیره شد', 'Saved'));
      }).catch(function (err) { toast('error', pgCodeText(err)); });
    });
    seg.appendChild(b);
  });
  return seg;
}

var PG_SIDES = { console: ['کنسول', 'Console'], unity: ['یونیتی', 'Unity'], restore: ['بازگردانی', 'Restore'], resolve: ['حل تعارض', 'Resolve'] };

function pgHistoryView(body, filter) {
  var many = !filter.car;
  var state = { side: '', before: '', day: '' };
  var listEl = h('div', { class: 'gc-hists' });
  var more = h('button', { type: 'button', class: 'gc-link gc-more', hidden: true, text: gx('تغییرهای قدیمی‌تر', 'Older changes'), onclick: function () { load(true); } });
  var seg = h('div', { class: 'gc-seg', role: 'group', 'aria-label': gx('طرف', 'Side') });
  [['', gx('همه', 'All')], ['console', gx('کنسول', 'Console')], ['unity', gx('یونیتی', 'Unity')], ['restore', gx('بازگردانی', 'Restore')], ['resolve', gx('حل تعارض', 'Resolve')]].forEach(function (o) {
    seg.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (o[0] === '' ? ' gc-seg-b--on' : ''), 'aria-pressed': o[0] === '' ? 'true' : 'false', 'data-pg-side': o[0], text: o[1], onclick: function () {
      state.side = o[0];
      Array.prototype.forEach.call(seg.children, function (x) { var on = x.getAttribute('data-pg-side') === state.side; x.classList.toggle('gc-seg-b--on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      load(false);
    } }));
  });
  body.appendChild(h('div', { class: 'gc-panel' }, h('section', { class: 'gc-sec', 'data-pg-card': 'history' },
    h('div', { class: 'gc-sec-head gc-sec-head--tools' }, h('h3', { class: 'gc-sec-title', text: gx('تاریخچهٔ تغییرها', 'Change history') }), seg),
    listEl, more)));
  function skel() {
    clear(listEl);
    listEl.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' }, h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
      [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-hist' }, h('span', { class: 'gc-sk gc-sk-label' }), h('div', { class: 'gc-hist-main' }, h('span', { class: 'gc-sk gc-sk-h1' }), h('span', { class: 'gc-sk gc-sk-line' }))); })));
  }
  function load(append) {
    if (!append) { state.before = ''; state.day = ''; skel(); more.hidden = true; }
    gapi('GET', '/history' + qs(Object.assign({}, filter, { side: state.side, before: append ? state.before : '', limit: 50 }))).then(function (res) {
      if (!append) clear(listEl);
      if (!res.changes.length && !append) listEl.appendChild(h('p', { class: 'gc-empty', text: gx('هنوز تغییری ثبت نشده.', 'No changes yet.') }));
      res.changes.forEach(function (c) {
        var day = pgDay(c.at);
        if (day !== state.day) { state.day = day; listEl.appendChild(h('div', { class: 'gc-hist-day', text: day })); }
        listEl.appendChild(pgHistRow(c, many));
        state.before = c.id;
      });
      more.hidden = !res.more;
    }).catch(function (err) { clear(listEl); listEl.appendChild(notice('error', pgCodeText(err))); });
  }
  load(false);
}

function pgHistRow(c, many) {
  var side = PG_SIDES[c.side] ? gx(PG_SIDES[c.side][0], PG_SIDES[c.side][1]) : c.side;
  var whole = c.field === '*';
  var what = whole ? (c.action === 'created' ? gx('کارت ساخته شد', 'Card created') : c.action === 'deleted' ? gx('کارت حذف شد', 'Card deleted') : gx('کل کارت', 'Whole card')) : pgFieldLabel(c.type, c.field);
  var restore = whole && c.action === 'created' ? null : h('button', { type: 'button', class: 'gc-link gc-hist-undo', 'data-pg-restore': String(c.id), text: gx('برگرداندن', 'Restore'), onclick: function () {
    confirmBox(gx('«' + what + '» به ' + pgVal(c.old) + ' برگردد؟', 'Put "' + what + '" back to ' + pgVal(c.old) + '?'), gx('برگرداندن', 'Restore')).then(function (ok) {
      if (!ok) return;
      gapi('POST', '/history/' + c.id + '/restore').then(function () { toast('success', gx('برگشت', 'Restored')); pqMounted = null; pqSchedule(); }).catch(function (err) { toast('error', pgCodeText(err)); });
    });
  } });
  return h('div', { class: 'gc-hist', 'data-pg-change': String(c.id), 'data-pg-hist-field': c.field },
    h('span', { class: 'gc-hist-time', text: pgClock(c.at) }),
    h('div', { class: 'gc-hist-main' },
      h('div', { class: 'gc-hist-what' }, h('b', { title: c.name + (whole ? '' : '.' + c.field), text: what }), h('span', { class: 'gc-muted', text: pgCardWho(c, many) })),
      whole ? null : h('div', { class: 'gc-hist-ch' }, h('s', { class: 'gc-muted', dir: 'auto', text: pgVal(c.old) }), pgArrow(), h('span', { class: 'gc-hist-new', dir: 'auto', text: pgVal(c.new) }))),
    h('div', { class: 'gc-hist-by' }, h('span', { class: 'gc-side gc-side--' + c.side, text: side }), c.actor ? h('span', { class: 'gc-muted', dir: 'auto', text: '· ' + pgActor(c.actor) }) : null),
    restore || h('span'));
}

function pgSyncPage(root) {
  var fam = pgFam();
  var el = pgFrame(root, fam.pfx + '-sync');
  el.appendChild(gcHead(gx('همگام‌سازی ', 'Sync: ') + pgF('many').toLowerCase()));
  var body = h('div', { class: 'gc-stack' });
  el.appendChild(body);
  pgSyncSkeleton(body);
  var vehicle = ['car', 'helicopter', 'weapon'].indexOf(fam.key) >= 0;
  Promise.all([pgSchema(), vehicle ? gapi('GET', '/overview' + qs({ family: fam.key })).catch(function () { return { cars: [] }; }) : Promise.resolve({ cars: [] })]).then(function (res) {
    (res[1].cars || []).forEach(function (c) { pgCarNames[c.id] = c.persianName || c.englishName || c.id; });
    clear(body);
    pgSyncView(body, '', null, res[0]);
    pgHistoryView(body, { family: fam.key });
  }).catch(function (err) { pgFail(body, err); });
}

function gcTablePanel(title, count, tbl, key) {
  return h('div', { class: 'gc-panel gc-panel--table', 'data-pg-card': key || null },
    h('div', { class: 'gc-sec-head gc-table-head' }, h('h3', { class: 'gc-sec-title', text: title }), h('span', { class: 'gc-count', text: pgNum(count) })),
    h('div', { class: 'gc-tablewrap gc-tablewrap--flush' }, tbl));
}

function pgPartsPage(root) {
  var fam = pgFam();
  var el = pgFrame(root, fam.heli ? 'heli-parts' : 'garage-parts');
  var q = hashQuery();
  var st = { q: q.q || '', car: q.car || '', section: q.section || 'all', slot: '', level: '', tag: '', state: '', page: 1, size: 50 };
  var selected = {};
  el.appendChild(gcHead(fam.heli ? gx('قطعه‌های هلی‌کوپتر', 'Helicopter parts') : gx('قطعه‌ها', 'Parts'),
    [pgLinkBtn(gx('قطعهٔ جدید', 'New part'), fam.addPart + (st.car ? '?car=' + encodeURIComponent(st.car) : ''), { icon: 'plus', variant: 'primary', data: { 'pg-new-part': '' } })]));
  var secTabs = h('div', { class: 'gc-seg gc-seg--wrap', role: 'group', 'aria-label': gx('بخش', 'Section') });
  var filters = h('div', { class: 'gc-toolbar' });
  var bulk = h('div', { class: 'gc-bulk', hidden: true });
  var listBox = h('div', { class: 'gc-tablewrap gc-tablewrap--flush gc-parts' });
  var pagerBox = h('div', { class: 'gc-pager' });
  var total = h('span', { class: 'gc-muted gc-xs' });
  el.appendChild(h('div', { class: 'gc-row' }, secTabs));
  el.appendChild(filters);
  el.appendChild(bulk);
  el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), listBox, pagerBox));
  var overview = null;
  var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی عنوان یا شناسه', 'Search title or id'), value: st.q, 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
  var timer = null;
  search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { st.q = search.value.trim(); st.page = 1; load(); }, 250); });
  function sel(key, all, label, opts) {
    return pgSelect(st[key], [['', all]].concat(opts), function (v) { st[key] = v; st.page = 1; load(); }, { label: label, path: 'filter-' + key });
  }
  function drawBulk() {
    var ids = Object.keys(selected);
    bulk.hidden = !ids.length;
    clear(bulk);
    if (!ids.length) return;
    bulk.appendChild(h('b', { text: gx(pgNum(ids.length) + ' قطعه انتخاب شده', ids.length + ' parts selected') }));
    bulk.appendChild(h('div', { class: 'gc-actions' },
      pgBtn(gx('لغو انتخاب', 'Clear'), { onclick: function () { selected = {}; load(); } }),
      pgBtn(gx('تغییر قیمت', 'Change price'), { data: { 'pg-bulk-price': '' }, onclick: function () { pgPriceDialog(ids, function () { selected = {}; load(); }); } }),
      pgBtn(gx('به ' + pgF('many') + ' اضافه کن', 'Add to ' + pgF('many').toLowerCase()), { variant: 'primary', data: { 'pg-bulk-copy': '' }, onclick: function () { pgCopyDialog(ids, overview, function () { selected = {}; load(); }); } })));
  }
  function skel() {
    clear(listBox);
    listBox.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' }, h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
      h('div', { class: 'gc-sk-rows gc-sk-rows--table' }, [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return h('div', { class: 'gc-sk-trow' }, h('span', { class: 'gc-sk gc-sk-box' }), h('span', { class: 'gc-sk gc-sk-h1' }), h('span', { class: 'gc-sk gc-sk-line' }), h('span', { class: 'gc-sk gc-sk-line' }), h('span', { class: 'gc-sk gc-sk-pill' })); }))));
  }
  function load() {
    var params = { family: fam.key, q: st.q, car: st.car, section: st.section, slot: st.slot, level: st.level, tag: st.tag, state: st.state, page: st.page, size: st.size };
    skel();
    gapi('GET', '/parts' + qs(params)).then(function (res) {
      var f = res.facets || {};
      total.textContent = gx(pgNum(res.total) + ' قطعه', res.total + ' parts');
      clear(secTabs);
      var secs = [{ id: 'all', label: gx('همه', 'All') }].concat((res.sections || []).map(function (x) { return { id: x.key, label: gtx(x.label), count: (f.sections || {})[x.key] }; })).concat([{ id: 'other', label: gx('سایر', 'Other'), count: (f.sections || {})[''] }]);
      secs.forEach(function (x) {
        var on = st.section === x.id;
        secTabs.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (on ? ' gc-seg-b--on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-pg-tab': x.id, onclick: function () { st.section = x.id; st.slot = ''; st.page = 1; load(); } },
          x.label, x.count != null ? h('span', { class: 'gc-seg-n', text: pgNum(x.count) }) : null));
      });
      clear(filters);
      var cars = (overview && overview.cars) || [];
      filters.appendChild(search);
      filters.appendChild(h('div', { class: 'gc-toolbar-end' },
        sel('car', gx('همهٔ ' + pgF('many'), 'All ' + pgF('many').toLowerCase()), pgF('one'), cars.map(function (c) { return [c.assetId, pgName(c.persianName || c.id)]; })),
        sel('slot', gx('همهٔ اسلات‌ها', 'All slots'), gx('اسلات', 'Slot'), Object.keys(f.slots || {}).filter(Boolean).sort().map(function (k) { return [k, k + ' (' + pgNum(f.slots[k]) + ')']; })),
        sel('level', gx('همهٔ سطح‌ها', 'All levels'), gx('سطح', 'Level'), Object.keys(f.levels || {}).sort(function (a, b) { return a - b; }).map(function (k) { return [k, gx('سطح ', 'Level ') + pgNum(k)]; })),
        sel('tag', gx('همهٔ تگ‌ها', 'All tags'), gx('تگ', 'Tag'), Object.keys(f.tags || {}).sort().map(function (k) { return [k, k]; })),
        sel('state', gx('همهٔ وضعیت‌ها', 'Any state'), gx('وضعیت', 'State'), [['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['waiting', gx('منتظر مدل', 'Waiting for a model')], ['conflict', gx('تعارض', 'Conflict')], ['priced', gx('فروشی', 'Priced')], ['unpriced', gx('بی‌قیمت', 'Free')], ['fitted', gx('نصب‌شده', 'Fitted')]])));
      clear(listBox);
      var carName = {};
      cars.forEach(function (c) { carName[c.assetId] = pgName(c.persianName || c.id); });
      var all = h('input', { type: 'checkbox', 'aria-label': gx('انتخاب همه', 'Select all') });
      all.checked = res.parts.length > 0 && res.parts.every(function (p) { return selected[p.assetId]; });
      all.addEventListener('change', function () { res.parts.forEach(function (p) { if (all.checked) selected[p.assetId] = true; else delete selected[p.assetId]; }); load(); });
      var rows = res.parts.map(function (p) {
        var cb = h('input', { type: 'checkbox', checked: !!selected[p.assetId], 'aria-label': p.title, 'data-pg-pick': p.assetId });
        cb.addEventListener('change', function () { if (cb.checked) selected[p.assetId] = true; else delete selected[p.assetId]; drawBulk(); });
        return { id: p.assetId, item: p, cells: [cb,
          h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: pgFam().part + '?id=' + encodeURIComponent(p.assetId), dir: 'ltr', text: p.title }), p.prereqs.length ? h('span', { class: 'gc-muted gc-xs', dir: 'ltr', text: gx('بعد از ', 'after ') + p.prereqs.join(', ') }) : null),
          h('span', { text: p.slotTitle || p.slot || '—' }),
          pgNum(p.level),
          p.priced ? h('span', { class: 'gc-price' }, pgNum(p.price)) : h('span', { class: 'gc-muted', text: gx('بی‌قیمت', 'Free') }),
          pgParams(p.params),
          h('span', { class: 'gc-muted', text: p.cars.map(function (c) { return carName[c] || c; }).join('، ') }),
          pgPartState(p)] };
      });
      listBox.appendChild(rows.length ? table([{ label: '' }, { label: gx('قطعه', 'Part') }, { label: gx('اسلات', 'Slot') }, { label: gx('سطح', 'Level') }, { label: gx('قیمت', 'Price') }, { label: gx('افزایش', 'Boost') }, { label: pgF('one') }, { label: gx('وضعیت', 'State') }], rows)
        : h('p', { class: 'gc-empty', text: gx('قطعه‌ای با این فیلتر نیست.', 'No part matches.') }));
      var th = listBox.querySelector('thead th');
      if (th && rows.length) th.appendChild(all);
      clear(pagerBox);
      pagerBox.appendChild(pager({ page: res.page, limit: res.size, total: res.total }, function (pg) { st.page = pg; load(); }));
      drawBulk();
    }).catch(function (err) { clear(listBox); listBox.appendChild(notice('error', pgCodeText(err))); });
  }
  secTabs.appendChild(h('span', { class: 'gc-sk gc-sk-seg', 'aria-hidden': 'true' }));
  filters.appendChild(h('span', { class: 'gc-sk gc-sk-input', 'aria-hidden': 'true' }));
  filters.appendChild(h('div', { class: 'gc-toolbar-end', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(function () { return h('span', { class: 'gc-sk gc-sk-btn' }); })));
  skel();
  gapi('GET', '/overview' + qs({ family: fam.key })).then(function (ov) { overview = ov; load(); }).catch(function () { load(); });
}

function pgCopyDialog(ids, overview, done) {
  var cars = (overview && overview.cars) || [];
  var boxes = h('div', { class: 'pg-flags pg-flags--col' }, cars.map(function (c) { return h('label', { class: 'pg-flag' }, h('input', { type: 'checkbox', value: c.assetId, 'data-pg-copy-car': c.id }), h('span', { text: (c.persianName || c.id) + ' · ' }), h('span', { dir: 'ltr', class: 'pg-muted', text: c.id })); }));
  var out = h('div', { 'aria-live': 'polite' });
  pgDialog(gx('به ' + pgF('many') + ' اضافه کن', 'Add to ' + pgF('many').toLowerCase()), [
    h('p', { class: 'pg-muted pg-mb', text: gx('برای هر ' + pgF('one') + ' یک کپی با شناسهٔ تازه ساخته می‌شود و در اسلات هم‌نام آن می‌نشیند. پیش‌نیازها به قطعهٔ هم‌عنوان همان ' + pgF('one') + ' وصل می‌شوند.', 'Each ' + pgF('one').toLowerCase() + ' gets a copy with a new id in its slot of the same name. Prerequisites point at the part with the same title there.') }),
    boxes, out
  ], function (close) {
    var go = pgBtn(gx('ساختن کپی‌ها', 'Make copies'), { variant: 'primary', data: { 'pg-copy-go': '' }, onclick: function () {
      var picked = Array.prototype.map.call(boxes.querySelectorAll('input:checked'), function (i) { return i.value; });
      if (!picked.length) return;
      busy(go, true);
      var results = [];
      var chain = Promise.resolve();
      ids.forEach(function (id) { chain = chain.then(function () { return gapi('POST', '/parts/' + encodeURIComponent(id) + '/copy', { cars: picked }).then(function (r) { results = results.concat(r.result.results); }); }); });
      chain.then(function () {
        var ok = results.filter(function (r) { return r.assetId; }).length;
        var bad = results.filter(function (r) { return r.error; });
        clear(out);
        out.appendChild(notice(bad.length ? 'warning' : 'success', gx(pgNum(ok) + ' کپی ساخته شد', ok + ' copies made') + (bad.length ? gx('، ' + pgNum(bad.length) + ' ساخته نشد: ', ', ' + bad.length + ' failed: ') + bad.map(function (b) { return b.car + ' (' + pgCodeText({ code: b.error }) + ')'; }).join('، ') : '')));
        if (!bad.length) { close(); toast('success', gx(pgNum(ok) + ' کپی ساخته شد', ok + ' copies made')); }
        done();
      }).catch(function (err) { toast('error', pgCodeText(err)); }).then(function () { busy(go, false); });
    } });
    return [pgBtn(gx('بستن', 'Close'), { onclick: close }), go];
  }, 'copy');
}

function pgPriceDialog(ids, done) {
  var mode = pgSelect('set', [['set', gx('قیمت تازه', 'Set price')], ['add', gx('افزودن مقدار', 'Add amount')], ['percent', gx('درصد تغییر', 'Change by percent')]], function () {}, { label: gx('روش', 'Mode') });
  var val = 0;
  var inp = pgNumInput(0, function (n) { val = n; }, { label: gx('مقدار', 'Value') });
  pgDialog(gx('تغییر قیمت', 'Change price'), [field(gx('روش', 'Mode'), mode), field(gx('مقدار', 'Value'), inp, gx('درصد ۱۰ یعنی ۱۰٪ گران‌تر؛ ۱۰- یعنی ارزان‌تر.', '10 percent means 10% more; -10 means cheaper.'))], function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('اعمال', 'Apply'), { variant: 'primary', data: { 'pg-price-go': '' }, onclick: function () {
      gapi('POST', '/parts/bulk', { ids: ids, mode: mode.value, value: val }).then(function () { close(); toast('success', gx('قیمت‌ها عوض شد', 'Prices changed')); done(); }).catch(function (err) { toast('error', pgCodeText(err)); });
    } })];
  }, 'price');
}

function pgPartSkeleton(el) {
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, b('gc-sk-art'), h('div', { class: 'gc-hero-id' }, b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-pill'))),
      h('div', { class: 'gc-kpis' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val')); }))),
    h('div', { class: 'gc-panel' }, [0, 1].map(function () {
      return h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1, 2, 3, 4, 5].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); })));
    }))));
}

function pgPartPage(root) {
  var id = hashQuery().id || '';
  var fam = pgFam();
  var el = pgFrame(root, fam.heli ? 'heli-part' : 'garage-part');
  pgPartSkeleton(el);
  Promise.all([gapi('GET', '/entries/' + encodeURIComponent(id)), pgSchema(), pgRefs(), gapi('GET', '/overview' + qs({ family: fam.key }))]).then(function (res) {
    var data = res[0], schema = res[1], refs = res[2], ov = res[3];
    var e = data.entry, p = data.part || {};
    clear(el);
    var tp = schema.byType[e.type];
    if (!tp) { el.appendChild(notice('error', e.type)); return; }
    var ed = pgEditor(e, tp, { onchange: function () { bar.refresh(); } });
    var bar = pgSaveBar(function () { return [ed]; }, function () { pqMounted = null; pqSchedule(); });
    var carName = {};
    ov.cars.forEach(function (c) { carName[c.assetId] = pgName(c.persianName || c.id); pgCarNames[c.id] = c.persianName || c.id; });
    var name = p.title || e.name;
    var status = e.waitingUnity ? h('span', { class: 'gc-status gc-status--info' }, h('span', { class: 'gc-dot' }), gx('منتظر مدل در یونیتی؛ تا آن موقع در بازی دیده نمی‌شود', 'Waiting for the Unity model; not in the game until then'))
      : e.hold.length ? h('span', { class: 'gc-status gc-status--bad' }, h('span', { class: 'gc-dot' }), gx('تعارض با یونیتی', 'Conflict with Unity'))
      : e.pending.length ? h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx(pgNum(e.pending.length) + ' تغییر هنوز به یونیتی نرسیده', e.pending.length + ' changes not in Unity yet'))
      : h('span', { class: 'gc-status gc-status--ok' }, h('span', { class: 'gc-dot' }), gx('همگام با یونیتی', 'In sync with Unity'));
    var del = pgBtn('', { icon: 'trash', class: 'pg-icbtn gc-del', title: gx('حذف قطعه', 'Delete part'), data: { 'pg-delete-part': '' }, onclick: function () {
      confirmBox(gx('«' + name + '» حذف شود؟ از اسلات‌ها بیرون می‌رود و یونیتی در pull بعدی حذفش می‌کند.', 'Delete "' + name + '"? It leaves its slots and Unity deletes it on the next pull.'), gx('حذف', 'Delete')).then(function (ok) {
        if (!ok) return;
        gapi('DELETE', '/entries/' + encodeURIComponent(e.assetId)).then(function () { toast('success', gx('حذف شد', 'Deleted')); location.hash = pgFam().parts; }).catch(function (err) { toast('error', pgCodeText(err)); });
      });
    } });
    var used = data.usedIn || [];
    el.appendChild(h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('part'),
        h('div', { class: 'gc-hero-id' },
          h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', dir: 'auto', text: name })),
          h('span', { class: 'gc-mono', dir: 'ltr', text: (e.folder ? e.folder + '/' : '') + e.name + '.asset' }),
          status),
        h('div', { class: 'gc-actions' },
          pgBtn(gx('به ' + pgF('many') + ' اضافه کن', 'Add to ' + pgF('many').toLowerCase()), { icon: 'link', data: { 'pg-copy': '' }, onclick: function () { pgCopyDialog([e.assetId], ov, function () { pqMounted = null; pqSchedule(); }); } }),
          del)),
      h('div', { class: 'gc-kpis' },
        pgKpi(gx('سطح', 'Level'), pgNum(p.level || 1)),
        pgKpi(gx('قیمت', 'Price'), p.priced ? h('span', {}, pgNum(p.price), h('small', { text: gx(' سکه', ' coins') })) : gx('بی‌قیمت', 'Free')),
        pgKpi(gx('افزایش', 'Boost'), pgParams(p.params)),
        pgKpi(gx('روی ' + pgF('many'), 'On ' + pgF('many').toLowerCase()), pgNum(used.length), p.prereqs && p.prereqs.length ? gx('بعد از ', 'After ') + p.prereqs.join('، ') : null))));
    var groups = [{ label: '', secs: pgSections(ed, refs, {}) }];
    var panel = pgPanel(groups);
    panel.appendChild(h('section', { class: 'gc-sec', 'data-pg-card': 'used-in' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('روی این ' + pgF('many'), 'On these ' + pgF('many').toLowerCase()) })),
      used.length ? h('div', { class: 'gc-links' }, used.map(function (u) {
        return h('a', { class: 'gc-linkrow', href: pgFam().item + '?id=' + encodeURIComponent((u.cars || [])[0] || '') + '&tab=slots&slot=' + encodeURIComponent(u.assetId) },
          h('b', { text: (u.cars || []).map(function (c) { return carName[c] || c; }).join('، ') || '—' }), h('span', { class: 'gc-muted', text: u.title || u.name }));
      })) : h('p', { class: 'gc-empty', text: gx('در هیچ اسلاتی نیست.', 'Not in any slot.') }),
      (data.sameInOtherCars || []).length ? h('p', { class: 'gc-muted gc-xs', text: gx('هم‌عنوانش در ' + pgNum(data.sameInOtherCars.length) + ' ' + pgF('one') + ' دیگر هم هست.', 'The same title is on ' + data.sameInOtherCars.length + ' other ' + pgF('many').toLowerCase() + '.') }) : null));
    panel.appendChild(h('section', { class: 'gc-sec', 'data-pg-card': 'card-info' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('این کارت', 'This card') })),
      h('dl', { class: 'pg-dl gc-dl' },
        h('dt', { text: gx('نسخه', 'Version') }), h('dd', { text: pgNum(e.version) }),
        h('dt', { text: gx('آخرین ارسال یونیتی', 'Last Unity push') }), h('dd', { text: pgTime(e.unityAt) }),
        h('dt', { text: gx('آخرین تغییر', 'Last change') }), h('dd', { text: pgTime(e.updatedAt) + (e.updatedBy ? '، ' + pgActor(e.updatedBy) : '') }),
        h('dt', { text: gx('شناسهٔ یونیتی', 'Unity GUID') }), h('dd', { dir: 'ltr', class: 'gc-mono', text: e.sourceGuid || '—' }))));
    el.appendChild(panel);
    pgHistoryView(el, { asset: e.assetId });
    el.appendChild(bar);
    bar.refresh();
  }).catch(function (err) { pgFail(el, err); });
}

function gcField(label, control, hint, wide) {
  return h('div', { class: 'gc-f' + (wide ? ' gc-f--wide' : '') }, h('div', { class: 'gc-f-top' }, h('span', { class: 'gc-f-label', text: label })), control, hint ? h('span', { class: 'gc-f-hint', text: hint }) : null);
}

function gcSteps(steps, cur) {
  return h('ol', { class: 'gc-steps' }, steps.map(function (s, i) {
    return h('li', { class: 'gc-step' + (i === cur ? ' gc-step--on' : i < cur ? ' gc-step--done' : ''), 'aria-current': i === cur ? 'step' : null }, h('span', { class: 'gc-step-n', text: pgNum(i + 1) }), h('span', { class: 'gc-step-t', text: s }));
  }));
}

function gcNote(text) { return h('p', { class: 'gc-status gc-status--info gc-note' }, h('span', { class: 'gc-dot' }), text); }

function gcFormSkeleton(el) {
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' }, h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-head-row' }, b('gc-sk-h1'), b('gc-sk-btn')), h('div', { class: 'gc-row' }, [0, 1, 2, 3, 4].map(function () { return b('gc-sk-tab'); })),
    h('div', { class: 'gc-panel gc-wizard gc-sk-pad' }, h('div', { class: 'gc-grid' }, [0, 1, 2, 3, 4].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); }).concat([h('div', { class: 'gc-f gc-f--wide' }, b('gc-sk-label'), b('gc-sk-area'))]))),
    h('div', { class: 'gc-row' }, b('gc-sk-btn'), b('gc-sk-btn'))));
}

function pgNewCarPage(root) {
  var el = pgFrame(root, 'garage-new-car');
  var q = hashQuery();
  gcFormSkeleton(el);
  Promise.all([gapi('GET', '/overview'), pgSchema(), gapi('GET', '/settings')]).then(function (res) {
    var ov = res[0], schema = res[1], cfg = res[2].settings;
    var tplId = q.template || (ov.cars.filter(function (c) { return c.assetId === cfg.templateCar; })[0] || ov.cars[0] || {}).assetId || '';
    var state = { step: 0, id: '', card: {}, settings: {}, performance: {}, consumption: {}, service: {}, slots: null, template: tplId, tpl: null };
    function loadTpl() {
      if (!state.template) return Promise.resolve(null);
      return gapi('GET', '/cars/' + encodeURIComponent(state.template)).then(function (c) { state.tpl = c; state.slots = c.slots.map(function (s) { return { from: s.assetId, on: true, title: s.title || s.name, name: (s.group ? s.group + '_' : '') + s.name }; }); return c; });
    }
    loadTpl().then(draw).catch(function (err) { pgFail(el, err); });
    function stepVal(kind, key) { var x = state[kind]; if (key in x) return x[key]; var t = state.tpl && state.tpl[kind]; return t ? pgGet(t.data, key) : undefined; }
    function inputFor(kind, key, f) {
      var fake = { value: function () { return stepVal(kind, key); }, change: function (_, v) { state[kind][key] = v; }, tp: schema.byShort[{ card: 'VehicleCard', settings: 'VehicleSettings', performance: 'VehiclePerformance', consumption: 'VehicleConsumptionConfig', service: 'VehicleServiceCard' }[kind]] };
      var fl = f || fake.tp.fields.filter(function (x) { return x.name === key; })[0];
      if (!fl) return null;
      return h('div', { class: 'gc-f' + (fl.type === 'curve' || fl.type === 'list' || fl.type === 'text' ? ' gc-f--wide' : '') }, h('div', { class: 'gc-f-top' }, h('span', { class: 'gc-f-label', title: fl.name, text: pgLabel(fl) })), pgControl(fake, key, fl, pgRefsCache || {}, false));
    }
    function draw() {
      clear(el);
      el.appendChild(gcHead(gx('ماشین جدید', 'New car'), [pgLinkBtn(gx('انصراف', 'Cancel'), '#/pp/garage')]));
      var steps = [gx('پایه', 'Basics'), gx('عملکرد، مصرف و سرویس', 'Performance, use, service'), gx('اسلات‌ها', 'Slots'), gx('فروش', 'Sale'), gx('بازبینی', 'Review')];
      el.appendChild(gcSteps(steps, state.step));
      var body = h('div', { class: 'gc-panel gc-wizard', 'data-pg-step': String(state.step) });
      el.appendChild(body);
      var err = h('div', { 'aria-live': 'assertive' });
      if (state.step === 0) {
        var idIn = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: state.id, placeholder: 'Zamiad', 'data-pg-new-id': '' });
        idIn.addEventListener('input', function () { state.id = idIn.value.trim(); });
        var tplSel = pgSelect(state.template, ov.cars.map(function (c) { return [c.assetId, pgName(c.persianName || c.id)]; }), function (v) { state.template = v; loadTpl().then(draw); }, { label: gx('ماشین الگو', 'Template car') });
        body.appendChild(h('div', { class: 'gc-grid' },
          gcField(gx('شناسه', 'Id'), idIn, gx('حروف لاتین و عدد؛ بعداً عوض نمی‌شود.', 'Latin letters and digits; cannot change later.')),
          gcField(gx('ماشین الگو', 'Template car'), tplSel, gx('بقیهٔ کارت‌ها از این ماشین کپی می‌شوند.', 'Other cards are copied from this car.')),
          inputFor('card', 'EnglishName'), inputFor('card', 'Persianname'), inputFor('settings', '<CarClassType>k__BackingField'), inputFor('card', 'Description')));
      } else if (state.step === 1) {
        body.appendChild(h('h3', { class: 'gc-wiz-h', text: gx('عملکرد', 'Performance') }));
        body.appendChild(h('div', { class: 'gc-grid' }, ['maxSpeedKmh', 'nitroMaxSpeed', 'nitroDuration', 'engineMaxTorque', 'offroadPerformance', 'mass'].map(function (k) { return inputFor('performance', k); })));
        body.appendChild(h('h3', { class: 'gc-wiz-h', text: gx('مصرف', 'Consumption') }));
        body.appendChild(h('div', { class: 'gc-grid' }, ['fuelRangeKm', 'tireLifeKm', 'oilLifeKm', 'brakeLifeKm', 'carWashLifeKm', 'offroadMultiplier'].map(function (k) { return inputFor('consumption', k); })));
        body.appendChild(h('h3', { class: 'gc-wiz-h', text: gx('سرویس', 'Service') }));
        body.appendChild(h('div', { class: 'gc-grid' }, ['garageMultiplier', 'repairConfigured'].map(function (k) { return inputFor('service', k); })));
        body.appendChild(h('p', { class: 'gc-f-hint', text: gx('بقیهٔ فیلدها از الگو کپی می‌شوند.', 'Other fields are copied from the template.') }));
      } else if (state.step === 2) {
        var list = h('div', { class: 'gc-checks' }, (state.slots || []).map(function (s) {
          var cb = h('input', { type: 'checkbox', checked: s.on, 'data-pg-slot-copy': s.name });
          cb.addEventListener('change', function () { s.on = cb.checked; });
          return h('label', { class: 'gc-checkrow' }, cb, h('span', { class: 'gc-strong', text: s.title }), h('span', { dir: 'ltr', class: 'gc-mono', text: s.name }));
        }));
        body.appendChild(h('p', { class: 'gc-f-hint', text: gx('اسلات‌های انتخاب‌شده خالی ساخته می‌شوند.', 'Picked slots are made empty.') }));
        body.appendChild(list);
      } else if (state.step === 3) {
        body.appendChild(h('div', { class: 'gc-grid' }, ['coin', 'unlockGem', 'unlockLevel'].map(function (k) { return inputFor('card', k); })));
        body.appendChild(gcNote(gx('ماشین تازه تا رسیدن مدلش از یونیتی پنهان می‌ماند.', 'The new car stays hidden until Unity sends its model.')));
      } else {
        var rows = [[gx('شناسه', 'Id'), state.id], [gx('الگو', 'Template'), state.template], [gx('نام فارسی', 'Persian name'), stepVal('card', 'Persianname')], [gx('کلاس', 'Class'), pgClass(stepVal('settings', '<CarClassType>k__BackingField'))],
          [gx('سرعت', 'Speed'), pgVal(stepVal('performance', 'maxSpeedKmh'))], [gx('قیمت', 'Price'), pgVal(stepVal('card', 'coin'))], [gx('سطح', 'Level'), pgVal(stepVal('card', 'unlockLevel'))],
          [gx('اسلات‌ها', 'Slots'), pgNum((state.slots || []).filter(function (s) { return s.on; }).length)]];
        body.appendChild(h('dl', { class: 'pg-dl gc-dl' }, rows.map(function (r) { return [h('dt', { text: r[0] }), h('dd', { dir: 'auto', text: r[1] == null ? '' : String(r[1]) })]; })));
      }
      body.appendChild(err);
      var back = pgBtn(gx('قبلی', 'Back'), { disabled: state.step === 0, onclick: function () { state.step--; draw(); } });
      var next = state.step < 4 ? pgBtn(gx('بعدی', 'Next'), { variant: 'primary', data: { 'pg-next': '' }, onclick: function () {
        if (state.step === 0 && !/^[A-Za-z0-9_.:-]{1,128}$/.test(state.id)) { clear(err); err.appendChild(notice('error', gx('شناسه را درست بنویسید.', 'Enter a valid id.'))); return; }
        state.step++; draw();
      } }) : pgBtn(gx('ساختن ماشین', 'Create car'), { variant: 'primary', data: { 'pg-create-car': '' }, onclick: function () {
        busy(next, true);
        var body2 = { id: state.id, template: state.template, card: state.card, settings: state.settings, performance: state.performance, consumption: state.consumption, service: state.service,
          slots: (state.slots || []).filter(function (s) { return s.on; }).map(function (s) { return { from: s.from, name: s.name }; }) };
        gapi('POST', '/cars', body2).then(function (r) {
          toast('success', gx('ماشین ساخته شد', 'Car created'));
          pgInvalidate();
          location.hash = '#/pp/garage-car?id=' + encodeURIComponent(r.result.car);
        }).catch(function (e2) { busy(next, false); clear(err); err.appendChild(notice('error', pgCodeText(e2))); });
      } });
      el.appendChild(h('div', { class: 'gc-wizard-foot' }, back, next));
    }
  }).catch(function (err) { pgFail(el, err); });
}

function pgNewHeliPage(root) {
  var fam = PG_FAMS.helicopter;
  var el = pgFrame(root, 'heli-new');
  var q = hashQuery();
  gcFormSkeleton(el);
  Promise.all([gapi('GET', '/overview' + qs({ family: fam.key })), pgSchema(), gapi('GET', '/settings')]).then(function (res) {
    var ov = res[0], schema = res[1], cfg = res[2].settings;
    var want = (cfg.helicopter || {}).template || '';
    var tplId = q.template || (ov.cars.filter(function (c) { return c.assetId === want || c.id === want; })[0] || ov.cars[0] || {}).assetId || '';
    var state = { step: 0, id: '', card: {}, settings: {}, performance: {}, slots: null, template: tplId, tpl: null };
    var shorts = { card: 'HelicopterCard', settings: 'HelicopterSettings', performance: 'HelicopterPerformance' };
    function loadTpl() {
      if (!state.template) return Promise.resolve(null);
      return gapi('GET', fam.api + '/' + encodeURIComponent(state.template)).then(function (c) { state.tpl = c; state.slots = c.slots.map(function (s) { return { from: s.assetId, on: true, title: s.title || s.name, name: (s.group ? s.group + '_' : '') + s.name }; }); return c; });
    }
    loadTpl().then(draw).catch(function (err) { pgFail(el, err); });
    function stepVal(kind, key) { var x = state[kind]; if (key in x) return x[key]; var t = state.tpl && state.tpl[kind]; return t ? pgGet(t.data, key) : undefined; }
    function inputFor(kind, key) {
      var fake = { value: function () { return stepVal(kind, key); }, change: function (_, v) { state[kind][key] = v; }, tp: schema.byShort[shorts[kind]] };
      var fl = fake.tp.fields.filter(function (x) { return x.name === key; })[0];
      if (!fl) return null;
      return h('div', { class: 'gc-f' + (fl.type === 'curve' || fl.type === 'list' || fl.type === 'text' ? ' gc-f--wide' : '') }, h('div', { class: 'gc-f-top' }, h('span', { class: 'gc-f-label', title: fl.name, text: pgLabel(fl) })), pgControl(fake, key, fl, pgRefsCache || {}, false));
    }
    function draw() {
      clear(el);
      el.appendChild(gcHead(gx('هلی‌کوپتر جدید', 'New helicopter'), [pgLinkBtn(gx('انصراف', 'Cancel'), fam.list)]));
      var steps = [gx('پایه', 'Basics'), gx('عملکرد', 'Performance'), gx('اسلات‌ها', 'Slots'), gx('فروش', 'Sale'), gx('بازبینی', 'Review')];
      el.appendChild(gcSteps(steps, state.step));
      var body = h('div', { class: 'gc-panel gc-wizard', 'data-pg-step': String(state.step) });
      el.appendChild(body);
      var err = h('div', { 'aria-live': 'assertive' });
      if (state.step === 0) {
        var idIn = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: state.id, placeholder: 'Bell-407', 'data-pg-new-id': '' });
        idIn.addEventListener('input', function () { state.id = idIn.value.trim(); });
        var tplSel = pgSelect(state.template, ov.cars.map(function (c) { return [c.assetId, pgName(c.persianName || c.id)]; }), function (v) { state.template = v; loadTpl().then(draw); }, { label: gx('هلی‌کوپتر الگو', 'Template helicopter') });
        body.appendChild(h('div', { class: 'gc-grid' },
          gcField(gx('شناسه', 'Id'), idIn, gx('حروف لاتین و عدد؛ بعداً عوض نمی‌شود.', 'Latin letters and digits; cannot change later.')),
          gcField(gx('هلی‌کوپتر الگو', 'Template helicopter'), tplSel, gx('بقیهٔ کارت‌ها از این هلی‌کوپتر کپی می‌شوند.', 'Other cards are copied from this helicopter.')),
          inputFor('card', 'englishName'), inputFor('card', 'persianName'), inputFor('settings', 'helicopterName'), inputFor('card', 'description')));
      } else if (state.step === 1) {
        body.appendChild(h('div', { class: 'gc-grid' }, ['forwardSpeedKmh', 'backwardSpeedKmh', 'sideSpeedKmh', 'acceleration', 'maneuverScale', 'maxHealth', 'bodyPowerPercent', 'antiBulletPercent'].map(function (k) { return inputFor('performance', k); })));
        body.appendChild(h('p', { class: 'gc-f-hint', text: gx('بقیهٔ فیلدها از الگو کپی می‌شوند.', 'Other fields are copied from the template.') }));
      } else if (state.step === 2) {
        var list = h('div', { class: 'gc-checks' }, (state.slots || []).map(function (s) {
          var cb = h('input', { type: 'checkbox', checked: s.on, 'data-pg-slot-copy': s.name });
          cb.addEventListener('change', function () { s.on = cb.checked; });
          return h('label', { class: 'gc-checkrow' }, cb, h('span', { class: 'gc-strong', text: s.title }), h('span', { dir: 'ltr', class: 'gc-mono', text: s.name }));
        }));
        body.appendChild(h('p', { class: 'gc-f-hint', text: gx('اسلات‌های انتخاب‌شده خالی ساخته می‌شوند.', 'Picked slots are made empty.') }));
        body.appendChild(list);
      } else if (state.step === 3) {
        body.appendChild(h('div', { class: 'gc-grid' }, ['coin', 'unlockGem', 'unlockLevel'].map(function (k) { return inputFor('card', k); })));
        body.appendChild(gcNote(gx('هلی‌کوپتر تازه تا رسیدن مدلش از یونیتی خاموش می‌ماند.', 'The new helicopter stays off until Unity sends its model.')));
      } else {
        var rows = [[gx('شناسه', 'Id'), state.id], [gx('الگو', 'Template'), (state.tpl && state.tpl.summary.id) || state.template], [gx('نام فارسی', 'Persian name'), stepVal('card', 'persianName')],
          [gx('سرعت', 'Speed'), pgVal(stepVal('performance', 'forwardSpeedKmh'))], [gx('سلامت', 'Health'), pgVal(stepVal('performance', 'maxHealth'))], [gx('قیمت', 'Price'), pgVal(stepVal('card', 'coin'))], [gx('سطح', 'Level'), pgVal(stepVal('card', 'unlockLevel'))],
          [gx('اسلات‌ها', 'Slots'), pgNum((state.slots || []).filter(function (s) { return s.on; }).length)]];
        body.appendChild(h('dl', { class: 'pg-dl gc-dl' }, rows.map(function (r) { return [h('dt', { text: r[0] }), h('dd', { dir: 'auto', text: r[1] == null ? '' : String(r[1]) })]; })));
      }
      body.appendChild(err);
      var back = pgBtn(gx('قبلی', 'Back'), { disabled: state.step === 0, onclick: function () { state.step--; draw(); } });
      var next = state.step < 4 ? pgBtn(gx('بعدی', 'Next'), { variant: 'primary', data: { 'pg-next': '' }, onclick: function () {
        if (state.step === 0 && !/^[A-Za-z0-9_.:-]{1,128}$/.test(state.id)) { clear(err); err.appendChild(notice('error', gx('شناسه را درست بنویسید.', 'Enter a valid id.'))); return; }
        state.step++; draw();
      } }) : pgBtn(gx('ساختن هلی‌کوپتر', 'Create helicopter'), { variant: 'primary', data: { 'pg-create-car': '' }, onclick: function () {
        busy(next, true);
        var body2 = { id: state.id, template: state.template, card: state.card, settings: state.settings, performance: state.performance,
          slots: (state.slots || []).filter(function (s) { return s.on; }).map(function (s) { return { from: s.from, name: s.name }; }) };
        gapi('POST', fam.api, body2).then(function (r) {
          toast('success', gx('هلی‌کوپتر ساخته شد', 'Helicopter created'));
          pgInvalidate();
          pgSearchCars = null;
          location.hash = fam.item + '?id=' + encodeURIComponent(r.result.car);
        }).catch(function (e2) { busy(next, false); clear(err); err.appendChild(notice('error', pgCodeText(e2))); });
      } });
      el.appendChild(h('div', { class: 'gc-wizard-foot' }, back, next));
    }
  }).catch(function (err) { pgFail(el, err); });
}

function pgNewWeaponPage(root) {
  var fam = PG_FAMS.weapon;
  var el = pgFrame(root, 'weapon-new');
  var q = hashQuery();
  gcFormSkeleton(el);
  Promise.all([gapi('GET', '/overview' + qs({ family: fam.key })), pgSchema(), gapi('GET', '/settings')]).then(function (res) {
    var ov = res[0], schema = res[1], cfg = res[2].settings;
    var want = (cfg.weapon || {}).template || '';
    var withCfg = ov.cars.filter(function (c) { return c.weapon; });
    var tplId = q.template || (withCfg.filter(function (c) { return c.assetId === want || c.id === want; })[0] || withCfg[0] || ov.cars[0] || {}).assetId || '';
    var state = { step: 0, id: '', card: {}, settings: {}, template: tplId, tpl: null };
    var shorts = { card: 'GunCard', settings: 'GunConfig' };
    var NAME_EN = '<GunNameEn>k__BackingField', NAME_FA = '<GunNameFa>k__BackingField';
    function loadTpl() {
      if (!state.template) return Promise.resolve(null);
      return gapi('GET', fam.api + '/' + encodeURIComponent(state.template)).then(function (c) { state.tpl = c; return c; });
    }
    loadTpl().then(draw).catch(function (err) { pgFail(el, err); });
    function stepVal(kind, key) { var x = state[kind]; if (key in x) return x[key]; var t = state.tpl && state.tpl[kind]; return t ? pgGet(t.data, key) : undefined; }
    function inputFor(kind, key) {
      var fake = { value: function () { return stepVal(kind, key); }, change: function (_, v) { state[kind][key] = v; }, tp: schema.byShort[shorts[kind]] };
      var fl = fake.tp.fields.filter(function (x) { return x.name === key; })[0];
      if (!fl) return null;
      return h('div', { class: 'gc-f' + (fl.type === 'text' ? ' gc-f--wide' : '') }, h('div', { class: 'gc-f-top' }, h('span', { class: 'gc-f-label', title: fl.name, text: pgLabel(fl) })), pgControl(fake, key, fl, pgRefsCache || {}, false));
    }
    function draw() {
      clear(el);
      el.appendChild(gcHead(gx('سلاح جدید', 'New weapon'), [pgLinkBtn(gx('انصراف', 'Cancel'), fam.list)]));
      var steps = [gx('پایه', 'Basics'), gx('فروش', 'Sale'), gx('بازبینی', 'Review')];
      el.appendChild(gcSteps(steps, state.step));
      var body = h('div', { class: 'gc-panel gc-wizard', 'data-pg-step': String(state.step) });
      el.appendChild(body);
      var err = h('div', { 'aria-live': 'assertive' });
      if (state.step === 0) {
        var idIn = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: state.id, placeholder: 'gun-handgun-glock', 'data-pg-new-id': '' });
        idIn.addEventListener('input', function () { state.id = idIn.value.trim(); });
        var tplSel = pgSelect(state.template, ov.cars.map(function (c) { return [c.assetId, pgName(c.persianName || c.id) + (c.weapon ? '' : gx(' (بدون تنظیم)', ' (no config)'))]; }), function (v) { state.template = v; loadTpl().then(draw); }, { label: gx('سلاح الگو', 'Template weapon') });
        body.appendChild(h('div', { class: 'gc-grid' },
          gcField(gx('شناسه', 'Id'), idIn, gx('حروف لاتین، عدد و خط تیره؛ بعداً عوض نمی‌شود.', 'Latin letters, digits and dashes; cannot change later.')),
          gcField(gx('سلاح الگو', 'Template weapon'), tplSel, gx('تنظیم و پله‌های ارتقا از این سلاح کپی می‌شوند.', 'Config and upgrade steps are copied from this weapon.')),
          inputFor('card', 'englishName'), inputFor('card', 'persianName'), inputFor('settings', 'gunClass'), inputFor('card', 'description')));
      } else if (state.step === 1) {
        body.appendChild(h('div', { class: 'gc-grid' }, ['priceCoin', 'unlockGemPrice', 'requiredLevel'].map(function (k) { return inputFor('card', k); })));
        body.appendChild(gcNote(gx('پله‌های ارتقا از الگو کپی می‌شوند؛ بعد از ساختن در زبانهٔ «ارتقا» عوضشان کنید.', 'Upgrade steps are copied from the template; change them in the Upgrades tab after creating.')));
      } else {
        var w = state.tpl && state.tpl.summary && state.tpl.summary.weapon;
        var rows = [[gx('شناسه', 'Id'), state.id], [gx('الگو', 'Template'), (state.tpl && state.tpl.summary.id) || state.template], [gx('نام فارسی', 'Persian name'), stepVal('card', 'persianName')],
          [gx('نوع', 'Class'), pgGunClass(stepVal('settings', 'gunClass'))], [gx('قیمت', 'Price'), pgVal(stepVal('card', 'priceCoin'))], [gx('سطح', 'Level'), pgVal(stepVal('card', 'requiredLevel'))],
          [gx('پله‌های ارتقا', 'Upgrade steps'), pgNum(pgGunLevels(w))]];
        body.appendChild(h('dl', { class: 'pg-dl gc-dl' }, rows.map(function (r) { return [h('dt', { text: r[0] }), h('dd', { dir: 'auto', text: r[1] == null ? '' : String(r[1]) })]; })));
        body.appendChild(gcNote(gx('سلاح تازه تا رسیدن ظاهرش از یونیتی خاموش می‌ماند.', 'The new weapon stays off until Unity sends its visual.')));
      }
      body.appendChild(err);
      var back = pgBtn(gx('قبلی', 'Back'), { disabled: state.step === 0, onclick: function () { state.step--; draw(); } });
      var next = state.step < 2 ? pgBtn(gx('بعدی', 'Next'), { variant: 'primary', data: { 'pg-next': '' }, onclick: function () {
        if (state.step === 0 && !/^[A-Za-z0-9_.:-]{1,128}$/.test(state.id)) { clear(err); err.appendChild(notice('error', gx('شناسه را درست بنویسید.', 'Enter a valid id.'))); return; }
        state.step++; draw();
      } }) : pgBtn(gx('ساختن سلاح', 'Create weapon'), { variant: 'primary', data: { 'pg-create-car': '' }, onclick: function () {
        busy(next, true);
        var set = Object.assign({}, state.settings);
        if ('englishName' in state.card && !(NAME_EN in set)) set[NAME_EN] = state.card.englishName;
        if ('persianName' in state.card && !(NAME_FA in set)) set[NAME_FA] = state.card.persianName;
        gapi('POST', fam.api, { id: state.id, template: state.template, card: state.card, settings: set }).then(function (r) {
          toast('success', gx('سلاح ساخته شد', 'Weapon created'));
          pgInvalidate();
          pgSearchGuns = null;
          location.hash = fam.item + '?id=' + encodeURIComponent(r.result.car);
        }).catch(function (e2) { busy(next, false); clear(err); err.appendChild(notice('error', pgCodeText(e2))); });
      } });
      el.appendChild(h('div', { class: 'gc-wizard-foot' }, back, next));
    }
  }).catch(function (err) { pgFail(el, err); });
}

function pgNewPartPage(root) {
  var fam = pgFam();
  var el = pgFrame(root, fam.heli ? 'heli-new-part' : 'garage-new-part');
  var q = hashQuery();
  gcFormSkeleton(el);
  Promise.all([gapi('GET', '/overview' + qs({ family: fam.key })), pgSchema(), pgRefs()]).then(function (res) {
    var ov = res[0], refs = res[2];
    var st = { car: q.car || (ov.cars[0] || {}).assetId || '', slot: q.slot || '', title: '', key: '', price: 0, currency: '', params: [], fit: false, car$: null };
    var curOpts = ((refs.refs && refs.refs.CurrencyCard) || []).map(function (c) { var n = c.key || c.name; return [c.assetId, /coin/i.test(n) ? gx('سکه', 'Coin') : /gem/i.test(n) ? gx('جم', 'Gem') : n, n]; });
    st.currency = (curOpts.filter(function (c) { return /coin/i.test(c[2]); })[0] || curOpts[0] || [''])[0];
    var paramOpts = ((refs.refs && refs.refs.AssetParameterKeyCard) || []).map(function (c) { return [c.assetId, c.key || c.name]; });
    function loadCar() { return st.car ? gapi('GET', fam.api + '/' + encodeURIComponent(st.car)).then(function (c) { st.car$ = c; if (!c.slots.some(function (s) { return s.assetId === st.slot; })) st.slot = (c.slots[0] || {}).assetId || ''; }) : Promise.resolve(); }
    loadCar().then(draw).catch(function (err) { pgFail(el, err); });
    function draw() {
      clear(el);
      el.appendChild(gcHead(gx('قطعهٔ جدید', 'New part')));
      var carSel = pgSelect(st.car, ov.cars.map(function (c) { return [c.assetId, pgName(c.persianName || c.id)]; }), function (v) { st.car = v; loadCar().then(draw); }, { label: pgF('one'), path: 'new-part-car' });
      var slots = (st.car$ && st.car$.slots) || [];
      var slotSel = pgSelect(st.slot, slots.map(function (s) { return [s.assetId, (s.title || s.name) + ' (' + pgNum(s.items.length) + ')']; }), function (v) { st.slot = v; draw(); }, { label: gx('اسلات', 'Slot'), path: 'new-part-slot' });
      var slot = slots.filter(function (s) { return s.assetId === st.slot; })[0];
      var nextLvl = slot ? slot.parts.reduce(function (m, p) { return Math.max(m, p.level); }, 0) + 1 : 1;
      if (!st.title && slot) st.title = slot.name + '-Lvl:' + nextLvl;
      var title = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: st.title, 'data-pg-new-title': '' });
      title.addEventListener('input', function () { st.title = title.value; });
      var key = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: st.key });
      key.addEventListener('input', function () { st.key = key.value; });
      var price = pgNumInput(st.price, function (n) { st.price = n; }, { int: true, label: gx('قیمت', 'Price'), path: 'new-part-price' });
      var cur = pgSelect(st.currency, curOpts, function (v) { st.currency = v; }, { label: gx('ارز', 'Currency') });
      var paramsBox = h('div', { class: 'gc-params' });
      function drawParams() {
        clear(paramsBox);
        st.params.forEach(function (pr, i) {
          paramsBox.appendChild(h('div', { class: 'gc-param-row' },
            pgSelect(pr.parameter, [['', '—']].concat(paramOpts), function (v) { pr.parameter = v; }, { label: gx('پارامتر', 'Parameter') }),
            pgNumInput(pr.value, function (n) { pr.value = n; }, { label: gx('مقدار', 'Value') }),
            pgBtn('', { icon: 'trash', class: 'pg-icbtn gc-del', title: gx('حذف', 'Remove'), onclick: function () { st.params.splice(i, 1); drawParams(); } })));
        });
        paramsBox.appendChild(h('button', { type: 'button', class: 'gc-link gc-addline', text: gx('+ پارامتر', '+ Parameter'), onclick: function () { st.params.push({ parameter: '', value: 0 }); drawParams(); } }));
      }
      drawParams();
      var fit = h('input', { type: 'checkbox', checked: st.fit });
      fit.addEventListener('change', function () { st.fit = fit.checked; });
      var err = h('div', { 'aria-live': 'assertive' });
      el.appendChild(h('div', { class: 'gc-panel gc-wizard' },
        h('div', { class: 'gc-grid' },
          gcField(pgF('one'), carSel), gcField(gx('اسلات', 'Slot'), slotSel, null),
          gcField(gx('عنوان', 'Title'), title, gx('سطح از آخر عنوان خوانده می‌شود.', 'The level is read from the end of the title.')),
          gcField(gx('کلید', 'Key'), key),
          gcField(gx('قیمت', 'Price'), price, gx('صفر یعنی بی‌قیمت.', 'Zero means free.')), gcField(gx('ارز', 'Currency'), cur)),
        h('h3', { class: 'gc-wiz-h', text: gx('افزایش آمار', 'Stat boosts') }), paramsBox,
        h('label', { class: 'gc-check' }, fit, h('span', { text: gx('روی ' + pgF('one') + ' نصب شود', 'Fit it on the ' + pgF('one').toLowerCase()) })),
        err));
      var create = pgBtn(gx('ساختن قطعه', 'Create part'), { variant: 'primary', data: { 'pg-create-part': '' }, onclick: function () {
        if (!st.slot) { clear(err); err.appendChild(notice('error', gx('یک اسلات انتخاب کنید.', 'Pick a slot.'))); return; }
        busy(create, true);
        var data = { title: st.title, key: st.key, prices: st.price > 0 && st.currency ? [{ currency: { $asset: st.currency }, amount: st.price }] : [],
          parameters: st.params.filter(function (p) { return p.parameter; }).map(function (p) { return { parameter: { $asset: p.parameter }, value: p.value }; }) };
        gapi('POST', '/parts', { car: st.car, slot: st.slot, data: data, fit: st.fit }).then(function (r) {
          toast('success', gx('قطعه ساخته شد؛ منتظر مدل در یونیتی', 'Part created; waiting for the Unity model'));
          location.hash = fam.part + '?id=' + encodeURIComponent(r.result.assetId);
        }).catch(function (e2) { busy(create, false); clear(err); err.appendChild(notice('error', pgCodeText(e2))); });
      } });
      el.appendChild(h('div', { class: 'gc-wizard-foot' }, pgLinkBtn(gx('انصراف', 'Cancel'), fam.parts), create));
    }
  }).catch(function (err) { pgFail(el, err); });
}

var PG_FOLDER_LABEL = { card: ['کارت اصلی', 'Main card'], settings: ['تنظیم', 'Settings'], performance: ['عملکرد', 'Performance'], consumption: ['مصرف', 'Consumption'], service: ['سرویس', 'Service'], collection: ['اسلات', 'Slot'], part: ['قطعه', 'Part'], drafts: ['پیش‌نویس‌ها', 'Drafts'] };

function pgSectionsEditor(list, path) {
  var box = h('div', { class: 'gc-rows', 'data-pg-path': path });
  function draw() {
    clear(box);
    box.appendChild(h('div', { class: 'gc-rows-head gc-sections-grid' }, h('span', { text: gx('نام فارسی', 'Persian name') }), h('span', { text: gx('نام انگلیسی', 'English name') }), h('span', { text: gx('کلید', 'Key') }), h('span', { text: gx('اسلات‌ها', 'Slots') }), h('span')));
    list.forEach(function (sec, i) {
      sec.label = sec.label || {};
      var inp = function (val, dir, set, label) { var e = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: dir, value: val || '', 'aria-label': label }); e.addEventListener('input', function () { set(e.value); }); return e; };
      box.appendChild(h('div', { class: 'gc-rows-row gc-sections-grid', 'data-pg-section': sec.key || String(i) },
        inp(sec.label.fa, 'rtl', function (v) { sec.label.fa = v; }, gx('نام فارسی', 'Persian name')),
        inp(sec.label.en, 'ltr', function (v) { sec.label.en = v; }, gx('نام انگلیسی', 'English name')),
        inp(sec.key, 'ltr', function (v) { sec.key = v.trim(); }, gx('کلید', 'Key')),
        inp((sec.slots || []).join(', '), 'ltr', function (v) { sec.slots = v.split(',').map(function (x) { return x.trim(); }).filter(Boolean); }, gx('اسلات‌ها', 'Slots')),
        pgBtn('', { icon: 'trash', class: 'pg-icbtn gc-del', title: gx('حذف', 'Remove'), onclick: function () { list.splice(i, 1); draw(); } })));
    });
    box.appendChild(h('button', { type: 'button', class: 'gc-link gc-addline', text: gx('+ بخش', '+ Section'), onclick: function () { list.push({ key: '', label: { fa: '', en: '' }, slots: [] }); draw(); } }));
  }
  draw();
  return box;
}

function pgTagsEditor(list, path) {
  var box = h('div', { class: 'gc-tags', 'data-pg-path': path });
  function draw() {
    clear(box);
    list.forEach(function (t, i) {
      box.appendChild(h('span', { class: 'gc-tag', dir: 'ltr' }, t, h('button', { type: 'button', class: 'gc-tag-x', 'aria-label': gx('حذف ', 'Remove ') + t, text: '×', onclick: function () { list.splice(i, 1); draw(); } })));
    });
    var add = h('input', { type: 'text', class: PQ_INPUT + ' gc-in gc-tag-in', dir: 'ltr', placeholder: gx('تگ تازه + Enter', 'New tag + Enter'), 'aria-label': gx('تگ تازه', 'New tag') });
    add.addEventListener('keydown', function (e) { if (e.key === 'Enter' && add.value.trim()) { e.preventDefault(); if (list.indexOf(add.value.trim()) === -1) list.push(add.value.trim()); draw(); box.querySelector('.gc-tag-in').focus(); } });
    box.appendChild(add);
  }
  draw();
  return box;
}

function pgFoldersEditor(map, path, token) {
  var box = h('div', { class: 'gc-rows', 'data-pg-path': path });
  box.appendChild(h('div', { class: 'gc-rows-head gc-folders-grid' }, h('span', { text: gx('کارت', 'Card') }), h('span', { text: gx('پوشه در یونیتی', 'Unity folder') }), h('span', { text: gx('نام فایل', 'File name') })));
  Object.keys(map).forEach(function (k) {
    var parts = String(map[k] || '').split('|');
    var folder = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: parts[0] || '', 'aria-label': gx('پوشه', 'Folder') });
    var file = k === 'drafts' ? h('span', { class: 'gc-muted', text: '—' }) : h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: parts[1] || '', 'aria-label': gx('نام فایل', 'File name') });
    var sync = function () { map[k] = k === 'drafts' ? folder.value : folder.value + '|' + file.value; };
    folder.addEventListener('input', sync);
    if (k !== 'drafts') file.addEventListener('input', sync);
    box.appendChild(h('div', { class: 'gc-rows-row gc-folders-grid', 'data-pg-folder': k }, h('span', { text: PG_FOLDER_LABEL[k] ? gx(PG_FOLDER_LABEL[k][0], PG_FOLDER_LABEL[k][1]) : k }), folder, file));
  });
  box.appendChild(h('p', { class: 'gc-f-hint', dir: 'auto', text: token === '{weapon}' ? gx('در نام‌ها ' + token + ' با شناسهٔ سلاح جایگزین می‌شود.', 'In names ' + token + ' is replaced by the weapon id.') : gx('در نام‌ها این‌ها جایگزین می‌شوند: ' + token + '، {slot} و {n}', 'These are replaced in names: ' + token + ', {slot} and {n}') }));
  return box;
}

function pgSettingsSkeleton(el) {
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-head-row' }, b('gc-sk-h1')),
    h('div', { class: 'gc-spec' },
      h('div', { class: 'gc-nav' }, [0, 1, 2, 3, 4, 5].map(function () { return b('gc-sk-navi'); })),
      h('div', { class: 'gc-panel' }, h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1, 2, 3, 4].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); }))),
        h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); })))))));
}

function pgSettingsPage(root) {
  var fam = pgFam();
  var el = pgFrame(root, fam.pfx + '-settings');
  pgSettingsSkeleton(el);
  gapi('GET', '/settings').then(function (res) {
    clear(el);
    var s = JSON.parse(JSON.stringify(res.settings));
    el.appendChild(gcHead(gx('تنظیمات ' + pgF('one'), pgF('one') + ' settings')));
    function wrap(label, ctl, hint, wide) { return gcField(label, ctl, hint, wide); }
    function sel(key, opts, label, hint) { return wrap(label, pgSelect(s[key], opts, function (v) { s[key] = v; }, { label: label, path: key }), hint); }
    function tog(o, key, label, hint) { return h('div', { class: 'gc-f gc-f--wide gc-f--toggle' }, h('div', { class: 'gc-toggle-text' }, h('span', { class: 'gc-f-label gc-f-label--wrap', text: label }), hint ? h('span', { class: 'gc-f-hint', text: hint }) : null), pgToggle(o[key], function (v) { o[key] = v; }, { label: label, path: key })); }
    function num(o, key, label, path) { return wrap(label, pgNumInput(o[key], function (n) { o[key] = n; }, { label: label, path: path || key })); }
    function txt(o, key, label, hint, path) { var i = h('input', { type: 'text', class: PQ_INPUT + ' gc-in', dir: 'ltr', value: o[key] || '', 'data-pg-path': path || key }); i.addEventListener('input', function () { o[key] = i.value; }); return wrap(label, i, hint); }
    function sec(id, label, body, hint) { return { id: 'set-' + id, label: label, fields: [hint ? h('p', { class: 'gc-f-hint gc-f--wide', text: hint }) : null].concat(body).filter(Boolean) }; }
    var owners = [['both', gx('هر دو', 'Both')], ['console', gx('کنسول', 'Console')], ['unity', gx('یونیتی', 'Unity')]];
    var syncSec = sec('sync', gx('همگام‌سازی', 'Sync'), [
      sel('defaultOwner', owners, gx('چه کسی هر فیلد را عوض کند', 'Who changes each field')),
      sel('conflictMode', [['ask', gx('از ادمین بپرس', 'Ask the admin')], ['console', gx('کنسول ببرد', 'Console wins')], ['unity', gx('یونیتی ببرد', 'Unity wins')]], gx('وقتی هر دو طرف عوض کردند', 'When both sides changed')),
      num(s, 'historyKeepDays', gx('نگه داشتن تاریخچه (روز)', 'Keep history (days)')),
      num(s, 'pullLimit', gx('بیشترین کارت در هر pull', 'Most cards per pull')),
      num(s, 'pushLimit', gx('بیشترین کارت در هر push', 'Most cards per push')),
      tog(s, 'unityDeletes', gx('حذف در یونیتی کارت را از سرور هم پاک کند', 'A Unity delete removes the card from the server too'))],
      fam.key !== 'car' ? gx('این بخش بین ماشین، هلی‌کوپتر و سلاح مشترک است.', 'Shared by cars, helicopters and weapons.') : null);
    var groups;
    if (fam.gun) {
      var ws = s.weapon;
      ws.bars = ws.bars || {};
      groups = [syncSec,
        sec('make', gx('ساختن', 'Making'), [txt(ws, 'template', gx('سلاح الگو', 'Template weapon'), gx('سلاح تازه از کارت و تنظیم این سلاح کپی می‌شود.', 'A new weapon copies this weapon\'s card and config.'), 'weapon.template'),
          tog(s, 'showNeedsModel', gx('سلاح تازه فقط بعد از رسیدن ظاهر از یونیتی روشن شود', 'A new weapon turns on only after Unity sends its visual')),
          tog(s, 'deleteCarParts', gx('حذف سلاح، تنظیمی را که فقط مال آن است هم پاک کند', 'Deleting a weapon deletes a config only it uses'))]),
        sec('bars', gx('سقف نوارها', 'Bar limits'), PG_GUN_STATS.map(function (x) { return num(ws.bars, x.key, gx(x.fa, x.en), 'weapon.bars.' + x.key); }), gx('نوارهای فهرست و صفحهٔ سلاح نسبت به این عددها پر می‌شوند.', 'The weapon bars fill relative to these numbers.')),
        sec('folders', gx('پوشهٔ کارت‌های تازه', 'Folders for new cards'), [h('div', { class: 'gc-f gc-f--wide' }, pgFoldersEditor(ws.folders || (ws.folders = {}), 'weapon.folders', '{weapon}'))])];
    } else if (fam.heli) {
      var hs = s.helicopter;
      hs.bars = hs.bars || {};
      groups = [syncSec,
        sec('make', gx('ساختن', 'Making'), [txt(hs, 'template', gx('هلی‌کوپتر الگو', 'Template helicopter'), null, 'helicopter.template'),
          tog(s, 'showNeedsModel', gx('هلی‌کوپتر تازه فقط بعد از رسیدن مدل روشن شود', 'A new helicopter turns on only after its model arrives')),
          tog(s, 'deleteCarParts', gx('حذف هلی‌کوپتر کارت‌های فقط‌مال‌آن را هم پاک کند', 'Deleting a helicopter deletes cards only it uses'))]),
        sec('bars', gx('سقف نوارها', 'Bar limits'), [num(hs.bars, 'speed', gx('سرعت', 'Speed'), 'helicopter.bars.speed'), num(hs.bars, 'maneuver', gx('مانور', 'Maneuver'), 'helicopter.bars.maneuver'), num(hs.bars, 'health', gx('سلامت', 'Health'), 'helicopter.bars.health')]),
        sec('sections', gx('بخش‌های صفحهٔ قطعه‌ها', 'Parts page sections'), [h('div', { class: 'gc-f gc-f--wide' }, pgSectionsEditor(hs.partSections || (hs.partSections = []), 'helicopter.partSections'))]),
        sec('folders', gx('پوشهٔ کارت‌های تازه', 'Folders for new cards'), [h('div', { class: 'gc-f gc-f--wide' }, pgFoldersEditor(hs.folders || (hs.folders = {}), 'helicopter.folders', '{heli}'))])];
    } else {
      s.bars = s.bars || {};
      groups = [syncSec,
        sec('make', gx('ساختن', 'Making'), [txt(s, 'templateCar', gx('ماشین الگو', 'Template car')),
          txt(s, 'levelPattern', gx('الگوی سطح در عنوان', 'Level pattern in the title'), gx('regex؛ گروه اول عدد سطح است.', 'Regex; group 1 is the level.')),
          tog(s, 'newCarHidden', gx('ماشین تازه پنهان ساخته شود', 'New cars are made hidden')),
          tog(s, 'showNeedsModel', gx('ماشین تازه فقط بعد از رسیدن پریفب از یونیتی نشان داده شود', 'Show a new car only after Unity sends its prefab')),
          tog(s, 'deleteCarParts', gx('حذف ماشین کارت‌های فقط‌مال‌آن را هم پاک کند', 'Deleting a car deletes cards only it uses')),
          tog(s, 'copyKeepsPrice', gx('کپی قطعه قیمت را نگه دارد', 'A part copy keeps the price')),
          tog(s, 'copyRemapsPrereqs', gx('کپی قطعه پیش‌نیازش را به قطعهٔ هم‌عنوان ماشین مقصد وصل کند', 'A part copy points prerequisites at the same title on the target car'))]),
        sec('bars', gx('سقف نوارهای گاراژ', 'Garage bar limits'), [num(s.bars, 'speed', gx('سرعت', 'Speed'), 'bars.speed'), num(s.bars, 'nitro', gx('نیترو', 'Nitro'), 'bars.nitro'), num(s.bars, 'offroad', gx('آفرود', 'Off-road'), 'bars.offroad')]),
        sec('sections', gx('بخش‌های صفحهٔ قطعه‌ها', 'Parts page sections'), [h('div', { class: 'gc-f gc-f--wide' }, pgSectionsEditor(s.partSections || (s.partSections = []), 'partSections'))]),
        sec('groups', gx('گروه اسلات‌ها', 'Slot groups'), [h('div', { class: 'gc-f gc-f--wide' }, pgTagsEditor(s.slotGroups || (s.slotGroups = []), 'slotGroups'))], gx('تگ‌هایی که اسلات‌ها را در صفحهٔ ماشین گروه می‌کنند.', 'Tags that group slots on the car page.')),
        sec('folders', gx('پوشهٔ کارت‌های تازه', 'Folders for new cards'), [h('div', { class: 'gc-f gc-f--wide' }, pgFoldersEditor(s.folders || (s.folders = {}), 'folders', '{car}'))])];
    }
    el.appendChild(pgSpecLayout([{ label: '', secs: groups }]));
    var save = pgBtn(gx('ذخیره', 'Save'), { variant: 'primary', data: { 'pg-settings-save': '' }, onclick: function () {
      busy(save, true);
      gapi('PUT', '/settings', s).then(function () { toast('success', gx('ذخیره شد', 'Saved')); }).catch(function (err) { toast('error', pgCodeText(err)); }).then(function () { busy(save, false); });
    } });
    var reset = pgBtn(gx('برگرداندن پیش‌فرض‌ها', 'Restore defaults'), { data: { 'pg-settings-reset': '' }, onclick: function () {
      confirmBox(gx('همهٔ تنظیمات این صفحه به پیش‌فرض برگردد؟', 'Put every setting on this page back to its default?'), gx('برگرداندن', 'Restore')).then(function (ok) {
        if (!ok) return;
        if (fam.heli) s.helicopter = JSON.parse(JSON.stringify(res.defaults.helicopter));
        else if (fam.gun) s.weapon = JSON.parse(JSON.stringify(res.defaults.weapon));
        else { var keepH = s.helicopter, keepW = s.weapon; s = JSON.parse(JSON.stringify(res.defaults)); s.helicopter = keepH; s.weapon = keepW; }
        gapi('PUT', '/settings', s).then(function () { toast('success', gx('پیش‌فرض‌ها برگشت', 'Defaults restored')); pqMounted = null; pqSchedule(); }).catch(function (err) { toast('error', pgCodeText(err)); });
      });
    } });
    el.appendChild(h('div', { class: 'gc-wizard-foot gc-stickyfoot' }, reset, save));
  }).catch(function (err) { pgFail(el, err); });
}

var pgSearchCars = null;
var pgSearchHelis = null;
var pgSearchGuns = null;
var pgSearchStory = null;
var pgSearchPOI = null;
var pgSearchDialogue = null;
var pgSearchEnv = null;
var pgSearchAI = null;
var pgSearchShoot = null;
var pgSearchFx = null;
var pgSearchUI = null;
var pgSearchCore = null;
var pgSearchChain = Promise.resolve();
function pgSearchGet(path) {
  var p = pgSearchChain.then(function () { return gapi('GET', path); });
  pgSearchChain = p.catch(function () {}).then(function () {
    setTimeout(function () {
      var input = document.querySelector('.pl-pal-input');
      if (input && input.value) input.dispatchEvent(new Event('input', { bubbles: true }));
    }, 0);
  });
  return p;
}
function pgSearchItems() {
  if (!token()) return [];
  if (!pgSearchCars) {
    pgSearchCars = [];
    pgSearchGet('/overview' + qs({ family: 'car' })).then(function (ov) { pgSearchCars = ov.cars; }).catch(function () { pgSearchCars = null; });
  }
  if (!pgSearchHelis) {
    pgSearchHelis = [];
    pgSearchGet('/overview' + qs({ family: 'helicopter' })).then(function (ov) { pgSearchHelis = ov.cars; }).catch(function () { pgSearchHelis = null; });
  }
  if (!pgSearchGuns) {
    pgSearchGuns = [];
    pgSearchGet('/overview' + qs({ family: 'weapon' })).then(function (ov) { pgSearchGuns = ov.cars; }).catch(function () { pgSearchGuns = null; });
  }
  var g = gx('ماشین', 'Car');
  var hg = gx('هلی‌کوپتر', 'Helicopter');
  var wg = gx('سلاح', 'Weapon');
  var out = [
    { label: gx('ماشین جدید', 'New car'), href: '#/pp/garage-new-car', icon: 'plus', group: g },
    { label: gx('قطعهٔ جدید', 'New part'), href: '#/pp/garage-new-part', icon: 'plus', group: g },
    { label: gx('تنظیمات ماشین', 'Car settings'), href: '#/pp/garage-settings', icon: 'settings', group: g },
    { label: gx('تعارض‌های ماشین با یونیتی', 'Car conflicts with Unity'), href: '#/pp/garage-sync', icon: 'alert', group: g },
    { label: gx('هلی‌کوپترها', 'Helicopters'), href: '#/pp/heli', icon: 'gauge', group: hg },
    { label: gx('هلی‌کوپتر جدید', 'New helicopter'), href: '#/pp/heli-new', icon: 'plus', group: hg },
    { label: gx('قطعه‌های هلی‌کوپتر', 'Helicopter parts'), href: '#/pp/heli-parts', icon: 'package', group: hg },
    { label: gx('قطعهٔ جدید هلی‌کوپتر', 'New helicopter part'), href: '#/pp/heli-new-part', icon: 'plus', group: hg },
    { label: gx('تنظیمات هلی‌کوپتر', 'Helicopter settings'), href: '#/pp/heli-settings', icon: 'settings', group: hg },
    { label: gx('تعارض‌های هلی‌کوپتر با یونیتی', 'Helicopter conflicts with Unity'), href: '#/pp/heli-sync', icon: 'alert', group: hg },
    { label: gx('سلاح‌ها', 'Weapons'), href: '#/pp/weapon', icon: 'target', group: wg },
    { label: gx('شلیک و نشانه‌گیری', 'Shooting and aiming'), href: '#/pp/weapon-shooting', icon: 'target', group: wg },
    { label: gx('سلاح جدید', 'New weapon'), href: '#/pp/weapon-new', icon: 'plus', group: wg },
    { label: gx('تنظیمات سلاح', 'Weapon settings'), href: '#/pp/weapon-settings', icon: 'settings', group: wg },
    { label: gx('تعارض‌های سلاح با یونیتی', 'Weapon conflicts with Unity'), href: '#/pp/weapon-sync', icon: 'alert', group: wg }
  ];
  var sg = gx('داستان', 'Story');
  out.push({ label: gx('فصل‌ها', 'Chapters'), href: '#/pp/story', icon: 'flag', group: sg }, { label: gx('مرحله‌ها', 'Levels'), href: '#/pp/story-levels', icon: 'flag', group: sg },
    { label: gx('مأموریت‌ها', 'Missions'), href: '#/pp/story-missions', icon: 'flag', group: sg }, { label: gx('تعارض‌های داستان با یونیتی', 'Story conflicts with Unity'), href: '#/pp/story-sync', icon: 'alert', group: sg });
  if (!pgSearchStory) { pgSearchStory = []; pgSearchGet('/story').then(function (s) { pgSearchStory = s.chapters.concat(s.levels, s.missions); }).catch(function () { pgSearchStory = null; }); }
  (pgSearchStory || []).forEach(function (x) { out.push({ label: (x.kind === 'chapter' ? gx('فصل', 'Chapter') : x.kind === 'level' ? gx('مرحله', 'Level') : gx('مأموریت', 'Mission')) + ': ' + (x.name || x.file) + (x.id ? ' (' + x.id + ')' : ''), href: psHref(x.assetId, x.kind), icon: 'flag', group: sg }); });
  var pg = gx('مکان ویژه', 'Point of interest');
  out.push({ label: gx('مکان‌های ویژه', 'Points of interest'), href: '#/pp/poi', icon: 'pin', group: pg }, { label: gx('تعارض‌های مکان‌ها با یونیتی', 'Place conflicts with Unity'), href: '#/pp/poi-sync', icon: 'alert', group: pg });
  if (!pgSearchPOI) { pgSearchPOI = []; pgSearchGet('/poi').then(function (s) { pgSearchPOI = s.pois; }).catch(function () { pgSearchPOI = null; }); }
  (pgSearchPOI || []).forEach(function (x) { out.push({ label: pg + ': ' + (x.name || x.file) + (x.key ? ' (' + x.key + ')' : ''), href: poHref(x.assetId), icon: 'pin', group: pg }); });
  var dg = gx('گفت‌وگو', 'Dialogue');
  out.push({ label: gx('گفت‌وگوها', 'Dialogues'), href: '#/pp/dialogue', icon: 'chat', group: dg }, { label: gx('تعارض‌های گفت‌وگو با یونیتی', 'Dialogue conflicts with Unity'), href: '#/pp/dialogue-sync', icon: 'alert', group: dg });
  if (!pgSearchDialogue) { pgSearchDialogue = []; pgSearchGet('/dialogue').then(function (s) { pgSearchDialogue = s.dialogues; }).catch(function () { pgSearchDialogue = null; }); }
  (pgSearchDialogue || []).forEach(function (x) { out.push({ label: dg + ': ' + x.name + (x.first ? ' (' + x.first.slice(0, 40) + ')' : ''), href: pdHref(x.assetId), icon: 'chat', group: dg }); });
  var eg = gx('آب‌وهوا و ترافیک', 'Weather and traffic');
  out.push({ label: gx('آب‌وهوای مأموریت‌ها', 'Mission weather'), href: '#/pp/environment', icon: 'cloud', group: eg }, { label: gx('جدول آب‌وهوا', 'Weather table'), href: '#/pp/environment-table', icon: 'cloud', group: eg }, { label: gx('ترافیک', 'Traffic'), href: '#/pp/environment-traffic', icon: 'cloud', group: eg },
    { label: gx('میان‌پرده‌ها', 'Cutscenes'), href: '#/pp/environment-cutscenes', icon: 'cloud', group: eg }, { label: gx('تعارض‌های محیط با یونیتی', 'Environment conflicts with Unity'), href: '#/pp/environment-sync', icon: 'alert', group: eg });
  if (!pgSearchEnv) { pgSearchEnv = []; pgSearchGet('/environment').then(function (s) { pgSearchEnv = s.weather.concat(s.traffic, s.cutscene); }).catch(function () { pgSearchEnv = null; }); }
  (pgSearchEnv || []).forEach(function (x) { out.push({ label: (PE_KIND[x.kind] ? gx(PE_KIND[x.kind].fa, PE_KIND[x.kind].en) : eg) + ': ' + x.name, href: peHref(x.assetId), icon: 'cloud', group: eg }); });
  var ag = gx('ماشین‌های هوش مصنوعی', 'AI cars');
  out.push({ label: ag, href: '#/pp/ai', icon: 'car', group: ag }, { label: gx('نقش ماشین‌های هوش مصنوعی', 'AI car roles'), href: '#/pp/ai-roles', icon: 'car', group: ag }, { label: gx('تنظیم رانندگی هوش مصنوعی', 'AI drive settings'), href: '#/pp/ai-drive', icon: 'car', group: ag },
    { label: gx('مأموریت آزاد', 'Free ride'), href: '#/pp/ai-freeride', icon: 'flag', group: ag }, { label: gx('تعارض‌های ماشین‌های هوش مصنوعی با یونیتی', 'AI car conflicts with Unity'), href: '#/pp/ai-sync', icon: 'alert', group: ag });
  if (!pgSearchShoot) { pgSearchShoot = []; pgSearchGet('/shooting').then(function (s) { pgSearchShoot = s.behaviour.concat(s.aim); }).catch(function () { pgSearchShoot = null; }); }
  (pgSearchShoot || []).forEach(function (x) { out.push({ label: gx('شلیک و نشانه‌گیری', 'Shooting and aiming') + ': ' + x.name, href: pwHref(x.assetId), icon: 'target', group: wg }); });
  var fg = gx('افکت و صدا', 'Effects and sound');
  out.push({ label: gx('افکت‌ها', 'Effects'), href: '#/pp/effects', icon: 'cloud', group: fg }, { label: gx('صدا و موسیقی', 'Sound and music'), href: '#/pp/effects-sound', icon: 'cloud', group: fg },
    { label: gx('آسیب و پایداری در تصادف', 'Crash damage and stability'), href: '#/pp/effects-damage', icon: 'cloud', group: fg }, { label: gx('تعارض‌های افکت و صدا با یونیتی', 'Effects and sound conflicts with Unity'), href: '#/pp/effects-sync', icon: 'alert', group: fg });
  if (!pgSearchFx) { pgSearchFx = []; pgSearchGet('/effects').then(function (s) { pgSearchFx = s.fx.concat(s.sound, s.damage); }).catch(function () { pgSearchFx = null; }); }
  (pgSearchFx || []).forEach(function (x) { out.push({ label: psLabel(PF_KIND, x.kind) + ': ' + x.name, href: pfHref(x.assetId), icon: 'cloud', group: fg }); });
  var ug = gx('رابط کاربری', 'User interface');
  out.push({ label: gx('صفحه‌های بازی', 'Game screens'), href: '#/pp/ui', icon: 'monitor', group: ug }, { label: gx('رابط کاربری گاراژ', 'Garage interface'), href: '#/pp/ui-garage', icon: 'monitor', group: ug },
    { label: gx('رابط کاربری نقشه', 'Map interface'), href: '#/pp/ui-map', icon: 'monitor', group: ug }, { label: gx('تعارض‌های رابط کاربری با یونیتی', 'User interface conflicts with Unity'), href: '#/pp/ui-sync', icon: 'alert', group: ug });
  if (!pgSearchUI) { pgSearchUI = []; pgSearchGet('/ui').then(function (s) { pgSearchUI = s.screens.concat(s.garage, s.map); }).catch(function () { pgSearchUI = null; }); }
  (pgSearchUI || []).forEach(function (x) { out.push({ label: psLabel(PU_KIND, x.kind) + ': ' + x.name, href: puHref(x.assetId), icon: 'monitor', group: ug }); });
  var cg = gx('تنظیمات کلی بازی', 'Game settings');
  out.push({ label: gx('تنظیمات کلی بازی', 'Game settings'), href: '#/pp/core', icon: 'settings', group: cg }, { label: gx('گاراژ و فروشگاه', 'Garage and shops'), href: '#/pp/core-garage', icon: 'settings', group: cg },
    { label: gx('آموزشگاه و آزمون', 'Institute quiz'), href: '#/pp/core-institute', icon: 'settings', group: cg }, { label: gx('تعارض‌های تنظیمات کلی با یونیتی', 'Game settings conflicts with Unity'), href: '#/pp/core-sync', icon: 'alert', group: cg });
  if (!pgSearchCore) { pgSearchCore = []; pgSearchGet('/core').then(function (s) { pgSearchCore = s.game.concat(s.garage, s.institute); }).catch(function () { pgSearchCore = null; }); }
  (pgSearchCore || []).forEach(function (x) { out.push({ label: psLabel(PC_KIND, x.kind) + ': ' + x.name, href: pcHref(x.assetId), icon: 'settings', group: cg }); });
  if (!pgSearchAI) { pgSearchAI = []; pgSearchGet('/ai').then(function (s) { pgSearchAI = s.car.concat(s.role, s.drive); }).catch(function () { pgSearchAI = null; }); }
  (pgSearchAI || []).forEach(function (x) { out.push({ label: gx(PA_KIND[x.kind].fa, PA_KIND[x.kind].en) + ': ' + x.name, href: paHref(x.assetId), icon: 'car', group: ag }); });
  (pgSearchCars || []).forEach(function (c) { out.push({ label: g + ': ' + (c.persianName || c.id) + ' (' + c.id + ')', href: '#/pp/garage-car?id=' + encodeURIComponent(c.assetId), icon: 'gauge', group: g }); });
  (pgSearchGuns || []).forEach(function (c) { out.push({ label: wg + ': ' + (c.persianName || c.id) + ' (' + c.id + ')', href: '#/pp/weapon-item?id=' + encodeURIComponent(c.assetId), icon: 'target', group: wg }); });
  (pgSearchHelis || []).forEach(function (c) { out.push({ label: hg + ': ' + (c.persianName || c.id) + ' (' + c.id + ')', href: '#/pp/heli-item?id=' + encodeURIComponent(c.assetId), icon: 'gauge', group: hg }); });
  return out;
}

function pgHookSearch() {
  var nc = window.NakamaConsole;
  if (nc && nc.__pgSearch && pgSearchStory === null && token()) pgSearchItems();
  if (!nc || nc.__pgSearch) return;
  var prev = nc.searchItems;
  nc.searchItems = function () { var base = typeof prev === 'function' ? prev.apply(this, arguments) || [] : []; return base.concat(pgSearchItems()); };
  nc.__pgSearch = true;
  if (token()) pgSearchItems();
}

function pgHeliIcons() {
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/heli"] > svg:not([data-pg-heli]), a[data-hub-tab="helis"] svg:not([data-pg-heli])', 'heli');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/weapon"] > svg:not([data-pg-heli]), a[data-hub-tab="weapons"] svg:not([data-pg-heli])', 'target');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/story"] > svg:not([data-pg-heli]), a[data-hub-tab="chapters"] svg:not([data-pg-heli])', 'flag');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/poi"] > svg:not([data-pg-heli]), a[data-hub-tab="pois"] svg:not([data-pg-heli])', 'pin');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/dialogue"] > svg:not([data-pg-heli]), a[data-hub-tab="dialogues"] svg:not([data-pg-heli])', 'chat');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/environment"] > svg:not([data-pg-heli]), a[data-hub-tab="weather"] svg:not([data-pg-heli])', 'cloud');
  pgSwapIcons('a[data-hub-tab="traffic"] svg:not([data-pg-heli])', 'car');
  pgSwapIcons('a[data-hub-tab="table"] svg:not([data-pg-heli])', 'layers');
  pgSwapIcons('a[data-hub-tab="cutscenes"] svg:not([data-pg-heli])', 'film');
  pgSwapIcons('.pl-nav[data-pl-href^="#/pp/ai"] > svg:not([data-pg-heli]), a[data-hub-tab="aicars"] svg:not([data-pg-heli])', 'car');
}

function pgSwapIcons(sel, name) {
  var olds = document.querySelectorAll(sel);
  Array.prototype.forEach.call(olds, function (svg) {
    var ic = pgIcon(name).firstChild;
    ic.setAttribute('class', svg.getAttribute('class') || '');
    ic.setAttribute('aria-hidden', 'true');
    ic.setAttribute('data-pg-heli', '');
    svg.replaceWith(ic);
  });
}

function pgDecorateNav() {
  pgHeliIcons();
  var side = document.querySelectorAll('.pl-nav[data-pl-href^="#/pp/garage"]');
  Array.prototype.forEach.call(side, function (a) {
    var parent = a.parentNode;
    var old = parent.querySelector('[data-pg-navnext]');
    if (old) old.remove();
  });
}
