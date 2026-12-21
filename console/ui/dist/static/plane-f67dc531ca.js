(function () {
'use strict';
var PL_MESSAGES = {
  fa: {
    'rail.label': 'منوی اصلی',
    'rail.pin': 'باز نگه‌داشتن منو',
    'rail.unpin': 'جمع کردن منو',
    'rail.pages': '{n} صفحه',
    'rail.more': 'صفحه‌های {name}',
    'rail.home': 'صفحهٔ اصلی',
    'rail.sections': 'بخش‌ها',
    'rail.console': 'کنسول مدیریت',
    'rail.collapse': 'بستن منوی کناری',
    'rail.expand': 'باز کردن منوی کناری',
    'rail.tools': 'ابزارها',
    'group.game': 'بازی',
    'attn.title': 'نیاز به رسیدگی',
    'attn.count': '{n} مورد',
    'attn.none': 'کار منتظری نیست.',
    'home.title': 'امروز در بازی',
    'home.online': 'آنلاین الان',
    'home.newPlayers': 'بازیکن تازه',
    'home.activePlayers': 'بازیکنان امروز',
    'home.payments': 'خرید امروز',
    'home.revenue': 'درآمد امروز',
    'home.toman': 'تومان',
    'home.now': 'همین حالا',
    'home.yesterday': 'دیروز {n}',
    'home.trend': 'روند ۱۴ روز اخیر',
    'home.vs': 'نسبت به دیروز',
    'home.settings': 'تنظیم داشبورد',
    'home.cards': 'کارت‌های بالای صفحه',
    'home.server': 'بخش وضعیت سرور',
    'home.server.collapsed': 'بسته باشد، با دکمه باز شود',
    'home.server.open': 'همیشه باز باشد',
    'home.server.hidden': 'نمایش داده نشود',
    'home.save': 'ذخیره',
    'home.cancel': 'انصراف',
    'home.saveError': 'ذخیره نشد. دوباره امتحان کنید.',
    'home.error': 'آمار امروز بار نشد.',
    'home.retry': 'دوباره',
    'home.none': 'همهٔ کارت‌ها خاموش‌اند. از دکمهٔ تنظیم روشنشان کنید.',
    'srv.title': 'وضعیت سرور',
    'srv.hint': 'اتصال‌ها، پارتی‌ها، مسابقه‌ها و نمودارهای فنی',
    'srv.show': 'نمایش',
    'srv.hide': 'بستن',
    'group.economy': 'اقتصاد',
    'group.publication': 'انتشار',
    'group.moderation': 'بازیکنان و گفتگو',
    'group.support': 'پشتیبانی',
    'group.system': 'سامانه',
    'top.updates': 'به‌روزرسانی',
    'top.sdk': 'پکیج یونیتی',
    'top.sdkLabel': 'راهنمای نصب پکیج یونیتی (SDK)',
    'top.handoff': 'راهنمای فرانت',
    'top.handoffLabel': 'دانلود راهنمای تیم فرانت و فهرست تازه‌ها',
    'top.updatesLabel': '{n} تغییر تازه در ریپوی بالایی',
    'group.developer': 'توسعه', 'group.quiz': 'آزمون‌ها', 'group.cups': 'تورنمنت‌ها', 'group.trophies': 'جام و لیگ', 'group.clans': 'کلن‌ها',
    'group.help': 'راهنما',
    'group.settings': 'تنظیمات',
    'settings.console': 'تنظیمات کنسول',
    'settings.users': 'کاربران',
    'settings.general': 'عمومی',
    'settings.config': 'پیکربندی',
    'settings.data': 'مدیریت داده‌ها',
    'settings.audit': 'گزارش ممیزی',
    'nav.purchases': 'خریدها',
    'nav.chat': 'گفتگو',
    'settings.project': 'تنظیمات پروژه',
    'settings.console': 'تنظیمات کنسول',
    'top.search': 'جست‌وجو',
    'top.searchPages': 'جست‌وجوی صفحه‌ها',
    'top.noResults': 'صفحه‌ای پیدا نشد',
    'top.status': 'وضعیت سرور',
    'top.live': 'زنده',
    'top.lang': 'زبان',
    'top.toDark': 'حالت تیره',
    'top.toLight': 'حالت روشن',
    'top.menu': 'منو',
    'top.close': 'بستن',
    'top.sections': 'صفحه‌های این بخش',
    'crumb.label': 'مسیر صفحه',
    'palette.hint': 'برای رفتن Enter و برای بستن Esc',
    'palette.group.pages': 'صفحه‌ها',
    'palette.group.settings': 'تنظیمات',
    'top.calendar': 'تقویم',
    'top.calendarLabel': 'تقویم: {name}',
    'palette.calendar': 'تقویم: {name}'
  },
  en: {
    'rail.label': 'Main menu',
    'rail.pin': 'Keep the menu open',
    'rail.unpin': 'Collapse the menu',
    'rail.pages': '{n} pages',
    'rail.more': '{name} pages',
    'rail.home': 'Home',
    'rail.sections': 'Sections',
    'rail.console': 'Admin console',
    'rail.collapse': 'Collapse the sidebar',
    'rail.expand': 'Expand the sidebar',
    'rail.tools': 'Tools',
    'group.game': 'Game',
    'attn.title': 'Needs attention',
    'attn.count': '{n} items',
    'attn.none': 'Nothing is waiting.',
    'home.title': 'Today in the game',
    'home.online': 'Online now',
    'home.newPlayers': 'New players',
    'home.activePlayers': 'Players today',
    'home.payments': 'Purchases today',
    'home.revenue': 'Revenue today',
    'home.toman': 'toman',
    'home.now': 'Right now',
    'home.yesterday': 'Yesterday {n}',
    'home.trend': 'Last 14 days',
    'home.vs': 'vs yesterday',
    'home.settings': 'Dashboard settings',
    'home.cards': 'Cards at the top',
    'home.server': 'Server status section',
    'home.server.collapsed': 'Closed, open with a button',
    'home.server.open': 'Always open',
    'home.server.hidden': 'Hidden',
    'home.save': 'Save',
    'home.cancel': 'Cancel',
    'home.saveError': 'Could not save. Try again.',
    'home.error': 'Could not load today\'s numbers.',
    'home.retry': 'Retry',
    'home.none': 'Every card is off. Turn them on from the settings button.',
    'srv.title': 'Server status',
    'srv.hint': 'Connections, parties, matches and technical charts',
    'srv.show': 'Show',
    'srv.hide': 'Close',
    'group.economy': 'Economy',
    'group.publication': 'Publishing',
    'group.moderation': 'Players & chat',
    'group.support': 'Support',
    'group.system': 'System',
    'top.updates': 'Updates',
    'top.sdk': 'Unity SDK',
    'top.sdkLabel': 'Unity SDK install guide',
    'top.handoff': 'Front-end handoff',
    'top.handoffLabel': 'Download the front-end team handoff and see what is new',
    'top.updatesLabel': '{n} new changes in the parent repo',
    'group.developer': 'Developer', 'group.quiz': 'Quizzes', 'group.cups': 'Tournaments', 'group.trophies': 'Trophies', 'group.clans': 'Clans',
    'group.help': 'Help',
    'group.settings': 'Settings',
    'settings.console': 'Console settings',
    'settings.users': 'Users',
    'settings.general': 'General',
    'settings.config': 'Configuration',
    'settings.data': 'Data management',
    'settings.audit': 'Audit log',
    'nav.purchases': 'Purchases',
    'nav.chat': 'Chat',
    'settings.project': 'Project settings',
    'settings.console': 'Console settings',
    'top.search': 'Search',
    'top.searchPages': 'Search pages',
    'top.noResults': 'No page found',
    'top.status': 'Server status',
    'top.live': 'Live',
    'top.lang': 'Language',
    'top.toDark': 'Dark mode',
    'top.toLight': 'Light mode',
    'top.menu': 'Menu',
    'top.close': 'Close',
    'top.sections': 'Pages in this section',
    'crumb.label': 'Breadcrumb',
    'palette.hint': 'Enter to open, Esc to close',
    'palette.group.pages': 'Pages',
    'palette.group.settings': 'Settings',
    'top.calendar': 'Calendar',
    'top.calendarLabel': 'Calendar: {name}',
    'palette.calendar': 'Calendar: {name}'
  }
};

function plLang() {
  var l = (document.documentElement.getAttribute('lang') || 'fa').toLowerCase();
  return l.indexOf('fa') === 0 ? 'fa' : 'en';
}

function plNum(n) {
  var s = String(n);
  if (plLang() !== 'fa') return s;
  return s.replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
}

function pst(key, vars) {
  var cat = PL_MESSAGES[plLang()] || PL_MESSAGES.en;
  var s = cat[key] !== undefined ? cat[key] : (PL_MESSAGES.en[key] !== undefined ? PL_MESSAGES.en[key] : key);
  if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] === undefined ? m : typeof vars[k] === 'number' ? plNum(vars[k]) : vars[k]; });
  return s;
}

