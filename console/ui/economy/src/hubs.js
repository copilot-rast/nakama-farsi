PH_ICONS['shop-tool'] = '<path d="M224,104a8,8,0,0,1-16,0V59.32l-66.33,66.34a8,8,0,0,1-11.32-11.32L196.68,48H152a8,8,0,0,1,0-16h64a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v72H48V80h72a8,8,0,0,0,0-16H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,128Z"/>';
var AREAS = [];
var AREA_BY = {};
var AREA_KEY = {};
var areaSeen = 0;
var areaFx = { key: '', links: null };

function areaEntry(x, tab, area, tool) {
  var key = x[0];
  var e = { key: key, slug: x[1] === undefined ? null : x[1], list: x[2] || null, tool: !!tool, tab: tab, area: area, label: x[3] || null };
  if (key.indexOf('#/') === 0) {
    e.foreign = true;
    e.href = key;
    e.id = 'x-' + key.slice(2).replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '');
    e.mod = moduleOfRoute(key);
  } else if (psSection(key)) {
    e.ps = true;
    e.id = key;
  } else {
    e.page = key;
    e.id = key;
  }
  return e;
}

function areaRegister(def) {
  var prev = AREA_BY[def.id];
  if (def.extend && prev) {
    (def.tabs || []).forEach(function (tab) { prev.def.tabs.splice(tab.at === undefined ? prev.def.tabs.length : tab.at, 0, tab); });
    (def.tools || []).forEach(function (x) { (prev.def.tools = prev.def.tools || []).push(x); });
    def = prev.def;
  } else if (def.extend) {
    return;
  }
  var area = { id: def.id, def: def, mode: def.mode, section: def.section || null, icon: def.icon || 'page', mod: def.mod || null, group: def.group || null, label: def.label || null, tabs: [], tools: [] };
  (def.tabs || []).forEach(function (td) {
    var tab = { id: td.id, area: area, icon: td.icon || null, label: td.label || null, lists: [], tools: [], also: (td.also || []).map(function (x) { return { href: x[0], label: x[1] || null }; }) };
    tab.lists = (td.lists || []).map(function (x) { return areaEntry(x, tab, area, false); });
    tab.tools = (td.tools || []).map(function (x) { return areaEntry(x, tab, area, true); });
    area.tabs.push(tab);
  });
  area.tools = (def.tools || []).map(function (x) { return areaEntry(x, null, area, true); });
  if (prev) AREAS.splice(AREAS.indexOf(prev), 1, area);
  else if (def.before && AREA_BY[def.before]) AREAS.splice(AREAS.indexOf(AREA_BY[def.before]), 0, area);
  else AREAS.push(area);
  AREA_BY[area.id] = area;
  areaIndex();
}

function areaIndex() {
  AREA_KEY = {};
  HUBS = {};
  HUB_OF = {};
  Object.keys(NAV).forEach(function (s) { NAV[s] = []; });
  AREAS.forEach(function (area) {
    var hub = area.section ? { section: area.section, tabs: [] } : null;
    areaEntries(area).forEach(function (e) {
      if (!AREA_KEY[e.key] || (AREA_KEY[e.key].tool && !e.tool)) AREA_KEY[e.key] = e;
      if (hub && e.page && e.slug !== null && SECTIONS[area.section] && SECTIONS[area.section].indexOf(e.page) !== -1 && !HUB_OF[e.page]) {
        hub.tabs.push([e.page, e.slug]);
        HUB_OF[e.page] = area.id;
      }
    });
    if (hub && hub.tabs.length) {
      HUBS[area.id] = hub;
      if (NAV[area.section]) NAV[area.section].push(area.id);
    }
  });
}

function areaEntries(area) {
  var out = [];
  area.tabs.forEach(function (tab) { out = out.concat(tab.lists, tab.tools); });
  return out.concat(area.tools);
}

