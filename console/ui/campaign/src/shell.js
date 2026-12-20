var CG_ROOT = 'campaign-root';
var CG_PAGES = ['chapters', 'stages', 'freeride', 'report', 'settings'];
var CG_RENDER = { chapters: chaptersPage, stages: stagesPage, freeride: freeridePage, report: reportPage, settings: campaignSettingsPage };
var CG_HASH = /^#\/campaign(?:\/([^/?]*))?/;
var cgPending = null;
var cgRouter = null;
var cgMounted = null;
var cgScheduled = false;

function cgRoute(hash) {
  var m = CG_HASH.exec(hash === undefined ? location.hash : hash);
  if (!m) return null;
  return CG_PAGES.indexOf(m[1]) !== -1 ? m[1] : CG_PAGES[0];
}

function cgAllowed() {
  return !!token();
}

function cgTitle() {
  var page = cgRoute();
  return t('group') + (page ? ' - ' + t('nav.' + page) : '');
}

function cgAddRoutes() {
  var nc = window.NakamaConsole;
  var r = nc && nc.router;
  if (!r || cgRouter) return !!cgRouter;
  try {
    if (!r.hasRoute('campaign')) {
      var layout = r.resolve('/').matched[0];
      r.addRoute({ path: '/campaign/:rest(.*)*', component: layout.components.default, meta: { requiresAuth: true }, children: [{ path: '', name: 'campaign', component: { name: 'CampaignPage', render: function () { return null; } }, meta: { get title() { return cgTitle(); } } }] });
    }
    cgRouter = r;
  } catch (e) {
    return false;
  }
  if (cgPending) {
    var target = cgPending;
    cgPending = null;
    r.replace(target.slice(1));
  }
  return true;
}

function cgNavLink(page, active) {
  var on = page === active;
  return h('li', {}, h('a', { href: '#/campaign/' + page, 'data-campaign-nav': page, 'aria-current': on ? 'page' : null,
    class: 'h-[37px] px-3 py-2 flex items-center gap-2 text-secondary-800 hover:text-primary-700 dark:text-[#afbccb] dark:hover:text-primary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-md border-l-[2px] border-transparent' + (on ? ' !text-primary-700 dark:!text-primary-300 !bg-secondary-50 dark:!bg-secondary-800 !border-primary-700' : '') },
    h('div', { class: 'font-medium relative truncate flex-1' }, h('span', { text: t('nav.' + page) }))));
}

var cgNavSettings = false;
function cgVisiblePages(active) {
  if (!cgNavSettings && token()) {
    cgNavSettings = true;
    loadCgSettings().then(cgSchedule, function () { cgNavSettings = false; });
  }
  var off = cgSettingsCache && cgSettingsCache.settings && cgSettingsCache.settings.freeride && !cgSettingsCache.settings.freeride.tableEnabled;
  return CG_PAGES.filter(function (p) { return p !== 'freeride' || !off || active === 'freeride'; });
}

function cgModOn(id) {
  var M = window.NakamaConsole && window.NakamaConsole.modules;
  return !M || !M.on || M.on(id);
}

function cgSyncNav(active) {
  var dev = document.querySelector('.x-drawer a[href="#/api-explorer"], .x-drawer a[href="#/runtime"]');
  var group = dev && dev.closest('.x-drawer .grid > div');
  var existing = document.querySelector('[data-campaign-group]');
  if (!group || !cgAllowed() || !cgModOn('campaign')) { if (existing) existing.remove(); return; }
  var target = document.querySelector('.x-drawer [data-shopx-group]') || document.querySelector('.x-drawer [data-account-group]') || document.querySelector('.x-drawer [data-analytics-group]') || group;
  var key = cgLang() + '|' + active + '|' + cgVisiblePages(active).length;
  if (existing && existing.getAttribute('data-key') === key && existing.nextElementSibling === target) return;
  var built = h('div', { 'data-campaign-group': '', 'data-l10n-skip': '', 'data-key': key, class: 'eco-nav-next' },
    h('div', { class: 'mb-2 text-secondary-500 font-bold tracking-wide uppercase truncate h-4 px-3 text-[10px]', text: t('group') }),
    h('nav', { 'aria-label': t('group') }, h('ul', { class: 'space-y-0.5' }, cgVisiblePages(active).map(function (p) { return cgNavLink(p, active); }))));
  if (existing) existing.remove();
  target.before(built);
}

function cgShowMains() {
  var hidden = document.querySelectorAll('[data-campaign-hidden]');
  for (var i = 0; i < hidden.length; i++) { hidden[i].style.display = ''; hidden[i].removeAttribute('data-campaign-hidden'); }
}