var PL_ICONS = {
  gitMerge: "<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M6 21V9a9 9 0 0 0 9 9\"/>",
  cloudDown: "<path d=\"M12 21v-8\"/><path d=\"M5 16.748A7 7 0 1115.71 9h1.79a4.5 4.5 0 011.5 8.742\"/><path d=\"m9 18 3 3 3-3\"/>",
  gitCommit: "<circle cx=\"12\" cy=\"12\" r=\"3\"/><line x1=\"3\" x2=\"9\" y1=\"12\" y2=\"12\"/><line x1=\"15\" x2=\"21\" y1=\"12\" y2=\"12\"/>",
  arrowsCw: "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>",
  puzzle: "<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\"/>",
  dice: "<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>",
  package: "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>",
  flagBanner: "<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>",
  slideshow: "<path d=\"M2 7v10\"/><path d=\"M6 5v14\"/><rect width=\"12\" height=\"18\" x=\"10\" y=\"3\" rx=\"2\"/>",
  medal: "<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>",
  backpack: "<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M8 10h8\"/><path d=\"M8 18h8\"/><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\"/><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\"/>",
  activity: "<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>",
  alert: "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>",
  arrowdown: "<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>",
  arrowupdown: "<path d=\"m21 16-4 4-4-4\"/><path d=\"M17 20V4\"/><path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/>",
  ban: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M4.929 4.929 19.07 19.071\"/>",
  bell: "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>",
  book: "<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\"/>",
  box: "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>",
  buoy: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>",
  calendar: "<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/>",
  card: "<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/><path d=\"M6 14h2\"/>",
  cart: "<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\"/><path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\"/><circle cx=\"18\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>",
  chart: "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>",
  chats: "<path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/><path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\"/>",
  check: "<path d=\"M20 6 9 17l-5-5\"/>",
  checkcircle: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>",
  checklist: "<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>",
  chevron: "<path d=\"m9 18 6-6-6-6\"/>",
  clock: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>",
  close: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  cloud: "<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\"/>",
  code: "<path d=\"m18 16 4-4-4-4\"/><path d=\"m6 8-4 4 4 4\"/><path d=\"m14.5 4-5 16\"/>",
  coins: "<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/><path d=\"M15 6h1v4\"/><path d=\"m6.134 14.768.866-.5 2 3.464\"/><circle cx=\"16\" cy=\"8\" r=\"6\"/>",
  copy: "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>",
  cpu: "<path d=\"M12 20v2\"/><path d=\"M12 2v2\"/><path d=\"M17 20v2\"/><path d=\"M17 2v2\"/><path d=\"M2 12h2\"/><path d=\"M2 17h2\"/><path d=\"M2 7h2\"/><path d=\"M20 12h2\"/><path d=\"M20 17h2\"/><path d=\"M20 7h2\"/><path d=\"M7 20v2\"/><path d=\"M7 2v2\"/><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>",
  dashboard: "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>",
  database: "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5v14a9 3 0 0 0 18 0V5\"/><path d=\"M3 12a9 3 0 0 0 18 0\"/>",
  down: "<path d=\"m6 9 6 6 6-6\"/>",
  download: "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>",
  edit: "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>",
  external: "<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>",
  eye: "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  eyeoff: "<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>",
  fileCode: "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 12.5 8 15l2 2.5\"/><path d=\"m14 12.5 2 2.5-2 2.5\"/>",
  files: "<path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"/><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"/>",
  filter: "<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\"/>",
  flag: "<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>",
  flame: "<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>",
  flask: "<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>",
  folder: "<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>",
  gamepad: "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59q-.008.077-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>",
  gauge: "<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>",
  gem: "<path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\"/><path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\"/><path d=\"M2 9h20\"/>",
  gift: "<path d=\"M12 7v14\"/><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>",
  handHeart: "<path d=\"M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\"/><path d=\"m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95\"/><path d=\"m2 15 6 6\"/><path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91\"/>",
  git: "<path d=\"M15 6a9 9 0 0 0-9 9V3\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/>",
  globe: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>",
  grip: "<circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/>",
  group: "<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>",
  handshake: "<path d=\"m11 17 2 2a1 1 0 1 0 3-3\"/><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"/><path d=\"m21 3 1 11h-2\"/><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"/><path d=\"M3 4h8\"/>",
  headset: "<path d=\"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z\"/><path d=\"M21 16v2a4 4 0 0 1-4 4h-5\"/>",
  help: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>",
  hexagon: "<path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16\"/>",
  home: "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>",
  hourglass: "<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>",
  image: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>",
  inbox: "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\"/>",
  info: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>",
  key: "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>",
  ladder: "<path d=\"M5 21v-6\"/><path d=\"M12 21V9\"/><path d=\"M19 21V3\"/>",
  languages: "<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>",
  layers: "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>",
  left: "<path d=\"m15 18-6-6 6-6\"/>",
  link: "<path d=\"m11 6 1.5-1.5a5 5 0 018.415 3.51A5 5 0 0119.5 11.5L18 13\"/><path d=\"m13 18-1.5 1.5a5 5 0 01-8.415-3.51A5 5 0 014.5 12.5L6 11\"/><path d=\"m9 15 6-6\"/>",
  list: "<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>",
  lock: "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>",
  logout: "<path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>",
  mail: "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>",
  maximize: "<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>",
  megaphone: "<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/><path d=\"M8 6v8\"/>",
  menu: "<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>",
  message: "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>",
  micoff: "<path d=\"M12 19v3\"/><path d=\"M15 9.34V5a3 3 0 0 0-5.68-1.33\"/><path d=\"M16.95 16.95A7 7 0 0 1 5 12v-2\"/><path d=\"M18.89 13.23A7 7 0 0 0 19 12v-2\"/><path d=\"m2 2 20 20\"/><path d=\"M9 9v3a3 3 0 0 0 5.12 2.12\"/>",
  minus: "<path d=\"M5 12h14\"/>",
  moon: "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>",
  more: "<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>",
  newspaper: "<path d=\"M15 18h-5\"/><path d=\"M18 14h-8\"/><path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2\"/><rect width=\"8\" height=\"4\" x=\"10\" y=\"6\" rx=\"1\"/>",
  note: "<path d=\"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z\"/><path d=\"M15 3v5a1 1 0 0 0 1 1h5\"/>",
  open: "<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>",
  page: "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/>",
  palette: "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>",
  panel: "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>",
  paperclip: "<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\"/>",
  phone: "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>",
  pin: "<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>",
  play: "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>",
  plus: "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>",
  question: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>",
  radio: "<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\"/><path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\"/><path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\"/><path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>",
  refresh: "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>",
  repeat: "<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>",
  reply: "<path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/><path d=\"m9 17-5-5 5-5\"/>",
  right: "<path d=\"m9 18 6-6-6-6\"/>",
  seal: "<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76\"/><path d=\"m16 9-5.5 5.5L8 12\"/>",
  search: "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>",
  send: "<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>",
  server: "<rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\"/><line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\"/><line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\"/>",
  settings: "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  share: "<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>",
  shield: "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>",
  shieldcheck: "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>",
  shopping: "<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>",
  sliders: "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>",
  smartphone: "<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>",
  sort: "<path d=\"m21 16-4 4-4-4\"/><path d=\"M17 20V4\"/><path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/>",
  star: "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>",
  store: "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>",
  sun: "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>",
  tag: "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>",
  terminal: "<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>",
  ticket: "<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M13 5v2\"/><path d=\"M13 17v2\"/><path d=\"M13 11v2\"/>",
  toggle: "<circle cx=\"15\" cy=\"12\" r=\"3\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"7\"/>",
  translate: "<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>",
  trash: "<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>",
  trophy: "<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>",
  type: "<path d=\"M12 4v16\"/><path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\"/><path d=\"M9 20h6\"/>",
  updown: "<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>",
  upload: "<path d=\"M12 3v12\"/><path d=\"m17 8-5-5-5 5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>",
  user: "<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>",
  users: "<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>",
  wallet: "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>",
  warn: "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>",
  x: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  xcircle: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>",
  zap: "<path d=\"M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z\"/>",
  rise: "<path d=\"M12 7.5 17.5 15h-11z\" fill=\"currentColor\" stroke=\"none\"/>",
  fall: "<path d=\"M12 16.5 6.5 9h11z\" fill=\"currentColor\" stroke=\"none\"/>"
};

var PL_KEY = 'nakama.plane';
var PL_RAIL_KEY = 'nakama.plane.rail';
var root = document.documentElement;

function plEnabled() {
  var m = /[?&]plane=([01])\b/.exec(location.search) || /[?&]plane=([01])\b/.exec(location.hash);
  try {
    if (m && m[1] === '0') localStorage.setItem(PL_KEY, '0');
    else if (m && m[1] === '1') localStorage.removeItem(PL_KEY);
    return localStorage.getItem(PL_KEY) !== '0';
  } catch (e) {
    return !(m && m[1] === '0');
  }
}

if (!plEnabled()) return;
root.classList.add('pl');

var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
var mqMobile = window.matchMedia ? window.matchMedia('(max-width: 767px)') : { matches: false };

function reduced() {
  return !!mqReduce.matches;
}

function isRtl() {
  return (root.getAttribute('dir') || 'ltr') === 'rtl';
}

function nc() {
  return window.NakamaConsole || null;
}