function areaDrain() {
  var q = window.NakamaAreas;
  if (!q || !q.length || q.length === areaSeen) return;
  for (var i = areaSeen; i < q.length; i++) {
    var d = q[i];
    if (!d) continue;
    if (d.mode && d.modeDef && !AREA_MODES.some(function (m) { return m.id === d.mode; })) {
      var after = d.modeDef.after ? AREA_MODES.map(function (m) { return m.id; }).indexOf(d.modeDef.after) : -1;
      AREA_MODES.splice(after === -1 ? AREA_MODES.length : after + 1, 0, { id: d.mode, icon: d.modeDef.icon || 'page', label: d.modeDef.label || null });
    }
    if (d.groupMode) Object.keys(d.groupMode).forEach(function (g) { AREA_GROUP_MODE[g] = d.groupMode[g]; });
    if (d.psLinks) d.psLinks.forEach(function (l) { PS_LINKS.push(l); });
    if (d.id) areaRegister(d);
  }
  areaSeen = q.length;
}

AREA_DEFS.forEach(areaRegister);

function textFor(v) {
  if (!v) return '';
  if (typeof v === 'string') return has(v) ? t(v) : v;
  return v[lang()] || v.en || v.fa || '';
}

function areaDrawer() {
  var drawer = document.querySelector('.x-drawer');
  var key = drawer ? drawer.querySelectorAll('a[href]').length + '|' + (drawer.textContent || '').length : '';
  if (areaFx.links && areaFx.key === key) return areaFx.links;
  var links = {};
  if (drawer) Array.prototype.forEach.call(drawer.querySelectorAll('a[href^="#/"]'), function (a) {
    if (a.closest('[data-economy-nav],[data-ps-nav]')) return;
    var path = a.getAttribute('href').split('?')[0];
    var badgeEl = a.querySelector('.eco-nav-badge, .eco-nav-dot, [class*="-nav-badge"], [class*="badge"]');
    var n = 0;
    if (badgeEl) n = parseInt(String(badgeEl.textContent || '').replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[^0-9]/g, ''), 10) || 1;
    var span = a.querySelector('span');
    var text = (span && span.textContent.trim()) || a.textContent.trim();
    if (badgeEl && badgeEl.textContent) text = text.replace(badgeEl.textContent, '').trim();
    links[path] = { href: a.getAttribute('href'), badge: n, text: text, group: (a.closest('[data-plane-group],[data-ik-group]') || { getAttribute: function () { return null; } }).getAttribute('data-plane-group') };
  });
  areaFx = { key: key, links: links };
  return links;
}

function areaGroupLinks(group) {
  var links = areaDrawer();
  var out = Object.keys(links).filter(function (p) { return links[p].group === group; }).map(function (p) { return links[p]; });
  if (!out.length && group === 'itemkinds' && window.NakamaItemKinds && token()) {
    out = window.NakamaItemKinds.pages().map(function (x) { return { href: x.href, badge: 0, text: x.label, group: group }; });
  }
  return out;
}

function entryOk(e) {
  if (e.foreign) {
    if (e.mod && !moduleOn(e.mod)) return false;
    if (e.area.mod && !moduleOn(e.area.mod)) return false;
    var path = e.href.split('?')[0];
    if (areaDrawer()[path]) return true;
    if (path.indexOf('#/pp/') === 0 && window.NakamaPp && token()) return window.NakamaPp.pages().some(function (x) { return x.href === path; });
    return !!(e.area.group && areaGroupLinks(e.area.group).some(function (l) { return l.href.split('?')[0] === path; }));
  }
  if (e.ps) return psAllowed().some(function (s) { return s.id === e.key; });
  return pageAllowed(e.page);
}