function cgUnmount() {
  var root = document.getElementById(CG_ROOT);
  if (root) root.remove();
  cgShowMains();
  closePanel();
  cgMounted = null;
}

function cgSync() {
  cgAddRoutes();
  var page = cgRoute();
  cgSyncNav(page);
  cgPlayerCard();
  if (!page) { if (cgMounted || document.getElementById(CG_ROOT)) cgUnmount(); return; }
  var mains = document.querySelectorAll('#main > main');
  if (!mains.length) return;
  for (var i = 0; i < mains.length; i++) {
    if (mains[i].style.display !== 'none') { mains[i].style.display = 'none'; mains[i].setAttribute('data-campaign-hidden', ''); }
  }
  var root = document.getElementById(CG_ROOT);
  if (!root) {
    root = h('div', { id: CG_ROOT, class: 'flex flex-col flex-1 pt-4', 'data-l10n-skip': '', 'data-campaign': 'root' });
    cgMounted = null;
  }
  if (root.previousElementSibling !== mains[mains.length - 1]) mains[mains.length - 1].after(root);
  var key = page + '|' + cgLang() + '|' + cgModOn('campaign') + (page === 'stages' || page === 'report' ? '|' + location.hash : '');
  if (cgMounted !== key) {
    cgMounted = key;
    closePanel();
    clear(root).appendChild(skelPage(page));
    if (cgModOn('campaign')) CG_RENDER[page](root);
    else window.NakamaConsole.modules.offPage(root, 'campaign');
  }
  cgKitify(document.getElementById(CG_ROOT));
  cgKitify(document.querySelector('[data-campaign="panel"]'));
}

function cgKitify(scope) {
  if (!scope) return;
  var kit = window.NakamaKit;
  if (kit && kit.adoptSelect) Array.prototype.forEach.call(scope.querySelectorAll('select:not(.k-select-native)'), function (el) { kit.adoptSelect(el); });
  Array.prototype.forEach.call(scope.querySelectorAll('input[type=checkbox]:not([role=switch]):not(.cg-check):not(.k-check-box)'), function (el) { el.classList.add('k-check-box'); });
  Array.prototype.forEach.call(scope.querySelectorAll('input[type=radio]:not(.cg-radio)'), function (el) { el.classList.add('cg-radio'); });
  Array.prototype.forEach.call(scope.querySelectorAll('textarea.k-input:not(.k-textarea)'), function (el) { el.classList.add('k-textarea'); });
  Array.prototype.forEach.call(scope.querySelectorAll('.cg-rows .k-btn--danger, .cg-row .k-btn--danger, .cg-track .k-btn--danger'), function (b) { b.classList.remove('k-btn--danger'); b.classList.add('k-btn--danger-ghost'); });
  Array.prototype.forEach.call(scope.querySelectorAll('.cg-filters .k-field'), function (f) {
    if (f.kChip) return;
    var lab = f.querySelector(':scope > .k-field-label');
    if (!lab) return;
    var btn = f.querySelector('.k-select-btn');
    var inp = f.querySelector('input:not([type=checkbox]):not([type=radio])');
    if (btn) {
      btn.classList.add('k-select-btn--chip');
      btn.insertBefore(h('span', { class: 'k-select-chip', text: lab.textContent }), btn.firstChild);
    } else if (inp) {
      var hint = f.querySelector(':scope > .k-field-hint');
      if (hint && hint.textContent) { inp.placeholder = hint.textContent; hint.hidden = true; hint.style.display = 'none'; }
      else if (!inp.placeholder) inp.placeholder = lab.textContent;
      if (!inp.getAttribute('aria-label')) inp.setAttribute('aria-label', lab.textContent);
    } else return;
    f.kChip = true;
    lab.classList.add('sr-only');
    f.classList.add('cg-ffield');
  });
  cgListify(scope);
}

function cgSchedule() {
  if (cgScheduled) return;
  cgScheduled = true;
  requestAnimationFrame(function () { cgScheduled = false; cgSync(); });
}

