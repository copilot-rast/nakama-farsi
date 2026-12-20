var PQ_ROOT = 'pp-root';
var PQ_PAGES = ['garage', 'garage-parts', 'garage-sync', 'garage-settings', 'heli', 'heli-parts', 'heli-sync', 'heli-settings', 'weapon', 'weapon-sync', 'weapon-settings', 'weapon-shooting', 'story', 'story-levels', 'story-missions', 'story-sync', 'poi', 'poi-sync', 'dialogue', 'dialogue-sync', 'environment', 'environment-traffic', 'environment-cutscenes', 'environment-sync', 'environment-table', 'ai', 'ai-roles', 'ai-drive', 'ai-freeride', 'ai-sync', 'effects', 'effects-sound', 'effects-damage', 'effects-sync', 'ui', 'ui-garage', 'ui-map', 'ui-sync', 'core', 'core-garage', 'core-institute', 'core-sync'];
var PQ_RENDER = {
  garage: pgCarsPage, 'garage-parts': pgPartsPage, 'garage-sync': pgSyncPage, 'garage-settings': pgSettingsPage,
  'garage-car': pgCarPage, 'garage-part': pgPartPage, 'garage-new-car': pgNewCarPage, 'garage-new-part': pgNewPartPage,
  heli: pgCarsPage, 'heli-parts': pgPartsPage, 'heli-sync': pgSyncPage, 'heli-settings': pgSettingsPage,
  'heli-item': pgCarPage, 'heli-part': pgPartPage, 'heli-new': pgNewHeliPage, 'heli-new-part': pgNewPartPage,
  weapon: pgCarsPage, 'weapon-sync': pgSyncPage, 'weapon-settings': pgSettingsPage, 'weapon-item': pgCarPage, 'weapon-new': pgNewWeaponPage, 'weapon-shooting': pwShootingPage, 'weapon-shoot-item': pwItemPage,
  story: psChaptersPage, 'story-levels': psLevelsPage, 'story-missions': psMissionsPage, 'story-sync': pgSyncPage, 'story-chapter': psItemPage, 'story-level': psItemPage, 'story-mission': psItemPage,
  poi: poListPage, 'poi-sync': pgSyncPage, 'poi-item': poItemPage,
  dialogue: pdListPage, 'dialogue-sync': pgSyncPage, 'dialogue-item': pdItemPage,
  environment: peWeatherPage, 'environment-traffic': peTrafficPage, 'environment-cutscenes': peCutscenesPage, 'environment-sync': pgSyncPage, 'environment-item': peItemPage, 'environment-table': peTablePage,
  ai: paCarsPage, 'ai-roles': paRolesPage, 'ai-drive': paDrivePage, 'ai-freeride': paFreeRidePage, 'ai-sync': pgSyncPage, 'ai-item': paItemPage,
  effects: pfFxPage, 'effects-sound': pfSoundPage, 'effects-damage': pfDamagePage, 'effects-sync': pgSyncPage, 'effects-item': pfItemPage,
  ui: puScreensPage, 'ui-garage': puGaragePage, 'ui-map': puMapPage, 'ui-sync': pgSyncPage, 'ui-item': puItemPage,
  core: pcGamePage, 'core-garage': pcGaragePage, 'core-institute': pcInstitutePage, 'core-sync': pgSyncPage, 'core-item': pcItemPage };
var PQ_HASH = /^#\/pp(?:\/([^/?]*))?/;
var pqPending = null;
var pqRouter = null;
var pqMounted = null;
var pqScheduled = false;

function pqRoute(hash) {
  var m = PQ_HASH.exec(hash === undefined ? location.hash : hash);
  if (!m) return null;
  return PQ_RENDER[m[1]] ? m[1] : PQ_PAGES[0];
}

function pqAllowed() {
  return !!token();
}

function pqTitle() {
  var page = pqRoute();
  return t('group') + (page ? ' - ' + t('nav.' + page) : '');
}

