var CARD_SEL = '.rounded-md.shadow.bg-white';

function contentRoot() {
  var eco = document.getElementById('economy-root');
  if (eco && eco.offsetParent !== null) return eco;
  var mains = document.querySelectorAll('#main > main');
  for (var i = 0; i < mains.length; i++) if (mains[i].style.display !== 'none') return mains[i];
  return null;
}

function routeName() {
  var p = routePath().split('/').filter(Boolean);
  if (!p.length) return 'dashboard';
  if (p[0] === 'economy' || p[0] === 'publication' || p[0] === 'moderation' || p[0] === 'support' || p[0] === 'settings') return p[0] + '-' + (p[1] || 'index');
  if (p[0] === 'players' || p[0] === 'groups' || p[0] === 'leaderboards' || p[0] === 'storage-indexes') return p.length > 1 ? p[0] + '-detail' : p[0];
  return p[0];
}

function markPage() {
  var name = routeName();
  if (root.getAttribute('data-pl-route') !== name) root.setAttribute('data-pl-route', name);
  var main = contentRoot();
  if (!main) return;
  var box = main.querySelector('div.max-w-\\[1600px\\]');
  if (!box) return;
  var cards = box.querySelectorAll(CARD_SEL + ', .bg-white.shadow.rounded-md');
  var tables = box.querySelectorAll('table');
  var tabs = box.querySelector('.x-tab-group');
  var list = !!box.querySelector('.eco-hub') || !tabs && tables.length >= 1 && cards.length === tables.length && cards.length <= 2 && !box.querySelector('[_echarts_instance_]');
  if (list !== box.hasAttribute('data-pl-list')) box.toggleAttribute('data-pl-list', list);
}

var labelSeq = 0;
function labelTables() {
  if (!mqMobile.matches) return;
  var tables = document.querySelectorAll('#main table, [data-economy] table, .ps-window table');
  for (var i = 0; i < tables.length; i++) {
    var t = tables[i];
    if (t.classList.contains('eco-table') || t.classList.contains('k-table')) continue;
    var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    if (!heads.length) continue;
    var rows = t.tBodies.length ? t.tBodies[0].rows : [];
    var key = heads.join('|') + '#' + rows.length + '#' + (rows[0] ? rows[0].cells.length : 0);
    if (t.__spLabels === key) continue;
    t.__spLabels = key;
    labelSeq++;
    for (var r = 0; r < rows.length; r++) {
      var cells = rows[r].cells;
      if (cells.length === 1 && heads.length > 1) { cells[0].setAttribute('data-pl-full', ''); continue; }
      for (var c = 0; c < cells.length; c++) {
        var lab = heads[c] || '';
        if (lab) cells[c].setAttribute('data-pl-label', lab);
        else cells[c].removeAttribute('data-pl-label');
      }
    }
    t.setAttribute('data-pl-cards', '');
  }
}

function isAuthPage() {
  if (/^#\/(login|reset|reset-mfa|mfa)(\/|\?|$)/.test(currentHash())) return true;
  return !document.querySelector('#main') && !!document.querySelector('#app form');
}

function activeTab(bar) {
  return bar.querySelector('.x-tab.router-link-exact-active') || bar.querySelector('.x-tab[aria-current="page"], .x-tab[aria-selected="true"], .x-tab.eco-tab-on') || bar.querySelector('.x-tab.router-link-active') || bar.querySelector('a.x-link.router-link-exact-active');
}

function paintNativeTabs() {
  var bars = document.querySelectorAll('#main .x-tab-group .relative.flex.min-w-full.w-fit.border-b, [data-economy] .x-tab-group .relative.flex.min-w-full.w-fit.border-b');
  for (var i = 0; i < bars.length; i++) {
    var bar = bars[i];
    var ind = bar.querySelector(':scope > .pl-tabind');
    var fresh = false;
    if (!ind) {
      ind = el('span', { class: 'pl-tabind pl-still', 'aria-hidden': 'true' });
      bar.appendChild(ind);
      fresh = true;
    }
    var on = activeTab(bar);
    if (!on) { ind.style.opacity = '0'; continue; }
    var br = bar.getBoundingClientRect();
    var r = on.getBoundingClientRect();
    if (!r.width) continue;
    var x = r.left - br.left + bar.scrollLeft;
    var t = 'translateX(' + x.toFixed(1) + 'px) scaleX(' + (r.width / 100).toFixed(4) + ')';
    if (ind.style.transform !== t) ind.style.transform = t;
    ind.style.opacity = '1';
    if (fresh) requestAnimationFrame(function (n) { return function () { requestAnimationFrame(function () { n.classList.remove('pl-still'); }); }; }(ind));
  }
}

function readNumber(text) {
  var s = String(text || '').replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٬,\s]/g, '').replace('٫', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
}