function el(tag, props) {
  var e = document.createElement(tag);
  if (props) {
    for (var k in props) {
      var v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
  }
  for (var i = 2; i < arguments.length; i++) {
    var c = arguments[i];
    if (c === null || c === undefined || c === false) continue;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function plIcon(name, cls) {
  var p = PL_ICONS[name] || PL_ICONS.page;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' + (cls || 'pl-ic') + (name === 'chevron' ? ' pl-ic-dir' : '') + '">' + p + '</svg>';
}

function plIconD(name, cls) {
  var p = PL_ICONS[name] || PL_ICONS.page;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' + (cls || 'pl-ic') + ' pl-duo">' + p + '</svg>';
}

function currentHash() {
  var h = location.hash || '#/';
  return h === '#' ? '#/' : h;
}

function routePath(hash) {
  return (hash || currentHash()).replace(/^#/, '').split('?')[0] || '/';
}

function hrefActive(href, hash) {
  if (!href || href.indexOf('#/') !== 0) return false;
  var p = routePath(hash);
  var base = href.split('?')[0].replace(/^#/, '');
  if (base === '/') return p === '/';
  return p === base || p.indexOf(base + '/') === 0;
}

var plCleanups = [];
function onIdle(fn) {
  if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 300 });
  else setTimeout(fn, 60);
}

window.NakamaPlane = { icon: plIcon, iconD: plIconD };

function paintSky() {}

var TECH_NATIVE = ['/groups', '/matches'];
var DIRECT = ['/', '/players', '/groups', '/storage', '/storage-indexes', '/matches', '/leaderboards', '/notifications', '/payments', '/chat'];
var NATIVE_LABEL = { '/payments': 'nav.purchases', '/chat': 'nav.chat' };
var HREF_ICON = { '': 'dashboard', players: 'user', groups: 'users', storage: 'database', 'storage-indexes': 'list', matches: 'gamepad', leaderboards: 'trophy', notifications: 'bell', payments: 'card', chat: 'message', apiexplorer: 'terminal', 'api-explorer': 'terminal', modules: 'cpu', runtime: 'cpu', overview: 'dashboard', shop: 'shopping', currencies: 'coins', metas: 'chart', prizes: 'gift', products: 'shopping', offers: 'tag', 'entry-offers': 'clock', 'offer-preview': 'eye', 'offer-report': 'chart', 'offer-settings': 'sliders', 'tag-discounts': 'tag', 'tag-discount-preview': 'eye', 'tag-discount-settings': 'sliders', 'friend-gifts': 'handHeart', 'friend-gift-rules': 'shield', 'friend-gift-settings': 'sliders', 'friend-gift-report': 'chart', gifts: 'ticket', 'event-types': 'zap', 'event-rules': 'trophy', 'meta-rules': 'sliders', 'meta-relations': 'share', 'level-tables': 'ladder', streaks: 'flame', tasks: 'checklist', 'task-groups': 'layers', items: 'backpack', achievements: 'medal', 'chance-games': 'dice', 'prize-groups': 'package', events: 'zap', games: 'puzzle', updates: 'gitMerge', 'event-log': 'list', referrals: 'share', faqs: 'help', news: 'newspaper', banners: 'flagBanner', 'banner-lists': 'slideshow', sponsors: 'handshake', 'auto-rules': 'zap', 'notify-categories': 'tag', comments: 'message', 'remote-config': 'sliders', reports: 'flag', 'player-reports': 'user', restrictions: 'micoff', 'chat-words': 'type', 'chat-quota': 'message', 'chat-quota-settings': 'sliders', 'chat-quota-report': 'chart', activity: 'activity', tickets: 'ticket', 'live-chat': 'headset', users: 'users', general: 'toggle', config: 'fileCode', 'data-management': 'database', 'audit-log': 'list', 'project-settings': 'settings', content: 'cloudDown', 'content-packs': 'cloudDown', 'content-settings': 'sliders', insights: 'chart', 'insights-overview': 'chart', 'insights-sessions': 'activity', heatmaps: 'flame', 'insights-settings': 'sliders' };

function iconFor(href) {
  if (!/^#\//.test(href || '')) return 'open';
  var parts = routePath(href).split('/').filter(Boolean);
  if (parts[0] === 'publication' && parts[1] === 'notifications') return 'send';
  if (parts[0] === 'economy' && parts[1] === 'payments') return 'wallet';
  if (parts[0] === 'moderation' && parts[1] === 'players') return 'user';
  if (parts[0] === 'quiz') return QUIZ_ICON[parts[1] || 'packs'] || 'help';
  if (parts[0] === 'trophies') return TROPHY_ICON[parts[1] || 'leagues'] || 'trophy';
  if (parts[0] === 'clans') return CLAN_ICON[parts[1] || 'list'] || 'group';
  if (parts[0] === 'cups') return CUP_ICON[parts[1] || 'list'] || 'medal';
  if (parts[0] === 'itemkinds') return IK_ICON[parts[1] || 'kind'] || 'package';
  var key = parts.length > 1 && /^(economy|publication|moderation|support|system|settings)$/.test(parts[0]) ? parts[1] : parts[0] || '';
  return HREF_ICON[key] || 'page';
}

window.NakamaPlane.iconFor = iconFor;

var QUIZ_ICON = { packs: 'package', questions: 'help', missions: 'checklist', duels: 'users', 'duel-categories': 'layers', reports: 'flag', results: 'fileCode', 'import': 'cloudDown', stats: 'chart', settings: 'sliders' };
var TROPHY_ICON = { leagues: 'ladder', players: 'trophy', seasons: 'calendar', settings: 'sliders' };
var CLAN_ICON = { list: 'group', levels: 'layers', wars: 'shield', rounds: 'repeat', gallery: 'image', uploads: 'inbox', settings: 'sliders' };
var CUP_ICON = { list: 'medal', view: 'medal', templates: 'repeat', settings: 'sliders' };
var IK_ICON = { kind: 'package', routes: 'repeat', runs: 'list', settings: 'sliders' };
var GROUP_ICON = { quiz: 'help', cups: 'medal', itemkinds: 'package', trophies: 'trophy', clans: 'group', economy: 'coins', publication: 'megaphone', moderation: 'shield', support: 'buoy', system: 'cloudDown', developer: 'code', help: 'help', settings: 'settings' };

function linkInfo(a) {
  var badgeEl = a.querySelector('.eco-nav-badge, .eco-nav-dot');
  var label = '';
  var span = a.querySelector('span:not(.eco-nav-badge)');
  label = (span && span.textContent.trim()) || a.getAttribute('title') || a.textContent.trim();
  if (badgeEl && badgeEl.textContent) label = label.replace(badgeEl.textContent, '').trim();
  var svg = a.querySelector('svg');
  var badge = 0;
  if (badgeEl) {
    var digits = (badgeEl.textContent || '').replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[^0-9]/g, '');
    badge = parseInt(digits, 10) || (badgeEl.classList.contains('eco-nav-dot') ? 1 : 0);
  }
  var renamed = NATIVE_LABEL[routePath(a.getAttribute('href') || '#')];
  if (renamed) label = pst(renamed);
  return { href: a.getAttribute('href') || '', label: label, svg: svg ? svg.outerHTML : '', icon: iconFor(a.getAttribute('href')), badge: badge, external: !/^#\//.test(a.getAttribute('href') || ''), group: a.getAttribute('data-economy-group') || '', groupLabel: a.getAttribute('data-economy-group-label') || '' };
}

function railModel() {
  var drawer = document.querySelector('.x-drawer');
  var grid = drawer && drawer.querySelector('.grid');
  if (!grid) return null;
  var model = { direct: [], groups: [], settings: null, help: null, logo: null };
  var helpLinks = [];
  var devLinks = [];
  var consoleSettings = null;
  Array.prototype.forEach.call(grid.children, function (g) {
    var links = Array.prototype.map.call(g.querySelectorAll('a[href]'), linkInfo).filter(function (l) { return l.href; });
    if (!links.length) return;
    var labelEl = null;
    for (var i = 0; i < g.children.length; i++) if (g.children[i].tagName !== 'NAV' && !g.children[i].querySelector('a')) { labelEl = g.children[i]; break; }
    var label = labelEl ? labelEl.textContent.trim() : '';
    var sec = g.getAttribute('data-economy-nav') || g.getAttribute('data-plane-group');
    if (sec) {
      model.groups.push({ id: sec, label: label || pst('group.' + sec), icon: GROUP_ICON[sec] || 'page', links: links });
      return;
    }
    if (links.every(function (l) { return l.external; })) { helpLinks = helpLinks.concat(links); return; }
    links.forEach(function (l) {
      if (l.external) { helpLinks.push(l); return; }
      var p = routePath(l.href);
      if (p === '/settings' || p.indexOf('/settings/') === 0) { consoleSettings = l; return; }
      if (DIRECT.indexOf(p) !== -1) model.direct.push(l);
      else devLinks.push(l);
    });
  });
  var footer = drawer.querySelectorAll(':scope > .grid a[href], :scope > div:last-child a[href^="http"]');
  Array.prototype.forEach.call(footer, function (a) {
    var info = linkInfo(a);
    if (info.external && !helpLinks.some(function (h) { return h.href === info.href; })) helpLinks.push(info);
  });
  if (devLinks.length) model.groups.push({ id: 'developer', label: pst('group.developer'), icon: 'code', links: devLinks });
  applyAreas(model);
  var settingsLinks = [];
  if (consoleSettings) settingsLinks.push({ href: '#/settings/users', label: pst('settings.console'), icon: 'sliders', badge: 0, match: ['#/settings'] });
  var psApi = nc() && nc().projectSettings;
  var psEntry = document.querySelector('[data-ps-nav] a[href]');
  if (psApi && psApi.allowed()) settingsLinks.push({ href: psApi.href(), label: pst('settings.project'), icon: 'settings', badge: 0, ps: true });
  else if (psEntry) settingsLinks.push({ href: psEntry.getAttribute('href'), label: pst('settings.project'), icon: 'settings', badge: 0, ps: true });
  if (settingsLinks.length) model.settings = { id: 'settings', label: pst('group.settings'), icon: 'settings', links: settingsLinks };
  if (helpLinks.length) model.help = { id: 'help', label: pst('group.help'), icon: 'help', links: helpLinks };
  var logo = drawer.querySelector('a[href="#/"] img:not([data-brand-hidden])');
  model.logo = logo;
  return model;
}

function applyAreas(model) {
  var api = nc();
  var am = api && api.areaModel ? api.areaModel() : null;
  if (!am) return model;
  var claims = [];
  am.areas.forEach(function (a) { (a.match || []).forEach(function (p) { claims.push({ path: p, area: a }); }); });
  function owner(href) {
    if (!/^#\//.test(href || '')) return null;
    var p = href.split('?')[0];
    var best = null;
    claims.forEach(function (c) {
      if (p === c.path || p.indexOf(c.path + '/') === 0) { if (!best || c.path.length > best.path.length) best = c; }
    });
    return best ? best.area : null;
  }
  var rest = { game: [] };
  var used = {};
  function keep(mode, l) { (rest[mode] = rest[mode] || []).push(l); }
  model.direct.forEach(function (l) { if (!owner(l.href)) keep(TECH_NATIVE.indexOf(routePath(l.href)) !== -1 ? 'system' : 'game', l); });
  var extra = [];
  model.groups.forEach(function (g) {
    var mode = am.groupMode[g.id] || null;
    var left = g.links.filter(function (l) { return !owner(l.href); });
    if (!left.length) return;
    if (mode) left.forEach(function (l) { keep(mode, l); });
    else extra.push({ id: g.id, label: g.label, icon: g.icon, links: left });
  });
  var areaLinks = {};
  am.areas.forEach(function (a) {
    if (a.hidden || !a.href) return;
    areaLinks[a.id] = { href: a.href, label: a.label, icon: a.icon, badge: a.badge || 0, match: a.match, area: a.id, group: '', groupLabel: '' };
  });
  var modes = [];
  am.modes.forEach(function (m) {
    var links = [];
    (m.order || []).forEach(function (o) {
      if (areaLinks[o]) { if (!used[o]) { links.push(areaLinks[o]); used[o] = true; } return; }
      var hit = (rest[m.id] || []).filter(function (l) { return routePath(l.href) === routePath(o); })[0];
      if (hit) { links.push(hit); hit.__used = true; }
    });
    am.areas.forEach(function (a) { if (a.mode === m.id && areaLinks[a.id] && !used[a.id]) { links.push(areaLinks[a.id]); used[a.id] = true; } });
    (rest[m.id] || []).forEach(function (l) { if (!l.__used) links.push(l); });
    if (links.length) modes.push({ id: m.id, label: m.label, icon: m.icon, links: links });
  });
  var game = modes.filter(function (m) { return m.id === 'game'; })[0];
  if (game) {
    modes.forEach(function (m) {
      if (m.id === 'game') return;
      var first = m.links.filter(function (l) { return !l.external; })[0];
      if (!first) return;
      game.links.push({ href: first.href, label: m.label, icon: m.icon, badge: m.links.reduce(function (n, l) { return n + (l.badge || 0); }, 0), hub: m.id, group: '', groupLabel: '' });
    });
  }
  model.direct = game ? game.links : [];
  model.gameLabel = game ? game.label : null;
  model.groups = modes.filter(function (m) { return m.id !== 'game'; }).concat(extra);
  model.areas = true;
  return model;
}

function groupActive(g, hash) {
  return g.links.some(function (l) { return linkActive(l, hash); });
}

function linkActive(l, hash) {
  if (l.hub) return false;
  if (l.ps) return /^#\/project-settings(\/|$)/.test(hash || currentHash());
  if (/^#\/project-settings/.test(hash || currentHash())) return false;
  if (l.match) return l.match.some(function (p) { return hrefActive(p, hash); });
  return hrefActive(l.href, hash);
}

function psClick(e) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  var api = nc() && nc().projectSettings;
  if (!api) return;
  e.preventDefault();
  closeFly(true);
  closeSheet();
  api.open();
}

function allPages() {
  var m = railModel() || rail.model;
  if (!m) return [];
  var out = [];
  m.direct.forEach(function (l) { if (!l.hub) out.push({ label: l.label, href: l.href, icon: l.icon, group: '' }); });
  m.groups.forEach(function (g) {
    g.links.forEach(function (l) {
      out.push({ label: l.label, href: l.href, icon: l.icon, group: l.groupLabel ? g.label + ' · ' + l.groupLabel : g.label });
    });
  });
  if (nc() && typeof nc().areaSearch === 'function') nc().areaSearch().forEach(function (it) {
    if (out.some(function (o) { return o.href === it.href && o.label === it.label; })) return;
    out.push({ label: it.label, href: it.href, icon: it.icon || iconFor(it.href), group: it.group, tab: true, ps: it.ps });
  });
  if (m.settings) m.settings.links.forEach(function (l) { out.push({ label: l.label, href: l.href, icon: l.icon, group: m.settings.label, ps: l.ps }); });
  if (nc() && typeof nc().searchItems === 'function') nc().searchItems().forEach(function (it) { if (it && it.label && it.href) out.push({ label: it.label, href: it.href, icon: it.icon, group: it.group || '' }); });
  var api = nc() && nc().projectSettings;
  if (api && api.allowed()) api.sections().forEach(function (s) { out.push({ label: s.label, href: s.href, group: pst('settings.project'), psSection: true }); });
  var D = window.NakamaDate;
  if (D) CAL_IDS.forEach(function (id) {
    out.push({ label: pst('palette.calendar', { name: D.t('cal.' + id) }), href: '#' + location.hash.slice(1), icon: 'calendar', group: pst('palette.group.settings'), action: function () { if (id !== D.calendarPref()) D.setCalendarPref(id); } });
  });
  return out;
}

function pageInfo(hash) {
  var m = rail.model || railModel();
  if (!m) return null;
  var best = null;
  var consider = function (l, g) {
    if (l.external || !linkActive(l, hash)) return;
    var len = l.href.split('?')[0].length;
    if (!best || len > best.len) best = { link: l, group: g, len: len };
  };
  m.direct.forEach(function (l) { consider(l, null); });
  m.groups.forEach(function (g) { g.links.forEach(function (l) { consider(l, g); }); });
  if (m.settings) m.settings.links.forEach(function (l) { consider(l, m.settings); });
  return best;
}


function groupBadge(g) {
  return g.links.reduce(function (n, l) { return n + (l.badge || 0); }, 0);
}

var rail = { el: null, side: null, key: '', model: null, tip: null, mode: null, view: null, viewHash: '' };

function modesOf(model) {
  var out = [];
  if (model.direct.length) {
    if (!model.game) model.game = { id: 'game', label: model.gameLabel || pst('group.game'), icon: 'home', links: model.direct };
    out.push(model.game);
  }
  model.groups.forEach(function (g) { out.push(g); });
  return out;
}

function activeMode(model) {
  var all = modesOf(model).concat(model.settings ? [model.settings] : []);
  var hit = all.filter(function (g) { return groupActive(g); })[0];
  return hit || all[0];
}

function brandInfo() {
  var info = nc() && nc().brand ? nc().brand() : null;
  return info || {};
}

function brandIcon() {
  var api = nc();
  if (!api || !api.brandMark) return null;
  var icon = api.brandMark();
  icon.classList.add('pl-app-icon');
  icon.querySelectorAll('.brand-signin-initial').forEach(function (s) { s.textContent = plNum(s.textContent); });
  return icon;
}

function brandMark(cls) {
  var icon = brandIcon();
  if (!icon) return null;
  var b = el('a', { class: cls || 'pl-brand', href: '#/', 'aria-label': pst('rail.home'), 'data-pl-tip': brandLabel() || pst('rail.home') });
  b.appendChild(icon);
  return b;
}

function brandLabel() {
  var info = brandInfo();
  return plNum(String(info.name || info.shortName || '').trim());
}

function modeItem(g, on) {
  var first = g.links.filter(function (l) { return !l.external; })[0] || g.links[0];
  var a = el('a', { class: 'pl-mode', href: first.href, 'aria-label': g.label, 'data-pl-tip': g.label, 'aria-current': on ? 'true' : null, 'data-pl-mode': g.id });
  a.innerHTML = plIconD(g.icon || 'page');
  if (groupBadge(g)) a.appendChild(el('span', { class: 'pl-pip', 'aria-hidden': 'true' }));
  if (first.ps) a.addEventListener('click', psClick);
  return a;
}

function sideLink(l) {
  var on = linkActive(l);
  var a = el('a', { class: 'pl-nav' + (l.hub ? ' pl-nav--hub' : ''), href: l.href, 'aria-current': on ? 'page' : null, 'data-pl-href': l.href, target: l.external ? '_blank' : null, rel: l.external ? 'noopener' : null });
  a.innerHTML = plIcon(l.icon || (l.external ? 'external' : 'page'));
  a.appendChild(el('span', { class: 'pl-nav-label', text: l.label }));
  if (l.badge) a.appendChild(el('span', { class: 'pl-badge', text: plNum(l.badge) }));
  if (l.hub) a.insertAdjacentHTML('beforeend', plIcon('chevron', 'pl-ic pl-nav-go'));
  if (l.ps) { a.addEventListener('click', psClick); a.setAttribute('data-ps-entry', 'rail'); }
  else a.addEventListener('click', function () { closeSheet(); });
  return a;
}

function sideGroupOpen(mode, id) {
  var api = nc() && nc().navGroups;
  return api ? api.isOpen(mode.id, id) : true;
}

function sideLinks(box, mode) {
  var cur = null;
  var hubs = false;
  mode.links.forEach(function (l) {
    if (l.hub && !hubs) { hubs = true; box.appendChild(el('div', { class: 'pl-side-label pl-side-sub', text: pst('rail.sections') })); }
    if (!l.group) { cur = null; box.appendChild(sideLink(l)); return; }
    if (!cur || cur.id !== l.group) {
      var open = sideGroupOpen(mode, l.group);
      var bodyId = 'pl-grp-' + mode.id + '-' + l.group;
      var head = el('button', { type: 'button', class: 'pl-group-head', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': bodyId, 'data-pl-group': l.group });
      head.innerHTML = plIcon('down', 'pl-ic pl-group-caret');
      head.appendChild(el('span', { class: 'pl-group-label', text: l.groupLabel }));
      var count = el('span', { class: 'pl-badge pl-group-count', hidden: true });
      head.appendChild(count);
      var body = el('div', { class: 'pl-group-body', id: bodyId, role: 'group', 'aria-label': l.groupLabel, hidden: open ? null : '' });
      cur = { id: l.group, head: head, body: body, count: count, badge: 0 };
      var mine = cur;
      head.addEventListener('click', function () {
        var next = head.getAttribute('aria-expanded') !== 'true';
        head.setAttribute('aria-expanded', next ? 'true' : 'false');
        body.hidden = !next;
        mine.count.hidden = next || !mine.badge;
        var api = nc() && nc().navGroups;
        if (api) api.set(mode.id, l.group, next);
      });
      box.appendChild(el('div', { class: 'pl-group', 'data-pl-group': l.group }, head, body));
    }
    cur.body.appendChild(sideLink(l));
    cur.badge += l.badge || 0;
    if (cur.badge) cur.count.textContent = plNum(cur.badge);
    cur.count.hidden = !cur.body.hidden || !cur.badge;
  });
}

function buildRail(model, mode) {
  var nav = rail.el;
  nav.innerHTML = '';
  var mark = compactOn() ? brandMark() : null;
  if (mark) nav.appendChild(mark);
  modesOf(model).forEach(function (g) { nav.appendChild(modeItem(g, g === mode)); });
  nav.appendChild(el('div', { class: 'pl-grow' }));
  rail.railBuild = true;
  if (model.help) {
    var h = el('button', { type: 'button', class: 'pl-mode', 'aria-label': model.help.label, 'data-pl-tip': model.help.label, 'aria-current': mode === model.help ? 'true' : null, html: plIconD('help') });
    h.addEventListener('click', function () { rail.view = rail.view === 'help' ? null : 'help'; rail.viewHash = currentHash(); rail.key = ''; renderRail(true); });
    nav.appendChild(h);
  }
  if (model.settings) {
    var st = el('button', { type: 'button', class: 'pl-mode', 'aria-label': model.settings.label, 'data-pl-tip': model.settings.label, 'data-pl-mode': 'settings', 'aria-current': mode === model.settings ? 'true' : null, html: plIconD('settings') });
    st.addEventListener('click', function () { rail.view = rail.view === 'settings' ? null : 'settings'; rail.viewHash = currentHash(); rail.key = ''; renderRail(true); });
    nav.appendChild(st);
  }
  placeInd(nav, nav.querySelector('.pl-mode[aria-current]'), 'rail', true);
}

function buildSide(model, mode) {
  var p = rail.side;
  p.innerHTML = '';
  var name = brandLabel();
  var ws = el('a', { class: 'pl-ws', href: '#/', 'data-pl-ws': name ? 'brand' : 'neutral' }, brandIcon(),
    el('span', { class: 'pl-ws-name' }, name ? el('b', { text: name, title: name }) : null, el('span', { text: pst('rail.console') })));
  var toggle = el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-side-toggle', 'aria-label': pst('rail.collapse'), title: pst('rail.collapse'), 'aria-expanded': 'true', html: plIcon('panel'), onclick: function () { setCompact(true); } });
  p.appendChild(el('div', { class: 'pl-side-head' }, ws, toggle));
  var search = el('button', { type: 'button', class: 'pl-side-search', 'aria-haspopup': 'dialog', onclick: function () { closeSheet(); openPalette(); } });
  search.innerHTML = plIcon('search');
  search.appendChild(el('span', { class: 'pl-side-search-ph', text: pst('top.search') }));
  search.appendChild(el('span', { class: 'pl-keys', dir: 'ltr' }, el('kbd', { text: 'Ctrl' }), el('kbd', { text: 'K' })));
  p.appendChild(search);
  var scroll = el('div', { class: 'pl-side-scroll' });
  scroll.appendChild(el('div', { class: 'pl-side-label', text: mode.label }));
  var noHubs = function (g) { return mqMobile.matches ? { id: g.id, label: g.label, icon: g.icon, links: g.links.filter(function (l) { return !l.hub; }) } : g; };
  sideLinks(scroll, noHubs(mode));
  if (mqMobile.matches) {
    modesOf(model).concat(model.settings ? [model.settings] : []).forEach(function (g) {
      if (g === mode) return;
      scroll.appendChild(el('div', { class: 'pl-side-label', text: g.label }));
      sideLinks(scroll, noHubs(g));
    });
  }
  p.appendChild(scroll);
  if (mqMobile.matches) p.appendChild(sideTools());
  Array.prototype.forEach.call(scroll.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 12)); });
  var swapped = rail.sideMode !== mode.id;
  rail.sideMode = mode.id;
  if (swapped && rail.sideSeen && !reduced()) {
    scroll.classList.add('pl-swap');
    setTimeout(function () { scroll.classList.remove('pl-swap'); }, 520);
  }
  rail.sideSeen = true;
  placeInd(scroll, scroll.querySelector('.pl-nav[aria-current]'), 'side', !swapped);
}

function placeInd(box, on, slot, slide) {
  var ind = el('span', { class: 'pl-ind pl-ind--' + slot, 'aria-hidden': 'true' });
  box.insertBefore(ind, box.firstChild);
  var last = rail['ind_' + slot];
  if (!on) { ind.style.opacity = '0'; rail['ind_' + slot] = null; return; }
  requestAnimationFrame(function () {
    if (!on.isConnected) return;
    var y = on.offsetTop;
    var hgt = on.offsetHeight;
    var go = function () { ind.style.transform = 'translateY(' + y + 'px)'; ind.style.height = hgt + 'px'; ind.style.opacity = '1'; };
    if (slide && last && !reduced()) {
      ind.classList.add('pl-ind-still');
      ind.style.transform = 'translateY(' + last.y + 'px)';
      ind.style.height = last.h + 'px';
      ind.style.opacity = '1';
      void ind.offsetWidth;
      ind.classList.remove('pl-ind-still');
      go();
    } else {
      ind.classList.add('pl-ind-still');
      go();
      if (!slide && !reduced()) ind.classList.add('pl-ind-pop');
      requestAnimationFrame(function () { ind.classList.remove('pl-ind-still'); });
    }
    rail['ind_' + slot] = { y: y, h: hgt };
  });
}

function sideTools() {
  var box = el('div', { class: 'pl-side-tools', role: 'group', 'aria-label': pst('rail.tools') });
  var api = nc();
  var st = api && api.handoff ? api.handoff.state() : null;
  if (st && st.visible) {
    var h = el('button', { type: 'button', class: 'pl-nav', 'data-pl-tool': 'handoff', html: plIcon('download'), onclick: function () { closeSheet(); if (api.handoff) api.handoff.open(); } });
    h.appendChild(el('span', { class: 'pl-nav-label', text: pst('top.handoff') }));
    box.appendChild(h);
  }
  var sdk = el('a', { class: 'pl-nav', href: '#/system/sdk', 'data-pl-tool': 'sdk', 'aria-current': currentHash().indexOf('#/system/sdk') === 0 ? 'page' : null, html: plIcon('code'), onclick: function () { closeSheet(); } });
  sdk.appendChild(el('span', { class: 'pl-nav-label', text: pst('top.sdk') }));
  box.appendChild(sdk);
  var dark = root.classList.contains('dark');
  var theme = el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-theme', 'data-pl-tool': 'theme', 'aria-label': pst(dark ? 'top.toLight' : 'top.toDark'), title: pst(dark ? 'top.toLight' : 'top.toDark'), 'aria-pressed': dark ? 'true' : 'false', html: plIcon(dark ? 'sun' : 'moon'), onclick: themeClick });
  var seg = buildLangSeg();
  box.appendChild(el('div', { class: 'pl-side-tools-row' }, seg, theme));
  var calSeg = buildCalSeg();
  if (calSeg) box.appendChild(el('div', { class: 'pl-side-tools-row pl-side-cal' }, calSeg));
  requestAnimationFrame(function () { segIndicator(seg); if (calSeg) segIndicator(calSeg); });
  return box;
}

function railKey(model, mode) {
  var b = brandInfo();
  var ho = nc() && nc().handoff ? nc().handoff.state() : null;
  return [plLang(), currentHash(), mqMobile.matches, compactOn(), !!(ho && ho.visible), root.classList.contains('dark'), mode && mode.id, JSON.stringify(b), JSON.stringify([model.direct, model.groups, model.settings, model.help].map(function (x) {
    return x ? JSON.stringify(x.links || x, function (k, v) { return k === 'svg' ? undefined : v; }) : '';
  }))].join('|');
}

function ensureTip() {
  if (rail.tip) return rail.tip;
  rail.tip = el('div', { class: 'pl-tip', role: 'tooltip', 'aria-hidden': 'true', 'data-l10n-skip': '' });
  document.body.appendChild(rail.tip);
  return rail.tip;
}

function showTip(target) {
  var text = target.getAttribute('data-pl-tip');
  if (!text) return;
  var tip = ensureTip();
  tip.textContent = text;
  var r = target.getBoundingClientRect();
  tip.style.top = Math.round(r.top + r.height / 2) + 'px';
  tip.setAttribute('dir', root.getAttribute('dir') || 'ltr');
  tip.classList.add('open');
}

function hideTip() {
  if (rail.tip) rail.tip.classList.remove('open');
}

function renderRail(force) {
  if (root.classList.contains('pl-auth')) return;
  var model = railModel();
  if (!model) { root.classList.remove('pl-railed'); return; }
  if (rail.view && rail.viewHash !== currentHash()) rail.view = null;
  var mode = rail.view === 'help' && model.help ? model.help : rail.view === 'settings' && model.settings ? model.settings : activeMode(model);
  var key = railKey(model, mode);
  if (!force && key === rail.key && rail.el && rail.el.isConnected && rail.side && rail.side.isConnected) return;
  rail.key = key;
  rail.model = model;
  rail.mode = mode;
  if (!rail.el) {
    rail.el = el('nav', { class: 'pl-rail', 'data-l10n-skip': '' });
    rail.el.addEventListener('mouseover', function (e) { var t = e.target.closest('[data-pl-tip]'); if (t && rail.el.contains(t)) showTip(t); });
    rail.el.addEventListener('mouseout', function (e) { var t = e.target.closest('[data-pl-tip]'); if (t && !t.contains(e.relatedTarget)) hideTip(); });
    rail.el.addEventListener('focusin', function (e) { var t = e.target.closest('[data-pl-tip]'); if (t && e.target.matches(':focus-visible')) showTip(t); });
    rail.el.addEventListener('focusout', hideTip);
    rail.side = el('nav', { class: 'pl-side', 'data-l10n-skip': '' });
  }
  rail.el.setAttribute('aria-label', pst('rail.label'));
  rail.side.setAttribute('aria-label', mode.label);
  var act = document.activeElement;
  var keepHref = act && (rail.el.contains(act) || rail.side.contains(act)) ? act.getAttribute('href') : null;
  buildRail(model, mode);
  buildSide(model, mode);
  if (keepHref) {
    var back = rail.el.querySelector('[href="' + keepHref.replace(/"/g, '') + '"]') || rail.side.querySelector('[href="' + keepHref.replace(/"/g, '') + '"]');
    if (back) back.focus({ preventScroll: true });
  }
  if (rail.el.parentNode !== document.body) document.body.appendChild(rail.el);
  if (rail.side.parentNode !== document.body) document.body.appendChild(rail.side);
  root.classList.add('pl-railed');
  if (typeof paintTopbar === 'function') paintTopbar();
}

var COMPACT_KEY = 'nakama.plane.compact';

function compactOn() {
  return !mqMobile.matches && root.classList.contains('pl-compact');
}

function setCompact(on) {
  root.classList.toggle('pl-compact', !!on);
  try { if (on) localStorage.setItem(COMPACT_KEY, '1'); else localStorage.removeItem(COMPACT_KEY); } catch (e) { on = !!on; }
  hideTip();
  rail.key = '';
  renderRail(true);
  var next = on ? document.querySelector('.pl-tb-start .pl-side-toggle') : rail.side && rail.side.querySelector('.pl-side-toggle');
  if (next) next.focus({ preventScroll: true });
}

try { if (localStorage.getItem(COMPACT_KEY) === '1') root.classList.add('pl-compact'); } catch (e) { root.classList.remove('pl-compact'); }

function closeFly() {}

var sheetPrev = null;

function openSheet() {
  if (root.classList.contains('pl-sheet-open')) return;
  rail.key = '';
  renderRail(true);
  sheetPrev = document.activeElement;
  root.classList.add('pl-sheet-open');
  rail.side.setAttribute('role', 'dialog');
  rail.side.setAttribute('aria-modal', 'true');
  var scrim = document.querySelector('.pl-sheet-scrim');
  if (!scrim) {
    scrim = el('div', { class: 'pl-sheet-scrim', 'aria-hidden': 'true', onclick: closeSheet });
    document.body.appendChild(scrim);
  }
  var first = rail.side.querySelector('[aria-current="page"]') || rail.side.querySelector('a, button');
  if (first) first.focus({ preventScroll: true });
  document.addEventListener('keydown', sheetKeys, true);
}

function closeSheet() {
  if (!root.classList.contains('pl-sheet-open')) return;
  root.classList.remove('pl-sheet-open');
  if (rail.side) { rail.side.removeAttribute('role'); rail.side.removeAttribute('aria-modal'); }
  document.removeEventListener('keydown', sheetKeys, true);
  if (sheetPrev && sheetPrev.isConnected) { try { sheetPrev.focus({ preventScroll: true }); } catch (e) { sheetPrev = null; } }
}

function sheetKeys(e) {
  if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
  if (e.key !== 'Tab') return;
  var list = Array.prototype.slice.call(rail.el.querySelectorAll('a[href], button')).concat(Array.prototype.slice.call(rail.side.querySelectorAll('a[href], button'))).filter(function (x) { return x.offsetParent !== null; });
  if (!list.length) return;
  var i = list.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
  else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
}

var tb = { start: null, end: null, key: '', palette: null, theme: null, seg: null };

function topbar() {
  var bar = document.querySelector('#main > div.sticky:first-child');
  return bar && bar.querySelector('.justify-end') ? bar : null;
}

function nativeCrumbs(bar) {
  var items = bar.querySelectorAll(':scope > div.flex.w-full > div.flex-1 > nav li');
  var out = [];
  Array.prototype.forEach.call(items, function (li) {
    var a = li.querySelector('a[href]');
    var text = (a || li).textContent.replace(/\s*\/\s*$/, '').trim();
    if (!text || text === '/') return;
    out.push({ label: text, href: a ? a.getAttribute('href') : null });
  });
  return out;
}

function crumbsFor(bar) {
  var info = pageInfo();
  var nat = nativeCrumbs(bar);
  var who = document.querySelector('[data-player-head] .k-ph-name') || document.querySelector('[data-player-missing]');
  if (who && !who.classList.contains('k-ph-name')) who = { textContent: who.getAttribute('data-crumb') };
  if (who && who.textContent) nat.forEach(function (c) { if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(c.label)) c.label = who.textContent; });
  if (nat.length >= 2 && !nat[0].href && info) nat[0].href = info.link.href;
  var out = [];
  if (info && info.group && info.group.id !== 'settings') out.push({ label: info.group.label, href: null });
  var at = nc() && nc().areaAt ? nc().areaAt() : null;
  if (nat.length >= 2 && !(at && at.tab && at.tab.multi)) return out.concat(nat);
  if (at && info) {
    out.push({ label: at.area.label, href: at.area.href });
    if (at.tab && at.tab.multi && at.tab.label !== at.area.label) out.push({ label: at.tab.label, href: at.tab.href });
    if (at.entry && (at.entry.tool || at.entry.multi) && at.entry.label !== (at.tab && at.tab.label)) out.push({ label: at.entry.label, href: null });
    out = out.filter(function (c, i) { return !i || c.label !== out[i - 1].label; });
    out[out.length - 1].href = null;
    return out;
  }
  if (info) out.push({ label: info.link.label, href: null });
  else if (nat.length) out = out.concat(nat);
  if (!out.length) {
    var mods = nc() && nc().modules;
    var mod = mods && mods.forRoute ? mods.forRoute(currentHash()) : null;
    if (mod && !mod.on) out.push({ label: mod.label, href: null });
  }
  return out;
}

function paintCrumbs(box, crumbs) {
  box.innerHTML = '';
  crumbs.forEach(function (c, i) {
    var last = i === crumbs.length - 1;
    if (i) box.insertAdjacentHTML('beforeend', '<span class="pl-crumb-sep" aria-hidden="true">' + plIcon('chevron', 'pl-ic pl-ic-dir') + '</span>');
    if (last) box.appendChild(el('span', { class: 'pl-crumb-current', 'aria-current': 'page', text: c.label, dir: /^[0-9a-f-]{12,}$/i.test(c.label) ? 'ltr' : null }));
    else if (c.href) box.appendChild(el('a', { class: 'pl-crumb-link', href: c.href, text: c.label }));
    else box.appendChild(el('span', { class: 'pl-crumb-link', text: c.label }));
  });
}

function segIndicator(seg) {
  var on = seg.querySelector('[aria-current="page"], [aria-checked="true"], [aria-selected="true"]');
  var ind = seg.querySelector(':scope > .pl-seg-ind');
  if (!ind) return;
  if (!on) { ind.style.opacity = '0'; return; }
  var sr = seg.getBoundingClientRect();
  var r = on.getBoundingClientRect();
  if (!sr.width || !r.width) return;
  var x = (isRtl() ? r.right - sr.right + 4 : r.left - sr.left - 4) + seg.scrollLeft;
  ind.style.width = '100px';
  ind.style.transform = 'translateX(' + x.toFixed(1) + 'px) scaleX(' + (r.width / 100).toFixed(4) + ')';
  ind.style.opacity = '1';
}

function paintTabs(box, info) {
  var g = info && info.group && !info.link.area && (info.group.id === 'economy' || info.group.id === 'publication' || info.group.id === 'moderation' || info.group.id === 'support') ? info.group : null;
  if (g) {
    var sib = g.links.filter(function (l) { return (l.group || '') === (info.link.group || ''); });
    g = sib.length > 1 ? { id: g.id, label: info.link.groupLabel || g.label, links: sib } : null;
  }
  var key = g ? g.id + '|' + JSON.stringify(g.links.map(function (l) { return [l.href, l.label, l.badge]; })) + '|' + info.link.href : '';
  if (box.getAttribute('data-key') === key) { if (g) segIndicator(box); return; }
  var first = !box.getAttribute('data-key') || box.getAttribute('data-group') !== (g && g.id);
  box.setAttribute('data-key', key);
  box.setAttribute('data-group', g ? g.id : '');
  box.innerHTML = '';
  box.hidden = !g;
  if (!g) return;
  box.setAttribute('aria-label', g.label);
  box.appendChild(el('span', { class: 'pl-seg-ind', 'aria-hidden': 'true' }));
  g.links.forEach(function (l) {
    var a = el('a', { href: l.href, class: 'pl-seg-item', 'aria-current': l.href === info.link.href ? 'page' : null }, el('span', { text: l.label }));
    if (l.badge) a.appendChild(el('em', { class: 'pl-seg-count', text: plNum(l.badge) }));
    box.appendChild(a);
  });
  box.classList.toggle('pl-seg-still', first);
  requestAnimationFrame(function () {
    var on = box.querySelector('[aria-current="page"]');
    if (on && box.scrollWidth > box.clientWidth) {
      var br = box.getBoundingClientRect();
      var or = on.getBoundingClientRect();
      if (or.left < br.left || or.right > br.right) box.scrollLeft += (or.left + or.width / 2) - (br.left + br.width / 2);
    }
    segIndicator(box);
    if (first) requestAnimationFrame(function () { box.classList.remove('pl-seg-still'); });
  });
}

function l10n() {
  return window.NakamaL10n || null;
}

function buildLangSeg() {
  var seg = el('div', { class: 'pl-seg pl-seg-lang', role: 'radiogroup', 'data-l10n-skip': '' });
  seg.appendChild(el('span', { class: 'pl-seg-ind', 'aria-hidden': 'true' }));
  var L = l10n();
  var codes = L && L.locales ? Object.keys(L.locales) : ['fa-IR', 'en'];
  codes.forEach(function (code) {
    var info = L && L.locales ? L.locales[code] : { short: code === 'en' ? 'EN' : 'فا', lang: code };
    var on = L ? L.locale === code : (code === 'en') === (plLang() === 'en');
    var b = el('button', { type: 'button', role: 'radio', class: 'pl-seg-item', lang: info.lang, 'aria-checked': on ? 'true' : 'false', 'aria-label': info.name || code, 'data-locale': code }, el('span', { class: 'pl-seg-label', text: info.short || code }));
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-checked') === 'true') return;
      Array.prototype.forEach.call(seg.querySelectorAll('[role="radio"]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      segIndicator(seg);
      setTimeout(function () {
        if (L && L.setLocale) L.setLocale(code);
        else { var sw = document.querySelector('.l10n-switcher:not(.economy-theme)'); if (sw) sw.click(); }
      }, reduced() ? 0 : 200);
    });
    seg.appendChild(b);
  });
  return seg;
}

function nd() {
  return window.NakamaDate || null;
}

var CAL_IDS = ['auto', 'persian', 'gregory'];

function calName(id) {
  var D = nd();
  if (!D) return id;
  return id === 'auto' ? D.t('cal.auto') + ' · ' + D.calendarName(D.calendar()) : D.calendarName(id);
}

function buildCalMenu() {
  var D = nd();
  if (!D) return null;
  var pref = D.calendarPref();
  var label = pst('top.calendarLabel', { name: calName(pref) });
  var btn = el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-round pl-cal', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': label, title: label, 'data-pl-calendar': D.calendar(), html: plIcon('calendar') });
  var menu = null;
  function close(focus) {
    if (!menu) return;
    menu.remove();
    menu = null;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', outside, true);
    if (focus) btn.focus();
  }
  function outside(e) { if (menu && !menu.contains(e.target) && !btn.contains(e.target)) close(false); }
  function choose(id) {
    close(true);
    if (id === D.calendarPref()) return;
    D.setCalendarPref(id);
  }
  function open() {
    if (menu) { close(true); return; }
    var cur = D.calendarPref();
    menu = el('div', { class: 'pl-cal-menu', role: 'menu', 'aria-label': pst('top.calendar'), 'data-l10n-skip': '', 'data-pl-calendar-menu': '' });
    menu.appendChild(el('div', { class: 'pl-cal-head', 'aria-hidden': 'true', text: pst('top.calendar') }));
    CAL_IDS.forEach(function (id) {
      var item = el('button', { type: 'button', role: 'menuitemradio', class: 'pl-cal-item', 'aria-checked': id === cur ? 'true' : 'false', tabindex: id === cur ? '0' : '-1', 'data-cal': id, onclick: function () { choose(id); } },
        el('span', { class: 'pl-cal-check', 'aria-hidden': 'true', html: id === cur ? plIcon('check') : '' }),
        el('span', { class: 'pl-cal-text' }, el('b', { text: D.t('cal.' + id) }), id === 'auto' ? el('small', { text: D.t('cal.autoHint') + ' · ' + D.calendarName(D.calendar()) }) : null));
      menu.appendChild(item);
    });
    menu.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll('[role="menuitemradio"]'));
      var i = items.indexOf(document.activeElement);
      var to = null;
      if (e.key === 'ArrowDown') to = (i + 1) % items.length;
      else if (e.key === 'ArrowUp') to = (i - 1 + items.length) % items.length;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = items.length - 1;
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (to === null) return;
      e.preventDefault();
      items.forEach(function (x, j) { x.setAttribute('tabindex', j === to ? '0' : '-1'); });
      items[to].focus();
    });
    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect();
    var w = menu.offsetWidth;
    var x = isRtl() ? r.left : r.right - w;
    menu.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x)) + 'px';
    menu.style.top = Math.round(r.bottom + 6) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    document.addEventListener('mousedown', outside, true);
    var on = menu.querySelector('[tabindex="0"]');
    if (on) on.focus();
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); open(); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && !menu) { e.preventDefault(); open(); } });
  return btn;
}