function pqAddRoutes() {
  var nc = window.NakamaConsole;
  var r = nc && nc.router;
  if (!r || pqRouter) return !!pqRouter;
  try {
    if (!r.hasRoute('pp')) {
      var layout = r.resolve('/').matched[0];
      r.addRoute({ path: '/pp/:rest(.*)*', component: layout.components.default, meta: { requiresAuth: true }, children: [{ path: '', name: 'pp', component: { name: 'PpPage', render: function () { return null; } }, meta: { get title() { return pqTitle(); } } }] });
    }
    pqRouter = r;
  } catch (e) {
    return false;
  }
  if (pqPending) {
    var target = pqPending;
    pqPending = null;
    r.replace(target.slice(1));
  }
  return true;
}

function pqNavLink(page, active) {
  var on = page === active;
  return h('li', {}, h('a', { href: '#/pp/' + page, 'data-pp-nav': page, 'aria-current': on ? 'page' : null,
    class: 'h-[37px] px-3 py-2 flex items-center gap-2 text-secondary-800 hover:text-primary-700 dark:text-[#afbccb] dark:hover:text-primary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-md border-l-[2px] border-transparent' + (on ? ' !text-primary-700 dark:!text-primary-300 !bg-secondary-50 dark:!bg-secondary-800 !border-primary-700' : '') },
    h('div', { class: 'font-medium relative truncate flex-1' }, h('span', { text: t('nav.' + page) }))));
}

function pqSyncNav(active) {
  var dev = document.querySelector('.x-drawer a[href="#/api-explorer"], .x-drawer a[href="#/runtime"]');
  var group = dev && dev.closest('.x-drawer .grid > div');
  var existing = document.querySelector('[data-pp-group]');
  if (!group || !pqAllowed()) { if (existing) existing.remove(); return; }
  var target = document.querySelector('.x-drawer [data-fairplay-group]') || document.querySelector('.x-drawer [data-social-group]') || document.querySelector('.x-drawer [data-lbx-group]') || document.querySelector('.x-drawer [data-quiz-group]') || document.querySelector('.x-drawer [data-assets-group]') || document.querySelector('.x-drawer [data-campaign-group]') || document.querySelector('.x-drawer [data-shopx-group]') || document.querySelector('.x-drawer [data-account-group]') || document.querySelector('.x-drawer [data-analytics-group]') || group;
  var key = pqLang() + '|' + active;
  if (existing && existing.getAttribute('data-key') === key && existing.nextElementSibling === target) return;
  var built = h('div', { 'data-pp-group': '', 'data-l10n-skip': '', 'data-key': key, class: 'eco-nav-next' },
    h('div', { class: 'mb-2 text-secondary-500 font-bold tracking-wide uppercase truncate h-4 px-3 text-[10px]', text: t('group') }),
    h('nav', { 'aria-label': t('group') }, h('ul', { class: 'space-y-0.5' }, PQ_PAGES.map(function (p) { return pqNavLink(p, active); }))));
  if (existing) existing.remove();
  target.before(built);
}

function pqShowMains() {
  var hidden = document.querySelectorAll('[data-pp-hidden]');
  for (var i = 0; i < hidden.length; i++) { hidden[i].style.display = ''; hidden[i].removeAttribute('data-pp-hidden'); }
}

function pqUnmount() {
  var root = document.getElementById(PQ_ROOT);
  if (root) root.remove();
  pqShowMains();
  closePanel();
  pqMounted = null;
}