function countKpis() {
  var nodes = document.querySelectorAll('#economy-root .eco-stat-grid .text-3xl');
  if (!nodes.length) return;
  var nf = new Intl.NumberFormat(plLang() === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 0 });
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    if (n.__spCounted) continue;
    n.__spCounted = true;
    var v = readNumber(n.textContent);
    if (isNaN(v) || v === 0) continue;
    var final = n.textContent;
    countUp(n, v, function (x) { return nf.format(Math.round(x)); });
    setTimeout(function (node, text) { return function () { if (node.isConnected) node.textContent = text; }; }(n, final), reduced() ? 0 : 560);
  }
}

var KPI_ICONS = [
  [/CCU|نشست|session/i, 'users', 'violet'],
  [/حضور|presence/i, 'radio', 'ok'],
  [/پارتی|part(y|ies)/i, 'group', 'warn'],
  [/مسابقه|match/i, 'gamepad', 'info'],
  [/گوروتین|goroutine/i, 'cpu', 'mute']
];

function iconKpis() {
  var flows = document.querySelectorAll('#main > main div.text-3xl > number-flow-vue');
  for (var i = 0; i < flows.length; i++) {
    var body = flows[i].closest('.px-4.py-3');
    if (!body || body.querySelector(':scope > .pl-kpi-ic')) continue;
    var label = body.querySelector('.text-secondary-600');
    var text = label ? label.textContent : '';
    var hit = KPI_ICONS.filter(function (k) { return k[0].test(text); })[0];
    if (!hit) continue;
    var tile = el('span', { class: 'pl-kpi-ic pl-tint-' + hit[2], 'aria-hidden': 'true', html: plIconD(hit[1]) });
    body.insertBefore(tile, body.firstChild);
    body.classList.add('pl-kpi');
  }
}

var ATTN_TINT = { reports: 'warn', comments: 'info', tickets: 'violet', 'live-chat': 'teal', updates: 'teal' };

function attentionCard() {
  if (root.getAttribute('data-pl-route') !== 'dashboard') return;
  var main = document.querySelector('#main > main');
  var flow = main && main.querySelector('div.text-3xl > number-flow-vue');
  var strip = flow && flow.closest('.rounded-md.shadow.bg-white');
  var grid = strip && strip.parentElement;
  var host = grid && grid.parentElement;
  if (!host) return;
  var m = rail.model || railModel();
  if (!m) return;
  var rows = [];
  m.groups.forEach(function (g) { g.links.forEach(function (l) { if (l.badge) rows.push({ l: l, g: g }); }); });
  var key = plLang() + JSON.stringify(rows.map(function (r) { return [r.l.href, r.l.badge, r.l.label]; }));
  var box = grid.nextElementSibling && grid.nextElementSibling.classList.contains('pl-attn') ? grid.nextElementSibling : null;
  if (box && box.getAttribute('data-key') === key) return;
  if (!box) {
    box = el('section', { class: 'pl-attn', 'data-l10n-skip': '' });
    grid.after(box);
  }
  box.setAttribute('data-key', key);
  box.innerHTML = '';
  var total = rows.reduce(function (n, r) { return n + r.l.badge; }, 0);
  box.appendChild(el('div', { class: 'pl-attn-head' }, el('span', { class: 'pl-kpi-ic pl-tint-warn', 'aria-hidden': 'true', html: plIconD('alert') }), el('h2', { text: pst('attn.title') }), el('span', { class: 'pl-attn-count', text: total ? pst('attn.count', { n: total }) : '' })));
  if (!rows.length) {
    box.appendChild(el('p', { class: 'pl-attn-empty', html: plIconD('checkcircle', 'pl-ic') }, el('span', { text: pst('attn.none') })));
    return;
  }
  var list = el('div', { class: 'pl-attn-list' });
  rows.forEach(function (r) {
    var seg = routePath(r.l.href).split('/').filter(Boolean)[1] || '';
    var a = el('a', { class: 'pl-attn-row', href: r.l.href });
    a.appendChild(el('span', { class: 'pl-kpi-ic pl-tint-' + (ATTN_TINT[seg] || 'info'), 'aria-hidden': 'true', html: plIconD(r.l.icon || 'page') }));
    a.appendChild(el('span', { class: 'pl-attn-txt' }, el('b', { text: r.l.label }), el('span', { text: r.g.label })));
    a.appendChild(el('span', { class: 'pl-attn-n', text: plNum(r.l.badge) }));
    a.insertAdjacentHTML('beforeend', plIcon('chevron', 'pl-ic pl-ic-dir pl-attn-chev'));
    list.appendChild(a);
  });
  box.appendChild(list);
}