function buildCalSeg() {
  var D = nd();
  if (!D) return null;
  var cur = D.calendarPref();
  var seg = el('div', { class: 'pl-seg pl-seg-cal', role: 'radiogroup', 'aria-label': pst('top.calendar'), 'data-l10n-skip': '' });
  seg.appendChild(el('span', { class: 'pl-seg-ind', 'aria-hidden': 'true' }));
  CAL_IDS.forEach(function (id) {
    seg.appendChild(el('button', { type: 'button', role: 'radio', class: 'pl-seg-item', 'aria-checked': id === cur ? 'true' : 'false', 'aria-label': pst('top.calendarLabel', { name: calName(id) }), 'data-cal': id, onclick: function () {
      if (id === D.calendarPref()) return;
      Array.prototype.forEach.call(seg.querySelectorAll('[role="radio"]'), function (x) { x.setAttribute('aria-checked', x.getAttribute('data-cal') === id ? 'true' : 'false'); });
      segIndicator(seg);
      setTimeout(function () { D.setCalendarPref(id); }, reduced() ? 0 : 200);
    } }, el('span', { class: 'pl-seg-label', text: D.t('cal.' + id) })));
  });
  return seg;
}

function themeClick() {
  var api = nc();
  if (api && api.toggleTheme) { api.toggleTheme(paintTheme); return; }
  var next = !root.classList.contains('dark');
  root.classList.toggle('dark', next);
  try { localStorage.setItem('color-mode', next ? 'dark' : 'light'); } catch (e) { next = !!next; }
  paintTheme();
}