function pqSync() {
  pqAddRoutes();
  var page = pqRoute();
  pqSyncNav(page);
  pgDecorateNav();
  pgHookSearch();
  if (!page) { if (pqMounted || document.getElementById(PQ_ROOT)) pqUnmount(); return; }
  var mains = document.querySelectorAll('#main > main');
  if (!mains.length) return;
  for (var i = 0; i < mains.length; i++) {
    if (mains[i].style.display !== 'none') { mains[i].style.display = 'none'; mains[i].setAttribute('data-pp-hidden', ''); }
  }
  var root = document.getElementById(PQ_ROOT);
  if (!root) {
    root = h('div', { id: PQ_ROOT, class: 'flex flex-col flex-1 pt-4', 'data-l10n-skip': '', 'data-pp': 'root' });
    pqMounted = null;
  }
  if (root.previousElementSibling !== mains[mains.length - 1]) mains[mains.length - 1].after(root);
  var key = page + '|' + pqLang() + (page.indexOf('garage') === 0 || page.indexOf('heli') === 0 || page.indexOf('weapon') === 0 || page.indexOf('story') === 0 || page.indexOf('poi') === 0 || page.indexOf('dialogue') === 0 || page.indexOf('environment') === 0 || page.indexOf('ai') === 0 || page.indexOf('effects') === 0 || page.indexOf('ui') === 0 || page.indexOf('core') === 0 ? '|' + location.hash : '');
  if (pqMounted !== key) {
    pqMounted = key;
    closePanel();
    if (!pgMemoOn) pgMemo = {};
    PQ_RENDER[page](root);
    pgMemoOn = false;
  }
  pqKitify(root);
  pqKitify(document.querySelector('[data-pp="panel"]'));
}

function pqKitify(scope) {
  if (!scope) return;
  var kit = window.NakamaKit;
  if (kit && kit.adoptSelect) Array.prototype.forEach.call(scope.querySelectorAll('select:not(.k-select-native)'), function (el) { kit.adoptSelect(el); });
  Array.prototype.forEach.call(scope.querySelectorAll('input[type=checkbox]:not([role=switch]):not(.pg-switch):not(.pq-check):not(.k-check-box)'), function (el) { el.classList.add('k-check-box'); });
  Array.prototype.forEach.call(scope.querySelectorAll('input[type=radio]:not(.pq-radio)'), function (el) { el.classList.add('pq-radio'); });
  Array.prototype.forEach.call(scope.querySelectorAll('textarea.k-input:not(.k-textarea)'), function (el) { el.classList.add('k-textarea'); });
}

function pqSchedule() {
  if (pqScheduled) return;
  pqScheduled = true;
  requestAnimationFrame(function () { pqScheduled = false; pqSync(); });
}