function ecoKpiTint(href) {
  if (/status=failed|grant|claimsFailed/.test(href || '')) return 'bad';
  var p = routePath(href || '#/').split('/').filter(Boolean)[1] || '';
  if (/payments|methods/.test(p)) return 'ok';
  if (/event|streak|level|task|meta-rules|meta-relations/.test(p)) return 'violet';
  if (/referral/.test(p)) return 'teal';
  return 'info';
}

function iconEcoKpis() {
  var cards = document.querySelectorAll('#economy-root .eco-stat-grid > *');
  for (var i = 0; i < cards.length; i++) {
    var c = cards[i];
    var body = c.querySelector('.p-4') || c.firstElementChild;
    if (!body || body.querySelector(':scope > .pl-kpi-ic') || !body.querySelector('.text-3xl')) continue;
    var href = c.getAttribute('href') || '';
    var alert = !!body.querySelector('.text-error-600');
    var name = href ? iconFor(href) : alert ? 'alert' : 'chart';
    if (name === 'page') name = 'chart';
    var tint = alert ? 'bad' : href ? ecoKpiTint(href) : 'mute';
    body.insertBefore(el('span', { class: 'pl-kpi-ic pl-tint-' + tint, 'aria-hidden': 'true', html: plIconD(name) }), body.firstChild);
    body.classList.add('pl-eco-kpi');
  }
}

var HOME = { data: null, online: null, at: 0, loading: false, failed: false, menu: null, saving: false, shown: false };
var HOME_SRV_KEY = 'nakama.plane.server';
var HOME_CARDS = {
  online: { icon: 'radio', tint: 'violet' },
  newPlayers: { icon: 'user', tint: 'ok', field: 'newPlayers', href: '#/players' },
  activePlayers: { icon: 'users', tint: 'info', field: 'activePlayers', href: '#/players' },
  payments: { icon: 'cart', tint: 'warn', field: 'payments', pay: true },
  revenue: { icon: 'wallet', tint: 'teal', field: 'revenue', pay: true, money: true }
};

function plToken() {
  var stores = [];
  try { stores.push(window.sessionStorage); } catch (e) { stores.push(null); }
  try { stores.push(window.localStorage); } catch (e) { stores.push(null); }
  for (var i = 0; i < stores.length; i++) {
    try {
      var raw = stores[i] && stores[i].getItem('SESSION_TOKENS');
      var j = raw && JSON.parse(raw);
      if (j && j.accessToken) return j.accessToken;
    } catch (e) { continue; }
  }
  return null;
}