function paintTheme() {
  if (!tb.theme) return;
  var dark = root.classList.contains('dark');
  var label = pst(dark ? 'top.toLight' : 'top.toDark');
  if (tb.theme.getAttribute('data-mode') === (dark ? 'dark' : 'light') && tb.theme.getAttribute('aria-label') === label) return;
  tb.theme.setAttribute('data-mode', dark ? 'dark' : 'light');
  tb.theme.innerHTML = plIcon(dark ? 'sun' : 'moon');
  tb.theme.setAttribute('aria-label', label);
  tb.theme.setAttribute('title', label);
  tb.theme.setAttribute('aria-pressed', dark ? 'true' : 'false');
}

function flowValue(n) {
  var sr = n && n.shadowRoot;
  if (!sr) return (n && n.textContent || '').trim();
  var out = '';
  Array.prototype.forEach.call(sr.querySelectorAll('[part~="number"] [part~="digit"], [part~="number"] [part~="symbol"]'), function (d) {
    var cur = parseInt(d.style.getPropertyValue('--current'), 10);
    if (d.classList.contains('digit')) out += isNaN(cur) ? '?' : String(cur);
    else out += d.textContent;
  });
  out = out.replace(/\s+/g, '');
  return !out || out.indexOf('?') !== -1 ? '–' : out;
}