function areaTabsOf(area) {
  if (area.group) {
    var known = {};
    areaEntries(area).forEach(function (e) { known[e.key] = true; });
    var dyn = areaGroupLinks(area.group).filter(function (l) { return !known[l.href.split('?')[0]]; });
    var sig = dyn.map(function (l) { return l.href + '=' + l.text; }).join('|');
    if (area.dynSig !== sig) {
      area.dynSig = sig;
      var tabs = area.def.tabs.slice();
      var many = dyn.length > 6;
      if (many) tabs.push({ id: 'all', lists: dyn.map(function (l) { return [l.href.split('?')[0], null, null, l.text]; }) });
      else dyn.forEach(function (l, i) { tabs.push({ id: 'k' + i, label: l.text, lists: [[l.href.split('?')[0], null, null, l.text]] }); });
      area.dyn = [];
      tabs.forEach(function (td) {
        var tab = { id: td.id, area: area, icon: td.icon || 'package', label: td.label || null, lists: [], tools: [] };
        tab.lists = (td.lists || []).map(function (x) { var e = areaEntry(x, tab, area, false); AREA_KEY[e.key] = e; return e; });
        tab.tools = (td.tools || []).map(function (x) { var e = areaEntry(x, tab, area, true); AREA_KEY[e.key] = AREA_KEY[e.key] || e; return e; });
        area.dyn.push(tab);
      });
    }
    return area.dyn;
  }
  return area.tabs;
}

function tabLists(tab) {
  return tab.lists.filter(entryOk);
}

function tabTools(area, tab, list) {
  return tab.tools.concat(area.tools).filter(function (e) { return (!e.list || e.list === list) && entryOk(e); });
}

function areaVisibleTabs(area) {
  if (area.mod && !moduleOn(area.mod)) return [];
  return areaTabsOf(area).filter(function (tab) { return tabLists(tab).length > 0; });
}

function areaVisible(area) {
  return areaVisibleTabs(area).length > 0;
}

var areaLastList = {};

function tabTarget(tab) {
  var lists = tabLists(tab);
  var last = areaLastList[tab.area ? tab.area.id + '/' + tab.id : tab.id];
  return lists.filter(function (e) { return e.key === last; })[0] || lists[0] || null;
}

function areaTarget(area) {
  var tabs = areaVisibleTabs(area);
  if (!tabs.length) return null;
  var last = hubLast[area.id];
  var hit = last ? AREA_KEY[last] : null;
  if (hit && hit.area === area && entryOk(hit) && !hit.tool) return hit;
  return tabTarget(tabs[0]);
}

function entryHref(e, query) {
  if (e.foreign) return e.href;
  if (e.ps) return hashFor(e.key);
  return hashFor(e.page, null, query || null);
}

function entryOf(key) {
  areaDrain();
  return AREA_KEY[key] || null;
}

function entryIsList(e) {
  return !!e && !e.tool;
}

function entryIsSettings(e) {
  if (e.ps) return false;
  return e.foreign ? /\/settings$/.test(e.href) : /-settings$/.test(e.page);
}

function entryListOf(e) {
  if (!e) return null;
  if (!e.tool) return e;
  var tab = entryTab(e);
  if (!tab) return null;
  if (e.list) return AREA_KEY[e.list] || tabTarget(tab);
  return tabTarget(tab);
}

function entryTab(e) {
  if (!e) return null;
  if (e.tab) return e.tab;
  var cur = areaFx.tab;
  if (cur && cur.area === e.area) return cur;
  return areaVisibleTabs(e.area)[0] || null;
}

function areaPanelPage(page) {
  var e = entryOf(page);
  if (!e || e.foreign || e.ps || !e.tool || !entryIsSettings(e) || e.area.def.fullSettings) return false;
  var list = entryListOf(e);
  return !!list && !!list.page && !list.foreign;
}

function areaLabel(area) {
  if (area.label) return textFor(area.label);
  return has('nav.' + area.id + '.area') ? t('nav.' + area.id + '.area') : t('nav.' + area.id);
}

function tabLabelOf(tab) {
  if (tab.label) return textFor(tab.label);
  if (has('hub.tab.' + tab.area.id + '.' + tab.id)) return t('hub.tab.' + tab.area.id + '.' + tab.id);
  return entryLabel(tab.lists[0]);
}

function entryLabel(e) {
  if (!e) return '';
  if (e.label) return textFor(e.label);
  if (has('hub.list.' + e.area.id + '.' + e.id)) return t('hub.list.' + e.area.id + '.' + e.id);
  if (has('hub.list.' + e.id)) return t('hub.list.' + e.id);
  if (e.foreign) { var l = areaDrawer()[e.href.split('?')[0]]; return l ? l.text : e.href; }
  if (e.ps) return t(psSection(e.key).label);
  return has('tab.' + e.page) ? t('tab.' + e.page) : t('nav.' + e.page);
}