function plApi(method, path, body) {
  var tk = plToken();
  if (!tk) return Promise.reject(new Error('no session'));
  var headers = { Accept: 'application/json', Authorization: 'Bearer ' + tk };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(path, { method: method, headers: headers, credentials: 'same-origin', body: body === undefined ? undefined : JSON.stringify(body) }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}

function homeLoad(force) {
  if (HOME.loading || (!force && Date.now() - HOME.at < 30000)) return;
  HOME.loading = true;
  var status = plApi('GET', '/v2/console/status').then(function (s) {
    return (s && s.nodes || []).reduce(function (n, x) { return n + Number(x.session_count || x.sessionCount || 0); }, 0);
  }, function () { return null; });
  Promise.all([plApi('GET', '/v2/console/base/console-home'), status]).then(function (r) {
    HOME.data = r[0];
    HOME.online = r[1];
    HOME.failed = false;
  }, function () {
    HOME.failed = true;
  }).then(function () {
    HOME.loading = false;
    HOME.at = Date.now();
    schedule();
  });
}

function homeRemember(mode) {
  try {
    localStorage.setItem(HOME_SRV_KEY, mode);
    return true;
  } catch (e) {
    return false;
  }
}

function homeForget() {
  try {
    localStorage.removeItem(HOME_SRV_KEY);
    return true;
  } catch (e) {
    return false;
  }
}

function homeServerMode() {
  var set = HOME.data && HOME.data.settings && HOME.data.settings.server || 'collapsed';
  if (set === 'hidden') return 'hidden';
  try {
    var mine = localStorage.getItem(HOME_SRV_KEY);
    if (mine === 'open' || mine === 'collapsed') return mine;
  } catch (e) { return set; }
  return set;
}

function homeCardKeys() {
  var d = HOME.data;
  var keys = d && d.settings && Array.isArray(d.settings.cards) ? d.settings.cards : Object.keys(HOME_CARDS);
  return keys.filter(function (k) { return HOME_CARDS[k] && (!HOME_CARDS[k].pay || d.hasPayments); });
}

function homeFmt(n) {
  return new Intl.NumberFormat(plLang() === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 0 }).format(Number(n) || 0);
}

function homeSpark(values) {
  var max = Math.max.apply(null, values.concat([1]));
  var w = 240, h = 40, step = w / Math.max(1, values.length - 1);
  var pts = values.map(function (v, i) { return [i * step, h - 3 - (v / max) * (h - 8)]; });
  var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  var area = line + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
  return '<svg class="pl-hk-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path class="pl-hk-area" d="' + area + '"/><path class="pl-hk-line" d="' + line + '" pathLength="1" vector-effect="non-scaling-stroke"/></svg>';
}

function homeDelta(today, prev) {
  if (!prev) return null;
  var pct = Math.round((today - prev) / prev * 100);
  var dir = pct > 0 ? 'up' : pct < 0 ? 'down' : 'same';
  var chip = el('span', { class: 'pl-hk-delta pl-hk-delta--' + dir, dir: 'ltr' });
  if (dir !== 'same') chip.insertAdjacentHTML('beforeend', plIcon(dir === 'up' ? 'rise' : 'fall', 'pl-ic'));
  chip.appendChild(el('span', { text: homeFmt(Math.abs(pct)) + (plLang() === 'fa' ? '٪' : '%') }));
  return chip;
}