function nativeStats() {
  var box = document.querySelector('#main > div.sticky:first-child .hidden.md\\:flex.text-xs');
  if (!box) return [];
  var out = [];
  Array.prototype.forEach.call(box.children, function (c) {
    if (c.classList.contains('x-divider')) return;
    var label = c.querySelector('.text-secondary-400');
    var flow = c.querySelector('number-flow-vue');
    if (label) out.push({ label: label.textContent.trim(), value: flow ? flowValue(flow) : '' });
  });
  return out;
}

var statsTimer = 0;
function paintStats() {
  var pop = tb.stats;
  if (!pop) return;
  var rows = nativeStats();
  var key = JSON.stringify(rows) + plLang();
  if (pop.getAttribute('data-key') === key) return;
  pop.setAttribute('data-key', key);
  pop.innerHTML = '';
  pop.appendChild(el('div', { class: 'pl-stats-head' }, el('span', { class: 'pl-dot', 'aria-hidden': 'true' }), el('b', { text: pst('top.status') })));
  var grid = el('dl', { class: 'pl-stats-grid' });
  rows.forEach(function (r) {
    grid.appendChild(el('div', { class: 'pl-stat' }, el('dt', { text: r.label }), el('dd', { text: plNum(r.value) })));
  });
  pop.appendChild(grid);
}