function pqBoot() {
  window.addEventListener('hashchange', pqSchedule);
  window.addEventListener('popstate', pqSchedule);
  window.addEventListener('nakama-console:ready', pqSchedule);
  new MutationObserver(pqSchedule).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function () { pqMounted = null; pqSchedule(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var waited = 0;
  var poll = setInterval(function () {
    waited += 100;
    if (pqAddRoutes() || waited > 8000) clearInterval(poll);
  }, 100);
  pqSync();
}

window.NakamaPp = { version: 1, pages: function () { return PQ_PAGES.map(function (p) { return { id: p, href: '#/pp/' + p, label: t('nav.' + p) }; }); } };

if (PQ_HASH.test(location.hash)) {
  pqPending = location.hash;
  history.replaceState(history.state, '', location.pathname + location.search + '#/');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pqBoot);
else pqBoot();
(function () {
  var Q = window.NakamaAreas = window.NakamaAreas || [];
  var L = function (fa, en) { return { fa: fa, en: en }; };
  var assets = { label: L('دارایی‌های بازی', 'Game assets'), icon: 'package', after: 'game' };
  Q.push({ id: 'pp-garage', mode: 'assets', modeDef: assets, icon: 'gauge', label: L('ماشین', 'Car'),
    tabs: [
      { id: 'cars', icon: 'gauge', label: L('ماشین‌ها', 'Cars'), lists: [['#/pp/garage']], also: [['#/pp/garage-car', L('ماشین', 'Car')], ['#/pp/garage-new-car', L('ماشین جدید', 'New car')]] },
      { id: 'parts', icon: 'package', label: L('قطعه‌ها', 'Parts'), lists: [['#/pp/garage-parts']], also: [['#/pp/garage-part', L('قطعه', 'Part')], ['#/pp/garage-new-part', L('قطعهٔ جدید', 'New part')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/garage-sync']] }
    ],
    tools: [['#/pp/garage-settings', null, null, L('تنظیمات', 'Settings')]] });
  Q.push({ id: 'pp-heli', mode: 'assets', icon: 'cloud', label: L('هلی‌کوپتر', 'Helicopter'),
    tabs: [
      { id: 'helis', icon: 'cloud', label: L('هلی‌کوپترها', 'Helicopters'), lists: [['#/pp/heli']], also: [['#/pp/heli-item', L('هلی‌کوپتر', 'Helicopter')], ['#/pp/heli-new', L('هلی‌کوپتر جدید', 'New helicopter')]] },
      { id: 'parts', icon: 'package', label: L('قطعه‌ها', 'Parts'), lists: [['#/pp/heli-parts']], also: [['#/pp/heli-part', L('قطعه', 'Part')], ['#/pp/heli-new-part', L('قطعهٔ جدید', 'New part')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/heli-sync']] }
    ],
    tools: [['#/pp/heli-settings', null, null, L('تنظیمات', 'Settings')]] });
  Q.push({ id: 'pp-weapon', mode: 'assets', icon: 'target', label: L('سلاح', 'Weapon'),
    tabs: [
      { id: 'weapons', icon: 'target', label: L('سلاح‌ها', 'Weapons'), lists: [['#/pp/weapon']], also: [['#/pp/weapon-item', L('سلاح', 'Weapon')], ['#/pp/weapon-new', L('سلاح جدید', 'New weapon')]] },
      { id: 'shooting', icon: 'sliders', label: L('شلیک و نشانه‌گیری', 'Shooting and aiming'), lists: [['#/pp/weapon-shooting']], also: [['#/pp/weapon-shoot-item', L('رفتار شلیک', 'Shooting behaviour')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/weapon-sync']] }
    ],
    tools: [['#/pp/weapon-settings', null, null, L('تنظیمات', 'Settings')]] });
  Q.push({ id: 'pp-story', mode: 'assets', icon: 'flag', label: L('داستان', 'Story'),
    tabs: [
      { id: 'chapters', icon: 'flag', label: L('فصل‌ها', 'Chapters'), lists: [['#/pp/story']], also: [['#/pp/story-chapter', L('فصل', 'Chapter')]] },
      { id: 'levels', icon: 'layers', label: L('مرحله‌ها', 'Levels'), lists: [['#/pp/story-levels']], also: [['#/pp/story-level', L('مرحله', 'Level')]] },
      { id: 'missions', icon: 'target', label: L('مأموریت‌ها', 'Missions'), lists: [['#/pp/story-missions']], also: [['#/pp/story-mission', L('مأموریت', 'Mission')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/story-sync']] }
    ] });
  Q.push({ id: 'pp-poi', mode: 'assets', icon: 'pin', label: L('مکان‌های ویژه', 'Points of interest'),
    tabs: [
      { id: 'pois', icon: 'pin', label: L('مکان‌ها', 'Places'), lists: [['#/pp/poi']], also: [['#/pp/poi-item', L('مکان ویژه', 'Point of interest')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/poi-sync']] }
    ] });
  Q.push({ id: 'pp-dialogue', mode: 'assets', icon: 'chat', label: L('گفت‌وگوها', 'Dialogues'),
    tabs: [
      { id: 'dialogues', icon: 'chat', label: L('گفت‌وگوها', 'Dialogues'), lists: [['#/pp/dialogue']], also: [['#/pp/dialogue-item', L('گفت‌وگو', 'Dialogue')]] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/dialogue-sync']] }
    ] });
  Q.push({ id: 'pp-environment', mode: 'assets', icon: 'cloud', label: L('آب‌وهوا و ترافیک', 'Weather and traffic'),
    tabs: [
      { id: 'weather', icon: 'cloud', label: L('آب‌وهوا', 'Weather'), lists: [['#/pp/environment']], also: [['#/pp/environment-item', L('کارت محیط', 'Environment card')]] },
      { id: 'table', icon: 'cloud', label: L('جدول آب‌وهوا', 'Weather table'), lists: [['#/pp/environment-table']] },
      { id: 'traffic', icon: 'cloud', label: L('ترافیک', 'Traffic'), lists: [['#/pp/environment-traffic']] },
      { id: 'cutscenes', icon: 'cloud', label: L('میان‌پرده‌ها', 'Cutscenes'), lists: [['#/pp/environment-cutscenes']] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/environment-sync']] }
    ] });
  Q.push({ id: 'pp-ai', mode: 'assets', icon: 'gauge', label: L('ماشین‌های هوش مصنوعی', 'AI cars'),
    tabs: [
      { id: 'aicars', icon: 'gauge', label: L('ماشین‌ها', 'Cars'), lists: [['#/pp/ai']], also: [['#/pp/ai-item', L('ماشین هوش مصنوعی', 'AI car')]] },
      { id: 'airoles', icon: 'users', label: L('نقش‌ها', 'Roles'), lists: [['#/pp/ai-roles']] },
      { id: 'aidrive', icon: 'sliders', label: L('تنظیم رانندگی', 'Drive settings'), lists: [['#/pp/ai-drive']] },
      { id: 'freeride', icon: 'flag', label: L('مأموریت آزاد', 'Free ride'), lists: [['#/pp/ai-freeride']] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/ai-sync']] }
    ] });
  Q.push({ id: 'pp-effects', mode: 'assets', icon: 'flame', label: L('افکت و صدا', 'Effects and sound'),
    tabs: [
      { id: 'fx', icon: 'flame', label: L('افکت‌ها', 'Effects'), lists: [['#/pp/effects']], also: [['#/pp/effects-item', L('کارت افکت و صدا', 'Effects and sound card')]] },
      { id: 'sound', icon: 'radio', label: L('صدا و موسیقی', 'Sound and music'), lists: [['#/pp/effects-sound']] },
      { id: 'damage', icon: 'shield', label: L('آسیب و پایداری', 'Damage and stability'), lists: [['#/pp/effects-damage']] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/effects-sync']] }
    ] });
  Q.push({ id: 'pp-ui', mode: 'assets', icon: 'panel', label: L('رابط کاربری', 'User interface'),
    tabs: [
      { id: 'screens', icon: 'smartphone', label: L('صفحه‌ها', 'Screens'), lists: [['#/pp/ui']], also: [['#/pp/ui-item', L('کارت رابط کاربری', 'User interface card')]] },
      { id: 'garage', icon: 'store', label: L('گاراژ', 'Garage'), lists: [['#/pp/ui-garage']] },
      { id: 'map', icon: 'globe', label: L('نقشه', 'Map'), lists: [['#/pp/ui-map']] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/ui-sync']] }
    ] });
  Q.push({ id: 'pp-core', mode: 'assets', icon: 'settings', label: L('تنظیمات کلی بازی', 'Game settings'),
    tabs: [
      { id: 'game', icon: 'database', label: L('تنظیمات بازی', 'Game settings'), lists: [['#/pp/core']], also: [['#/pp/core-item', L('کارت تنظیمات کلی', 'Game settings card')]] },
      { id: 'garage', icon: 'store', label: L('گاراژ و فروشگاه', 'Garage and shops'), lists: [['#/pp/core-garage']] },
      { id: 'institute', icon: 'book', label: L('آموزشگاه', 'Institute'), lists: [['#/pp/core-institute']] },
      { id: 'sync', icon: 'refresh', label: L('همگام‌سازی با یونیتی', 'Unity sync'), lists: [['#/pp/core-sync']] }
    ] });
  Q.push({ id: 'pp-analytics', mode: 'pp', icon: 'chart', label: L('تحلیل', 'Analytics'),
    tabs: [
      { id: 'dashboard', icon: 'dashboard', label: L('داشبورد', 'Dashboard'), lists: [['#/analytics/dashboard']] },
      { id: 'realtime', icon: 'zap', label: L('همین حالا', 'Realtime'), lists: [['#/analytics/realtime']] },
      { id: 'sessions', icon: 'repeat', label: L('ماندگاری', 'Retention'), lists: [['#/analytics/sessions']] },
      { id: 'progression', icon: 'flag', label: L('پیشرفت مرحله‌ها', 'Progression'), lists: [['#/analytics/progression']] },
      { id: 'economy', icon: 'coins', label: L('منابع و درآمد', 'Resources and revenue'), lists: [['#/analytics/economy']] },
      { id: 'design', icon: 'chart', label: L('رویدادهای طراحی', 'Design events'), lists: [['#/analytics/design']] },
      { id: 'driving', icon: 'gauge', label: L('رانندگی', 'Driving'), lists: [['#/analytics/driving']] },
      { id: 'players', icon: 'user', label: L('یک بازیکن', 'Player lookup'), lists: [['#/analytics/players']] },
      { id: 'explore', icon: 'share', label: L('درخت رویدادها', 'Event tree'), lists: [['#/analytics/explore']] },
      { id: 'events', icon: 'list', label: L('رویدادها', 'Events'), lists: [['#/analytics/events']],
        tools: [['#/analytics/registry', null, null, L('مدل داده', 'Data model')], ['#/analytics/event-defs', null, null, L('فهرست رویدادها', 'Event registry')], ['#/analytics/custom', null, null, L('رویدادهای سفارشی', 'Custom events')]] }
    ] });
  Q.push({ id: 'pp-stats', mode: 'pp', icon: 'medal', label: L('آمار و دستاوردها', 'Stats and trophies'),
    tabs: [
      { id: 'stats', icon: 'chart', label: L('آمارها', 'Stats'), lists: [['#/analytics/stats']] },
      { id: 'rules', icon: 'sliders', label: L('قانون‌ها', 'Rules'), lists: [['#/analytics/stat-rules']] },
      { id: 'flags', icon: 'alert', label: L('افزایش‌های مشکوک', 'Abnormal increases'), lists: [['#/analytics/flags']] },
      { id: 'groups', icon: 'layers', label: L('گروه دستاوردها', 'Trophy groups'), lists: [['#/analytics/trophy-groups']] },
      { id: 'trophies', icon: 'medal', label: L('دستاوردها', 'Trophies'), lists: [['#/analytics/trophies']] }
    ] });
  Q.push({ id: 'pp-social', mode: 'pp', icon: 'chats', label: L('اجتماعی', 'Social'),
    tabs: [
      { id: 'comments', icon: 'message', label: L('نظرها', 'Comments'), lists: [['#/social/comments']] },
      { id: 'types', icon: 'tag', label: L('نوع موردها', 'Target types'), lists: [['#/social/types']] },
      { id: 'reactions', icon: 'star', label: L('واکنش‌ها', 'Reactions'), lists: [['#/social/reactions']] },
      { id: 'stats', icon: 'chart', label: L('آمار', 'Stats'), lists: [['#/social/stats']] },
      { id: 'avatars', icon: 'user', label: L('آواتار و قاب', 'Avatars and frames'), lists: [['#/social/avatars']] }
    ],
    tools: [['#/social/settings', null, null, L('تنظیمات', 'Settings')]] });
  Q.push({ id: 'pp-fairplay', mode: 'pp', icon: 'shieldcheck', label: L('بازی جوانمردانه', 'Fair play'),
    tabs: [{ id: 'flags', icon: 'flag', label: L('پرچم‌های مشکوک', 'Suspicious flags'), lists: [['#/fairplay/flags']] }],
    tools: [['#/fairplay/settings', null, null, L('تنظیمات', 'Settings')]] });
  Q.push({ id: 'shop', extend: true,
    tabs: [{ id: 'shopx', icon: 'store', label: L('فروش و انبار', 'Shop and items'), lists: [
      ['#/shopx/cards', null, null, L('کارت‌ها', 'Cards')],
      ['#/shopx/purchase', null, null, L('قوانین خرید', 'Purchase rules')],
      ['#/shopx/media', null, null, L('نمایش محصول', 'Presentation')],
      ['#/shopx/items', null, null, L('باز کردن و ارتقا', 'Unlocks and upgrades')],
      ['#/shopx/ledger', null, null, L('دفتر دارایی', 'Ledger')]
    ] }] });
  Q.push({ psLinks: [
    { group: 'account', href: '#/account/rules', label: L('قوانین نام و رمز', 'Name and password rules') },
    { group: 'account', href: '#/account/phone', label: L('سیاست‌های شماره', 'Phone policies') },
    { group: 'account', href: '#/account/audit', label: L('گزارش تغییر شماره', 'Phone change log') }
  ] });
})();