function homeToday() {
  var D = window.NakamaDate;
  var cal = D && D.calendar ? D.calendar() : (plLang() === 'fa' ? 'persian' : 'gregory');
  try {
    var f = new Intl.DateTimeFormat((plLang() === 'fa' ? 'fa-IR' : 'en-US') + '-u-ca-' + cal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (plLang() !== 'fa') return f.format(new Date());
    var part = {};
    f.formatToParts(new Date()).forEach(function (x) { part[x.type] = x.value; });
    return part.weekday + '، ' + part.day + ' ' + part.month + ' ' + part.year;
  } catch (e) {
    return new Date().toLocaleDateString();
  }
}

function payHref() {
  var m = rail.model || railModel();
  var hit = null;
  if (m) m.groups.forEach(function (g) { g.links.forEach(function (l) { if (!hit && /\/payments(\?|$)/.test(l.href || '')) hit = l.href; }); });
  return hit;
}

function homeCard(key, i) {
  var c = HOME_CARDS[key];
  var days = HOME.data && HOME.data.days || [];
  var href = c.pay ? payHref() : c.href;
  var box = el(href ? 'a' : 'div', { class: 'pl-hk', href: href || null, 'data-pl-home-card': key });
  box.style.setProperty('--i', i || 0);
  box.appendChild(el('div', { class: 'pl-hk-top' },
    el('span', { class: 'pl-kpi-ic pl-tint-' + c.tint, 'aria-hidden': 'true', html: plIconD(c.icon) }),
    el('span', { class: 'pl-hk-label', text: pst('home.' + key) })));
  var body = el('div', { class: 'pl-hk-body' });
  box.appendChild(body);
  if (key === 'online') {
    var on = el('b', { class: 'pl-hk-value' }, el('span', { class: 'pl-hk-num', text: HOME.online === null ? '–' : homeFmt(HOME.online), 'data-n': HOME.online === null ? '' : String(HOME.online) }));
    body.appendChild(on);
    body.appendChild(el('span', { class: 'pl-hk-foot' }, el('span', { class: 'pl-dot', 'aria-hidden': 'true' }), el('span', { text: pst('home.now') })));
    return box;
  }
  var today = days.length ? Number(days[days.length - 1][c.field]) || 0 : 0;
  var prev = days.length > 1 ? Number(days[days.length - 2][c.field]) || 0 : 0;
  var value = el('b', { class: 'pl-hk-value' }, el('span', { class: 'pl-hk-num', text: homeFmt(today), 'data-n': String(today) }));
  if (c.money) value.appendChild(el('small', { text: pst('home.toman') }));
  body.appendChild(value);
  var foot = el('span', { class: 'pl-hk-foot' });
  var delta = homeDelta(today, prev);
  if (delta) foot.appendChild(delta);
  foot.appendChild(el('span', { text: pst('home.yesterday', { n: homeFmt(prev) }) }));
  body.appendChild(foot);
  var series = days.map(function (d) { return Number(d[c.field]) || 0; });
  var flat = !series.some(function (v) { return v > 0; });
  box.appendChild(el('span', { class: 'pl-hk-trend' + (flat ? ' pl-hk-flat' : ''), title: pst('home.trend'), html: homeSpark(series.length > 1 ? series : [0, 0]) }));
  return box;
}

function homeMenuClose() {
  if (!HOME.menu) return;
  HOME.menu.remove();
  HOME.menu = null;
  document.removeEventListener('mousedown', homeMenuOutside, true);
  document.removeEventListener('keydown', homeMenuKey, true);
}

function homeMenuOutside(e) {
  if (HOME.menu && !HOME.menu.contains(e.target) && !e.target.closest('[data-pl-home-gear]')) homeMenuClose();
}

function homeMenuKey(e) {
  if (e.key === 'Escape') {
    homeMenuClose();
    var g = document.querySelector('[data-pl-home-gear]');
    if (g) g.focus();
  }
}

function homeMenuOpen(btn) {
  if (HOME.menu) { homeMenuClose(); return; }
  var d = HOME.data || {};
  var set = d.settings || { cards: Object.keys(HOME_CARDS), server: 'collapsed' };
  var menu = el('form', { class: 'pl-home-menu', role: 'dialog', 'aria-label': pst('home.settings'), 'data-l10n-skip': '' });
  menu.appendChild(el('p', { class: 'pl-home-menu-h', text: pst('home.cards') }));
  (d.cardKeys || Object.keys(HOME_CARDS)).forEach(function (k) {
    if (!HOME_CARDS[k]) return;
    var off = HOME_CARDS[k].pay && !d.hasPayments;
    menu.appendChild(el('label', { class: 'pl-home-opt' + (off ? ' pl-home-off' : '') }, el('input', { type: 'checkbox', name: 'card', value: k, checked: set.cards.indexOf(k) !== -1 }), el('span', { text: pst('home.' + k) })));
  });
  menu.appendChild(el('p', { class: 'pl-home-menu-h', text: pst('home.server') }));
  ['collapsed', 'open', 'hidden'].forEach(function (m) {
    menu.appendChild(el('label', { class: 'pl-home-opt' }, el('input', { type: 'radio', name: 'server', value: m, checked: set.server === m }), el('span', { text: pst('home.server.' + m) })));
  });
  var msg = el('p', { class: 'pl-home-menu-err', role: 'alert' });
  menu.appendChild(msg);
  var save = el('button', { type: 'submit', class: 'pl-home-save', text: pst('home.save') });
  menu.appendChild(el('div', { class: 'pl-home-menu-foot' }, el('button', { type: 'button', class: 'pl-home-cancel', text: pst('home.cancel'), onclick: homeMenuClose }), save));
  menu.addEventListener('submit', function (e) {
    e.preventDefault();
    if (HOME.saving) return;
    var cards = Array.prototype.filter.call(menu.querySelectorAll('input[name=card]'), function (i) { return i.checked; }).map(function (i) { return i.value; });
    var srv = menu.querySelector('input[name=server]:checked');
    HOME.saving = true;
    save.disabled = true;
    msg.textContent = '';
    plApi('PUT', '/v2/console/base/console-home', { cards: cards, server: srv ? srv.value : 'collapsed' }).then(function (res) {
      HOME.data = res;
      homeForget();
      homeMenuClose();
      schedule();
    }, function () {
      msg.textContent = pst('home.saveError');
    }).then(function () {
      HOME.saving = false;
      save.disabled = false;
    });
  });
  document.body.appendChild(menu);
  var r = btn.getBoundingClientRect();
  var w = menu.offsetWidth;
  var left = isRtl() ? r.left : r.right - w;
  menu.style.top = Math.round(r.bottom + 6) + 'px';
  menu.style.left = Math.round(Math.max(8, Math.min(left, window.innerWidth - w - 8))) + 'px';
  HOME.menu = menu;
  document.addEventListener('mousedown', homeMenuOutside, true);
  document.addEventListener('keydown', homeMenuKey, true);
  var first = menu.querySelector('input');
  if (first) first.focus();
}

function homeDashboard() {
  if (root.getAttribute('data-pl-route') !== 'dashboard') {
    homeMenuClose();
    root.removeAttribute('data-pl-server');
    return;
  }
  var main = document.querySelector('#main > main');
  var flow = main && main.querySelector('div.text-3xl > number-flow-vue');
  var strip = flow && flow.closest('.rounded-md.shadow.bg-white');
  var host = strip && strip.parentElement && strip.parentElement.parentElement;
  if (!host) return;
  host.classList.add('pl-home-host');
  homeLoad(false);
  var mode = HOME.data ? homeServerMode() : 'collapsed';
  root.setAttribute('data-pl-server', mode);
  var keys = HOME.data ? homeCardKeys() : Object.keys(HOME_CARDS).slice(0, 4);
  var key = [plLang(), HOME.failed, HOME.online, mode, JSON.stringify(HOME.data), payHref()].join('|');
  var box = host.querySelector(':scope > .pl-home');
  var bar = host.querySelector(':scope > .pl-srv-bar');
  if (box && box.getAttribute('data-key') === key && bar) return;
  if (!box) {
    box = el('section', { class: 'pl-home', 'data-l10n-skip': '', 'aria-labelledby': 'pl-home-h' });
    host.insertBefore(box, host.firstChild);
  }
  box.setAttribute('data-key', key);
  box.innerHTML = '';
  var gear = el('button', { type: 'button', class: 'pl-home-gear', 'data-pl-home-gear': '', 'aria-haspopup': 'dialog', 'aria-label': pst('home.settings'), title: pst('home.settings'), html: plIcon('sliders'), onclick: function () { homeMenuOpen(gear); } });
  if (!HOME.data) gear.disabled = true;
  box.appendChild(el('div', { class: 'pl-home-head' }, el('div', { class: 'pl-home-heading' }, el('h2', { id: 'pl-home-h', text: pst('home.title') }), el('p', { class: 'pl-home-date', text: homeToday() })), gear));
  if (HOME.failed && !HOME.data) {
    box.appendChild(el('p', { class: 'pl-home-err' }, el('span', { text: pst('home.error') }), el('button', { type: 'button', text: pst('home.retry'), onclick: function () { homeLoad(true); } })));
  } else if (!HOME.data) {
    var sk = el('div', { class: 'pl-home-grid', 'aria-busy': 'true' });
    keys.forEach(function () { sk.appendChild(el('div', { class: 'pl-hk pl-hk-sk' }, el('div', { class: 'pl-hk-top' }, el('span', { class: 'pl-kpi-ic' }), el('span', { class: 'pl-sk-line' })), el('div', { class: 'pl-hk-body' }, el('span', { class: 'pl-sk-line pl-sk-big' }), el('span', { class: 'pl-sk-line pl-sk-small' })))); });
    box.appendChild(sk);
  } else if (!keys.length) {
    box.appendChild(el('p', { class: 'pl-home-empty', text: pst('home.none') }));
  } else {
    var grid = el('div', { class: 'pl-home-grid' });
    keys.forEach(function (k, i) { grid.appendChild(homeCard(k, i)); });
    box.appendChild(grid);
    if (!HOME.shown && !reduced()) {
      grid.classList.add('pl-home-in');
      var nf = function (x) { return homeFmt(Math.round(x)); };
      grid.querySelectorAll('.pl-hk-num[data-n]').forEach(function (n) {
        var v = Number(n.getAttribute('data-n'));
        if (v > 0) { n.textContent = homeFmt(0); countUp(n, v, nf); }
      });
      setTimeout(function () { grid.classList.remove('pl-home-in'); }, 900);
    }
    HOME.shown = true;
  }
  if (!bar) {
    bar = el('button', { type: 'button', class: 'pl-srv-bar', 'data-l10n-skip': '', onclick: function () {
      var next = homeServerMode() === 'open' ? 'collapsed' : 'open';
      if (homeRemember(next)) schedule();
    } });
    host.appendChild(bar);
  }
  if (bar.getAttribute('aria-expanded') === 'false' && mode === 'open' && !reduced()) {
    host.classList.add('pl-srv-opening');
    setTimeout(function () { host.classList.remove('pl-srv-opening'); }, 600);
  }
  bar.setAttribute('aria-expanded', mode === 'open' ? 'true' : 'false');
  bar.innerHTML = '';
  bar.appendChild(el('span', { class: 'pl-kpi-ic pl-tint-mute', 'aria-hidden': 'true', html: plIconD('server') }));
  bar.appendChild(el('span', { class: 'pl-srv-txt' }, el('b', { text: pst('srv.title') }), el('span', { text: pst('srv.hint') })));
  bar.appendChild(el('span', { class: 'pl-srv-act', text: pst(mode === 'open' ? 'srv.hide' : 'srv.show') }));
  bar.insertAdjacentHTML('beforeend', plIcon('down', 'pl-ic pl-srv-chev'));
}

function playerSkeleton() {
  if (root.getAttribute('data-pl-route') !== 'players-detail') return;
  var loader = document.querySelector('#main > main > div.flex.flex-col.flex-1 > div.flex.h-full > div.justify-center.py-10');
  if (!loader || loader.querySelector('.pl-ps')) return;
  var bar = function (w, hgt) { return el('span', { class: 'k-skel', style: 'width:' + w + ';height:' + hgt }); };
  var card = function (rows) {
    var c = el('div', { class: 'pl-ps-card' }, el('div', { class: 'pl-ps-row' }, bar('160px', '16px'), bar('96px', '32px')));
    for (var i = 0; i < rows; i++) c.appendChild(el('div', { class: 'pl-ps-row' }, bar((40 + (i * 17) % 35) + '%', '12px'), bar('64px', '12px')));
    return c;
  };
  loader.classList.add('pl-ps-host');
  loader.appendChild(el('div', { class: 'pl-ps', 'aria-busy': 'true', 'aria-hidden': 'true' },
    el('div', { class: 'pl-ps-head' }, el('span', { class: 'k-skel pl-ps-avatar' }), el('div', { class: 'pl-ps-lines' }, bar('180px', '20px'), bar('240px', '12px'))),
    el('div', { class: 'pl-ps-tabs' }, bar('48px', '12px'), bar('56px', '12px'), bar('64px', '12px'), bar('48px', '12px'), bar('56px', '12px')),
    card(3), card(4)));
}