function cgBoot() {
  window.addEventListener('hashchange', cgSchedule);
  window.addEventListener('popstate', cgSchedule);
  window.addEventListener('nakama-console:ready', cgSchedule);
  window.addEventListener('nakama-console:modules', cgSchedule);
  new MutationObserver(cgSchedule).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function () { cgMounted = null; cgSchedule(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var waited = 0;
  var poll = setInterval(function () {
    waited += 100;
    if (cgAddRoutes() || waited > 8000) clearInterval(poll);
  }, 100);
  cgSync();
}

window.NakamaCampaign = { version: 1, pages: function () { return cgVisiblePages('').map(function (p) { return { id: p, href: '#/campaign/' + p, label: t('nav.' + p) }; }); } };

if (CG_HASH.test(location.hash)) {
  cgPending = location.hash;
  history.replaceState(history.state, '', location.pathname + location.search + '#/');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cgBoot);
else cgBoot();

function cgListify(scope) {
  var kit = window.NakamaKit;
  if (!scope || !kit) return;
  Array.prototype.forEach.call(scope.querySelectorAll('.k-table .k-btn--danger'), function (b) {
    b.classList.remove('k-btn--danger', 'k-btn--md');
    b.classList.add('k-btn--danger-ghost', 'k-btn--sm');
  });
  Array.prototype.forEach.call(scope.querySelectorAll('.k-page-actions .k-btn--primary'), function (b) {
    if (!b.querySelector('.k-ic')) b.insertBefore(kit.icon('plus'), b.firstChild);
  });
  Array.prototype.forEach.call(scope.querySelectorAll('.cg-filters:not(.k-toolbar)'), function (bar) {
    var card = h('div', { class: 'k-card k-list cg-list' });
    var head = h('div', { class: 'k-list-head' });
    var body = h('div', { class: 'cg-list-body' });
    bar.parentNode.insertBefore(card, bar);
    while (card.nextSibling) body.appendChild(card.nextSibling);
    body.removeChild(bar);
    card.appendChild(head);
    card.appendChild(body);
    bar.className = 'k-toolbar cg-filters';
    bar.setAttribute('role', 'search');
    var filters = h('div', { class: 'k-toolbar-filters' });
    var search = null;
    var end = null;
    function place() {
      var strays = Array.prototype.filter.call(bar.children, function (c) { return c !== search && c !== filters && c !== end; });
      if (!strays.length) return;
      strays.forEach(function (f) {
        if (!f.matches('.k-field') && !f.querySelector('.k-field') && f.querySelector('.k-btn')) {
          Array.prototype.forEach.call(f.querySelectorAll('.k-btn'), function (b) {
            b.classList.remove('k-btn--md');
            b.classList.add('k-btn--sm');
            if (b.classList.contains('k-btn--danger')) { b.classList.remove('k-btn--danger'); b.classList.add('k-btn--danger-ghost'); }
            end.insertBefore(b, end.firstChild);
          });
          f.remove();
          return;
        }
        var inp = !search && !f.querySelector('.k-select-btn, .nd-field') ? f.querySelector('input.k-input') : null;
        if (inp) {
          search = h('label', { class: 'k-search cg-search' }, kit.icon('search'), inp);
          f.remove();
          return;
        }
        filters.appendChild(f);
      });
      if (search && search.parentNode !== bar) bar.insertBefore(search, bar.firstChild);
      if (filters.children.length && filters.parentNode !== bar) bar.insertBefore(filters, end);
    }
    var count = h('span', { class: 'k-count', 'aria-live': 'polite', 'data-list-count': '' });
    var refresh = kit.button({ variant: 'ghost', size: 'sm', icon: 'refresh', title: kit.text({ fa: 'تازه‌سازی', en: 'Refresh' }), class: 'k-refresh', onclick: function () {
      refresh.classList.remove('k-spin-once');
      void refresh.offsetWidth;
      refresh.classList.add('k-spin-once');
      var sel = bar.querySelector('select');
      if (sel) { sel.dispatchEvent(new Event('change', { bubbles: true })); return; }
      var inp = bar.querySelector('input');
      if (inp) inp.dispatchEvent(new Event('input', { bubbles: true }));
    } });
    refresh.setAttribute('data-list-refresh', '');
    end = h('div', { class: 'k-toolbar-end' }, count, refresh);
    bar.appendChild(end);
    place();
    head.appendChild(bar);
    new MutationObserver(function () {
      if (!Array.prototype.some.call(bar.children, function (c) { return c !== search && c !== filters && c !== end; })) return;
      cgKitify(scope);
      place();
    }).observe(bar, { childList: true });
    function paint() {
      var pg = body.querySelector('.k-pager[data-total]');
      var n = body.querySelector('[aria-busy=true]') ? 0 : pg ? Number(pg.getAttribute('data-total')) || 0 : body.querySelectorAll('tbody > tr').length;
      var txt = n ? kit.text({ fa: kit.fmtNum(n) + ' مورد', en: n + (n === 1 ? ' item' : ' items') }) : '';
      if (count.textContent !== txt) count.textContent = txt;
    }
    new MutationObserver(paint).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy', 'data-total'] });
    paint();
  });
}