function toolLabel(e) {
  if (e.label) return textFor(e.label);
  if (has('hub.tool.' + e.area.id + '.' + e.id)) return t('hub.tool.' + e.area.id + '.' + e.id);
  if (has('hub.tool.' + e.id)) return t('hub.tool.' + e.id);
  return entryLabel(e);
}

function entrySearchLabel(e) {
  if (e.label) return textFor(e.label);
  if (has('pal.' + e.id)) return t('pal.' + e.id);
  if (e.foreign) { var l = areaDrawer()[e.href.split('?')[0]]; if (l && l.text) return l.text; }
  if (e.page) return t('nav.' + e.page);
  return e.tool ? toolLabel(e) : entryLabel(e);
}

function entryBadge(e) {
  if (e.foreign) { var l = areaDrawer()[e.href.split('?')[0]]; return l ? l.badge : 0; }
  return e.page ? pageOnlyBadge(e.page) || 0 : 0;
}

function tabBadge(tab) {
  return tabLists(tab).reduce(function (n, e) { return n + entryBadge(e); }, 0);
}

function areaBadge(area) {
  return areaVisibleTabs(area).reduce(function (n, tab) { return n + tabBadge(tab); }, 0);
}

function toolIcon(e) {
  var k = e.key;
  if (entryIsSettings(e) || e.ps && /settings|source|voice/.test(k)) return 'shop-settings';
  if (/preview/.test(k)) return 'shop-preview';
  if (/report|log|runs|stats|ingest/.test(k)) return 'shop-report';
  if (/rules|titles/.test(k)) return 'shop-rules';
  if (k === 'payment-methods') return 'payment-methods';
  return 'shop-tool';
}

function hubStrip(key, foreign) {
  var e = entryOf(key);
  if (!e) return null;
  var area = e.area;
  var tabs = areaVisibleTabs(area);
  var cur = entryTab(e);
  areaFx.tab = cur;
  var el = h('div', { class: 'eco-hub', 'data-hub': area.id, 'data-hub-key': e.id });
  if (tabs.length > 1) {
    var nav = h('nav', { class: 'eco-tabs', 'aria-label': areaLabel(area), 'data-economy-tabs': area.id });
    tabs.forEach(function (tab) {
      var target = tabTarget(tab);
      if (!target) return;
      var on = tab === cur;
      var badge = tabBadge(tab);
      nav.appendChild(h('a', { href: entryHref(target, on ? null : lastQuery[target.key]), class: 'eco-tab', 'aria-current': on ? 'page' : null, 'data-economy-tab': tab.id, 'data-hub-tab': tab.id },
        tabIcon(area, tab, target), h('span', { text: tabLabelOf(tab) }), badge ? h('span', { class: 'eco-tab-badge tabular-nums', text: fmtNum(badge) }) : null));
    });
    el.appendChild(nav);
  }
  var sub = cur ? hubSubrow(area, cur, e) : null;
  if (sub) el.appendChild(sub);
  if (!el.firstChild) return null;
  return { label: areaLabel(area), el: el };
}

function tabIcon(area, tab, target) {
  if (area.id === 'shop' && SHOP_ICON[tab.id]) return icon(SHOP_ICON[tab.id], 'h-4 w-4');
  if (target.page && !tab.icon) return icon(target.page, 'h-4 w-4');
  var P = window.NakamaPlane;
  var box = h('span', { class: 'eco-tab-ic', 'aria-hidden': 'true' });
  if (P && P.icon) box.innerHTML = P.icon(tab.icon || (P.iconFor ? P.iconFor(target.href) : 'page'), 'h-4 w-4');
  return box;
}