function toggleStats(force) {
  var on = force === undefined ? !root.classList.contains('pl-stats-open') : force;
  root.classList.toggle('pl-stats-open', on);
  var b = tb.end && tb.end.querySelector('.pl-status');
  if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
  clearInterval(statsTimer);
  if (on) {
    paintStats();
    placeStats(b);
    statsTimer = setInterval(paintStats, 1000);
  }
}

function placeStats(b) {
  var pop = tb.stats;
  var box = pop && pop.offsetParent;
  if (!b || !box) return;
  var br = box.getBoundingClientRect();
  var pr = b.getBoundingClientRect();
  var start = Math.max(0, Math.round(isRtl() ? br.right - pr.right : pr.left - br.left));
  var room = isRtl() ? br.right - start - 8 : window.innerWidth - 8 - (br.left + start);
  var w = pop.offsetWidth;
  if (w > room) start = Math.max(0, start - Math.ceil(w - room));
  pop.style.insetInlineStart = start + 'px';
}

function buildEnd() {
  var box = el('div', { class: 'pl-tb-end', 'data-l10n-skip': '' });
  var search = el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-search', 'aria-label': pst('top.searchPages'), 'aria-haspopup': 'dialog', onclick: function () { openPalette(); } });
  search.innerHTML = plIcon('search');
  search.appendChild(el('span', { class: 'pl-search-ph', text: pst('top.search') }));
  search.appendChild(el('span', { class: 'pl-keys', dir: 'ltr' }, el('kbd', { text: 'Ctrl' }), el('kbd', { text: 'K' })));
  var status = el('button', { type: 'button', class: 'pl-ctl pl-status', 'aria-expanded': 'false', 'aria-label': pst('top.status'), title: pst('top.status'), onclick: function (e) { e.stopPropagation(); toggleStats(); } });
  status.appendChild(el('span', { class: 'pl-dot', 'aria-hidden': 'true' }));
  status.appendChild(el('span', { class: 'pl-status-label', text: pst('top.live') }));
  status.setAttribute('aria-controls', 'pl-stats');
  tb.stats = el('div', { class: 'pl-stats', id: 'pl-stats', role: 'region', 'aria-label': pst('top.status'), 'data-l10n-skip': '' });
  tb.up = el('a', { class: 'pl-ctl pl-up', href: '#/system/updates', hidden: true, 'data-pl-updates': '' });
  tb.sdk = el('a', { class: 'pl-ctl pl-sdk', href: '#/system/sdk', 'data-pl-sdk': '' });
  tb.handoff = el('button', { type: 'button', class: 'pl-ctl pl-sdk pl-handoff', hidden: true, 'aria-haspopup': 'dialog', 'data-pl-handoff': '', onclick: function () { var api = nc(); if (api && api.handoff) api.handoff.open(); } });
  tb.seg = buildLangSeg();
  tb.cal = buildCalMenu();
  tb.theme = el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-round pl-theme', onclick: themeClick });
  paintTheme();
  box.appendChild(tb.up);
  box.appendChild(tb.handoff);
  box.appendChild(tb.sdk);
  box.appendChild(search);
  box.appendChild(status);
  box.appendChild(tb.stats);
  box.appendChild(el('span', { class: 'pl-tb-sep', 'aria-hidden': 'true' }));
  box.appendChild(tb.seg);
  if (tb.cal) box.appendChild(tb.cal);
  box.appendChild(tb.theme);
  return box;
}

function paintUpdates() {
  var a = tb.up;
  if (!a) return;
  var api = nc();
  var u = api && api.updates ? api.updates() : null;
  var n = u ? u.newCommits || 0 : 0;
  var key = plLang() + '|' + n + '|' + (u ? u.href : '');
  if (a.getAttribute('data-key') === key) return;
  a.setAttribute('data-key', key);
  a.hidden = !n;
  if (!n) return;
  if (u.href) a.setAttribute('href', u.href);
  var label = pst('top.updatesLabel', { n: plNum(n) });
  a.setAttribute('aria-label', label);
  a.setAttribute('title', label);
  a.innerHTML = plIconD('cloudDown');
  a.appendChild(el('span', { class: 'pl-up-label', text: pst('top.updates') }));
  a.appendChild(el('em', { class: 'pl-up-n', text: plNum(n) }));
}

function paintSdk() {
  var a = tb.sdk;
  if (!a) return;
  var key = plLang() + '|' + (location.hash.indexOf('#/system/sdk') === 0 ? 'on' : '');
  if (a.getAttribute('data-key') === key) return;
  a.setAttribute('data-key', key);
  var label = pst('top.sdkLabel');
  a.setAttribute('aria-label', label);
  a.setAttribute('title', label);
  if (key.slice(-2) === 'on') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  a.innerHTML = plIcon('code');
  a.appendChild(el('span', { class: 'pl-sdk-label', text: pst('top.sdk') }));
}

function paintHandoff() {
  var b = tb.handoff;
  if (!b) return;
  var api = nc();
  if (api && api.handoff && !tb.handoffHooked) {
    tb.handoffHooked = true;
    api.handoff.onChange(function () { paintHandoff(); });
  }
  var st = api && api.handoff ? api.handoff.state() : null;
  var on = !!(st && st.visible);
  var key = plLang() + '|' + (on ? 'on' : '');
  if (b.getAttribute('data-key') === key) return;
  b.setAttribute('data-key', key);
  b.hidden = !on;
  if (!on) return;
  var label = pst('top.handoffLabel');
  b.setAttribute('aria-label', label);
  b.setAttribute('title', label);
  b.innerHTML = plIcon('download');
  b.appendChild(el('span', { class: 'pl-sdk-label', text: pst('top.handoff') }));
}

function paintTopbar() {
  var bar = topbar();
  if (!bar) return;
  var holder = bar.querySelector(':scope > div.flex.w-full > div.flex-1');
  var end = bar.querySelector('.justify-end');
  if (!holder || !end) return;
  if (!tb.start) {
    tb.start = el('div', { class: 'pl-tb-start', 'data-l10n-skip': '' },
      el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-round pl-menu', 'aria-label': pst('top.menu'), html: plIcon('menu'), onclick: function () { openSheet(); } }),
      el('button', { type: 'button', class: 'pl-ctl pl-ctl-icon pl-side-toggle', 'aria-expanded': 'false', html: plIcon('panel'), onclick: function () { setCompact(false); } }),
      el('nav', { class: 'pl-crumbs' }),
      el('nav', { class: 'pl-seg pl-tabs', hidden: true }));
  }
  if (!tb.end) tb.end = buildEnd();
  if (tb.start.parentNode !== holder || holder.firstChild !== tb.start) holder.insertBefore(tb.start, holder.firstChild);
  if (tb.end.parentNode !== end || end.firstChild !== tb.end) end.insertBefore(tb.end, end.firstChild);
  var info = pageInfo();
  var crumbs = crumbsFor(bar);
  var key = plLang() + '|' + JSON.stringify(crumbs);
  var tog = tb.start.querySelector('.pl-side-toggle');
  if (tog.getAttribute('aria-label') !== pst('rail.expand')) { tog.setAttribute('aria-label', pst('rail.expand')); tog.setAttribute('title', pst('rail.expand')); }
  var cb = tb.start.querySelector('.pl-crumbs');
  cb.setAttribute('aria-label', pst('crumb.label'));
  if (tb.key !== key) {
    var fresh = !!tb.key;
    tb.key = key;
    paintCrumbs(cb, crumbs);
    if (fresh && !reduced()) {
      cb.classList.remove('pl-crumbs-in');
      void cb.offsetWidth;
      cb.classList.add('pl-crumbs-in');
    }
  }
  paintTabs(tb.start.querySelector('.pl-tabs'), info);
  paintTheme();
  paintUpdates();
  paintSdk();
  paintHandoff();
  var lseg = tb.seg;
  if (lseg && !lseg.__spInit && lseg.offsetWidth) { lseg.__spInit = true; segIndicator(lseg); }
}

function paletteItems(q) {
  var items = allPages();
  q = (q || '').trim().toLowerCase();
  if (!q) return items;
  var rank = function (text) {
    var i = String(text || '').toLowerCase().indexOf(q);
    if (i === -1) return -1;
    return i === 0 ? 0 : /[\s\u200c]/.test(String(text).charAt(i - 1)) ? 1 : 2;
  };
  var byLabel = [];
  var byGroup = [];
  items.forEach(function (it, i) {
    var r = rank(it.label);
    if (r !== -1) byLabel.push({ it: it, r: r, i: i });
    else if (rank(it.group) !== -1) byGroup.push(it);
  });
  byLabel.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
  return byLabel.length ? byLabel.map(function (x) { return x.it; }) : byGroup;
}

function openPalette() {
  if (tb.palette) { tb.palette.querySelector('input').focus(); return; }
  var prev = document.activeElement;
  var input = el('input', { type: 'text', class: 'pl-pal-input', 'aria-label': pst('top.searchPages'), placeholder: pst('top.searchPages'), autocomplete: 'off', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pl-pal-list' });
  var list = el('div', { class: 'pl-pal-list', id: 'pl-pal-list', role: 'listbox', 'aria-label': pst('palette.group.pages') });
  var win = el('div', { class: 'pl-pal', role: 'dialog', 'aria-modal': 'true', 'aria-label': pst('top.searchPages') },
    el('div', { class: 'pl-pal-head', html: plIcon('search') }, input, el('kbd', { class: 'pl-esc', text: 'Esc' })),
    list,
    el('div', { class: 'pl-pal-foot', text: pst('palette.hint') }));
  var shell = el('div', { class: 'pl-pal-holder', 'data-l10n-skip': '', dir: root.getAttribute('dir') || 'ltr' }, el('div', { class: 'pl-scrim' }), win);
  var sel = 0;
  var rows = [];
  function go(it) {
    close();
    if (it.action) { it.action(); return; }
    if (it.ps) { var api = nc() && nc().projectSettings; if (api) { api.open(); return; } }
    location.hash = it.href;
  }
  function paint() {
    rows = paletteItems(input.value);
    if (sel >= rows.length) sel = rows.length - 1;
    if (sel < 0) sel = 0;
    list.innerHTML = '';
    if (!rows.length) { list.appendChild(el('div', { class: 'pl-pal-empty', text: pst('top.noResults') })); input.removeAttribute('aria-activedescendant'); return; }
    rows.slice(0, 40).forEach(function (it, i) {
      var r = el('a', { href: it.href, id: 'pl-pal-' + i, role: 'option', class: 'pl-pal-row', 'aria-selected': i === sel ? 'true' : 'false' });
      r.innerHTML = plIcon(it.icon || (it.psSection ? 'settings' : 'page'));
      r.appendChild(el('span', { class: 'pl-pal-label', text: it.label }));
      if (it.group) r.appendChild(el('span', { class: 'pl-pal-group', text: it.group }));
      r.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(it); });
      r.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
      list.appendChild(r);
    });
    mark();
  }
  function mark() {
    Array.prototype.forEach.call(list.querySelectorAll('[role="option"]'), function (r, i) { r.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
    input.setAttribute('aria-activedescendant', 'pl-pal-' + sel);
    var cur = list.querySelector('[aria-selected="true"]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  function close() {
    if (!tb.palette) return;
    var p = tb.palette;
    tb.palette = null;
    document.removeEventListener('keydown', keys, true);
    p.classList.add('pl-closing');
    setTimeout(function () { p.remove(); }, reduced() ? 0 : 160);
    if (prev && prev.isConnected) { try { prev.focus({ preventScroll: true }); } catch (e) { prev = null; } }
  }
  function keys(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(rows.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter' && rows[sel]) { e.preventDefault(); go(rows[sel]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  }
  input.addEventListener('input', function () { sel = 0; paint(); });
  shell.addEventListener('mousedown', function (e) { if (e.target === shell || e.target.classList.contains('pl-scrim')) close(); });
  document.addEventListener('keydown', keys, true);
  tb.palette = shell;
  tb.palette.close = close;
  document.body.appendChild(shell);
  paint();
  input.focus();
}

function globalKeys(e) {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
    if (root.classList.contains('pl-auth')) return;
    e.preventDefault();
    openPalette();
  } else if (e.key === 'Escape' && root.classList.contains('pl-stats-open')) {
    toggleStats(false);
  }
}

document.addEventListener('click', function (e) {
  if (!root.classList.contains('pl-stats-open')) return;
  if (e.target.closest && e.target.closest('.pl-status, .pl-stats')) return;
  toggleStats(false);
}, true);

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

function pageKey(path) {
  var seg = String(path || '/').split('?')[0].split('/').filter(Boolean);
  if (!seg.length) return '/';
  if (seg[0] === 'project-settings') return 'ps';
  if (seg[0] === 'economy' || seg[0] === 'publication' || seg[0] === 'base') return seg[0] + '/' + (seg[1] || '');
  if (seg[0] === 'settings') return 'settings/' + (seg[1] || '');
  if (seg[0] === 'payments') return 'payments/' + (seg[1] || '');
  return seg.slice(0, 2).join('/');
}

var enterTimer = 0;
function animateEnter(el) {
  if (!el || reduced()) return;
  el.classList.remove('pl-enter');
  void el.offsetWidth;
  el.classList.add('pl-enter');
  clearTimeout(enterTimer);
  var done = function (e) {
    if (e && e.target !== el) return;
    el.classList.remove('pl-enter');
    el.removeEventListener('animationend', done);
  };
  el.addEventListener('animationend', done);
  enterTimer = setTimeout(done, 700);
}

function routeEnter() {
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { animateEnter(contentRoot()); });
  });
}

function onRouteChange(to, from) {
  var a = pageKey(to && to.path);
  var b = pageKey(from && from.path);
  var moved = (to && to.fullPath) !== (from && from.fullPath);
  if (moved && typeof closeFly === 'function') {
    closeFly(true);
    closeSheet();
    toggleStats(false);
  }
  if (a !== b && a !== 'ps' && b !== 'ps') routeEnter();
  schedule();
}

function countUp(node, to, fmt) {
  if (reduced() || !isFinite(to)) return;
  var from = node.__spValue || 0;
  node.__spValue = to;
  var start = performance.now();
  var dur = 480;
  var step = function (now) {
    var k = Math.min(1, (now - start) / dur);
    var e = 1 - Math.pow(1 - k, 3);
    node.textContent = fmt(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function hookRoutes() {
  var api = nc();
  if (!api || !api.onRoute || hookRoutes.done) return !!hookRoutes.done;
  hookRoutes.done = true;
  api.onRoute(onRouteChange);
  return true;
}

if (window.NakamaDate) window.NakamaDate.installIntl();

var tickQueued = false;
var lastTick = 0;

function tick() {
  tickQueued = false;
  lastTick = Date.now();
  paintSky();
  var auth = isAuthPage();
  if (auth !== root.classList.contains('pl-auth')) {
    root.classList.toggle('pl-auth', auth);
    if (auth && typeof closeFly === 'function') { closeFly(true); closeSheet(); }
  }
  if (!auth) {
    if (typeof renderRail === 'function') renderRail();
    if (typeof paintTopbar === 'function') paintTopbar();
    markPage();
    labelTables();
    paintNativeTabs();
    countKpis();
    iconKpis();
    homeDashboard();
    attentionCard();
    playerSkeleton();
    iconEcoKpis();
  }
}

function schedule() {
  if (tickQueued) return;
  tickQueued = true;
  var wait = Math.max(0, 90 - (Date.now() - lastTick));
  setTimeout(function () { requestAnimationFrame(tick); }, wait);
}

function boot() {
  paintSky();
  if (!hookRoutes()) {
    window.addEventListener('nakama-console:ready', hookRoutes);
    var tries = 0;
    var poll = setInterval(function () {
      tries++;
      if (hookRoutes() || tries > 50) {
        clearInterval(poll);
        if (!hookRoutes.done) window.addEventListener('hashchange', function () { routeEnter(); schedule(); });
      }
    }, 100);
  }
  window.addEventListener('hashchange', schedule);
  window.addEventListener('resize', function () {
    if (typeof segIndicator === 'function') {
      if (tb.start) segIndicator(tb.start.querySelector('.pl-tabs'));
      if (tb.seg) segIndicator(tb.seg);
      if (!mqMobile.matches) closeSheet();
    }
    schedule();
  });
  if (typeof globalKeys === 'function') document.addEventListener('keydown', globalKeys);
  new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var t = records[i].target;
      if (t.nodeType === 1 && t.closest && t.closest('.pl-tabind, .pl-rail, .pl-rail-full, .pl-flyout, .pl-tb-start, .pl-tb-end, .pl-sky, .pl-tip, .pl-pal-holder, [_echarts_instance_], number-flow-vue')) continue;
      schedule();
      return;
    }
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function (records) {
    var hit = records.some(function (r) {
      if (r.attributeName !== 'class') return r.oldValue !== root.getAttribute(r.attributeName);
      return /(^|\s)dark(\s|$)/.test(r.oldValue || '') !== root.classList.contains('dark');
    });
    if (!hit) return;
    if (typeof rail === 'object') rail.key = '';
    if (typeof tb === 'object') tb.key = '';
    schedule();
  }).observe(root, { attributes: true, attributeOldValue: true, attributeFilter: ['class', 'lang', 'dir'] });
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', function () { if (typeof rail === 'object') rail.key = ''; schedule(); });
  tick();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