function hubSubrow(area, tab, e) {
  var list = entryListOf(e);
  var lists = tabLists(tab);
  var tools = tabTools(area, tab, list ? list.key : null);
  var start = null;
  if (e.tool && !areaPanelPage(e.key) && list) {
    start = h('a', { href: entryHref(list, lastQuery[list.key]), class: 'eco-hub-back', 'data-hub-back': list.id }, icon('back', 'h-4 w-4 eco-hub-back-ic'), h('span', { text: t('hub.back', { name: lists.length > 1 ? entryLabel(list) : tabLabelOf(tab) }) }));
  } else if (lists.length > 1) {
    start = h('div', { class: 'eco-seg eco-hub-seg inline-flex items-center gap-0.5 rounded-md p-0.5', role: 'tablist', 'aria-label': tabLabelOf(tab) });
    lists.forEach(function (x) {
      var on = list && x.key === list.key;
      var badge = entryBadge(x);
      start.appendChild(h('a', { href: entryHref(x, on ? null : lastQuery[x.key]), role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'eco-seg-btn inline-flex items-center gap-1.5 rounded font-medium px-3 py-1.5 text-sm' + (on ? ' eco-seg-on' : ''), 'data-hub-list': x.id },
        h('span', { text: entryLabel(x) }), badge ? h('span', { class: 'eco-tab-badge tabular-nums', text: fmtNum(badge) }) : null));
    });
  }
  if (!start && !tools.length) return null;
  var box = h('div', { class: 'eco-hub-tools' });
  var normal = tools.filter(function (x) { return !entryIsSettings(x) && !(x.ps && /settings|source/.test(x.key)); });
  var settings = tools.filter(function (x) { return normal.indexOf(x) === -1; });
  normal.forEach(function (x) { box.appendChild(hubToolLink(x, e)); });
  if (settings.length && normal.length) box.appendChild(h('span', { class: 'eco-hub-sep', 'aria-hidden': 'true' }));
  settings.forEach(function (x) { box.appendChild(hubToolLink(x, e)); });
  return h('div', { class: 'eco-hub-sub', 'data-hub-sub': tab.id }, start || h('span', {}), tools.length ? box : null);
}

function hubToolLink(x, e) {
  var on = x.key === e.key;
  var a = h('a', { href: entryHref(x, on ? null : lastQuery[x.key]), class: 'eco-hub-tool', 'aria-current': on ? 'page' : null, 'data-hub-tool': x.id }, icon(toolIcon(x), 'h-4 w-4'), h('span', { text: toolLabel(x) }));
  if (x.ps) a.addEventListener('click', psEnter);
  return a;
}

function areaRemember(e) {
  if (!e) return;
  hubLast[e.area.id] = e.tool ? (entryListOf(e) || e).key : e.key;
  var list = entryListOf(e);
  var tab = entryTab(e);
  if (list && tab) areaLastList[e.area.id + '/' + tab.id] = list.key;
}

function foreignHit(hash) {
  areaDrain();
  var path = (hash || '').split('?')[0];
  if (!/^#\//.test(path) || path === '#/') return null;
  var best = null;
  AREAS.forEach(function (area) {
    areaTabsOf(area);
  });
  Object.keys(AREA_KEY).forEach(function (k) {
    var e = AREA_KEY[k];
    if (!e.foreign) return;
    var base = e.href.split('?')[0];
    var deep = base.split('/').length > 2;
    if (path === base || (deep && path.indexOf(base + '/') === 0)) {
      if (!best || base.length > best.href.split('?')[0].length) best = e;
    }
  });
  return best && entryOk(best) ? best : null;
}

function foreignHost() {
  var roots = document.querySelectorAll('#main > [id$="-root"]:not(#economy-root)');
  for (var i = 0; i < roots.length; i++) if (roots[i].offsetParent !== null || roots[i].getClientRects().length) return { el: roots[i], bundle: true };
  var mains = document.querySelectorAll('#main > main');
  for (var j = 0; j < mains.length; j++) if (mains[j].style.display !== 'none') return { el: mains[j], bundle: false };
  return null;
}

function foreignChrome(on) {
  var old = document.querySelectorAll('[data-hub-foreign]');
  var e = on ? foreignHit(location.hash) : null;
  var host = e ? foreignHost() : null;
  if (!e || !host || host.el.querySelector('[data-hub-skip]')) {
    Array.prototype.forEach.call(old, function (x) { x.remove(); });
    return;
  }
  areaRemember(e);
  var tabs = areaVisibleTabs(e.area);
  var strip = hubStrip(e.key, true);
  if (!strip) { Array.prototype.forEach.call(old, function (x) { x.remove(); }); return; }
  var key = lang() + '|' + e.key + '|' + strip.el.outerHTML.length + '|' + tabs.length + '|' + areaBadge(e.area);
  var h1 = host.bundle ? host.el.querySelector('h1') : null;
  var head = h1 && h1.parentElement && h1.parentElement.parentElement && host.el.contains(h1.parentElement.parentElement) ? h1.parentElement.parentElement : null;
  var cur = old.length === 1 ? old[0] : null;
  var placed = cur && cur.getAttribute('data-key') === key && (head ? cur.previousElementSibling === head : host.bundle ? cur.parentElement === host.el || (host.el.firstElementChild && cur.parentElement === host.el.firstElementChild) : cur.nextElementSibling === host.el);
  if (placed) return;
  Array.prototype.forEach.call(old, function (x) { x.remove(); });
  var box = h('div', { class: 'eco-hub-foreign' + (host.bundle ? '' : ' eco-hub-native'), 'data-hub-foreign': e.area.id, 'data-key': key, 'data-l10n-skip': '', 'data-economy': 'hub' }, strip.el);
  box.setAttribute('dir', document.documentElement.getAttribute('dir') || 'ltr');
  if (head) head.after(box);
  else if (host.bundle) (host.el.firstElementChild || host.el).prepend(box);
  else host.el.before(box);
}

function aliasHit(hash) {
  var path = (hash || '').split('?')[0];
  var hit = null;
  AREAS.forEach(function (area) {
    if (hit) return;
    areaVisibleTabs(area).forEach(function (tab) {
      if (hit || !tab.also) return;
      tab.also.forEach(function (a) { if (!hit && a.href.split('?')[0] === path) hit = { tab: tab, label: a.label }; });
    });
  });
  if (!hit) return null;
  var e = tabTarget(hit.tab);
  return e ? { entry: e, label: textFor(hit.label) } : null;
}

function areaAt(hash) {
  var r = parseRoute(hash);
  var e = null;
  var alias = null;
  if (r && r.section !== PS_ROUTE) e = entryOf(r.page);
  else if (!r) e = foreignHit(hash);
  if (!e && !r) { alias = aliasHit(hash); e = alias ? alias.entry : null; }
  if (!e) return null;
  var tab = entryTab(e);
  var list = entryListOf(e);
  if (alias) return {
    mode: e.area.mode,
    area: { id: e.area.id, label: areaLabel(e.area), href: (function () { var x = areaTarget(e.area); return x ? entryHref(x) : ''; })() },
    tab: tab ? { id: tab.id, label: tabLabelOf(tab), href: entryHref(e), multi: areaVisibleTabs(e.area).length > 1 } : null,
    entry: { id: e.id + '-alias', label: alias.label, tool: true, multi: false, list: '' }
  };
  return {
    mode: e.area.mode,
    area: { id: e.area.id, label: areaLabel(e.area), href: (function () { var x = areaTarget(e.area); return x ? entryHref(x) : ''; })() },
    tab: tab ? { id: tab.id, label: tabLabelOf(tab), href: (function () { var x = tabTarget(tab); return x ? entryHref(x) : ''; })(), multi: areaVisibleTabs(e.area).length > 1 } : null,
    entry: { id: e.id, label: e.tool ? toolLabel(e) : entryLabel(e), tool: e.tool, multi: tab ? tabLists(tab).length > 1 : false, list: list && list !== e ? entryLabel(list) : '' }
  };
}

function modeLabel(m) {
  if (m.label) return textFor(m.label);
  return t('mode.' + m.id);
}

function areaPaths(area) {
  var out = [];
  if (area.section && HUBS[area.id]) out.push('#/' + area.section + '/' + area.id);
  areaEntries(area).concat(area.dyn ? [].concat.apply([], area.dyn.map(function (tb) { return tb.lists.concat(tb.tools); })) : []).forEach(function (e) {
    var p = e.foreign ? e.href.split('?')[0] : e.page ? hashFor(e.page).split('?')[0] : null;
    if (p && out.indexOf(p) === -1) out.push(p);
  });
  if (area.group) areaGroupLinks(area.group).forEach(function (l) { var p = l.href.split('?')[0]; if (out.indexOf(p) === -1) out.push(p); });
  area.tabs.forEach(function (tab) { (tab.also || []).forEach(function (a) { var p = a.href.split('?')[0]; if (out.indexOf(p) === -1) out.push(p); }); });
  return out;
}

function areaModel() {
  areaDrain();
  if (!token()) return null;
  var areas = [];
  if (PS_LINKS.length) areas.push({ id: 'ps-links', mode: 'settings', hidden: true, match: PS_LINKS.map(function (l) { return l.href.split('?')[0]; }) });
  AREAS.forEach(function (area) {
    var paths = areaPaths(area);
    if (!areaVisible(area)) { areas.push({ id: area.id, mode: area.mode, hidden: true, match: paths }); return; }
    var target = areaTarget(area);
    areas.push({ id: area.id, mode: area.mode, label: areaLabel(area), icon: area.icon, href: target ? entryHref(target, lastQuery[target.key]) : '', match: paths, badge: areaBadge(area) });
  });
  return { modes: AREA_MODES.map(function (m) { return { id: m.id, label: modeLabel(m), icon: m.icon, order: m.order || null }; }), areas: areas, groupMode: AREA_GROUP_MODE };
}

function areaSearch() {
  areaDrain();
  var out = [];
  PS_LINKS.filter(psLinkOk).forEach(function (l) { out.push({ label: textFor(l.label), href: l.href, group: t('ps.title') + ' · ' + t('ps.group.' + l.group), tab: true, icon: 'settings' }); });
  AREAS.forEach(function (area) {
    if (!areaVisible(area)) return;
    var mode = AREA_MODES.filter(function (m) { return m.id === area.mode; })[0];
    var group = (mode ? modeLabel(mode) + ' · ' : '') + areaLabel(area);
    var seen = {};
    areaVisibleTabs(area).forEach(function (tab) {
      tabLists(tab).concat(tabAllTools(area, tab)).forEach(function (e) {
        if (seen[e.key]) return;
        seen[e.key] = true;
        var label = entrySearchLabel(e);
        if (!e.tool && tab.lists.length === 1 && areaVisibleTabs(area).length === 1 && label === areaLabel(area)) return;
        out.push({ label: label, href: entryHref(e), group: group, tab: true, ps: !!e.ps, icon: e.page ? null : 'page' });
      });
    });
  });
  return out;
}

function hubBadgeSet(a, n) {
  var b = a.querySelector('.eco-tab-badge');
  if (!n) { if (b) b.remove(); return; }
  var txt = fmtNum(n);
  if (!b) a.appendChild(h('span', { class: 'eco-tab-badge tabular-nums', text: txt }));
  else if (b.textContent !== txt) b.textContent = txt;
}

function hubPaintBadges() {
  Array.prototype.forEach.call(document.querySelectorAll('.eco-hub[data-hub]'), function (box) {
    var area = AREA_BY[box.getAttribute('data-hub')];
    if (!area) return;
    areaVisibleTabs(area).forEach(function (tab) {
      var a = box.querySelector('a[data-hub-tab="' + tab.id + '"]');
      if (a) hubBadgeSet(a, tabBadge(tab));
      tab.lists.forEach(function (e) {
        var l = box.querySelector('a[data-hub-list="' + e.id + '"]');
        if (l) hubBadgeSet(l, entryBadge(e));
      });
    });
  });
}

function tabAllTools(area, tab) {
  return tab.tools.concat(area.tools).filter(entryOk);
}
