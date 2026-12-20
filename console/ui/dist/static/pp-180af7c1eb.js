(function () {
'use strict';
var PQ_TEXT = {
  fa: {
    'nav.backup': 'نیروی کمکی',
    'desc.backup': 'نیروی کمکی زمینی و هوایی که بازیکن دارد. هر نوع یک ارز است، پس محصول درون‌برنامه‌ای، جایزهٔ گردونه، جایزهٔ مرحله، صندوق پیام، کد هدیه و دادن دستی همه با همان ارز کار می‌کنند. بازی فهرست را با pp_backup_list می‌گیرد و هر درخواست را با pp_backup_use ثبت می‌کند.',
    'bk.sec.main': 'رفتار',
    'bk.enabled': 'تعداد نیروی کمکی شمرده و کم شود',
    'bk.enabled.hint': 'خاموش یعنی نیروی کمکی نامحدود (مثل نسخهٔ فعلی بازی): فهرست unlimited برمی‌گرداند و درخواست چیزی کم نمی‌کند. نسخهٔ فعلی بازی این RPCها را صدا نمی‌زند، پس این گزینه روی آن اثری ندارد.',
    'bk.debitOn': 'زمان کم شدن',
    'bk.debit.arrival': 'وقتی نیرو واقعاً رسید (پیشنهادی)',
    'bk.debit.call': 'همان لحظهٔ درخواست، با امکان برگشت',
    'bk.debitOn.hint': '«رسید»: بازی بعد از ساخته شدن نیرو pp_backup_use را صدا می‌زند. «درخواست»: بازی قبل از فرستادن صدا می‌زند و اگر نیرو نرسید pp_backup_refund را می‌فرستد.',
    'bk.refundSeconds': 'مهلت برگشت (ثانیه)',
    'bk.refundSeconds.hint': 'تا این چند ثانیه بعد از درخواست می‌شود آن را برگرداند. ۰ یعنی بدون محدودیت زمانی.',
    'bk.requireRun': 'فقط وسط یک مرحلهٔ در حال اجرا (کمپین یا گشت آزاد)',
    'bk.sec.limits': 'محدودیت هر مأموریت',
    'bk.limits.hint': 'پیش‌فرض‌ها از BackupConfig بازی آمده‌اند: ۳ درخواست در هر مأموریت و ۶۰ ثانیه فاصله.',
    'bk.enforceCap': 'سقف درخواست در هر مأموریت را سرور هم بررسی کند',
    'bk.callsPerMission': 'بیشترین درخواست در هر مأموریت',
    'bk.enforceCooldown': 'فاصلهٔ بین دو درخواست را سرور هم بررسی کند',
    'bk.secondsBetweenCalls': 'فاصلهٔ بین دو درخواست (ثانیه)',
    'bk.grace': 'ارفاق فاصله (ثانیه)',
    'bk.grace.hint': 'برای تأخیر شبکه، این چند ثانیه از فاصله کم می‌شود.',
    'bk.limitsPer': 'سقف و فاصله برای',
    'bk.limits.kind': 'هر نوع جدا',
    'bk.limits.all': 'همهٔ نوع‌ها با هم',
    'bk.carsOut': 'بیشترین نیروی هم‌زمان',
    'bk.carsOut.hint': 'فقط به بازی گفته می‌شود؛ سرور نمی‌داند نیرو کی برمی‌گردد.',
    'bk.sec.kinds': 'نوع‌های نیروی کمکی',
    'bk.kinds.hint': 'هر ردیف یک ارز اقتصاد را نیروی کمکی می‌کند. برای نوع تازه، اول ارز را در «اقتصاد ← ارزها» بسازید و بعد اینجا اضافه کنید. شناسه‌های یونیتی همان id خودروهای BackupCars در GameDatabaseCard هستند؛ خالی یعنی همهٔ خودروهای این نوع.',
    'bk.kinds.none': 'نوع نیروی کمکی تعریف نشده است.',
    'bk.kinds.add': 'افزودن نوع',
    'bk.currency': 'ارز',
    'bk.currency.missing': 'ارز پیدا نشد',
    'bk.kind': 'نوع در بازی',
    'bk.kind.ground': 'زمینی',
    'bk.kind.air': 'هوایی',
    'bk.unityIds': 'شناسه‌های یونیتی',
    'bk.unityIds.hint': 'با ویرگول جدا کنید، مثلاً Vitara, Hilux.',
    'bk.title': 'عنوان',
    'bk.icon': 'آدرس آیکون',
    'bk.sort': 'ترتیب',
    'bk.starting': 'مقدار شروع',
    'bk.starting.hint': 'یک بار به هر بازیکن داده می‌شود، اولین باری که بازی فهرست را می‌گیرد.',
    'bk.kind.calls': 'سقف این نوع',
    'bk.kind.secs': 'فاصلهٔ این نوع (ثانیه)',
    'bk.useGlobal': 'مثل تنظیم کلی',
    'bk.active': 'فعال',
    'bk.sec.uses': 'درخواست‌های اخیر',
    'bk.uses.counts': '{used} درخواست ثبت‌شده، {refunded} برگشتی',
    'bk.st.used': 'استفاده‌شده',
    'bk.st.refunded': 'برگشتی',
    'bk.stage': 'مرحله',
    'bk.unit': 'خودرو',
    'bk.at': 'زمان',
    'bk.card': 'نیروی کمکی',
    'bk.card.unlimited': 'نامحدود (شمارش خاموش)',
    'bk.card.settings': 'تنظیمات',
    'bk.card.amount': 'تعداد',
    'bk.card.give': 'دادن',
    'bk.card.take': 'گرفتن',
    'bk.card.saved': 'موجودی نیروی کمکی عوض شد',
    'bk.card.used': '{n} درخواست تا حالا',
    'code.INVALID_KIND': 'نوع نامعتبر است.',
    'code.BACKUP_NOT_FOUND': 'این ارز نیروی کمکی نیست.',
    'code.BACKUP_NOT_OWNED': 'بازیکن این تعداد ندارد.',
    'code.PLAYER_NOT_FOUND': 'بازیکن پیدا نشد.',
    'group': 'گشت پلیس',
    'nav.local': 'وضعیت دستگاه بازیکنان',
    'nav.seed': 'داده‌های اولیهٔ بازی',
    'nav.settings': 'تنظیمات گشت پلیس',
    'desc.local': 'نسخهٔ قبلی بازی سکه، الماس و آیتم‌ها را روی دستگاه نگه می‌داشت. بازی یک بار این وضعیت را می‌فرستد و سرور آن را با داده‌های خودش مقایسه می‌کند؛ ناهمخوانی به «بازی جوانمردانه» می‌رود.',
    'desc.seed': 'ارزها، آیتم‌ها، جدول سطح، فصل‌ها و مرحله‌ها، آزمون‌ها و پیش‌فرض‌های گشت پلیس. هر گام فقط یک بار اجرا می‌شود و چیزی را که مدیر عوض کرده بازنویسی نمی‌کند.',
    'desc.settings': 'رفتار گزارش وضعیت دستگاه: فقط ثبت و پرچم، یا انتقال یک‌بارهٔ موجودی تا سقف، یا خاموش.',
    'save': 'ذخیره', 'saved': 'ذخیره شد', 'cancel': 'انصراف', 'close': 'بستن', 'remove': 'حذف', 'delete': 'حذف', 'search': 'جستجو', 'all': 'همه',
    'loading': 'در حال بارگذاری…', 'empty': 'موردی پیدا نشد', 'page.first': 'صفحهٔ اول', 'page.last': 'صفحهٔ آخر', 'page.of': 'صفحهٔ {page} از {pages}', 'pager': 'صفحه‌بندی', 'range': '{from} تا {to} از {total}', 'prev': 'قبلی', 'next': 'بعدی', 'yes': 'بله', 'no': 'خیر',
    'confirm.title': 'مطمئن هستید؟', 'lang.text': '{label} ({lang})', 'updated': 'آخرین تغییر: {by}، {at}', 'add': 'افزودن', 'done': 'انجام شد',
    'col.player': 'بازیکن', 'col.result': 'نتیجه', 'col.reports': 'گزارش‌ها', 'col.first': 'اولین گزارش', 'col.flag': 'پرچم', 'col.mode': 'حالت',
    'f.filter': 'نمایش', 'f.user': 'بازیکن (نام کاربری یا شناسه)', 'filter.mismatch': 'ناهمخوان', 'filter.ok': 'همخوان', 'filter.adopted': 'منتقل‌شده',
    'r.mismatch': 'ناهمخوان', 'r.ok': 'همخوان', 'kpi.all': 'بازیکن گزارش‌داده', 'kpi.mismatch': 'ناهمخوان',
    'd.balances': 'موجودی‌ها (دستگاه / سرور)', 'd.items': 'آیتم‌هایی که سرور برای بازیکن ندارد', 'd.adopted': 'منتقل‌شده به کیف پول', 'd.sent': 'آنچه دستگاه فرستاد', 'd.forget': 'فراموش کردن گزارش',
    'd.forget.confirm': 'گزارش این بازیکن پاک شود تا دستگاه بتواند دوباره بفرستد؟', 'd.flag': 'دیدن پرچم', 'd.none': 'همه چیز همخوان بود.',
    'refresh.title': 'به‌روزرسانی فصل‌ها و مرحله‌ها', 'refresh.run': 'به‌روزرسانی از داده‌های بازی',
    'refresh.hint': 'فصل‌ها، مرحله‌ها و فرم تنظیمات مأموریت را با داده‌های همین نسخه هم‌سان می‌کند. ردیف‌هایی که مدیر در پنل عوض کرده دست نمی‌خورند. اجرای دوباره چیزی را دو بار عوض نمی‌کند و پیشرفت بازیکن‌ها می‌ماند.',
    'refresh.force': 'تغییرهای مدیر هم بازنویسی شود', 'refresh.confirm': 'فصل‌ها و مرحله‌هایی که مدیر عوض نکرده به‌روز شوند؟',
    'refresh.confirmForce': 'همهٔ فصل‌ها و مرحله‌های داده و فرم فیلدها، حتی آن‌هایی که مدیر عوض کرده، بازنویسی شوند؟', 'refresh.done': 'به‌روز شد',
    'refresh.last': 'آخرین به‌روزرسانی: {at}', 'refresh.line': '{label}: {updated} به‌روز، {added} تازه، {kept} دست‌نخورده (تغییر مدیر)',
    'refresh.chapters': 'فصل‌ها', 'refresh.stages': 'مرحله‌ها', 'refresh.fieldsSet': 'فرم فیلدهای مرحله و فصل نوشته شد.', 'refresh.fieldsKept': 'فرم فیلدها همان تعریف مدیر ماند.',
    'refresh.keptList': 'دست‌نخورده:',
    'seed.run': 'اجرای گام‌های باقی‌مانده', 'seed.retry': 'اجرای دوباره', 'seed.done': 'گام‌ها اجرا شدند', 'seed.step': 'گام', 'seed.status': 'وضعیت', 'seed.detail': 'جزئیات', 'seed.at': 'زمان',
    'st.done': 'انجام شد', 'st.skipped': 'رد شد', 'st.failed': 'خطا', 'st.pending': 'در انتظار', 'seed.notes': 'یادداشت‌های داده',
    'step.devkit_errors': 'قالب خطا (پاکت) برای همهٔ RPCها', 'step.account_reserved': 'نام‌های رزروشده', 'step.currencies': 'ارزها (سکه، الماس)', 'step.metas': 'متاها (XP، سطح)',
    'step.item_types': 'نوع آیتم (خودرو، قطعه، اسلحه)', 'step.level_table': 'جدول سطح بازیکن', 'step.items': 'خودروها و اسلحه‌ها با ارتقا', 'step.campaign': 'فصل‌ها و مرحله‌ها',
    'step.social_types': 'نوع هدف اجتماعی (خبر)', 'step.analytics_stats': 'آمارهای نمونه (غیرفعال)', 'step.quiz': 'آزمون‌های آموزشگاه',
    'set.local': 'گزارش وضعیت دستگاه', 'set.mode': 'رفتار', 'mode.log': 'فقط مقایسه و پرچم (مثل قبل)', 'mode.adopt': 'انتقال یک‌بارهٔ موجودی دستگاه تا سقف', 'mode.off': 'خاموش',
    'set.once': 'فقط اولین گزارش هر بازیکن مقایسه شود', 'set.tolerance': 'درصد مجاز اختلاف موجودی', 'set.items': 'آیتم‌های ناشناخته هم ناهمخوانی حساب شوند',
    'set.maxBalances': 'بیشترین تعداد موجودی در یک گزارش', 'set.maxKeys': 'بیشترین تعداد کلید آیتم', 'set.caps': 'سقف انتقال هر ارز (فقط در حالت انتقال)', 'set.currency': 'ارز', 'set.amount': 'سقف',
    'code.INVALID_MODE': 'حالت نامعتبر است.', 'code.OUT_OF_RANGE': 'عدد بیرون از بازهٔ مجاز است.', 'code.INVALID_CURRENCY': 'ارز نامعتبر یا تکراری است.', 'code.INVALID_AMOUNT': 'سقف منفی نمی‌شود.',
    'code.LOCAL_STATE_NOT_FOUND': 'گزارشی پیدا نشد.', 'code.INVALID_STEP': 'گام ناشناخته.'
  },
  en: {
    'nav.backup': 'Backup units',
    'desc.backup': 'The ground and air backup a player owns. Each kind is a currency, so in-app products, wheel prizes, stage rewards, mail prizes, gift codes and admin grants all work with it. The game reads the list with pp_backup_list and records each call with pp_backup_use.',
    'bk.sec.main': 'Behaviour',
    'bk.enabled': 'Count backup units and take one per call',
    'bk.enabled.hint': 'Off means unlimited backup (as in the current game build): the list answers unlimited and a call takes nothing. The current build does not call these RPCs, so this has no effect on it.',
    'bk.debitOn': 'When a unit is taken',
    'bk.debit.arrival': 'When the unit actually arrives (suggested)',
    'bk.debit.call': 'At the call, with a refund',
    'bk.debitOn.hint': 'Arrival: the game calls pp_backup_use after the unit spawned. Call: the game calls it before sending and sends pp_backup_refund if the unit did not come.',
    'bk.refundSeconds': 'Refund window (seconds)',
    'bk.refundSeconds.hint': 'A call can be returned this many seconds after it was made. 0 means no time limit.',
    'bk.requireRun': 'Only during a running stage (campaign or free ride)',
    'bk.sec.limits': 'Per-mission limits',
    'bk.limits.hint': 'Defaults come from the game BackupConfig: 3 calls per mission, 60 seconds apart.',
    'bk.enforceCap': 'Server also checks the calls per mission',
    'bk.callsPerMission': 'Most calls per mission',
    'bk.enforceCooldown': 'Server also checks the time between calls',
    'bk.secondsBetweenCalls': 'Time between calls (seconds)',
    'bk.grace': 'Cooldown grace (seconds)',
    'bk.grace.hint': 'Taken off the cooldown to allow for network delay.',
    'bk.limitsPer': 'Limits apply to',
    'bk.limits.kind': 'Each kind on its own',
    'bk.limits.all': 'All kinds together',
    'bk.carsOut': 'Most units out at once',
    'bk.carsOut.hint': 'Only passed to the game; the server does not know when a unit leaves.',
    'bk.sec.kinds': 'Backup kinds',
    'bk.kinds.hint': 'Each row makes an economy currency a backup kind. For a new kind, create the currency in Economy → Currencies first, then add it here. Unity ids are the BackupCars ids in GameDatabaseCard; empty means every vehicle of this kind.',
    'bk.kinds.none': 'No backup kind is defined.',
    'bk.kinds.add': 'Add kind',
    'bk.currency': 'Currency',
    'bk.currency.missing': 'currency not found',
    'bk.kind': 'Kind in the game',
    'bk.kind.ground': 'Ground',
    'bk.kind.air': 'Air',
    'bk.unityIds': 'Unity ids',
    'bk.unityIds.hint': 'Comma separated, for example Vitara, Hilux.',
    'bk.title': 'Title',
    'bk.icon': 'Icon URL',
    'bk.sort': 'Order',
    'bk.starting': 'Starting amount',
    'bk.starting.hint': 'Given once to each player, the first time the game reads the list.',
    'bk.kind.calls': 'Cap for this kind',
    'bk.kind.secs': 'Cooldown for this kind (seconds)',
    'bk.useGlobal': 'Same as above',
    'bk.active': 'Active',
    'bk.sec.uses': 'Recent calls',
    'bk.uses.counts': '{used} calls recorded, {refunded} refunded',
    'bk.st.used': 'Used',
    'bk.st.refunded': 'Refunded',
    'bk.stage': 'Stage',
    'bk.unit': 'Vehicle',
    'bk.at': 'Time',
    'bk.card': 'Backup units',
    'bk.card.unlimited': 'Unlimited (counting off)',
    'bk.card.settings': 'Settings',
    'bk.card.amount': 'Amount',
    'bk.card.give': 'Give',
    'bk.card.take': 'Take',
    'bk.card.saved': 'Backup balance changed',
    'bk.card.used': '{n} calls so far',
    'code.INVALID_KIND': 'Invalid kind.',
    'code.BACKUP_NOT_FOUND': 'This currency is not a backup kind.',
    'code.BACKUP_NOT_OWNED': 'The player does not have that many.',
    'code.PLAYER_NOT_FOUND': 'Player not found.',
    'group': 'Police Patrol',
    'nav.local': 'Player device state',
    'nav.seed': 'Game seed data',
    'nav.settings': 'Police Patrol settings',
    'desc.local': 'The previous game kept coins, gems and items on the device. The game sends that state once and the server compares it with its own data; mismatches go to Fair play.',
    'desc.seed': 'Currencies, items, the level table, chapters and stages, quizzes and the Police Patrol defaults. Each step runs once and never overwrites what an admin changed.',
    'desc.settings': 'How device state reports are handled: compare and flag only, move the balance once up to a cap, or off.',
    'save': 'Save', 'saved': 'Saved', 'cancel': 'Cancel', 'close': 'Close', 'remove': 'Remove', 'delete': 'Delete', 'search': 'Search', 'all': 'All',
    'loading': 'Loading…', 'empty': 'Nothing found', 'page.first': 'First page', 'page.last': 'Last page', 'page.of': 'Page {page} of {pages}', 'pager': 'Pagination', 'range': '{from}–{to} of {total}', 'prev': 'Previous', 'next': 'Next', 'yes': 'Yes', 'no': 'No',
    'confirm.title': 'Are you sure?', 'lang.text': '{label} ({lang})', 'updated': 'Last change: {by} · {at}', 'add': 'Add', 'done': 'Done',
    'col.player': 'Player', 'col.result': 'Result', 'col.reports': 'Reports', 'col.first': 'First report', 'col.flag': 'Flag', 'col.mode': 'Mode',
    'f.filter': 'Show', 'f.user': 'Player (username or id)', 'filter.mismatch': 'Mismatch', 'filter.ok': 'Matched', 'filter.adopted': 'Moved',
    'r.mismatch': 'Mismatch', 'r.ok': 'Matched', 'kpi.all': 'Players reported', 'kpi.mismatch': 'Mismatched',
    'd.balances': 'Balances (device / server)', 'd.items': 'Items the server does not have for the player', 'd.adopted': 'Moved into the wallet', 'd.sent': 'What the device sent', 'd.forget': 'Forget the report',
    'd.forget.confirm': 'Delete this player\'s report so the device can send it again?', 'd.flag': 'Open the flag', 'd.none': 'Everything matched.',
    'refresh.title': 'Refresh chapters and stages', 'refresh.run': 'Refresh from the game data',
    'refresh.hint': 'Brings chapters, stages and the mission settings form in line with this version\'s data. Rows an admin changed in the console are left alone. Running it again changes nothing twice, and player progress stays.',
    'refresh.force': 'Overwrite admin changes too', 'refresh.confirm': 'Refresh the chapters and stages no admin has changed?',
    'refresh.confirmForce': 'Overwrite every seeded chapter, stage and the field form, even the ones an admin changed?', 'refresh.done': 'Refreshed',
    'refresh.last': 'Last refresh: {at}', 'refresh.line': '{label}: {updated} updated, {added} added, {kept} kept (admin edits)',
    'refresh.chapters': 'Chapters', 'refresh.stages': 'Stages', 'refresh.fieldsSet': 'The stage and chapter field form was written.', 'refresh.fieldsKept': 'The field form kept the admin definition.',
    'refresh.keptList': 'Kept:',
    'seed.run': 'Run the remaining steps', 'seed.retry': 'Run again', 'seed.done': 'Steps ran', 'seed.step': 'Step', 'seed.status': 'Status', 'seed.detail': 'Details', 'seed.at': 'Time',
    'st.done': 'Done', 'st.skipped': 'Skipped', 'st.failed': 'Failed', 'st.pending': 'Pending', 'seed.notes': 'Data notes',
    'step.devkit_errors': 'Error envelope for every RPC', 'step.account_reserved': 'Reserved names', 'step.currencies': 'Currencies (coin, gem)', 'step.metas': 'Metas (XP, level)',
    'step.item_types': 'Item types (vehicle, part, gun)', 'step.level_table': 'Player level table', 'step.items': 'Vehicles and guns with upgrades', 'step.campaign': 'Chapters and stages',
    'step.social_types': 'Social target type (news)', 'step.analytics_stats': 'Sample stats (inactive)', 'step.quiz': 'Institute quizzes',
    'set.local': 'Device state report', 'set.mode': 'Behaviour', 'mode.log': 'Compare and flag only (as before)', 'mode.adopt': 'Move the device balance once, up to a cap', 'mode.off': 'Off',
    'set.once': 'Compare only the first report of a player', 'set.tolerance': 'Allowed balance difference (%)', 'set.items': 'Unknown items count as a mismatch',
    'set.maxBalances': 'Most balances in one report', 'set.maxKeys': 'Most item keys', 'set.caps': 'Cap per currency (move mode only)', 'set.currency': 'Currency', 'set.amount': 'Cap',
    'code.INVALID_MODE': 'Invalid mode.', 'code.OUT_OF_RANGE': 'The number is out of range.', 'code.INVALID_CURRENCY': 'Invalid or repeated currency.', 'code.INVALID_AMOUNT': 'The cap cannot be negative.',
    'code.LOCAL_STATE_NOT_FOUND': 'No report found.', 'code.INVALID_STEP': 'Unknown step.'
  }
};

function pqLang() {
  var nc = window.NakamaConsole;
  var l = nc && nc.lang ? nc.lang() : (document.documentElement.getAttribute('lang') || 'fa');
  return /^en/i.test(l) ? 'en' : 'fa';
}

function has(key) {
  return (PQ_TEXT[pqLang()] || PQ_TEXT.fa)[key] != null;
}

function t(key, vars) {
  var dict = PQ_TEXT[pqLang()] || PQ_TEXT.fa;
  var s = dict[key] != null ? dict[key] : (PQ_TEXT.en[key] != null ? PQ_TEXT.en[key] : key);
  if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? digits(String(vars[k])) : m; });
  return s;
}

function digits(s) {
  if (pqLang() !== 'fa') return s;
  return String(s).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }).replace(/,/g, '٬');
}

function fmtNum(n) {
  if (n == null || n === '') return '';
  var s = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return numText(s);
}

function numText(v) {
  var s = String(v);
  return pqLang() === 'fa' ? digits(s).replace(/\./g, '٫') : s;
}

function fmtDate(v) {
  if (!v) return '';
  var d = new Date(v);
  if (isNaN(d)) return '';
  try {
    var fa = pqLang() === 'fa';
    var loc = fa ? 'fa-IR' : 'en-GB';
    var day = d.toLocaleDateString(loc, { year: 'numeric', month: fa ? 'long' : 'short', day: 'numeric' });
    var time = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    return day + (fa ? '، ساعت ' : ', ') + time;
  } catch (e) {
    return d.toISOString();
  }
}

function tr(key, vars, raw) {
  var s = t(key, vars);
  Object.keys(raw || {}).forEach(function (k) { s = s.split('{' + k + '}').join(String(raw[k])); });
  return s;
}

var PQ_API = '/v2/console/base';
var PQ_INPUT = 'k-input';
var PQ_BTN = 'pq-btn k-btn k-btn--md';
var PQ_BTN_VAR = { primary: 'primary', danger: 'danger', ghost: 'secondary', secondary: 'secondary', link: 'ghost', quiet: 'ghost' };

function pqBtnVar(v) {
  v = v || 'ghost';
  return ' pq-btn--' + v + ' k-btn--' + (PQ_BTN_VAR[v] || 'secondary');
}

function pqKit() {
  return window.NakamaKit || null;
}

function h(tag, props) {
  var el = document.createElement(tag);
  if (props) {
    for (var k in props) {
      var v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'text') el.textContent = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}

function add(el, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) { child.forEach(function (c) { add(el, c); }); return; }
  el.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
}

function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

function token() {
  var stores = [];
  try { stores.push(window.sessionStorage); } catch (e) { stores.push(null); }
  try { stores.push(window.localStorage); } catch (e) { stores.push(null); }
  for (var i = 0; i < stores.length; i++) {
    try {
      if (!stores[i]) continue;
      var raw = stores[i].getItem('SESSION_TOKENS');
      if (!raw) continue;
      var j = JSON.parse(raw);
      if (j && j.accessToken) return j.accessToken;
    } catch (e) { continue; }
  }
  return null;
}

function PqError(status, code, message, field) {
  this.status = status;
  this.code = code;
  this.message = message;
  this.field = field;
}

function api(method, path, body) {
  var headers = { Accept: 'application/json' };
  var tk = token();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  var init = { method: method, headers: headers, credentials: 'same-origin' };
  if (body !== undefined) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  return fetch((path.indexOf('/v2/') === 0 ? '' : PQ_API) + path, init).then(function (res) {
    if (res.status === 401 && !/^#\/login/.test(location.hash)) location.hash = '#/login';
    return res.text().then(function (text) {
      var data = null;
      if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
      if (!res.ok) throw new PqError(res.status, data && typeof data.error === 'string' ? data.error : 'HTTP_' + res.status, data && data.message || '', data && data.field || '');
      return data;
    });
  });
}

function qs(params) {
  var out = [];
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v === undefined || v === null || v === '') return;
    out.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  return out.length ? '?' + out.join('&') : '';
}

function button(opts) {
  var b = h('button', { type: opts.type || 'button', class: PQ_BTN + pqBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title, 'aria-label': opts.label ? null : opts.title, onclick: opts.onclick },
    h('span', { class: 'k-label', text: opts.label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function busy(btn, on) {
  btn.disabled = !!on;
  btn.classList.toggle('opacity-60', !!on);
}

var PQ_TONE = { error: 'bad', success: 'ok', warning: 'warn', primary: 'info', info: 'info', secondary: 'mute' };

function notice(kind, text) {
  var tone = PQ_TONE[kind] || 'info';
  if (pqKit()) return pqKit().notice({ tone: tone, text: text });
  return h('div', { class: 'k-notice k-notice--' + tone, role: kind === 'error' ? 'alert' : 'status' }, h('p', { class: 'k-notice-text', text: text }));
}

function tag(text, color) {
  var tone = PQ_TONE[color || 'secondary'] || 'mute';
  if (pqKit()) return pqKit().tag(text, tone);
  return h('span', { class: 'k-tag k-tag--' + tone, text: text });
}

function mono(text) {
  return h('span', { class: 'font-mono text-xs', dir: 'ltr', text: text == null ? '' : String(text) });
}

var pqToastBox = null;
function toast(kind, text) {
  if (!pqToastBox || !pqToastBox.isConnected) {
    pqToastBox = h('div', { class: 'eco-toasts', 'data-l10n-skip': '', 'data-pp': 'toasts' });
    document.body.appendChild(pqToastBox);
  }
  var el = notice(kind, text);
  el.classList.add('pq-toast');
  pqToastBox.appendChild(el);
  setTimeout(function () { el.remove(); }, kind === 'error' ? 6000 : 3000);
}

function errorText(err) {
  if (!err) return '';
  var code = err.code || '';
  return (err.message && err.message !== code ? err.message + ' ' : '') + (code ? '(' + code + ')' : '');
}

function card(children, cls) {
  return h('div', { class: 'k-card pq-card' + (cls ? ' ' + cls : '') }, children);
}

function field(label, control, hint, extra) {
  var err = h('p', { class: 'pq-field-error k-field-err', hidden: true });
  var wrap = h('label', { class: 'pq-field k-field' + (extra ? ' ' + extra : '') },
    label ? h('span', { class: 'k-field-label', text: label }) : null,
    control,
    hint ? h('span', { class: 'k-field-hint', text: hint }) : null,
    err);
  wrap.setError = function (msg) { err.textContent = msg || ''; err.hidden = !msg; };
  if (label && control && control.tagName === 'INPUT' && control.getAttribute('placeholder') === label) wrap.classList.add('eco-tbf-q');
  return wrap;
}

function input(value, opts) {
  opts = opts || {};
  var el = h(opts.multiline ? 'textarea' : 'input', { class: PQ_INPUT + (opts.multiline ? ' k-textarea' : '') + (opts.mono ? ' k-mono' : ''), type: opts.multiline ? null : (opts.type || 'text'), dir: opts.ltr ? 'ltr' : 'auto', rows: opts.multiline ? (opts.rows || 3) : null, placeholder: opts.placeholder, name: opts.name, autocomplete: 'off', 'aria-label': opts.label });
  el.value = value == null ? '' : value;
  return el;
}

function select(value, options, opts) {
  opts = opts || {};
  var el = h('select', { class: PQ_INPUT + ' pq-select', name: opts.name, 'aria-label': opts.label });
  options.forEach(function (o) {
    var opt = h('option', { value: o.value, text: o.label });
    if (String(o.value) === String(value == null ? '' : value)) opt.selected = true;
    el.appendChild(opt);
  });
  return el;
}

function check(checked, label, name) {
  var box = h('input', { type: 'checkbox', role: 'switch', class: 'pq-check', name: name, checked: !!checked });
  var wrap = h('label', { class: 'pq-checkline' }, box, h('span', { class: 'k-label', text: label }));
  wrap.input = box;
  return wrap;
}

function numberValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/٫/g, '.').trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? Math.round(n) : NaN;
}

var pqPanel = null;
function closePanel() {
  if (pqPanel) { pqPanel.remove(); pqPanel = null; document.removeEventListener('keydown', panelKey); }
}

function panelKey(e) { if (e.key === 'Escape' && !document.querySelector('.k-pop-layer')) closePanel(); }

function sidePanel(title, body, footer, name) {
  closePanel();
  var panel = h('div', { class: 'pq-panel k-modal k-modal--wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-pp-panel': name || '' },
    h('div', { class: 'k-modal-head' },
      h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title })),
      pqIconBtn('close', t('close'), closePanel, 'pq-close')),
    h('div', { class: 'k-modal-body pq-panel-body' }, body),
    footer ? h('div', { class: 'k-modal-foot' }, footer) : null);
  var holder = h('div', { class: 'k-dialog-holder' }, panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) closePanel(); });
  pqPanel = h('div', { class: 'k-layer', 'data-pp': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(pqPanel);
  document.addEventListener('keydown', panelKey);
  var first = panel.querySelector('.k-modal-body input, .k-modal-body textarea, .k-modal-body .k-select-btn');
  if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 0);
  return panel;
}

function pqIconBtn(icon, title, onclick, cls) {
  if (pqKit()) { var b = pqKit().button({ variant: 'ghost', size: 'sm', icon: icon, title: title, onclick: onclick }); if (cls) b.classList.add(cls); return b; }
  return h('button', { type: 'button', class: 'k-btn k-btn--ghost k-btn--sm' + (cls ? ' ' + cls : ''), title: title, 'aria-label': title, onclick: onclick, text: '×' });
}

function confirmBox(text, okLabel) {
  return new Promise(function (resolve) {
    var root;
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); done(false); } }
    function done(v) { document.removeEventListener('keydown', key, true); root.remove(); resolve(v); }
    var ok = button({ label: okLabel || t('yes'), variant: 'danger', data: { 'pp-confirm': 'ok' }, onclick: function () { done(true); } });
    root = h('div', { 'data-pp': 'confirm', 'data-l10n-skip': '', class: 'k-layer pq-confirm', dir: document.documentElement.getAttribute('dir') || 'ltr' },
      h('div', { class: 'k-scrim' }),
      h('div', { class: 'k-dialog-holder' },
        h('div', { class: 'k-dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t('confirm.title') },
          h('div', { class: 'k-dialog-body' },
            h('h2', { class: 'k-dialog-title', text: t('confirm.title') }),
            h('p', { class: 'k-dialog-text', text: text })),
          h('div', { class: 'k-dialog-foot' },
            button({ label: t('cancel'), onclick: function () { done(false); } }),
            ok))));
    document.body.appendChild(root);
    document.addEventListener('keydown', key, true);
    setTimeout(function () { ok.focus(); }, 0);
  });
}

function pageFrame(page, desc, actions) {
  var content = h('div', { class: 'flex flex-col gap-4' });
  var el = h('div', { class: 'pq-page', 'data-pp-page': page },
    h('div', { class: 'k-page-head pq-page-head' },
      h('div', { class: 'k-page-heading' },
        h('h1', { class: 'k-page-title', text: t('nav.' + page) }),
        desc ? h('p', { class: 'k-page-desc', text: desc }) : null),
      actions ? h('div', { class: 'k-page-actions' }, actions) : null),
    content);
  return { el: el, content: content };
}

function table(columns, rows, onrow) {
  var thead = h('thead', {}, h('tr', {}, columns.map(function (c) { return h('th', { scope: 'col', class: 'k-th', text: c.label }); })));
  var tbody = h('tbody', {});
  rows.forEach(function (row) {
    var tr = h('tr', { class: 'k-tr' + (onrow ? ' k-tr--link' : ''), 'data-pp-row': row.id || '' });
    if (onrow) {
      tr.tabIndex = 0;
      tr.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,select,label')) onrow(row.item); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === tr) onrow(row.item); });
    }
    row.cells.forEach(function (cell, i) { tr.appendChild(h('td', { class: 'k-td' + (i === 0 ? ' k-td-main' : ''), 'data-label': columns[i].label }, cell)); });
    tbody.appendChild(tr);
  });
  return h('div', { class: 'k-card k-table-card pq-tablecard' }, h('div', { class: 'k-table-wrap' }, h('table', { class: 'k-table pq-table' }, thead, tbody)));
}

function pager(state, onpage) {
  var total = state.total || 0;
  var last = Math.max(1, Math.ceil(total / state.limit));
  if (!total || !pqKit()) { var empty = h('nav', { class: 'k-pager', 'aria-label': t('pager') }); empty.hidden = !total; return empty; }
  var from = (state.page - 1) * state.limit + 1;
  var to = Math.min(total, state.page * state.limit);
  var nav = pqKit().pager({ page: state.page, pages: last, label: t('pager'), range: t('range', { from: from, to: to, total: total }), pageText: t('page.of', { page: state.page, pages: last }), prevLabel: t('prev'), nextLabel: t('next'), onpage: onpage });
  nav.classList.add('eco-pager');
  if (last <= 1) { var ctl = nav.querySelector('.k-pager-ctl'); if (ctl) ctl.hidden = true; }
  return nav;
}

function loadSettings(base) {
  return api('GET', base + '/settings');
}

function floatValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/٫/g, '.').trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? n : NaN;
}

var pqLanguages = null;
function loadLanguages() {
  if (pqLanguages) return Promise.resolve(pqLanguages);
  var headers = { Accept: 'application/json' };
  var tk = token();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  return fetch('/v2/console/base/languages', { headers: headers, credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var list = d && d.items ? d.items.filter(function (l) { return l.isActive; }).map(function (l) { return { code: l.code, name: l.nativeName || l.code, isDefault: !!l.isDefault, direction: l.direction }; }) : [];
    if (!list.length) list = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    list.sort(function (a, b) { return (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0); });
    pqLanguages = list;
    return list;
  }, function () {
    pqLanguages = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    return pqLanguages;
  });
}

function translated(label, name, value, opts) {
  opts = opts || {};
  var inputs = {};
  var box = h('div', { class: 'grid sm:grid-cols-2 gap-x-4', 'data-pp-text': name });
  (pqLanguages || []).forEach(function (l) {
    var el = input(value && value[l.code] || '', { name: name + '-' + l.code, multiline: opts.multiline, rows: 2 });
    el.setAttribute('dir', l.direction === 'rtl' ? 'rtl' : 'ltr');
    inputs[l.code] = el;
    box.appendChild(field(t('lang.text', { label: label, lang: l.name }), el));
  });
  box.read = function () {
    var out = {};
    Object.keys(inputs).forEach(function (k) { var v = inputs[k].value.trim(); if (v) out[k] = v; });
    return out;
  };
  return box;
}

function textOf(m, fallback) {
  if (!m) return fallback || '';
  var l = pqLang();
  return m[l] || m.fa || m.en || Object.keys(m).map(function (k) { return m[k]; }).filter(Boolean)[0] || fallback || '';
}

function fieldError(msgBox, err) {
  clear(msgBox).appendChild(notice('error', errorText(err) + (err && err.field ? ' · ' + err.field : '')));
}

function options(list, value) {
  return list.map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
}

function dateInput(value, name, type) {
  var el = h('input', { type: type || 'date', class: PQ_INPUT, name: name, dir: 'ltr', 'aria-label': name });
  el.value = value || '';
  return el;
}

function isoDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function pqErrText(err) {
  if (err && err.code && has('code.' + err.code)) return t('code.' + err.code) + (err.field ? ' · ' + err.field : '');
  return errorText(err) + (err && err.field ? ' · ' + err.field : '');
}

function section(title, children, name) {
  return h('section', { class: 'k-card pq-card', 'data-pp-section': name || '' },
    h('header', { class: 'k-card-head' }, h('div', { class: 'k-card-heading' }, h('h2', { class: 'k-card-title', text: title }))),
    h('div', { class: 'k-card-body k-card-pad' }, children));
}

function numInput(value, name, label) {
  var el = input(value == null ? '' : numText(value), { ltr: true, name: name, label: label });
  el.setAttribute('inputmode', 'numeric');
  return el;
}

function hashQuery() {
  var i = location.hash.indexOf('?');
  var out = {};
  if (i === -1) return out;
  location.hash.slice(i + 1).split('&').forEach(function (kv) {
    var p = kv.split('=');
    if (p[0]) out[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
  });
  return out;
}

function playerLink(id, name) {
  if (!id) return h('span', { class: 'text-secondary-400', text: '—' });
  return h('a', { href: '#/players/' + id, class: 'eco-link', 'data-pp-player-link': id, dir: 'auto', text: name || id.slice(0, 8) });
}

var PG_BASE = '/pp/garage';
var pgSchemaCache = null;
var pgRefsCache = null;

function gx(fa, en) { return pqLang() === 'fa' ? fa : en; }
function gtx(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return v[pqLang()] || v.en || v.fa || '';
}

var pgMemo = {};
var pgMemoOn = false;

function gapi(method, path, body) {
  if (method !== 'GET') { pgMemo = {}; return api(method, PG_BASE + path, body); }
  if (pgMemoOn && Object.prototype.hasOwnProperty.call(pgMemo, path)) return Promise.resolve(pgMemo[path]);
  return api(method, PG_BASE + path, body).then(function (r) { pgMemo[path] = r; return r; });
}

function pgSchema(force) {
  if (pgSchemaCache && !force) return Promise.resolve(pgSchemaCache);
  return gapi('GET', '/schema').then(function (s) {
    var byType = {}, byShort = {};
    s.types.forEach(function (tp) { byType[tp.type] = tp; byShort[tp.short] = tp; });
    s.byType = byType;
    s.byShort = byShort;
    pgSchemaCache = s;
    return s;
  });
}

function pgRefs(force) {
  if (pgRefsCache && !force) return Promise.resolve(pgRefsCache);
  return gapi('GET', '/refs').then(function (r) { pgRefsCache = r; return r; });
}

function pgInvalidate() { pgRefsCache = null; }

function pgNum(n, max) {
  if (n == null || n === '') return '';
  var s = digits(Number(n).toLocaleString('en-US', { maximumFractionDigits: max == null ? 3 : max }));
  return pqLang() === 'fa' ? s.replace(/\./g, '٫').replace(/,/g, '٬') : s;
}

function pgPlain(s) {
  return String(s == null ? '' : s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٬,]/g, '').replace(/٫/g, '.').trim();
}

function pgDigitsIn(v) {
  if (v == null || v === '') return '';
  return pqLang() === 'fa' ? String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }).replace(/\./g, '٫') : String(v);
}

function pgCodeText(err) {
  var map = {
    GARAGE_FIELD_INVALID: gx('مقدار یک فیلد درست نیست', 'A field value is not valid'),
    GARAGE_UNKNOWN_FIELD: gx('این فیلد در کارت یونیتی نیست', 'This field is not on the Unity card'),
    GARAGE_FIELD_OWNED_BY_UNITY: gx('مالک این فیلد یونیتی است و از کنسول عوض نمی‌شود', 'Unity owns this field; the console cannot change it'),
    GARAGE_ID_LOCKED: gx('شناسه فقط هنگام ساخت تعیین می‌شود', 'The id is set only when the card is made'),
    GARAGE_VERSION_CHANGED: gx('این کارت در همین فاصله عوض شده است. صفحه را تازه کنید و دوباره ذخیره کنید', 'This card changed meanwhile. Reload and save again'),
    GARAGE_CAR_WAITS_FOR_UNITY: gx('ماشین تازه تا وقتی یونیتی مدلش را نفرستاده پنهان می‌ماند', 'A new car stays hidden until Unity sends its model'),
    GARAGE_ID_TAKEN: gx('این شناسه قبلاً استفاده شده است', 'This id is already used'),
    GARAGE_TEMPLATE_NOT_FOUND: gx('الگو پیدا نشد', 'Template not found'),
    GARAGE_SLOT_NOT_IN_CAR: gx('این اسلات مال این ماشین یا هلی‌کوپتر نیست', 'This slot is not on this vehicle'),
    GARAGE_CAR_NOT_FOUND: gx('ماشین یا هلی‌کوپتر پیدا نشد', 'Vehicle not found'),
    GARAGE_ENTRY_NOT_FOUND: gx('کارت پیدا نشد', 'Card not found'),
    GARAGE_PART_NOT_FOUND: gx('قطعه پیدا نشد', 'Part not found'),
    GARAGE_CONFLICT_CLOSED: gx('این تعارض قبلاً بسته شده است', 'This conflict is already closed'),
    GARAGE_TYPE_READ_ONLY: gx('این نوع کارت فقط خواندنی است', 'This card type is read-only'),
    GARAGE_NOTHING_TO_SAVE: gx('تغییری برای ذخیره نیست', 'Nothing to save'),
    GARAGE_CONFIRM_ID: gx('برای حذف، شناسه را درست بنویسید', 'Type the id to delete it')
  };
  var base = map[err && err.code] || errorText(err);
  if (err && err.field) base += ' (' + err.field + ')';
  return base;
}

function pgIcon(name, cls) {
  var P = {
    car: '<path d="M5 17h14M3 17v-4l2-5h14l2 5v4"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2"/><path d="M21 4v5h-5M3 20v-5h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
    gauge: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    layers: '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    heli: '<path d="M3 5h14M10 5v3M4 12h3l2-4h7a4 4 0 0 1 0 8H9z"/><path d="M8 20h10"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4"/>',
    cloud: '<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M7 7h5"/>',
    store: '<path d="M4 9h16l-1-5H5zM5 9v11h14V9"/><path d="M9 20v-6h6v6"/>'
  };
  var s = h('span', { class: 'pg-ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || P.cube) + '</svg>';
  return s;
}

function pgBtn(label, opts) {
  opts = opts || {};
  var b = h('button', { type: 'button', class: PQ_BTN + pqBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title || null, onclick: opts.onclick });
  if (opts.icon) b.appendChild(pgIcon(opts.icon));
  b.appendChild(h('span', { class: 'k-label', text: label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function pgLinkBtn(label, href, opts) {
  opts = opts || {};
  var a = h('a', { href: href, class: PQ_BTN + pqBtnVar(opts.variant) + (opts.class ? ' ' + opts.class : '') });
  if (opts.icon) a.appendChild(pgIcon(opts.icon));
  a.appendChild(h('span', { class: 'k-label', text: label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { a.setAttribute('data-' + k, opts.data[k]); });
  return a;
}

function pgBadge(text, tone, dot) {
  return h('span', { class: 'pg-badge pg-badge--' + (tone || 'muted') }, dot ? h('span', { class: 'pg-dot' }) : null, text);
}

function pgStateBadge(state, n) {
  var line = function (tone, text) { return h('span', { class: 'gc-status gc-state gc-status--' + tone, 'data-pg-state': state || 'synced' }, h('span', { class: 'gc-dot' }), text); };
  if (state === 'conflict') return line('bad', gx('تعارض', 'Conflict') + (n ? ' · ' + pgNum(n) : ''));
  if (state === 'waiting') return line('info', gx('منتظر مدل در یونیتی', 'Waiting for the Unity model'));
  if (state === 'pending') return line('warn', gx('تغییر در انتظار یونیتی', 'Change waiting for Unity') + (n ? ' · ' + pgNum(n) : ''));
  return line('ok', gx('همگام با یونیتی', 'In sync with Unity'));
}

function pgOwnerChip(owner) {
  if (owner === 'unity') return h('span', { class: 'pg-owner pg-owner--unity', title: gx('مالک: یونیتی', 'Owner: Unity') }, pgIcon('cube'), gx('یونیتی', 'Unity'));
  if (owner === 'console') return h('span', { class: 'pg-owner pg-owner--console', title: gx('مالک: کنسول', 'Owner: console') }, pgIcon('monitor'), gx('کنسول', 'Console'));
  return h('span', { class: 'pg-owner pg-owner--both', title: gx('هر دو طرف می‌توانند عوض کنند', 'Both sides may change it') }, gx('هر دو', 'Both'));
}

var PG_ENUM_LABEL = {};
var PG_CLASS = { SUV: ['شاسی بلند', 'SUV'], Pickup: ['پیکاپ', 'Pickup'], Sedan: ['سدان', 'Sedan'], Van: ['ون', 'Van'], Truck: ['کامیون', 'Truck'], Classic: ['کلاسیک', 'Classic'] };
function pgClass(c) { var x = PG_CLASS[c]; return x ? gx(x[0], x[1]) : (c || ''); }

function pgCarArt(id, small) {
  var box = h('div', { class: 'pg-art gc-ph' + (small ? ' pg-art--sm' : ''), 'aria-hidden': 'true' });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 50h-4a3 3 0 0 1-3-3v-9a4 4 0 0 1 3-4l16-4 14-13a8 8 0 0 1 6-2h46a8 8 0 0 1 6 3l11 12h20a10 10 0 0 1 10 9v8a3 3 0 0 1-3 3h-6"/>' +
    '<path d="M58 50h44"/><path d="M44 31h80M80 18v13"/>' +
    '<circle cx="36" cy="50" r="10"/><circle cx="124" cy="50" r="10"/></svg>';
  return box;
}

var PG_KIND_ART = {
  part: '<circle cx="80" cy="36" r="26"/><circle cx="80" cy="36" r="10"/><path d="M80 10v16M80 46v16M54 36h16M90 36h16"/>',
  poi: '<path d="M80 60S62 43 62 30a18 18 0 0 1 36 0c0 13-18 30-18 30z"/><circle cx="80" cy="30" r="6"/><path d="M52 66h56"/>',
  dialogue: '<rect x="36" y="8" width="58" height="32" rx="8"/><path d="M50 40l-4 10 12-10M48 20h34M48 28h22"/><path d="M100 30h16a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8h-2l4 9-14-9H90a8 8 0 0 1-8-8v-4"/>',
  chapter: '<path d="M62 66V8"/><path d="M62 10h42l-8 11 8 11H62"/>',
  level: '<circle cx="42" cy="58" r="5"/><path d="M47 58c18 0 18-22 36-22s18-18 30-18" stroke-dasharray="4 5"/><path d="M118 28V6h14l-4 5 4 5h-14"/>',
  mission: '<circle cx="80" cy="36" r="24"/><circle cx="80" cy="36" r="12"/><circle cx="80" cy="36" r="2.5"/><path d="M80 4v8M80 60v8M48 36h8M104 36h8"/>',
  aim: '<circle cx="80" cy="36" r="22"/><path d="M80 6v18M80 48v18M50 36h18M92 36h18"/><circle cx="80" cy="36" r="2"/>',
  fx: '<path d="M80 66c-14 0-22-9-22-21 0-11 9-17 12-29 7 6 9 13 9 19 3-3 5-6 5-11 9 7 18 15 18 23 0 12-8 19-22 19z"/><path d="M80 66c-5 0-8-4-8-8 0-5 4-8 6-13 4 4 10 8 10 13 0 4-3 8-8 8z"/>',
  sound: '<path d="M54 28h12l18-14v44L66 44H54z"/><path d="M94 26a14 14 0 0 1 0 20M103 17a26 26 0 0 1 0 38"/>',
  damage: '<path d="M80 6l26 9v19c0 17-12 28-26 32-14-4-26-15-26-32V15z"/><path d="M82 16l-8 15h12l-8 17"/>',
  ui: '<rect x="38" y="10" width="84" height="52" rx="6"/><path d="M48 20h18M104 20h8M48 52h64"/><circle cx="80" cy="36" r="7"/>',
  core: '<path d="M46 20h14M70 20h44M46 36h46M102 36h12M46 52h20M76 52h38"/><circle cx="65" cy="20" r="5"/><circle cx="97" cy="36" r="5"/><circle cx="71" cy="52" r="5"/>',
  role: '<circle cx="80" cy="22" r="11"/><path d="M58 62c0-13 10-22 22-22s22 9 22 22z"/><path d="M75 40l5 9 5-9"/>',
  drive: '<circle cx="80" cy="36" r="26"/><circle cx="80" cy="36" r="7"/><path d="M54 32c10-4 42-4 52 0M73 41l-7 19M87 41l7 19"/>',
  traffic: '<path d="M54 66L66 6M106 66L94 6"/><path d="M80 10v8M80 30v8M80 50v8"/>',
  cutscene: '<rect x="44" y="28" width="72" height="36" rx="4"/><path d="M44 28l3-16h70l-3 16M62 12l-4 16M82 12l-4 16M102 12l-4 16"/>',
  offers: '<rect x="44" y="12" width="72" height="48" rx="5"/><path d="M56 26h48M56 36h48M56 46h30"/>'
};

function pgKindArt(kind) {
  if (kind === 'car') return pgCarArt('');
  var box = h('div', { class: 'pg-art gc-ph', 'aria-hidden': 'true', 'data-pg-art': kind });
  box.innerHTML = '<svg viewBox="0 0 160 72" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (PG_KIND_ART[kind] || PG_KIND_ART.core) + '</svg>';
  return box;
}

function pgBar(label, value, max, extra, unit) {
  var pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  var bonusPct = extra && max > 0 ? Math.max(0, Math.min(100 - pct, (extra / max) * 100)) : 0;
  return h('div', { class: 'pg-barrow' },
    h('span', { class: 'pg-barlabel', text: label }),
    h('span', { class: 'pg-bar', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': String(max), 'aria-valuenow': String(value), 'aria-label': label },
      h('span', { class: 'pg-bar-fill', style: 'width:' + pct + '%' }),
      bonusPct ? h('span', { class: 'pg-bar-bonus', style: 'width:' + bonusPct + '%' }) : null),
    h('span', { class: 'pg-barval' }, h('b', { text: pgNum(value, 1) }), extra ? ' ' : null, extra ? h('span', { class: 'pg-plus', dir: 'ltr', text: '+' + pgNum(extra, 1) }) : null, unit ? ' ' + unit : ''));
}

function pgStat(icon, tone, label, value, sub) {
  return h('div', { class: 'pg-stat' },
    h('span', { class: 'pg-stat-ic pg-tone--' + (tone || 'ok') }, pgIcon(icon)),
    h('span', { class: 'pg-stat-label', text: label }),
    h('span', { class: 'pg-stat-value' }, value),
    sub ? h('span', { class: 'pg-stat-sub' }, sub) : null);
}

function pgCrumbs(items) {
  var nav = h('nav', { class: 'pg-crumbs', 'aria-label': gx('مسیر', 'Breadcrumb') });
  items.forEach(function (it, i) {
    if (i) nav.appendChild(h('span', { class: 'pg-crumb-sep', 'aria-hidden': 'true', text: '›' }));
    nav.appendChild(it[1] ? h('a', { href: it[1], text: it[0] }) : h('span', { 'aria-current': 'page', text: it[0] }));
  });
  return nav;
}

function pgHead(icon, title, desc, actions, crumbs) {
  return h('div', { class: 'pg-head' },
    crumbs ? pgCrumbs(crumbs) : null,
    h('div', { class: 'pg-head-row' },
      h('span', { class: 'pg-head-ic' }, pgIcon(icon)),
      h('h1', { class: 'pg-title', text: title }),
      desc ? h('p', { class: 'pg-desc', text: desc }) : null,
      actions ? h('div', { class: 'pg-actions' }, actions) : null));
}

function pgFrame(root, page) {
  clear(root);
  var el = h('div', { class: 'pq-page pg-page flex flex-col flex-1 px-4 md:px-6 pb-6 max-w-[1600px] w-full mx-auto', 'data-pp-page': page });
  root.appendChild(el);
  return el;
}

function pgLoading(el) {
  clear(el);
  el.appendChild(h('div', { class: 'pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'pg-skel-line pg-skel-w40' }), h('div', { class: 'pg-skel-line pg-skel-w70' }),
    h('div', { class: 'pg-skel-grid' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'pg-skel-card' }); }))));
}

function pgFail(el, err) {
  clear(el);
  el.appendChild(notice('error', pgCodeText(err)));
}

function pgCard(title, sub, body, opts) {
  opts = opts || {};
  return h('section', { class: 'pg-card' + (opts.class ? ' ' + opts.class : ''), 'data-pg-card': opts.name || null },
    title ? h('div', { class: 'pg-card-head' },
      opts.icon ? h('span', { class: 'pg-card-ic pg-tone--' + (opts.tone || 'ok') }, pgIcon(opts.icon)) : null,
      h('div', { class: 'pg-card-titles' }, h('h2', { class: 'pg-card-title', text: title }), sub ? h('span', { class: 'pg-card-sub', dir: 'ltr', text: sub }) : null),
      opts.tools ? h('div', { class: 'pg-card-tools' }, opts.tools) : null) : null,
    h('div', { class: 'pg-card-body' }, body));
}

function pgVal(v) {
  if (v === undefined) return '—';
  if (v === null) return gx('خالی', 'empty');
  if (v === true) return gx('بله', 'yes');
  if (v === false) return gx('نه', 'no');
  if (typeof v === 'number') return pgNum(v);
  if (typeof v === 'string') { if (/^-?\d+(\.\d+)?$/.test(v)) return pgNum(Number(v)); return v === '' ? gx('خالی', 'empty') : v; }
  if (v && typeof v === 'object' && pgRefId(v)) return pgRefIndex[pgRefId(v)] ? pgRefLabel(pgRefIndex[pgRefId(v)]) : pgRefId(v);
  if (v && typeof v === 'object' && (v.$object || v.path)) return (v.path || v.$object).split('/').pop();
  if (v && typeof v === 'object' && 'guid' in v && 'address' in v) return v.address ? v.address.split('/').pop() : String(v.guid).slice(0, 8);
  if (Array.isArray(v)) return gx(pgNum(v.length) + ' مورد', v.length + ' items');
  if (v && typeof v === 'object' && 'r' in v && 'g' in v && 'b' in v) return pgHex(v);
  try { return JSON.stringify(v).slice(0, 80); } catch (e) { return String(v); }
}

function pgHex(c) {
  var x = function (n) { var v = Math.round(Math.max(0, Math.min(1, Number(n) || 0)) * 255); return (v < 16 ? '0' : '') + v.toString(16); };
  return '#' + x(c && c.r) + x(c && c.g) + x(c && c.b);
}

function pgRgb(c) { return 'rgb(' + ['r', 'g', 'b'].map(function (k) { return Math.round(Math.max(0, Math.min(1, Number(c && c[k]) || 0)) * 255); }).join(',') + ')'; }

function pgGet(doc, path) {
  var cur = doc;
  var parts = path.split('.');
  for (var i = 0; i < parts.length; i++) {
    if (!cur || typeof cur !== 'object' || !(parts[i] in cur)) return undefined;
    cur = cur[parts[i]];
  }
  return cur;
}

function pgSame(a, b) {
  if (typeof a === 'number' || typeof b === 'number') {
    var x = Number(a), y = Number(b);
    if (!isNaN(x) && !isNaN(y)) return Math.abs(x - y) <= Math.max(1e-6, Math.abs(x) * 1e-6);
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

var PG_STRUCT_GROUPS = {
  VehicleCameraProfile: [
    { label: ['جای دوربین', 'Placement'], fields: ['bindingMode', 'followOffset', 'lookOffset'] },
    { label: ['نرمی حرکت', 'Smoothing'], fields: ['positionDamping', 'rotationDamping', 'lookDamping', 'rotateWithFollowTargetDamping'] },
    { label: ['دریفت', 'Drift'], fields: ['driftRotationAngle', 'driftLerpStrength'] },
    { label: ['لرزش', 'Shake'], fields: ['maxCollisionShakeIntensity', 'handheldVibrationMultiplier'] }
  ]
};

var PG_INT_CHOICES = {
  'VehicleCameraProfile.bindingMode': [
    ['قفل روی هدف هنگام شروع', 'Lock to target on assign'],
    ['قفل روی هدف، بالای دنیا ثابت', 'Lock to target with world up'],
    ['قفل روی هدف بدون غلت', 'Lock to target, no roll'],
    ['قفل کامل روی هدف', 'Lock to target'],
    ['فضای دنیا', 'World space'],
    ['دنبال کردن ساده', 'Simple follow']
  ]
};

function pgLeaves(tp) {
  var out = [];
  (function walk(prefix, fields) {
    fields.forEach(function (f) {
      var p = prefix + f.name;
      if (f.type === 'struct' && f.fields && f.fields.length && f.unity !== 'WheelColliderLayerOverrides' && f.unity !== 'SceneIdReference') { walk(p + '.', f.fields); return; }
      out.push({ path: p, field: f, top: prefix ? prefix.slice(0, -1) : null });
    });
  })('', tp.fields);
  return out;
}

function pgLabel(f) {
  return gtx(f.label).replace(/\s*\([A-Za-z_<>.\s]+\)\s*$/, '');
}

function pgEditor(entry, tp, opts) {
  opts = opts || {};
  var ed = { entry: entry, tp: tp, set: {}, unset: {}, controls: {}, onchange: opts.onchange || function () {} };
  ed.value = function (path) { return path in ed.set ? ed.set[path] : (ed.unset[path] ? undefined : pgGet(entry.data, path)); };
  ed.change = function (path, v) {
    if (v === undefined) { delete ed.set[path]; ed.unset[path] = true; }
    else if (pgSame(v, pgGet(entry.data, path))) { delete ed.set[path]; delete ed.unset[path]; }
    else { ed.set[path] = v; delete ed.unset[path]; }
    var c = ed.controls[path];
    if (c) c.classList.toggle('pg-f--dirty', path in ed.set || !!ed.unset[path]);
    ed.onchange();
  };
  ed.dirty = function () { return Object.keys(ed.set).length + Object.keys(ed.unset).length; };
  ed.reset = function () { ed.set = {}; ed.unset = {}; };
  ed.body = function () { return { baseVersion: entry.version, set: ed.set, unset: Object.keys(ed.unset) }; };
  ed.save = function () { return gapi('PUT', '/entries/' + encodeURIComponent(entry.assetId), ed.body()); };
  return ed;
}

function pgSaveAll(editors) {
  var list = editors.filter(function (e) { return e && e.dirty(); });
  var done = [];
  var chain = Promise.resolve();
  list.forEach(function (e) { chain = chain.then(function () { return e.save().then(function (r) { done.push(e.entry.assetId); return r; }); }); });
  return chain.then(function () { return done; });
}

function pgNumInput(value, onchange, opts) {
  opts = opts || {};
  var el = h('input', { type: 'text', inputmode: opts.int ? 'numeric' : 'decimal', class: PQ_INPUT + ' pg-num' + (pqLang() === 'fa' ? ' pg-num--fa' : ''), dir: 'ltr', value: pgDigitsIn(value), 'aria-label': opts.label || null, disabled: !!opts.disabled, 'data-pg-path': opts.path || null });
  el.addEventListener('change', function () {
    var raw = pgPlain(el.value);
    if (raw === '') { onchange(opts.nullable ? null : 0); return; }
    var n = Number(raw);
    if (isNaN(n)) { el.classList.add('pg-input--bad'); return; }
    el.classList.remove('pg-input--bad');
    el.value = pgDigitsIn(raw);
    onchange(n);
  });
  return el;
}

function pgSelect(value, options, onchange, opts) {
  opts = opts || {};
  var el = h('select', { class: 'k-input pg-select', 'aria-label': opts.label || null, disabled: !!opts.disabled, 'data-pg-path': opts.path || null });
  options.forEach(function (o) { el.appendChild(h('option', { value: o[0], text: o[1] })); });
  el.value = value == null ? '' : String(value);
  el.addEventListener('change', function () { onchange(el.value); });
  return el;
}

function pgToggle(value, onchange, opts) {
  opts = opts || {};
  var el = h('input', { type: 'checkbox', role: 'switch', class: 'pg-switch', checked: !!value, disabled: !!opts.disabled, 'aria-label': opts.label || null, 'data-pg-path': opts.path || null });
  var lbl = h('span', { class: 'pg-switch-text', text: value ? gx('بله', 'Yes') : gx('نه', 'No') });
  el.addEventListener('change', function () { lbl.textContent = el.checked ? gx('بله', 'Yes') : gx('نه', 'No'); onchange(el.checked); });
  return h('label', { class: 'pg-switch-wrap' }, el, lbl);
}

var pgCarNames = {};

function pgName(n) { return /[\u0600-\u06FF]/.test(n || '') ? digits(n) : (n || ''); }
var pgRefIndex = {};
var pgGuidIndex = {};
function pgRefId(v) {
  if (!v || typeof v !== 'object') return '';
  if (v.$asset) return v.$asset;
  var r = v.$object ? pgGuidIndex[String(v.$object).split(':')[0]] : null;
  return r ? r.assetId : '';
}

function pgRefParse(name) {
  var n = String(name || '');
  var m = n.match(/^(?:VehicleSetting_Player-|Vehicle ?Performance_Player-|VehicleServiceCard_|VehicleConsumption_|HelicopterSetting_|Helicopter ?Performance_)(.+)$/);
  if (m) return { car: m[1] };
  m = n.match(/^AssetCollection_([^_]+)_(ActiveItems|BoughtItems)$/);
  if (m) return { car: m[1], list: m[2] };
  m = n.match(/^AssetCollection_([^_]+)_/);
  if (m) return { car: m[1] };
  return {};
}

function pgRefLabel(r) {
  pgRefIndex[r.assetId] = r;
  if (r.guid) pgGuidIndex[r.guid] = r;
  var p = pgRefParse(r.name);
  var car = p.car && pgCarNames[p.car] ? pgName(pgCarNames[p.car]) : (p.car || '');
  if (p.list) return car + ' · ' + (p.list === 'ActiveItems' ? gx('قطعه‌های نصب‌شده', 'Fitted parts') : gx('قطعه‌های خریده‌شده', 'Bought parts'));
  if (car && r.title) return r.title + ' · ' + car;
  if (car) return car;
  return r.title || r.key || r.name;
}

var PG_REF_HOME = { GarageCard: '#/pp/core-item' };
var PG_REF_TAB = { VehicleServiceCard: 'services', AssetCollectionCard: 'slots', VehiclePartDetachConfig: 'damage' };

function pgRefLink(f, id, ctx) {
  if (!id) return null;
  var r = pgRefIndex[id];
  if (!r) return null;
  var p = pgRefParse(r.name);
  var short = '';
  (f.ref || []).forEach(function (t) { var s = pgSchemaCache && pgSchemaCache.byType[t] ? pgSchemaCache.byType[t].short : t; if (((pgRefsCache && pgRefsCache.refs && pgRefsCache.refs[s]) || []).some(function (x) { return x.assetId === id; })) short = s; });
  var car = p.car && pgCarNames[p.car] ? p.car : ctx.carId;
  var home = PG_REF_HOME[short];
  if (!car && !home) return null;
  var tab = PG_REF_TAB[short] || 'spec';
  if (short === 'AssetCollectionCard' && !p.list) return null;
  var href = home ? home + '?id=' + encodeURIComponent(id) : pgFam().item + '?id=' + encodeURIComponent(car) + '&tab=' + tab;
  return h('a', { class: 'gc-ref-open', href: href, 'data-pg-ref-open': id, text: gx('باز کردن', 'Open'), onclick: function (e) {
    var sec = home ? null : document.querySelector('[data-gc-entry="' + id + '"]');
    if (!sec) return;
    e.preventDefault();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  } });
}

function pgRefOptions(refs, f, value) {
  var opts = [['', gx('— خالی —', '— none —')]];
  var seen = {};
  (f.ref || []).forEach(function (t) {
    var short = pgSchemaCache && pgSchemaCache.byType[t] ? pgSchemaCache.byType[t].short : t;
    ((refs && refs.refs && refs.refs[short]) || []).forEach(function (r) {
      if (seen[r.assetId]) return;
      seen[r.assetId] = true;
      opts.push([r.assetId, pgRefLabel(r)]);
    });
  });
  var lab = opts.slice(1);
  var cnt = {};
  lab.forEach(function (o) { cnt[o[1]] = (cnt[o[1]] || 0) + 1; });
  lab.forEach(function (o) { if (cnt[o[1]] > 1) { var r = pgRefIndex[o[0]]; if (r) o[1] += ' · ' + r.name; } });
  var id = value && value.$asset;
  if (id && !seen[id]) opts.push([id, id]);
  return opts;
}

function pgControl(ed, path, f, refs, disabled) {
  var v = ed.value(path);
  var set = function (nv) { ed.change(path, nv); };
  var label = gtx(f.label);
  switch (f.type) {
    case 'string':
      var si = h('input', { type: 'text', class: PQ_INPUT, value: v == null ? '' : String(v), disabled: disabled, 'aria-label': label, 'data-pg-path': path, dir: /name|Name|title|key|Id|id/.test(f.name) && !/Persian/.test(f.name) ? 'auto' : null });
      si.addEventListener('input', function () { set(si.value); });
      return si;
    case 'text':
      var ta = h('textarea', { class: PQ_INPUT, rows: 2, disabled: disabled, 'aria-label': label, 'data-pg-path': path });
      ta.value = v == null ? '' : String(v);
      ta.addEventListener('input', function () { set(ta.value); });
      return ta;
    case 'int': case 'long':
      return pgNumInput(v, set, { int: true, disabled: disabled, label: label, path: path });
    case 'enumraw':
      if (typeof v === 'string') {
        var es = h('input', { type: 'text', class: PQ_INPUT, dir: 'ltr', value: v, disabled: disabled, 'aria-label': label, 'data-pg-path': path });
        es.addEventListener('change', function () { var t = es.value.trim(); set(/^-?\d+$/.test(t) ? Number(t) : t); });
        return es;
      }
      return pgNumInput(v, set, { int: true, disabled: disabled, label: label, path: path });
    case 'float': case 'double':
      return pgNumInput(v, set, { disabled: disabled, label: label, path: path });
    case 'bool':
      return pgToggle(v === true || v === 1, set, { disabled: disabled, label: label, path: path });
    case 'enum':
      var eo = (f.options || []).map(function (o) { var el = PG_ENUM_LABEL[(f.unity || '') + ':' + o] || PG_ENUM_LABEL[o]; return [o, PG_CLASS[o] ? pgClass(o) + ' · ' + o : PG_GUN_CLASS[o] ? pgGunClass(o) + ' · ' + o : el ? gx(el[0], el[1]) + ' · ' + o : o]; });
      if (v != null && typeof v === 'number') {
        var ni = f.values ? f.values.indexOf(v) : v;
        if (ni >= 0 && ni === Math.floor(ni) && (f.options || [])[ni] !== undefined) v = f.options[ni];
        else eo.unshift([String(v), String(v)]);
      }
      return pgSelect(v, eo, set, { disabled: disabled, label: label, path: path });
    case 'flags':
      var cur = typeof v === 'number' ? v : 0;
      if (typeof v === 'string') (f.bits || []).forEach(function (b) { if (v.split(/[,|]\s*/).indexOf(b.name) !== -1) cur |= b.value; });
      var box = h('div', { class: 'pg-flags', role: 'group', 'aria-label': label, 'data-pg-path': path });
      (f.bits || []).forEach(function (b) {
        var cb = h('input', { type: 'checkbox', checked: (cur & b.value) === b.value && b.value !== 0, disabled: disabled });
        cb.addEventListener('change', function () { cur = cb.checked ? (cur | b.value) : (cur & ~b.value); set(cur); });
        box.appendChild(h('label', { class: 'pg-flag' }, cb, h('span', { dir: 'ltr', text: b.name })));
      });
      return box;
    case 'layermask':
      return pgLayerMask(v, set, f, disabled, label, path);
    case 'gradient':
      return pgGradient(v, set, disabled, label, path);
    case 'ref':
      var ro = pgRefOptions(refs, f, v);
      var rid = pgRefId(v);
      if (v && v.$object && !rid) ro.push(['__obj', String(v.path || v.$object).split('/').pop()]);
      return pgSelect(rid || (v && v.$object ? '__obj' : ''), ro, function (id) { set(id === '__obj' || (id && id === rid) ? v : id ? { $asset: id } : null); }, { disabled: disabled, label: label, path: path });
    case 'object':
      var known = (refs && refs.objects && refs.objects[ed.tp.short + '.' + path]) || [];
      var oo = [['', gx('— خالی —', '— none —')]];
      var map = {};
      var base = function (x) { return String(x || '').split('/').pop().replace(/\.(asset|prefab|png|mat|physicMaterial)$/i, ''); };
      known.forEach(function (o, i) { map['o' + i] = o.value; oo.push(['o' + i, base(o.path) || gx('فایل یونیتی', 'Unity file') + ' ' + String(o.value.$object || o.value.$asset || '').slice(0, 6)]); });
      var curKey = '';
      Object.keys(map).forEach(function (k) { if (pgSame(map[k], v)) curKey = k; });
      if (v && !curKey) { map.cur = v; oo.push(['cur', base(v.path) || gx('فایل بدون مسیر', 'File without a path')]); curKey = 'cur'; }
      return pgSelect(curKey, oo, function (k) { set(k ? map[k] : null); }, { disabled: disabled, label: label, path: path });
    case 'color':
      var cv = Object.assign({ r: 1, g: 1, b: 1, a: 1 }, v || {});
      var hdr = ['r', 'g', 'b'].some(function (k) { return Number(cv[k]) > 1; });
      var pick = h('input', { type: 'color', class: 'pg-color-pick', value: pgHex(cv), disabled: disabled, 'aria-label': label, 'data-pg-path': path });
      var hex = h('span', { class: 'pg-color-hex', dir: 'ltr', text: pgHex(cv) });
      pick.addEventListener('input', function () {
        var m = /^#(..)(..)(..)$/.exec(pick.value);
        if (!m) return;
        cv = Object.assign({}, cv, { r: Math.round(parseInt(m[1], 16) / 255 * 1000) / 1000, g: Math.round(parseInt(m[2], 16) / 255 * 1000) / 1000, b: Math.round(parseInt(m[3], 16) / 255 * 1000) / 1000 });
        hex.textContent = pick.value;
        set(cv);
      });
      return h('label', { class: 'pg-color' }, pick, hex, hdr ? h('span', { class: 'gc-muted gc-xs', text: gx('روشن‌تر از سفید', 'brighter than white') }) : null);
    case 'vector2': case 'vector3':
      var axes = f.type === 'vector2' ? ['x', 'y'] : ['x', 'y', 'z'];
      var vec = Object.assign({}, v || {});
      return h('div', { class: 'pg-vec', 'data-pg-path': path }, axes.map(function (ax) {
        return h('label', { class: 'pg-vec-ax' }, h('span', { class: 'pg-vec-k pg-vec-k--' + ax, dir: 'ltr', text: ax.toUpperCase() }), pgNumInput(vec[ax] || 0, function (n) { vec[ax] = n; set(Object.assign({}, vec)); }, { disabled: disabled, label: label + ' ' + ax }));
      }));
    case 'list':
      return pgListControl(ed, path, f, refs, disabled);
    case 'curve':
      return pgCurveControl(v, set, disabled, label, path);
    case 'struct':
      var sv = Object.assign({}, v || {});
      if (f.unity === 'SceneIdReference') {
        var sc = h('input', { type: 'text', class: PQ_INPUT, value: sv.id == null ? '' : String(sv.id), disabled: disabled, 'aria-label': label, 'data-pg-path': path, dir: 'ltr', placeholder: 'SceneId' });
        sc.addEventListener('input', function () { sv.id = sc.value; set(Object.assign({}, sv)); });
        return sc;
      }
      var subCtl = function (sf) {
        var fake = { value: function () { return sv[sf.name]; }, change: function (_, nv) { sv[sf.name] = nv; set(Object.assign({}, sv)); }, tp: ed.tp };
        var pick = PG_INT_CHOICES[f.unity + '.' + sf.name];
        if (pick) return pgSelect(String(sv[sf.name] == null ? (sf.default == null ? '' : sf.default) : sv[sf.name]), pick.map(function (c, i) { return [String(i), pgNum(i) + ' · ' + gx(c[0], c[1])]; }), function (k) { fake.change(null, Number(k)); }, { disabled: disabled, label: pgLabel(sf), path: sf.name });
        return pgControl(fake, sf.name, sf, refs, disabled);
      };
      var groups = PG_STRUCT_GROUPS[f.unity];
      if (groups) {
        var byName = {};
        (f.fields || []).forEach(function (sf) { byName[sf.name] = sf; });
        var used = {};
        var blocks = groups.map(function (g) {
          var fs = g.fields.map(function (n) { return byName[n]; }).filter(Boolean);
          fs.forEach(function (sf) { used[sf.name] = true; });
          if (!fs.length) return null;
          return h('section', { class: 'gc-sgroup' }, h('h4', { class: 'gc-sgroup-h', text: gx(g.label[0], g.label[1]) }),
            fs.map(function (sf) { return h('label', { class: 'gc-srow' }, h('span', { class: 'gc-srow-label', text: pgLabel(sf) }), subCtl(sf)); }));
        });
        var rest = (f.fields || []).filter(function (sf) { return !used[sf.name]; });
        if (rest.length) blocks.push(h('section', { class: 'gc-sgroup' }, h('h4', { class: 'gc-sgroup-h', text: gx('سایر', 'Other') }),
          rest.map(function (sf) { return h('label', { class: 'gc-srow' }, h('span', { class: 'gc-srow-label', text: pgLabel(sf) }), subCtl(sf)); })));
        return h('div', { class: 'gc-sgroups', 'data-pg-path': path }, blocks);
      }
      return h('div', { class: 'gc-struct', 'data-pg-path': path }, (f.fields || []).map(function (sf) {
        return h('label', { class: 'gc-sub' }, h('span', { class: 'gc-sub-label', text: pgLabel(sf) }), subCtl(sf));
      }));
    default:
      return h('span', { class: 'gc-readonly', dir: 'ltr', 'data-pg-path': path, text: pgVal(v) });
  }
}

function pgLayerMask(v, set, f, disabled, label, path) {
  var cur = Number(v) | 0;
  var named = (f.bits || []).reduce(function (m, b) { return m | b.value; }, 0);
  var box = h('div', { class: 'pg-flags pg-layers', role: 'group', 'aria-label': label, 'data-pg-path': path });
  var boxes = [];
  var extra = h('span', { class: 'gc-muted gc-xs pg-layers-extra' });
  function paint() {
    boxes.forEach(function (x) { x.cb.checked = (cur & x.b.value) !== 0; });
    var rest = 0;
    for (var i = 0; i < 32; i++) if ((cur & (1 << i)) && !(named & (1 << i))) rest++;
    extra.textContent = rest ? gx('و ' + pgNum(rest) + ' لایهٔ بی‌نام', 'and ' + rest + ' unnamed layers') : '';
  }
  function put(n) { cur = n | 0; paint(); set(cur); }
  (f.bits || []).forEach(function (b) {
    var cb = h('input', { type: 'checkbox', disabled: disabled, 'data-pg-layer': b.name });
    cb.addEventListener('change', function () { put(cb.checked ? (cur | b.value) : (cur & ~b.value)); });
    boxes.push({ cb: cb, b: b });
    box.appendChild(h('label', { class: 'pg-flag' }, cb, h('span', { dir: 'ltr', text: b.name })));
  });
  var tools = h('div', { class: 'pg-layers-tools' },
    h('button', { type: 'button', class: 'gc-link', disabled: disabled, 'data-pg-layers': 'all', text: gx('همه', 'All'), onclick: function () { put(-1); } }),
    h('button', { type: 'button', class: 'gc-link', disabled: disabled, 'data-pg-layers': 'none', text: gx('هیچ', 'None'), onclick: function () { put(0); } }),
    extra);
  paint();
  return h('div', { class: 'pg-layers-wrap' }, box, tools);
}

function pgGradAt(keys, t, pick, fixed) {
  var ks = keys.slice().sort(function (a, b) { return a.time - b.time; });
  if (!ks.length) return pick(null);
  if (t <= ks[0].time) return pick(ks[0]);
  for (var i = 1; i < ks.length; i++) {
    if (t <= ks[i].time) {
      if (fixed) return pick(ks[i]);
      var a = ks[i - 1], b = ks[i], u = b.time > a.time ? (t - a.time) / (b.time - a.time) : 1;
      var pa = pick(a), pb = pick(b);
      return pa.map(function (x, j) { return x + (pb[j] - x) * u; });
    }
  }
  return pick(ks[ks.length - 1]);
}

function pgGradCss(g) {
  var fixed = Number(g.mode) === 1;
  var stops = [];
  for (var i = 0; i <= 40; i++) {
    var t = i / 40;
    var c = pgGradAt(g.colorKeys || [], t, function (k) { return k ? ['r', 'g', 'b'].map(function (n) { return Math.max(0, Math.min(1, Number(k.color && k.color[n]) || 0)) * 255; }) : [255, 255, 255]; }, fixed);
    var a = pgGradAt(g.alphaKeys || [], t, function (k) { return [k ? Number(k.alpha) : 1]; }, fixed)[0];
    stops.push('rgba(' + c.map(Math.round).join(',') + ',' + (Math.round(a * 1000) / 1000) + ') ' + (t * 100).toFixed(1) + '%');
  }
  return 'linear-gradient(to right,' + stops.join(',') + ')';
}

function pgPct(t) { return Math.round(Number(t) * 1000) / 10; }

function pgGradient(v, set, disabled, label, path) {
  var g = v && typeof v === 'object' ? v : { mode: 0, colorKeys: [{ color: { r: 1, g: 1, b: 1, a: 1 }, time: 0 }], alphaKeys: [{ alpha: 1, time: 0 }] };
  var cols = (g.colorKeys || []).map(function (k) { return Object.assign({}, k, { color: Object.assign({}, k.color) }); });
  var alps = (g.alphaKeys || []).map(function (k) { return Object.assign({}, k); });
  var box = h('div', { class: 'pg-grad', 'data-pg-path': path, role: 'group', 'aria-label': label });
  var bar = h('div', { class: 'pg-grad-bar', dir: 'ltr', 'data-pg-grad-bar': '' });
  var fill = h('div', { class: 'pg-grad-fill' });
  bar.appendChild(fill);
  var rows = h('div', { class: 'pg-grad-rows' });
  function cur() { return Object.assign({}, g, { colorKeys: cols.slice(), alphaKeys: alps.slice() }); }
  function paint() { fill.style.backgroundImage = pgGradCss(cur()); }
  function commit() { g = cur(); paint(); set(g); }
  function timeInput(k, n, list) {
    var alpha = list === 'alphaKeys';
    return pgNumInput(pgPct(k.time), function (x) { k.time = Math.max(0, Math.min(100, x)) / 100; commit(); }, { disabled: disabled, label: gx('جای ' + (alpha ? 'شفافیت ' : 'رنگ ') + pgNum(n) + ' (٪)', 'Position of ' + (alpha ? 'opacity ' : 'colour ') + n + ' (%)'), path: path + '.' + list + '[' + (n - 1) + '].time' });
  }
  function removeBtn(list, i) {
    return disabled ? null : pgBtn('', { icon: 'trash', class: 'pg-icbtn', title: gx('حذف', 'Remove'), disabled: list.length <= 1, onclick: function () { list.splice(i, 1); commit(); draw(); } });
  }
  function draw() {
    clear(rows);
    rows.appendChild(h('div', { class: 'pg-grad-head' }, h('span', { text: gx('رنگ‌ها', 'Colours') }), h('span', { class: 'gc-muted gc-xs', text: gx('جای روی نوار (٪)', 'Position on the bar (%)') })));
    cols.forEach(function (k, i) {
      var pick = h('input', { type: 'color', class: 'pg-color-pick', value: pgHex(k.color), disabled: disabled, 'aria-label': gx('رنگ ', 'Colour ') + pgNum(i + 1), 'data-pg-grad-color': i });
      var hex = h('span', { class: 'pg-color-hex', dir: 'ltr', text: pgHex(k.color) });
      pick.addEventListener('input', function () {
        var m = /^#(..)(..)(..)$/.exec(pick.value);
        if (!m) return;
        k.color = Object.assign({}, k.color, { r: Math.round(parseInt(m[1], 16) / 255 * 1000) / 1000, g: Math.round(parseInt(m[2], 16) / 255 * 1000) / 1000, b: Math.round(parseInt(m[3], 16) / 255 * 1000) / 1000 });
        hex.textContent = pick.value;
        commit();
      });
      rows.appendChild(h('div', { class: 'pg-grad-row', 'data-pg-grad-key': 'color' }, h('label', { class: 'pg-color' }, pick, hex), timeInput(k, i + 1, 'colorKeys'), removeBtn(cols, i)));
    });
    if (!disabled && cols.length < 8) rows.appendChild(pgBtn(gx('رنگ تازه', 'Add colour'), { icon: 'plus', class: 'pg-add', data: { 'pg-grad-add': 'color' }, onclick: function () {
      var last = cols[cols.length - 1];
      cols.push({ color: Object.assign({ r: 1, g: 1, b: 1, a: 1 }, last && last.color), time: 1 });
      commit();
      draw();
    } }));
    rows.appendChild(h('div', { class: 'pg-grad-head' }, h('span', { text: gx('شفافیت', 'Opacity') }), h('span', { class: 'gc-muted gc-xs', text: gx('۰ شفاف، ۱ پررنگ', '0 clear, 1 solid') })));
    alps.forEach(function (k, i) {
      rows.appendChild(h('div', { class: 'pg-grad-row', 'data-pg-grad-key': 'alpha' },
        pgNumInput(k.alpha, function (x) { k.alpha = Math.max(0, Math.min(1, x)); commit(); }, { disabled: disabled, label: gx('شفافیت ', 'Opacity ') + pgNum(i + 1), path: path + '.alphaKeys[' + i + '].alpha' }),
        timeInput(k, i + 1, 'alphaKeys'), removeBtn(alps, i)));
    });
    if (!disabled && alps.length < 8) rows.appendChild(pgBtn(gx('شفافیت تازه', 'Add opacity'), { icon: 'plus', class: 'pg-add', data: { 'pg-grad-add': 'alpha' }, onclick: function () {
      alps.push({ alpha: 1, time: 1 });
      commit();
      draw();
    } }));
  }
  var mode = pgSelect(String(Number(g.mode) || 0), [['0', gx('نرم', 'Blend')], ['1', gx('پله‌ای', 'Fixed')], ['2', gx('نرم با رنگ دیداری', 'Perceptual blend')]], function (m) { g.mode = Number(m); commit(); }, { disabled: disabled, label: gx('نوع آمیختن', 'Blend mode'), path: path + '.mode' });
  box.appendChild(bar);
  box.appendChild(h('div', { class: 'pg-grad-scale', dir: 'ltr' }, h('span', { text: gx('خالی', 'Empty') }), h('span', { text: gx('پر', 'Full') })));
  box.appendChild(h('label', { class: 'pg-grad-mode' }, h('span', { class: 'gc-muted gc-xs', text: gx('نوع آمیختن', 'Blend mode') }), mode));
  box.appendChild(rows);
  paint();
  draw();
  return box;
}

function pgCurveSamples(keys) {
  var ks = (keys || []).filter(function (k) { return k && isFinite(k.time) && isFinite(k.value); }).slice().sort(function (a, b) { return a.time - b.time; });
  if (!ks.length) return [];
  if (ks.length === 1) return [[ks[0].time, ks[0].value], [ks[0].time + 1, ks[0].value]];
  var pts = [];
  for (var i = 0; i < ks.length - 1; i++) {
    var a = ks[i], b = ks[i + 1], dt = b.time - a.time;
    var m0 = isFinite(a.outTangent) ? a.outTangent : 0, m1 = isFinite(b.inTangent) ? b.inTangent : 0;
    var step = !isFinite(a.outTangent) || !isFinite(b.inTangent);
    for (var j = 0; j <= 24; j++) {
      var t = j / 24, t2 = t * t, t3 = t2 * t;
      var y = step ? a.value : (2 * t3 - 3 * t2 + 1) * a.value + (t3 - 2 * t2 + t) * dt * m0 + (-2 * t3 + 3 * t2) * b.value + (t3 - t2) * dt * m1;
      pts.push([a.time + t * dt, y]);
    }
  }
  return pts;
}

function pgCurveSvg(keys, w, ht, big) {
  var pts = pgCurveSamples(keys);
  var svg = '<svg viewBox="0 0 ' + w + ' ' + ht + '" preserveAspectRatio="none" aria-hidden="true">';
  if (!pts.length) return svg + '</svg>' + (big ? '<span class="gc-curve-empty">' + gx('نقطه‌ای نیست', 'No points') + '</span>' : '');
  var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  if (y0 > 0) y0 = 0;
  if (y1 < 0) y1 = 0;
  if (y1 - y0 < 1e-6) y1 = y0 + 1;
  if (x1 - x0 < 1e-6) x1 = x0 + 1;
  var padL = big ? 44 : 8, padR = big ? 16 : 8, padT = big ? 14 : 8, padB = big ? 26 : 8;
  var X = function (x) { return padL + (x - x0) / (x1 - x0) * (w - padL - padR); };
  var Y = function (y) { return ht - padB - (y - y0) / (y1 - y0) * (ht - padT - padB); };
  var pc = function (v, tot) { return (v / tot * 100).toFixed(2) + '%'; };
  var labels = '';
  var n = big ? 4 : 2;
  for (var i = 0; i <= n; i++) {
    var gy = y0 + (y1 - y0) * i / n, gx0 = x0 + (x1 - x0) * i / n;
    svg += '<line class="gc-curve-grid" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + Y(gy).toFixed(1) + '" y2="' + Y(gy).toFixed(1) + '"/>';
    svg += '<line class="gc-curve-grid" x1="' + X(gx0).toFixed(1) + '" x2="' + X(gx0).toFixed(1) + '" y1="' + padT + '" y2="' + (ht - padB) + '"/>';
    if (big) {
      labels += '<span class="gc-curve-lb gc-curve-lb--y" style="right:calc(' + pc(w - padL, w) + ' + 8px);top:' + pc(Y(gy), ht) + '">' + pgNum(gy, 2) + '</span>';
      labels += '<span class="gc-curve-lb gc-curve-lb--x" style="left:' + pc(X(gx0), w) + ';top:' + pc(ht - padB + 6, ht) + '">' + pgNum(gx0, 2) + '</span>';
    }
  }
  var base = Y(Math.max(y0, Math.min(0, y1)));
  svg += '<line class="gc-curve-axis" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + base.toFixed(1) + '" y2="' + base.toFixed(1) + '"/>';
  var line = pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
  svg += '<polygon class="gc-curve-area" points="' + X(pts[0][0]).toFixed(1) + ',' + base.toFixed(1) + ' ' + line + ' ' + X(pts[pts.length - 1][0]).toFixed(1) + ',' + base.toFixed(1) + '"/>';
  svg += '<polyline class="gc-curve-line" points="' + line + '"/>';
  (keys || []).forEach(function (k) {
    if (!isFinite(k.time) || !isFinite(k.value)) return;
    var c = X(k.time).toFixed(1) + '" y1="' + Y(k.value).toFixed(1) + '" x2="' + X(k.time).toFixed(1) + '" y2="' + Y(k.value).toFixed(1);
    svg += '<line class="gc-curve-dot" x1="' + c + '"/><line class="gc-curve-dot-in" x1="' + c + '"/>';
  });
  return svg + '</svg>' + labels;
}

function pgCurveControl(v, set, disabled, label, path) {
  var cur = v && typeof v === 'object' ? v : { keys: [] };
  var keys = (cur.keys || []).slice();
  var box = h('div', { class: 'gc-curve', 'data-pg-path': path });
  var plot = h('div', { class: 'gc-curve-plot' });
  plot.innerHTML = pgCurveSvg(keys, 320, 88);
  var range = function (ks) {
    if (!ks.length) return gx('بدون نقطه', 'No points');
    var vs = ks.map(function (k) { return k.value; });
    return gx(pgNum(ks.length) + ' نقطه، ' + pgNum(Math.min.apply(null, vs)) + ' تا ' + pgNum(Math.max.apply(null, vs)), ks.length + ' points · ' + pgNum(Math.min.apply(null, vs)) + ' to ' + pgNum(Math.max.apply(null, vs)));
  };
  box.appendChild(plot);
  box.appendChild(h('div', { class: 'gc-curve-foot' },
    h('span', { class: 'gc-curve-sum', text: range(keys) }),
    disabled ? null : h('button', { type: 'button', class: 'gc-link', text: gx('ویرایش', 'Edit'), onclick: function () { pgCurveDialog(label, cur, function (nv) { set(nv); cur = nv; keys = nv.keys.slice(); plot.innerHTML = pgCurveSvg(keys, 320, 88); box.querySelector('.gc-curve-sum').textContent = range(keys); }); } })));
  return box;
}

function pgCurveDialog(label, cur, done) {
  var keys = (cur.keys || []).map(function (k) { return Object.assign({}, k); });
  var plot = h('div', { class: 'gc-curve-plot gc-curve-plot--lg' });
  var rows = h('div', { class: 'gc-keys' });
  function redraw() { plot.innerHTML = pgCurveSvg(keys, 480, 200, true); }
  function live(el, put) {
    el.addEventListener('input', function () {
      var raw = pgPlain(el.value);
      if (raw === '' || isNaN(Number(raw))) return;
      put(Number(raw));
      redraw();
    });
    return el;
  }
  function draw() {
    clear(rows);
    rows.appendChild(h('div', { class: 'gc-keys-head' }, h('span', { text: '#' }), h('span', { text: gx('زمان', 'Time') }), h('span', { text: gx('مقدار', 'Value') }), h('span')));
    keys.forEach(function (k, i) {
      rows.appendChild(h('div', { class: 'gc-keys-row' },
        h('span', { class: 'gc-keys-n', text: pgNum(i + 1) }),
        live(pgNumInput(k.time, function (n) { k.time = n; redraw(); }, { label: gx('زمان', 'Time') + ' ' + (i + 1) }), function (n) { k.time = n; }),
        live(pgNumInput(k.value, function (n) { k.value = n; redraw(); }, { label: gx('مقدار', 'Value') + ' ' + (i + 1) }), function (n) { k.value = n; }),
        pgBtn('', { icon: 'trash', class: 'pg-icbtn', title: gx('حذف نقطه', 'Remove point'), disabled: keys.length <= 1, onclick: function () { keys.splice(i, 1); draw(); redraw(); } })));
    });
  }
  draw();
  redraw();
  pgDialog(label, [plot, rows, pgBtn(gx('نقطهٔ تازه', 'Add point'), { icon: 'plus', class: 'gc-addkey', onclick: function () {
    var last = keys[keys.length - 1] || { time: 0, value: 0 };
    keys.push({ time: Number(last.time) + 1, value: Number(last.value), inTangent: 0, outTangent: 0, inWeight: 0, outWeight: 0, weightedMode: 0 });
    draw();
    redraw();
  } })], function (close) {
    return [pgBtn(gx('انصراف', 'Cancel'), { onclick: close }), pgBtn(gx('اعمال', 'Apply'), { variant: 'primary', onclick: function () {
      keys.sort(function (a, b) { return a.time - b.time; });
      done(Object.assign({}, cur, { keys: keys }));
      close();
    } })];
  }, 'curve');
}

function pgListControl(ed, path, f, refs, disabled) {
  var list = (ed.value(path) || []).slice();
  var of = f.of || { type: 'string' };
  if (of.type === 'float' || of.type === 'double' || of.type === 'int' || of.type === 'long') return pgNumList(list, function (nl) { ed.change(path, nl); }, of, disabled, gtx(f.label), path);
  var box = h('div', { class: 'pg-list', 'data-pg-path': path });
  function commit() { ed.change(path, list.slice()); draw(); }
  function itemControl(i) {
    var item = list[i];
    if (of.type === 'struct') {
      var obj = Object.assign({}, item || {});
      return h('div', { class: 'pg-list-struct' }, (of.fields || []).map(function (sf) {
        var fake = { value: function () { return obj[sf.name]; }, change: function (_, nv) { obj[sf.name] = nv; list[i] = Object.assign({}, obj); ed.change(path, list.slice()); }, tp: ed.tp };
        return h('label', { class: 'pg-mini' }, h('span', { class: 'pg-mini-label', text: gtx(sf.label) }), pgControl(fake, sf.name, sf, refs, disabled));
      }));
    }
    var fake1 = { value: function () { return list[i]; }, change: function (_, nv) { list[i] = nv; ed.change(path, list.slice()); }, tp: ed.tp };
    return pgControl(fake1, '', of, refs, disabled);
  }
  function draw() {
    clear(box);
    list.forEach(function (_, i) {
      box.appendChild(h('div', { class: 'pg-list-row' },
        h('span', { class: 'pg-list-n', text: pgNum(i + 1) }),
        h('div', { class: 'pg-list-ctl' }, itemControl(i)),
        disabled ? null : h('div', { class: 'pg-list-tools' },
          pgBtn('', { icon: 'up', title: gx('بالا', 'Up'), disabled: i === 0, class: 'pg-icbtn', onclick: function () { var x = list[i]; list[i] = list[i - 1]; list[i - 1] = x; commit(); } }),
          pgBtn('', { icon: 'trash', title: gx('حذف', 'Remove'), class: 'pg-icbtn', onclick: function () { list.splice(i, 1); commit(); } }))));
    });
    if (!list.length) box.appendChild(h('p', { class: 'pg-muted', text: gx('خالی', 'Empty') }));
    if (!disabled) box.appendChild(pgBtn(gx('افزودن', 'Add'), { icon: 'plus', class: 'pg-add', onclick: function () {
      var nv = of.type === 'struct' ? {} : of.type === 'ref' ? null : (of.type === 'float' || of.type === 'double' || of.type === 'int' || of.type === 'long') ? 0 : of.type === 'bool' ? false : '';
      if (of.type === 'struct') (of.fields || []).forEach(function (sf) { if (sf.default !== undefined) nv[sf.name] = sf.default; });
      list.push(nv);
      commit();
    } }));
  }
  draw();
  return box;
}

function pgNumList(list, onchange, of, disabled, label, path) {
  var box = h('div', { class: 'gc-nums', 'data-pg-path': path });
  function draw() {
    clear(box);
    list.forEach(function (v, i) {
      box.appendChild(h('span', { class: 'gc-num' },
        pgNumInput(v, function (n) { list[i] = n; onchange(list.slice()); }, { int: of.type === 'int' || of.type === 'long', disabled: disabled, label: label + ' ' + (i + 1) }),
        disabled ? null : h('button', { type: 'button', class: 'gc-num-x', 'aria-label': gx('حذف', 'Remove'), text: '×', onclick: function () { list.splice(i, 1); onchange(list.slice()); draw(); } })));
    });
    if (!disabled) box.appendChild(h('button', { type: 'button', class: 'gc-num-add', 'aria-label': gx('افزودن', 'Add'), onclick: function () { list.push(list.length ? list[list.length - 1] : 0); onchange(list.slice()); draw(); } }, pgIcon('plus')));
  }
  draw();
  return box;
}

function pgField(ed, leaf, refs, ctx) {
  ctx = ctx || {};
  var f = leaf.field;
  var entry = ed.entry;
  var owner = (entry.owners && entry.owners[leaf.path]) || 'both';
  var locked = f.locked || (ed.tp.idField && f.name === ed.tp.idField) || ctx.readOnly;
  var disabled = !!(locked || owner === 'unity');
  var held = (entry.hold || []).indexOf(leaf.path) !== -1;
  var pending = (entry.pending || []).indexOf(leaf.path) !== -1;
  var label = pgLabel(f);
  var ctl = pgControl(ed, leaf.path, f, refs, disabled);
  var refSlot = null;
  if (f.type === 'ref') {
    refSlot = h('span', { class: 'gc-ref-slot' });
    var paint = function (id) { clear(refSlot); var a = pgRefLink(f, id, ctx); if (a) refSlot.appendChild(a); };
    paint(pgRefId(ed.value(leaf.path)));
    ctl.addEventListener('change', function () { paint(ctl.value === '__obj' ? '' : ctl.value); });
  }
  var wide = f.type === 'list' || f.type === 'text' || f.type === 'flags' || f.type === 'layermask' || f.type === 'gradient' || (f.type === 'struct' && f.unity !== 'SceneIdReference');
  var tip = (f.unity ? f.unity + ' ' : '') + leaf.path + (f.min != null && f.max != null ? ' · ' + f.min + '…' + f.max : f.min != null ? ' · ≥ ' + f.min : '');
  var wrap = h('div', { class: 'gc-f' + (wide ? ' gc-f--wide' : '') + (f.type === 'curve' ? ' gc-f--curve' : '') + (held ? ' pg-f--held' : ''), 'data-pg-field': leaf.path },
    h('div', { class: 'gc-f-top' },
      h('span', { class: 'gc-f-label', title: tip, text: label }),
      pending ? h('span', { class: 'gc-dot gc-dot--warn', title: gx('هنوز به یونیتی نرسیده', 'Not in Unity yet') }) : null,
      disabled ? h('span', { class: 'gc-lock', title: owner === 'unity' ? gx('فقط از یونیتی عوض می‌شود', 'Changed only in Unity') : gx('قفل', 'Locked') }, pgIcon('lock')) : null,
      refSlot),
    ctl,
    held ? h('a', { class: 'gc-held', href: ctx.syncHref || pgFam().sync, text: gx('تعارض با یونیتی', 'Conflict with Unity') }) : null);
  ed.controls[leaf.path] = wrap;
  return wrap;
}

function pgSections(ed, refs, opts) {
  opts = opts || {};
  var tp = ed.tp;
  var leaves = pgLeaves(tp).filter(function (l) { return !opts.only || opts.only.indexOf(l.path.split('.')[0]) !== -1; });
  var secs = (tp.sections && tp.sections.length ? tp.sections : [{ key: '', label: tp.label }]);
  var out = [];
  var used = {};
  secs.forEach(function (sec) {
    if (opts.sections && opts.sections.indexOf(sec.key) === -1) return;
    var mine = leaves.filter(function (l) {
      var top = tp.fields.filter(function (x) { return x.name === l.path.split('.')[0]; })[0];
      var sk = (l.field.section || (top && top.section) || '');
      return sk === sec.key || (!sk && sec === secs[0]);
    });
    if (!mine.length) return;
    mine.forEach(function (l) { used[l.path] = true; });
    out.push({ id: tp.short + '-' + (sec.key || 'main'), entry: ed.entry.assetId, label: gtx(sec.label), fields: mine.map(function (l) { return pgField(ed, l, refs, opts); }) });
  });
  var rest = opts.sections ? [] : leaves.filter(function (l) { return !used[l.path]; });
  if (rest.length) out.push({ id: tp.short + '-rest', entry: ed.entry.assetId, label: gx('سایر', 'Other'), fields: rest.map(function (l) { return pgField(ed, l, refs, opts); }) });
  return out;
}

function pgSecNode(sec, extra) {
  return h('section', { class: 'gc-sec', id: 'gc-' + sec.id, 'data-pg-card': sec.id, 'data-gc-entry': sec.entry || null },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: sec.label }), extra || null),
    h('div', { class: 'gc-grid' }, sec.fields));
}

function pgForm(ed, refs, opts) {
  opts = opts || {};
  var tp = ed.tp;
  var leaves = pgLeaves(tp).filter(function (l) { return !opts.only || opts.only.indexOf(l.path.split('.')[0]) !== -1; });
  var sections = (tp.sections && tp.sections.length ? tp.sections : [{ key: '', label: tp.label }]).slice();
  var out = [];
  var used = {};
  sections.forEach(function (sec) {
    if (opts.sections && opts.sections.indexOf(sec.key) === -1) return;
    var mine = leaves.filter(function (l) {
      var top = tp.fields.filter(function (x) { return x.name === l.path.split('.')[0]; })[0];
      var s = (l.field.section || (top && top.section) || '');
      return s === sec.key || (!s && sec === sections[0]);
    });
    if (!mine.length) return;
    mine.forEach(function (l) { used[l.path] = true; });
    var grid = h('div', { class: 'pg-grid' }, mine.map(function (l) { return pgField(ed, l, refs, opts); }));
    out.push(opts.flat ? grid : pgCard(gtx(sec.label), opts.sub || (tp.short + ' · ' + (ed.entry.name || '')), grid, { icon: opts.icon || 'cube', name: tp.short + '.' + sec.key }));
  });
  var rest = opts.sections ? [] : leaves.filter(function (l) { return !used[l.path]; });
  if (rest.length) {
    var g2 = h('div', { class: 'pg-grid' }, rest.map(function (l) { return pgField(ed, l, refs, opts); }));
    out.push(opts.flat ? g2 : pgCard(gx('سایر فیلدها', 'Other fields'), tp.short, g2, { icon: 'cube' }));
  }
  var extra = Object.keys(ed.entry.data || {}).filter(function (k) { return !tp.fields.some(function (f) { return f.name === k; }) && k.indexOf('m_') !== 0; });
  if (extra.length && !opts.only && !opts.sections) {
    out.push(pgCard(gx('فیلدهای دیگر یونیتی (فقط نمایش)', 'Other Unity fields (view only)'), tp.short,
      h('dl', { class: 'pg-dl' }, extra.map(function (k) { return [h('dt', { dir: 'ltr', text: k }), h('dd', { dir: 'ltr', text: pgVal(ed.entry.data[k]) })]; })), { icon: 'lock', tone: 'muted' }));
  }
  return out;
}

function pgSaveBar(editors, onsaved, extra) {
  var count = h('span', { class: 'pg-savebar-count', 'aria-live': 'polite' });
  var save = pgBtn(gx('ذخیره', 'Save'), { variant: 'primary', data: { 'pg-save': '' } });
  var discard = pgBtn(gx('لغو', 'Discard'), { data: { 'pg-discard': '' } });
  var title = gx('تغییرات ذخیره نشده‌اند', 'Unsaved changes');
  var bar = h('div', { class: 'pg-savebar gc-savebar', role: 'region', 'aria-label': title, hidden: true },
    pgIcon('alert', 'gc-savebar-ic'),
    h('div', { class: 'gc-savebar-text' }, h('strong', { class: 'gc-savebar-title', text: title }), count),
    h('div', { class: 'pg-savebar-btns' }, discard, save, extra || null));
  bar.refresh = function () {
    var n = editors().reduce(function (s, e) { return s + (e ? e.dirty() : 0); }, 0);
    bar.hidden = !n;
    count.textContent = gx(pgNum(n) + ' تغییر؛ پیش از رفتن ذخیره کنید', n + ' change' + (n === 1 ? '' : 's') + '; save before you leave');
  };
  save.addEventListener('click', function () {
    busy(save, true);
    pgSaveAll(editors()).then(function (done) {
      toast('success', gx('ذخیره شد', 'Saved'));
      onsaved(done);
    }).catch(function (err) {
      toast('error', pgCodeText(err));
      var c = err && err.field && document.querySelector('[data-pg-field="' + String(err.field).replace(/"/g, '') + '"]');
      if (c) { c.classList.add('pg-f--error'); c.scrollIntoView({ block: 'center' }); }
    }).then(function () { busy(save, false); });
  });
  discard.addEventListener('click', function () { onsaved([]); });
  return bar;
}

function pgDialog(title, body, actions, name) {
  var root;
  function close() { root.remove(); document.removeEventListener('keydown', key); }
  function key(e) { if (e.key === 'Escape' && !document.querySelector('.k-pop-layer')) close(); }
  var box = h('div', { class: 'pg-dialog k-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-pg-dialog': name || '' },
    h('div', { class: 'k-modal-head' }, h('div', { class: 'k-modal-heading' }, h('h2', { class: 'k-modal-title', text: title })), pqIconBtn('close', gx('بستن', 'Close'), function () { close(); }, 'pg-icbtn')),
    h('div', { class: 'k-modal-body pg-dialog-body' }, body),
    h('div', { class: 'k-modal-foot pg-dialog-foot' }, actions(close)));
  var holder = h('div', { class: 'k-dialog-holder' }, box);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) close(); });
  root = h('div', { class: 'k-layer', 'data-l10n-skip': '', 'data-pp': 'dialog', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'k-scrim' }), holder);
  document.body.appendChild(root);
  pqKitify(root);
  document.addEventListener('keydown', key);
  var first = box.querySelector('.k-modal-body input:not([type=hidden]), .k-modal-body .k-select-btn, .k-modal-body textarea');
  if (first) first.focus();
  return close;
}

function pgTime(v) { return v ? pgWhen(v) : '—'; }

function pgDate(v) { var d = new Date(v); return isNaN(d) ? null : d; }

function pgSameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

function pgDay(v) {
  var d = pgDate(v);
  if (!d) return '';
  var now = new Date();
  var y = new Date(now.getTime() - 86400000);
  if (pgSameDay(d, now)) return gx('امروز', 'Today');
  if (pgSameDay(d, y)) return gx('دیروز', 'Yesterday');
  try { return d.toLocaleDateString(pqLang() === 'fa' ? 'fa-IR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d.toISOString().slice(0, 10); }
}

function pgClock(v) {
  var d = pgDate(v);
  if (!d) return '';
  try { return d.toLocaleTimeString(pqLang() === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); } catch (e) { return d.toISOString().slice(11, 16); }
}

function pgWhen(v) {
  if (!pgDate(v)) return '—';
  return pgDay(v) + gx('، ساعت ', ', ') + pgClock(v);
}

function pgActor(a) {
  if (!a) return '';
  var m = String(a).match(/^([a-z-]+):(.*)$/);
  if (!m) return a;
  var k = m[1], r = m[2].trim();
  if (k === 'console') return r || gx('کنسول', 'Console');
  if (k === 'unity-sync') return gx('یونیتی', 'Unity') + (r ? ' · ' + r : '');
  if (k === 'editor') return /^garage import/.test(r) ? gx('ورود از پروژهٔ یونیتی', 'Unity project import') : gx('ادیتور یونیتی', 'Unity editor');
  return r || a;
}

var pgLabelCache = {};

function pgFieldLabel(type, path) {
  var sc = pgSchemaCache;
  if (!sc) return path;
  var tp = sc.byType[type] || sc.byShort[type];
  if (!tp) return path;
  var map = pgLabelCache[tp.type];
  if (!map) {
    map = pgLabelCache[tp.type] = {};
    pgLeaves(tp).forEach(function (l) { map[l.path] = pgLabel(l.field); });
    tp.fields.forEach(function (f) { if (!map[f.name]) map[f.name] = pgLabel(f); });
  }
  if (map[path]) return map[path];
  var top = String(path).split('.')[0];
  return map[top] ? map[top] + ' › ' + String(path).slice(top.length + 1) : path;
}

function pgTabs(tabs, active, onpick) {
  var bar = h('div', { class: 'pg-tabs', role: 'tablist' });
  tabs.forEach(function (tb) {
    var on = tb.id === active;
    var b = h('button', { type: 'button', role: 'tab', class: 'pg-tab' + (on ? ' pg-tab--on' : ''), 'aria-selected': on ? 'true' : 'false', 'data-pg-tab': tb.id, onclick: function () { var before = location.hash; pgMemoOn = true; onpick(tb.id); if (location.hash === before) pgMemoOn = false; } },
      tb.icon ? pgIcon(tb.icon) : null, h('span', { text: tb.label }), tb.count ? h('span', { class: 'pg-tab-count' + (tb.tone ? ' pg-tab-count--' + tb.tone : ''), text: pgNum(tb.count) }) : null);
    bar.appendChild(b);
  });
  return bar;
}

function pgGo(hash) { if (location.hash !== hash) location.hash = hash; else { pqMounted = null; pqSchedule(); } }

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

Object.assign(PQ_TEXT.fa, { 'nav.story': 'فصل‌ها', 'nav.story-levels': 'مرحله‌ها', 'nav.story-missions': 'مأموریت‌ها', 'nav.story-sync': 'همگام‌سازی داستان', 'nav.story-chapter': 'فصل', 'nav.story-level': 'مرحله', 'nav.story-mission': 'مأموریت' });
Object.assign(PQ_TEXT.en, { 'nav.story': 'Chapters', 'nav.story-levels': 'Levels', 'nav.story-missions': 'Missions', 'nav.story-sync': 'Story sync', 'nav.story-chapter': 'Chapter', 'nav.story-level': 'Level', 'nav.story-mission': 'Mission' });

PG_FAMS.story = { key: 'story', story: true, api: '/story', icon: 'flag', card: 'LevelCard', win: 'Story Sync',
  list: '#/pp/story', item: '#/pp/story-level', sync: '#/pp/story-sync', levels: '#/pp/story-levels', missions: '#/pp/story-missions',
  one: ['داستان', 'Story'], many: ['داستان', 'Story'], neu: ['', ''], pfx: 'story', itemPage: 'story-level' };

var PS_MODE = { Target: ['رسیدن به هدف', 'Reach the target'], Capture: ['دستگیری', 'Capture'], Pursuit: ['تعقیب', 'Pursuit'], Escort: ['اسکورت', 'Escort'] };
var PS_ROUTE = { Base: ['عادی', 'Standard'], Race: ['مسابقه', 'Race'], Stealth: ['مخفیانه', 'Stealth'], Quest: ['مأموریت ویژه', 'Quest'] };
var PS_CHAPTER = { Main: ['اصلی', 'Main'], FreeRide: ['گشت آزاد', 'Free ride'], License: ['گواهی‌نامه', 'License'] };
var PS_ORDER = { Order: ['به ترتیب', 'In order'], Random: ['تصادفی', 'Random'] };
[PS_MODE, PS_ROUTE, PS_CHAPTER, PS_ORDER].forEach(function (m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[k] = m[k]; }); });

function psLabel(map, k) { var x = map[k]; return x ? gx(x[0], x[1]) : (k || '—'); }
var PS_PAGE = { chapter: 'story-chapter', level: 'story-level', mission: 'story-mission', 'Chapters.ChapterCard': 'story-chapter', 'Levels.LevelCard': 'story-level', 'Missions.MissionCard': 'story-mission' };
function psHref(assetId, kind, tab) { return '#/pp/' + (PS_PAGE[kind] || 'story-level') + '?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function psCoins(n) { return h('span', { class: 'gc-price' }, pgNum(n || 0), h('small', { text: gx(' سکه', ' coins') })); }
function psReward(x) {
  return h('span', { class: 'ps-reward' }, psCoins(x.coin),
    h('span', { class: 'gc-muted', text: gx(pgNum(x.gem || 0) + ' جم، ' + pgNum(x.xp || 0) + ' تجربه', (x.gem || 0) + ' gems · ' + (x.xp || 0) + ' XP') }));
}
function psName(it) { return it.name ? pgName(it.name) : it.file; }
function psCell(it, step) {
  var sub = it.id || it.file;
  var main = h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: psHref(it.assetId, it.kind), dir: 'auto', text: psName(it), 'data-ps-open': it.assetId }), sub !== psName(it) ? h('span', { class: 'gc-mono', dir: 'ltr', text: sub }) : null);
  return step ? h('div', { class: 'ps-cell' }, h('span', { class: 'ps-step', text: pgNum(step) }), main) : main;
}
function psOpens(n) { return n ? gx('باز از سطح ' + pgNum(n), 'Opens at level ' + n) : gx('از اول باز است', 'Open from the start'); }

var psStoryCache = null;
function psStory(force) {
  if (!psStoryCache || force) psStoryCache = gapi('GET', '/story').then(function (s) {
    s.byId = {};
    [s.chapters, s.levels, s.missions].forEach(function (l) { l.forEach(function (x) { s.byId[x.assetId] = x; pgCarNames[x.assetId] = psName(x); }); });
    return s;
  }).catch(function (err) { psStoryCache = null; throw err; });
  return psStoryCache;
}

function psKpis(s) {
  var st = s.stats || {};
  return h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
    pgKpi(gx('فصل‌ها', 'Chapters'), pgNum(st.chapters || 0)),
    pgKpi(gx('مرحله‌ها', 'Levels'), pgNum(st.levels || 0), gx(pgNum(s.levels.filter(function (l) { return !l.parent; }).length) + ' بیرون از فصل', s.levels.filter(function (l) { return !l.parent; }).length + ' outside a chapter')),
    pgKpi(gx('مأموریت‌ها', 'Missions'), pgNum(st.missions || 0), gx(pgNum(s.missions.filter(function (m) { return m.extra.kind === 'helicopter'; }).length) + ' با هلی‌کوپتر', s.missions.filter(function (m) { return m.extra.kind === 'helicopter'; }).length + ' by helicopter')),
    pgKpi(gx('منتظر یونیتی', 'Waiting for Unity'), st.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.story.sync, text: gx(pgNum(st.conflicts) + ' تعارض', st.conflicts + ' conflicts') }) : pgNum(st.pending || 0),
      st.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : st.pending ? gx('کارت تغییرکرده', 'changed cards') : gx('همه همگام‌اند', 'All in sync'))));
}

function psBlank(el, s) {
  if (s.chapters.length || s.levels.length || s.missions.length) return false;
  el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز داستانی از یونیتی نیامده', 'No story from Unity yet') }),
    h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Story Sync را باز کنید و Push بزنید.', 'Open Story Sync in Unity and press Push.') })));
  return true;
}

function psChaptersPage(root) {
  var el = pgFrame(root, 'story');
  gcListSkeleton(el, false);
  psStory(true).then(function (s) {
    clear(el);
    el.appendChild(gcHead(gx('فصل‌ها', 'Chapters')));
    el.appendChild(psKpis(s));
    if (psBlank(el, s)) return;
    s.chapters.forEach(function (c) {
      var levels = c.links.map(function (id) { return s.byId[id]; }).filter(Boolean);
      var rows = levels.map(function (l, i) {
        return { id: l.assetId, item: l, cells: [psCell(l, i + 1), pgNum(l.links.length), psReward(l.extra), psLabel(PS_ROUTE, l.extra.route), pgStateBadge(l.state, l.conflicts || l.pending)] };
      });
      var missing = c.links.length - levels.length;
      el.appendChild(h('div', { class: 'gc-panel', 'data-ps-chapter': c.id },
        h('section', { class: 'gc-sec' },
          h('div', { class: 'gc-sec-head ps-chapter-head' },
            h('div', { class: 'ps-chapter-id' },
              h('div', { class: 'ps-chapter-name' }, h('a', { class: 'gc-sec-title', href: psHref(c.assetId, 'chapter'), text: psName(c) }), h('span', { class: 'gc-chip', text: psLabel(PS_CHAPTER, c.extra.type) })),
              h('span', { class: 'gc-muted gc-xs' }, h('span', { dir: 'ltr', class: 'gc-mono', text: c.id }), gx('، ', ' · '), psOpens(c.extra.levelNeeded), gx('، ', ' · '), gx(pgNum(c.extra.steps) + ' پلهٔ جایزه', c.extra.steps + ' reward steps'))),
            c.state !== 'synced' ? pgStateBadge(c.state, c.conflicts || c.pending) : null,
            h('span', { class: 'gc-count', text: gx(pgNum(levels.length) + ' مرحله', levels.length + ' levels') })),
          rows.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('نتیجه', 'Result') }, { label: gx('وضعیت', 'State') }], rows, function (l) { location.hash = psHref(l.assetId, 'level'); }))
            : h('p', { class: 'gc-empty', text: gx('این فصل مرحله ندارد.', 'This chapter has no levels.') }),
          missing > 0 ? gcNote(gx(pgNum(missing) + ' مرحلهٔ این فصل هنوز از یونیتی نیامده.', missing + ' levels of this chapter are not in from Unity yet.')) : null)));
    });
    var loose = s.levels.filter(function (l) { return !l.parent; });
    if (loose.length) {
      el.appendChild(h('div', { class: 'gc-panel', 'data-ps-chapter': '' }, h('section', { class: 'gc-sec' },
        h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مرحله‌های بیرون از فصل', 'Levels outside a chapter') }), h('span', { class: 'gc-count', text: pgNum(loose.length) })),
        h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('وضعیت', 'State') }],
          loose.map(function (l) { return { id: l.assetId, item: l, cells: [psCell(l), pgNum(l.links.length), psReward(l.extra), pgStateBadge(l.state, l.conflicts || l.pending)] }; }), function (l) { location.hash = psHref(l.assetId, 'level'); })))));
    }
  }).catch(function (err) { pgFail(el, err); });
}

function psListPage(root, kind) {
  var el = pgFrame(root, kind === 'level' ? 'story-levels' : 'story-missions');
  var q = hashQuery();
  var st = { q: '', parent: q.parent || '', state: '', mode: '', vehicle: '' };
  gcListSkeleton(el, false);
  psStory(true).then(function (s) {
    clear(el);
    el.appendChild(gcHead(kind === 'level' ? gx('مرحله‌ها', 'Levels') : gx('مأموریت‌ها', 'Missions')));
    el.appendChild(psKpis(s));
    if (psBlank(el, s)) return;
    var all = kind === 'level' ? s.levels : s.missions;
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: kind === 'level' ? gx('جست‌وجوی نام یا شناسه', 'Search name or id') : gx('جست‌وجوی نام یا فایل', 'Search name or file'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var parents = kind === 'level' ? s.chapters : s.levels;
    var tools = [pgSelect(st.parent, [['', kind === 'level' ? gx('همهٔ فصل‌ها', 'All chapters') : gx('همهٔ مرحله‌ها', 'All levels')]].concat(parents.map(function (p) { return [p.assetId, psName(p)]; })), function (v) { st.parent = v; draw(); }, { label: kind === 'level' ? gx('فصل', 'Chapter') : gx('مرحله', 'Level'), path: 'filter-parent' })];
    if (kind === 'mission') {
      tools.push(pgSelect('', [['', gx('همهٔ وسیله‌ها', 'Any vehicle')], ['car', gx('ماشین', 'Car')], ['helicopter', gx('هلی‌کوپتر', 'Helicopter')]], function (v) { st.vehicle = v; draw(); }, { label: gx('وسیله', 'Vehicle'), path: 'filter-vehicle' }));
      tools.push(pgSelect('', [['', gx('همهٔ نوع‌ها', 'Any mode')]].concat(Object.keys(PS_MODE).map(function (k) { return [k, psLabel(PS_MODE, k)]; })), function (v) { st.mode = v; draw(); }, { label: gx('نوع', 'Mode'), path: 'filter-mode' }));
    }
    tools.push(pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' }));
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, tools)));
    var total = h('span', { class: 'gc-muted gc-xs' });
    var box = h('div', { class: 'gc-tablewrap gc-tablewrap--flush' });
    el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), box));
    function draw() {
      clear(box);
      var list = all.filter(function (x) {
        if (st.parent && x.parent !== st.parent) return false;
        if (st.state && x.state !== st.state) return false;
        if (st.mode && x.extra.mode !== st.mode) return false;
        if (st.vehicle && x.extra.kind !== st.vehicle) return false;
        if (st.q && (x.name + ' ' + x.id + ' ' + x.file).toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      total.textContent = kind === 'level' ? gx(pgNum(list.length) + ' مرحله', list.length + ' levels') : gx(pgNum(list.length) + ' مأموریت', list.length + ' missions');
      var parentCell = function (x) { var p = s.byId[x.parent]; return p ? h('a', { href: psHref(p.assetId, p.kind), text: psName(p) }) : h('span', { class: 'gc-muted', text: '—' }); };
      var rows = list.map(function (x) {
        if (kind === 'level') return { id: x.assetId, item: x, cells: [psCell(x), parentCell(x), x.order ? pgNum(x.order) : '—', pgNum(x.links.length), psReward(x.extra), psLabel(PS_ROUTE, x.extra.route), pgStateBadge(x.state, x.conflicts || x.pending)] };
        return { id: x.assetId, item: x, cells: [psCell(x), parentCell(x),
          x.extra.kind ? h('span', { class: 'gc-chip', text: x.extra.kind === 'helicopter' ? gx('هلی‌کوپتر', 'Helicopter') : gx('ماشین', 'Car') }) : h('span', { class: 'gc-muted', text: gx('بدون تنظیم', 'No settings') }),
          psLabel(PS_MODE, x.extra.mode),
          h('span', { class: 'gc-muted', text: gx(pgNum(x.extra.dialogues) + ' گفت‌وگو، ' + pgNum(x.extra.cutscenes) + ' میان‌پرده', x.extra.dialogues + ' dialogues · ' + x.extra.cutscenes + ' cutscenes') }),
          pgStateBadge(x.state, x.conflicts || x.pending)] };
      });
      var cols = kind === 'level' ? [{ label: gx('مرحله', 'Level') }, { label: gx('فصل', 'Chapter') }, { label: gx('ترتیب', 'Order') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('نتیجه', 'Result') }, { label: gx('وضعیت', 'State') }]
        : [{ label: gx('مأموریت', 'Mission') }, { label: gx('مرحله', 'Level') }, { label: gx('وسیله', 'Vehicle') }, { label: gx('نوع', 'Mode') }, { label: gx('روایت', 'Story') }, { label: gx('وضعیت', 'State') }];
      box.appendChild(rows.length ? table(cols, rows, function (x) { location.hash = psHref(x.assetId, x.kind); }) : h('p', { class: 'gc-empty', text: gx('موردی با این فیلتر نیست.', 'Nothing matches.') }));
    }
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

function psLevelsPage(root) { psListPage(root, 'level'); }
function psMissionsPage(root) { psListPage(root, 'mission'); }

var PS_TABS = {
  'Chapters.ChapterCard': ['spec', 'levels', 'progress', 'sync', 'history'],
  'Levels.LevelCard': ['spec', 'rewards', 'missions', 'sync', 'history'],
  'Missions.MissionCard': ['spec', 'vehicles', 'modes', 'sync', 'history']
};

function psItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, pqRoute() || 'story-level');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/story/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs(), psStory(false).catch(function () { return null; })]).then(function (res) {
    var it = res[0];
    var tabs = PS_TABS[it.card.type] || ['spec'];
    psItemRender(el, it, res[1], res[2], res[3], tabs.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function psItemSkeleton(el) {
  clear(el);
  var b = function (cls) { return h('span', { class: 'gc-sk ' + cls }); };
  el.appendChild(h('div', { class: 'gc-skel pg-skel', 'aria-busy': 'true', role: 'status' },
    h('span', { class: 'pg-sr', text: gx('در حال بارگذاری', 'Loading') }),
    h('div', { class: 'gc-hero' },
      h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, b('gc-sk-art'), h('div', { class: 'gc-hero-id' }, b('gc-sk-label'), b('gc-sk-h1'), b('gc-sk-line'), b('gc-sk-pill'))),
      h('div', { class: 'gc-kpis' }, [0, 1, 2, 3].map(function () { return h('div', { class: 'gc-kpi' }, b('gc-sk-label'), b('gc-sk-val')); }))),
    h('div', { class: 'gc-tabs' }, [0, 1, 2, 3, 4].map(function () { return b('gc-sk-tab'); })),
    h('div', { class: 'gc-spec' },
      h('div', { class: 'gc-nav' }, [0, 1, 2].map(function () { return b('gc-sk-navi'); })),
      h('div', { class: 'gc-panel' }, [0, 1].map(function () {
        return h('div', { class: 'gc-sec' }, b('gc-sk-label'), h('div', { class: 'gc-grid' }, [0, 1, 2].map(function () { return h('div', { class: 'gc-f' }, b('gc-sk-label'), b('gc-sk-input')); })));
      })))));
}

function psItemRender(el, it, schema, refs, story, tab) {
  clear(el);
  var card = it.card;
  var type = card.type;
  var d = card.data || {};
  var here = psHref(card.assetId, card.type);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { psStoryCache = null; pgInvalidate(); pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = 0;
  [card, it.settings].concat(it.missions || [], Object.keys(it.missionSettings || {}).map(function (k) { return it.missionSettings[k]; })).forEach(function (v) { if (v) pending += (v.pending || []).length; });
  var me = story && story.byId[card.assetId];
  var name = type === 'Missions.MissionCard' ? (me ? psName(me) : card.name) : pgName(String(d.displayName || '').trim()) || card.name;
  var kindLabel = type === 'Chapters.ChapterCard' ? gx('فصل', 'Chapter') : type === 'Levels.LevelCard' ? gx('مرحله', 'Level') : gx('مأموریت', 'Mission');
  var chip = type === 'Chapters.ChapterCard' ? psLabel(PS_CHAPTER, d.type) : type === 'Missions.MissionCard' && it.settings ? (it.settings.type === 'Missions.MissionHelicopterSettingsCard' ? gx('هلی‌کوپتر', 'Helicopter') : gx('ماشین', 'Car')) : null;
  var up = it.parent ? h('a', { class: 'ps-up', href: psHref(it.parent.assetId, it.parent.type), 'data-ps-parent': it.parent.assetId }, (it.parent.type === 'Chapters.ChapterCard' ? gx('فصل: ', 'Chapter: ') : gx('مرحله: ', 'Level: ')) + (pgName(it.parent.name) || it.parent.file)) : null;
  var sumLine = open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0);
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt(type === 'Chapters.ChapterCard' ? 'chapter' : type === 'Levels.LevelCard' ? 'level' : 'mission'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('flag'), kindLabel, up ? h('span', { class: 'ps-kind-sep', text: '·' }) : null, up),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', text: name }), chip ? h('span', { class: 'gc-chip', text: chip }) : null),
        h('span', { class: 'gc-mono', dir: 'ltr', text: type === 'Missions.MissionCard' ? card.name : (d.id || card.assetId) }),
        sumLine)),
    h('div', { class: 'gc-kpis' }, psItemKpis(it, type, d))));
  var labels = { spec: gx('مشخصات', 'Specs'), levels: gx('مرحله‌ها', 'Levels'), progress: gx('جایزهٔ پیشرفت', 'Progress rewards'), rewards: gx('جایزه و ستاره', 'Rewards and stars'),
    missions: gx('مأموریت‌ها', 'Missions'), vehicles: gx('وسیله‌ها', 'Vehicles'), modes: gx('تنظیم هر نوع', 'Per mode'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PS_TABS[type].filter(function (t) { return t !== 'modes' || !it.settings || it.settings.type === 'Missions.MissionVehicleSettingsCard'; }).map(function (t) {
    return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'levels' ? (d.levels || []).length : t === 'missions' ? (it.missions || []).length : 0, tone: t === 'sync' ? 'bad' : null };
  }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: '' };
  var groups = [];
  function group(label, view, opts) {
    if (!view) { groups.push({ label: label, missing: true }); return; }
    var secs = pgSections(edFor(view), refs, Object.assign({}, ctx, opts || {}));
    var n = it.shared && it.shared[view.assetId];
    var tag = view !== card && n > 1 ? h('span', { class: 'gc-shared', 'data-pg-shared': view.assetId }, gx('مشترک بین ' + pgNum(n) + ' کارت', 'Shared by ' + n + ' cards')) : null;
    if (secs.length) groups.push({ label: label, secs: secs, tag: tag });
  }
  if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: it.settings }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  } else if (type === 'Chapters.ChapterCard') {
    if (tab === 'spec') { group('', card, { sections: ['identity', 'order'] }); body.appendChild(pgSpecLayout(groups)); }
    else if (tab === 'progress') { psProgress(body, edFor(card), refs, ctx); }
    else if (tab === 'levels') { psChapterLevels(body, it, edFor(card), refs, ctx, story); }
  } else if (type === 'Levels.LevelCard') {
    if (tab === 'spec') { group('', card, { sections: ['identity', 'result'] }); body.appendChild(pgSpecLayout(groups)); }
    else if (tab === 'rewards') { psRewards(body, edFor(card), refs, ctx); }
    else if (tab === 'missions') { psLevelMissions(body, it, edFor, refs, ctx, story); }
  } else {
    var sv = it.settings;
    if (tab === 'spec') {
      group(gx('کارت مأموریت', 'Mission card'), card);
      if (sv) group(gx('تنظیم مأموریت', 'Mission settings'), sv, { sections: ['main', 'guide'] });
      body.appendChild(pgSpecLayout(groups));
    } else if (tab === 'vehicles') {
      if (!sv) body.appendChild(h('div', { class: 'gc-panel' }, h('p', { class: 'gc-empty', text: gx('این مأموریت کارت تنظیم ندارد.', 'This mission has no settings card.') })));
      else { group('', sv, { sections: ['cars', 'helis'] }); body.appendChild(pgPanel(groups)); }
    } else if (tab === 'modes' && sv) {
      var mode = String((sv.data || {}).Mode || 'Target').toLowerCase();
      var keys = ['target', 'capture', 'pursuit', 'escort'].sort(function (a, b) { return (b === mode) - (a === mode); });
      var secs = [];
      keys.forEach(function (k) {
        pgSections(edFor(sv), refs, Object.assign({}, ctx, { sections: ['mode-' + k] })).forEach(function (s) {
          s.label += k === mode ? gx('، نوع همین مأموریت', ' · this mission\'s mode') : gx('، یونیتی نمی‌خواند', ' · not read by Unity');
          secs.push(s);
        });
      });
      body.appendChild(pgSpecLayout([{ label: '', secs: secs }]));
    }
  }
  bar.refresh();
}

function psItemKpis(it, type, d) {
  if (type === 'Chapters.ChapterCard') {
    var gems = (d.chapterProgress || []).reduce(function (s, x) { return s + (Number(x && x.gem) || 0); }, 0);
    return [pgKpi(gx('مرحله‌ها', 'Levels'), pgNum((d.levels || []).length)), pgKpi(gx('باز شدن', 'Opens'), d.levelNeeded ? gx('سطح ', 'Level ') + pgNum(d.levelNeeded) : gx('از اول', 'From the start')),
      pgKpi(gx('پلهٔ پیشرفت', 'Progress steps'), pgNum((d.chapterProgress || []).length)), pgKpi(gx('جم پیشرفت', 'Progress gems'), pgNum(gems))];
  }
  if (type === 'Levels.LevelCard') {
    var r = d.reward || {};
    return [pgKpi(gx('سکه', 'Coins'), pgNum(r['<Coin>k__BackingField'] || 0), gx('با سه ستاره', 'with three stars')), pgKpi(gx('جم', 'Gems'), pgNum(r['<Gem>k__BackingField'] || 0)),
      pgKpi(gx('تجربه', 'XP'), pgNum(r['<Xp>k__BackingField'] || 0)), pgKpi(gx('مأموریت‌ها', 'Missions'), pgNum((it.missions || []).length), psLabel(PS_ROUTE, d.resultRoute))];
  }
  var sd = (it.settings && it.settings.data) || {};
  var ts = sd['<TargetSetting>k__BackingField'] || {};
  return [pgKpi(gx('نوع', 'Mode'), psLabel(PS_MODE, sd.Mode), sd.TargetOrderType ? psLabel(PS_ORDER, sd.TargetOrderType) : null),
    pgKpi(gx('زمان', 'Timer'), ts.timer != null ? gx(pgNum(ts.timer) + ' ثانیه', ts.timer + ' s') : '—'),
    pgKpi(gx('گفت‌وگو', 'Dialogues'), pgNum((d.Dialogues || []).length)), pgKpi(gx('میان‌پرده', 'Cutscenes'), pgNum((d.CutScenes || []).length))];
}

function psProgress(body, ed, refs, ctx) {
  var leaf = pgLeaves(ed.tp).filter(function (l) { return l.path === 'chapterProgress'; })[0];
  body.appendChild(pgSpecLayout([{ label: '', secs: [{ id: 'ps-progress', label: gx('پله‌های جایزهٔ فصل', 'Chapter reward steps'), fields: [
    h('p', { class: 'gc-f-hint gc-f--wide', text: gx('بازیکن با رسیدن پیشرفت فصل به هر درصد، جم همان پله را می‌گیرد.', 'When chapter progress reaches each percent, the player gets that step\'s gems.') }),
    pgField(ed, leaf, refs, ctx)] }] }]));
}

function psChapterLevels(body, it, ed, refs, ctx, story) {
  var leaf = pgLeaves(ed.tp).filter(function (l) { return l.path === 'levels'; })[0];
  var rows = (it.levels || []).map(function (l, i) {
    var x = story && story.byId[l.assetId];
    return { id: l.assetId, item: l, cells: [psCell(x || { assetId: l.assetId, kind: 'level', name: l.name, id: l.id, file: l.file }, i + 1),
      x ? pgNum(x.links.length) : '—', x ? psReward(x.extra) : '—', x ? pgStateBadge(x.state, x.conflicts || x.pending) : '—'] };
  });
  body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'chapter-levels' }, h('section', { class: 'gc-sec' },
    h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('ترتیب مرحله‌ها در بازی', 'Level order in the game') }), h('span', { class: 'gc-count', text: pgNum(rows.length) })),
    rows.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('مأموریت', 'Missions') }, { label: gx('جایزه', 'Reward') }, { label: gx('وضعیت', 'State') }], rows, function (l) { location.hash = psHref(l.assetId, 'level'); }))
      : h('p', { class: 'gc-empty', text: gx('این فصل مرحله ندارد.', 'This chapter has no levels.') }))));
  body.appendChild(pgPanel([{ label: '', secs: [{ id: 'ps-levels-edit', label: gx('ویرایش فهرست', 'Edit the list'), fields: [pgField(ed, leaf, refs, ctx)] }] }]));
}

function psRewards(body, ed, refs, ctx) {
  var secs = pgSections(ed, refs, Object.assign({}, ctx, { sections: ['reward', 'stars'] }));
  var preview = h('div', { class: 'ps-stars', 'data-ps-stars': '' });
  function draw() {
    clear(preview);
    var B = function (k) { return Number(ed.value('reward.<' + k + '>k__BackingField')) || 0; };
    var rows = [['oneStarReward', 1], ['twoStarReward', 2], ['threeStarReward', 3]].map(function (x) {
      var f = Number(ed.value('reward.' + x[0]));
      if (isNaN(f)) f = 0;
      return { id: 's' + x[1], cells: [h('span', { class: 'ps-star-n', 'aria-label': gx(pgNum(x[1]) + ' ستاره', x[1] + ' stars') }, '★'.repeat(x[1])), psCoins(Math.round(B('Coin') * f)), pgNum(Math.round(B('Gem') * f)), pgNum(Math.round(B('Xp') * f)), gx(pgNum(Math.round(f * 100)) + '٪', Math.round(f * 100) + '%')] };
    });
    preview.appendChild(table([{ label: gx('ستاره', 'Stars') }, { label: gx('سکه', 'Coins') }, { label: gx('جم', 'Gems') }, { label: gx('تجربه', 'XP') }, { label: gx('سهم', 'Share') }], rows));
  }
  var prevOn = ed.onchange;
  ed.onchange = function () { prevOn(); draw(); };
  draw();
  secs.splice(1, 0, { id: 'ps-preview', label: gx('بازیکن چه می‌گیرد', 'What the player gets'), fields: [h('div', { class: 'gc-f gc-f--wide' }, preview)] });
  body.appendChild(pgSpecLayout([{ label: '', secs: secs }]));
}

function psLevelMissions(body, it, edFor, refs, ctx, story) {
  var ms = it.missions || [];
  if (!ms.length) { body.appendChild(h('div', { class: 'gc-panel' }, h('p', { class: 'gc-empty', text: gx('این مرحله مأموریت ندارد.', 'This level has no missions.') }))); return; }
  var groups = [];
  ms.forEach(function (m, i) {
    var x = story && story.byId[m.assetId];
    var label = (ms.length > 1 ? pgNum(i + 1) + '. ' : '') + (x ? psName(x) : m.name);
    var secs = pgSections(edFor(m), refs, Object.assign({}, ctx, { sections: ['links'] }));
    var sv = it.missionSettings && it.missionSettings[m.assetId];
    if (sv) secs = secs.concat(pgSections(edFor(sv), refs, Object.assign({}, ctx, { sections: ['main', 'guide'] })));
    secs.forEach(function (s) { s.id = 'm' + i + '-' + s.id; });
    groups.push({ label: label, secs: secs, tag: h('a', { class: 'gc-link', href: psHref(m.assetId, 'mission'), 'data-ps-open': m.assetId, text: gx('صفحهٔ مأموریت', 'Mission page') }) });
  });
  body.appendChild(pgSpecLayout(groups));
}

Object.assign(PQ_TEXT.fa, { 'nav.poi': 'مکان‌های ویژه', 'nav.poi-item': 'مکان ویژه', 'nav.poi-sync': 'همگام‌سازی مکان‌ها' });
Object.assign(PQ_TEXT.en, { 'nav.poi': 'Points of interest', 'nav.poi-item': 'Point of interest', 'nav.poi-sync': 'POI sync' });

PG_FAMS.poi = { key: 'poi', poi: true, api: '/poi', icon: 'pin', card: 'POICard', win: 'POI Sync',
  list: '#/pp/poi', item: '#/pp/poi-item', sync: '#/pp/poi-sync',
  one: ['مکان ویژه', 'Point of interest'], many: ['مکان‌های ویژه', 'Points of interest'], neu: ['', ''], pfx: 'poi', itemPage: 'poi-item' };

var PO_TYPE = { PoliceStation: ['کلانتری', 'Police station'], GasStation: ['پمپ بنزین', 'Gas station'], Repair: ['تعمیرگاه', 'Repair shop'], Service: ['سرویس', 'Service'],
  CarWash: ['کارواش', 'Car wash'], ParkingHome: ['پارکینگ خانه', 'Home parking'], HeliPad: ['بالگردگاه', 'Helipad'], PostElectric: ['پست برق', 'Power substation'],
  PostGas: ['ایستگاه گاز', 'Gas station (pipeline)'], PostTelecommunications: ['مرکز مخابرات', 'Telecom centre'], EnemyCamp: ['اردوگاه دشمن', 'Enemy camp'],
  EnemyHeadquarter: ['مقر دشمن', 'Enemy HQ'], VillageNormal: ['روستا', 'Village'], VillageRuined: ['روستای ویران', 'Ruined village'], Factory: ['کارخانه', 'Factory'],
  Workshop: ['کارگاه', 'Workshop'], Plant: ['نیروگاه', 'Power plant'], Tunnel: ['تونل', 'Tunnel'], Outlook: ['دیدگاه', 'Lookout'], Treasure: ['گنج', 'Treasure'],
  MemorialStatue: ['بنای یادبود', 'Memorial'], Airport: ['فرودگاه', 'Airport'], Harbor: ['بندر', 'Harbour'], Garage: ['گاراژ', 'Garage'] };
var PO_HIDDEN = { AlwaysVisible: ['همیشه پیدا', 'Always visible'], HiddenUntilDiscovered: ['پنهان تا کشف', 'Hidden until found'], VisibleButLocked: ['پیدا ولی قفل', 'Visible but locked'] };
var PO_PROG = { Independent: ['همه با هم', 'All at once'], Sequential: ['به ترتیب فصل', 'In chapter order'] };
var PO_START = { Menu: ['از فهرست روی نقشه', 'From the map list'], Trigger: ['با رسیدن به نقطهٔ مرحله', 'By reaching the level point'] };
[PO_TYPE, PO_HIDDEN, PO_PROG, PO_START].forEach(function (m) { Object.keys(m).forEach(function (k) { if (!PG_ENUM_LABEL[k]) PG_ENUM_LABEL[k] = m[k]; }); });
var PO_PROBLEM = {
  asset: ['کارت شناسه وصل نیست', 'No identity card'],
  assetId: ['شناسهٔ کارت شناسه خالی است', 'The identity card has no id'],
  discoveryKey: ['پنهان است ولی کلید کشف ندارد', 'Hidden but has no discovery key'],
  helipad: ['محل فرود مشخص نیست', 'No landing zone'],
  spawn: ['جای ماشین بازیکن مشخص نیست', 'No player car spot'],
  treasure: ['یک گنج کارت یا نقطه ندارد', 'A treasure has no card or point']
};

function poHref(assetId, tab) { return '#/pp/poi-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function poType(t) { return psLabel(PO_TYPE, t); }
function poProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-po-problems': list.join(','), title: list.map(function (p) { return PO_PROBLEM[p] ? gx(PO_PROBLEM[p][0], PO_PROBLEM[p][1]) : p; }).join('\n') },
    h('span', { class: 'gc-dot' }), list.length === 1 && PO_PROBLEM[list[0]] ? gx(PO_PROBLEM[list[0]][0], PO_PROBLEM[list[0]][1]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}

function poListPage(root) {
  var el = pgFrame(root, 'poi');
  var st = { q: '', type: '', state: '' };
  gcListSkeleton(el, false);
  gapi('GET', '/poi').then(function (res) {
    clear(el);
    var s = res.stats || {};
    var chapters = {};
    (res.chapters || []).forEach(function (c) { chapters[c.assetId] = c; });
    el.appendChild(gcHead(gx('مکان‌های ویژه', 'Points of interest')));
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx('مکان‌ها', 'Places'), pgNum(s.pois || 0), gx('در ' + pgNum(Object.keys(res.types || {}).length) + ' نوع', 'in ' + Object.keys(res.types || {}).length + ' types')),
      pgKpi(gx('با فصل', 'With a chapter'), pgNum(s.chapters || 0), gx('مأموریت‌ها همان‌جا شروع می‌شوند', 'missions start there')),
      pgKpi(gx('گنج‌ها', 'Treasures'), pgNum(s.treasures || 0)),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), s.conflicts ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.poi.sync, text: gx(pgNum(s.conflicts) + ' تعارض', s.conflicts + ' conflicts') }) : pgNum(s.problems || 0),
        s.conflicts ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : s.problems ? gx('مکان با ایراد', 'places with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!res.pois.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز مکانی از یونیتی نیامده', 'No place from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ POI Sync را باز کنید و Push بزنید.', 'Open POI Sync in Unity and press Push.') })));
      return;
    }
    var search = h('input', { type: 'search', class: PQ_INPUT + ' gc-search', placeholder: gx('جست‌وجوی نام یا کلید', 'Search name or key'), 'aria-label': gx('جست‌وجو', 'Search'), 'data-pg-search': '' });
    search.addEventListener('input', function () { st.q = search.value.trim().toLowerCase(); draw(); });
    var chips = h('div', { class: 'gc-seg gc-seg--wrap', role: 'group', 'aria-label': gx('نوع', 'Type') });
    function drawChips() {
      clear(chips);
      [['', gx('همه', 'All'), res.pois.length]].concat((res.allTypes || []).filter(function (t) { return res.types[t]; }).map(function (t) { return [t, poType(t), res.types[t]]; })).forEach(function (c) {
        chips.appendChild(h('button', { type: 'button', class: 'gc-seg-b' + (st.type === c[0] ? ' gc-seg-b--on' : ''), 'aria-pressed': st.type === c[0] ? 'true' : 'false', 'data-po-type': c[0] || 'all', onclick: function () { st.type = c[0]; drawChips(); draw(); } },
          c[1], h('span', { class: 'gc-seg-n', text: pgNum(c[2]) })));
      });
    }
    var stateSel = pgSelect('', [['', gx('همهٔ وضعیت‌ها', 'Any state')], ['synced', gx('همگام', 'In sync')], ['pending', gx('منتظر یونیتی', 'Waiting for Unity')], ['conflict', gx('تعارض', 'Conflict')], ['problem', gx('با ایراد', 'With problems')]], function (v) { st.state = v; draw(); }, { label: gx('وضعیت', 'State'), path: 'filter-state' });
    el.appendChild(h('div', { class: 'gc-toolbar' }, search, h('div', { class: 'gc-toolbar-end' }, stateSel)));
    el.appendChild(h('div', { class: 'gc-row' }, chips));
    var total = h('span', { class: 'gc-muted gc-xs' });
    var box = h('div', { class: 'gc-tablewrap gc-tablewrap--flush' });
    el.appendChild(h('div', { class: 'gc-panel gc-panel--table' }, h('div', { class: 'gc-sec-head gc-table-head' }, total), box));
    function draw() {
      clear(box);
      var list = res.pois.filter(function (p) {
        if (st.type && p.type !== st.type) return false;
        if (st.state === 'problem' ? !p.problems.length : st.state && p.state !== st.state) return false;
        if (st.q && (p.name + ' ' + p.key + ' ' + p.id + ' ' + p.file).toLowerCase().indexOf(st.q) === -1) return false;
        return true;
      });
      total.textContent = gx(pgNum(list.length) + ' مکان', list.length + ' places');
      var rows = list.map(function (p) {
        var ch = chapters[p.chapter];
        return { id: p.assetId, item: p, cells: [
          h('div', { class: 'gc-partcell gc-partcell--col' }, h('a', { href: poHref(p.assetId), dir: 'auto', text: pgName(p.name), 'data-po-open': p.assetId }), h('span', { class: 'gc-mono', dir: 'ltr', text: p.key || p.file })),
          h('span', { class: 'gc-chip', text: poType(p.type) }),
          ch ? h('a', { href: psHref(ch.assetId, 'chapter'), text: pgName(ch.name) || ch.id }) : h('span', { class: 'gc-muted', text: '—' }),
          h('span', { class: p.onMap ? '' : 'gc-muted', text: p.onMap ? psLabel(PO_HIDDEN, p.hidden) : gx('روی نقشه نیست', 'Not on the map') }),
          p.treasures ? pgNum(p.treasures) : h('span', { class: 'gc-muted', text: '—' }),
          h('div', { class: 'po-state' }, pgStateBadge(p.state, p.conflicts || p.pending), poProblems(p.problems))] };
      });
      box.appendChild(rows.length ? table([{ label: gx('مکان', 'Place') }, { label: gx('نوع', 'Type') }, { label: gx('فصل', 'Chapter') }, { label: gx('روی نقشه', 'On the map') }, { label: gx('گنج', 'Treasures') }, { label: gx('وضعیت', 'State') }], rows, function (p) { location.hash = poHref(p.assetId); })
        : h('p', { class: 'gc-empty', text: gx('مکانی با این فیلتر نیست.', 'No place matches.') }));
    }
    drawChips();
    draw();
  }).catch(function (err) { pgFail(el, err); });
}

var PO_TABS = ['spec', 'chapter', 'treasures', 'scene', 'sync', 'history'];

function poItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'poi-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/poi/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    poItemRender(el, res[0], res[1], res[2], PO_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function poItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, d = card.data || {}, asset = it.asset, ad = (asset && asset.data) || {};
  var here = poHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!view) return null;
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var pending = (card.pending || []).length + ((asset && asset.pending) || []).length;
  var name = pgName(String(ad.title || '').trim()) || card.name;
  var price = (ad.prices || []).reduce(function (n, p) { return n + (Number(p && p.amount) || 0); }, 0);
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('poi'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('pin'), gx('مکان ویژه', 'Point of interest'), it.chapter ? h('span', { class: 'ps-kind-sep', text: '·' }) : null,
          it.chapter ? h('a', { class: 'ps-up', href: psHref(it.chapter.assetId, 'chapter'), 'data-po-chapter': it.chapter.assetId }, gx('فصل: ', 'Chapter: ') + (pgName(it.chapter.name) || it.chapter.id)) : null),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title', text: name }), h('span', { class: 'gc-chip', text: poType(d.type) })),
        h('span', { class: 'gc-mono', dir: 'ltr', text: ad.key || card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: pending }, 0), poProblems(it.problems)))),
    h('div', { class: 'gc-kpis' },
      pgKpi(gx('روی نقشه', 'On the map'), d.showOnMap === false || d.showOnMap === 0 ? gx('نه', 'No') : psLabel(PO_HIDDEN, d.hiddenBehavior), d.canPathFind ? gx('با مسیریابی', 'with routing') : null),
      pgKpi(gx('فصل', 'Chapter'), it.chapter ? gx(pgNum(it.chapter.levels.length) + ' مرحله', it.chapter.levels.length + ' levels') : gx('ندارد', 'None'), it.chapter ? psLabel(PO_START, d.missionStartMode) : null),
      pgKpi(gx('گنج‌ها', 'Treasures'), pgNum((it.treasures || []).length), d.treasureRequiresDiscovery ? gx('بعد از کشف', 'after discovery') : null),
      pgKpi(gx('قیمت', 'Price'), price ? h('span', {}, pgNum(price), h('small', { text: gx(' سکه', ' coins') })) : gx('رایگان', 'Free')))));
  var labels = { spec: gx('مشخصات', 'Specs'), chapter: gx('فصل و مرحله‌ها', 'Chapter and levels'), treasures: gx('گنج‌ها', 'Treasures'), scene: gx('نقطه‌های صحنه', 'Scene points'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PO_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : t === 'treasures' ? (it.treasures || []).length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  var ctx = { syncHref: here + '&tab=sync', carId: '' };
  var secs = function (view, keys, only) { return view ? pgSections(edFor(view), refs, Object.assign({}, ctx, keys ? { sections: keys } : {}, only ? { only: only } : {})) : []; };
  if (tab === 'spec') {
    var groups = [];
    if (asset) groups.push({ label: '', secs: secs(asset, ['core', 'prices']) });
    groups.push({ label: '', secs: secs(card, ['identity', 'map', 'discovery']) });
    var lay = pgSpecLayout(groups);
    if ((it.problems || []).length) body.appendChild(poProblemList(it.problems));
    body.appendChild(lay);
  } else if (tab === 'chapter') {
    body.appendChild(pgPanel([{ label: '', secs: secs(card, ['chapter']) }]));
    var lv = (it.chapter && it.chapter.levels) || [];
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'poi-levels' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('مرحله‌های این مکان', 'Levels at this place') }), lv.length ? h('span', { class: 'gc-count', text: pgNum(lv.length) }) : null),
      lv.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('مرحله', 'Level') }, { label: gx('نقطهٔ شروع در صحنه', 'Start point in the scene') }], lv.map(function (l, i) {
        return { id: l.assetId, item: l, cells: [psCell({ assetId: l.assetId, kind: 'level', name: l.name, id: l.id }, i + 1), h('span', { class: 'gc-mono', dir: 'ltr', text: l.spawn || '—' })] };
      }), function (l) { location.hash = psHref(l.assetId, 'level'); }))
        : h('p', { class: 'gc-empty', text: gx('این مکان فصل ندارد؛ مأموریتی از اینجا شروع نمی‌شود.', 'No chapter here; no mission starts at this place.') }))));
  } else if (tab === 'treasures') {
    var tr = it.treasures || [];
    body.appendChild(h('div', { class: 'gc-panel', 'data-pg-card': 'poi-treasures' }, h('section', { class: 'gc-sec' },
      h('div', { class: 'gc-sec-head' }, h('h3', { class: 'gc-sec-title', text: gx('گنج‌های این مکان', 'Treasures here') }), tr.length ? h('span', { class: 'gc-count', text: pgNum(tr.length) }) : null),
      tr.length ? h('div', { class: 'gc-tablewrap' }, table([{ label: gx('گنج', 'Treasure') }, { label: gx('نقطه در صحنه', 'Scene point') }], tr.map(function (t) {
        return { id: 't' + t.index, cells: [t.assetId ? h('div', { class: 'gc-partcell gc-partcell--col' }, h('span', { dir: 'auto', text: pgName(t.title) || t.file }), h('span', { class: 'gc-mono', dir: 'ltr', text: t.key || t.file })) : h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('کارت ندارد', 'No card')),
          t.point ? h('span', { class: 'gc-mono', dir: 'ltr', text: t.point }) : h('span', { class: 'gc-status gc-status--warn' }, h('span', { class: 'gc-dot' }), gx('نقطه ندارد', 'No point'))] };
      })))
        : h('p', { class: 'gc-empty', text: gx('این مکان گنج ندارد.', 'No treasures here.') }))));
    body.appendChild(pgPanel([{ label: '', secs: secs(card, ['treasures']).map(function (x) { x.label = gx('ویرایش گنج‌ها', 'Edit treasures'); return x; }) }]));
  } else if (tab === 'scene') {
    var sc = secs(card, ['scene']).concat(d.type === 'HeliPad' ? secs(card, ['helipad']) : []);
    var lay2 = sc.length > 1 ? pgSpecLayout([{ label: '', secs: sc }]) : h('div', {}, pgPanel([{ label: '', secs: sc }]));
    poLead(lay2, h('p', { class: 'gc-note po-note' }, gx('این شناسه‌ها باید با SceneId همان شیء در صحنهٔ یونیتی یکی باشند.', 'These ids must match the SceneId of the object in the Unity scene.')));
    body.appendChild(lay2);
  } else if (tab === 'sync') {
    pgSyncView(body, card.assetId, { card: card, settings: asset }, schema);
  } else if (tab === 'history') {
    pgHistoryView(body, { car: card.assetId });
  }
  bar.refresh();
}

function poProblemList(list) {
  return h('div', { class: 'po-problems', role: 'status', 'data-po-problem-list': '' }, h('b', { text: gx('یونیتی این مکان را نمی‌پذیرد تا این‌ها درست شوند:', 'Unity rejects this place until these are fixed:') }),
    h('ul', {}, list.map(function (p) { return h('li', { text: PO_PROBLEM[p] ? gx(PO_PROBLEM[p][0], PO_PROBLEM[p][1]) : p }); })));
}

function poLead(lay, node) {
  var sec = lay.querySelector('.gc-panel .gc-sec');
  if (!sec) { lay.querySelector('.gc-panel').prepend(node); return; }
  var head = sec.querySelector('.gc-sec-title');
  sec.insertBefore(node, head ? head.nextSibling : sec.firstChild);
}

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

Object.assign(PQ_TEXT.fa, { 'nav.effects': 'افکت‌ها', 'nav.effects-sound': 'صدا و موسیقی', 'nav.effects-damage': 'آسیب و پایداری', 'nav.effects-sync': 'همگام‌سازی افکت و صدا', 'nav.effects-item': 'کارت افکت و صدا' });
Object.assign(PQ_TEXT.en, { 'nav.effects': 'Effects', 'nav.effects-sound': 'Sound and music', 'nav.effects-damage': 'Damage and stability', 'nav.effects-sync': 'Effects and sound sync', 'nav.effects-item': 'Effects and sound card' });

PG_FAMS.effects = { key: 'effects', effects: true, api: '/effects', icon: 'sound', card: 'EffectConfig', win: 'Effects Sync',
  list: '#/pp/effects', item: '#/pp/effects-item', sync: '#/pp/effects-sync',
  one: ['کارت افکت و صدا', 'Effects and sound card'], many: ['افکت و صدا', 'Effects and sound'], neu: ['', ''], pfx: 'effects', itemPage: 'effects-item' };

var PF_KIND = { service: ['افکت‌های ذره‌ای', 'Particle effects'], scrape: ['جرقهٔ سایش', 'Scrape sparks'], crash: ['افکت تصادف', 'Crash effect'], smoke: ['دود و آتش آسیب', 'Damage smoke and fire'],
  audio: ['صدای افکت', 'Effect sound'], music: ['موسیقی بازی', 'Game music'], damage: ['آسیب تصادف', 'Crash damage'], stability: ['پایداری در تصادف', 'Crash stability'] };
var PF_GROUP = { fx: { page: 'effects', fa: 'افکت‌ها', en: 'Effects' }, sound: { page: 'effects-sound', fa: 'صدا و موسیقی', en: 'Sound and music' }, damage: { page: 'effects-damage', fa: 'آسیب و پایداری', en: 'Damage and stability' } };
var PF_PROBLEM = { duplicate: ['یک نوع و شدت دو بار آمده', 'A type and strength appear twice'], pool: ['تعداد آماده از بیشترین تعداد بیشتر است', 'Pool start is above pool max'],
  clips: ['صدایی ندارد', 'No clips'], pitch: ['کمترین زیر و بمی از بیشترین بیشتر است', 'Pitch min is above pitch max'], scrape: ['تنظیم جرقهٔ سایش ندارد', 'No scrape sparks settings'],
  steps: ['پله‌ها از جان زیاد به کم مرتب نیستند', 'Steps are not ordered from high to low health'], music: ['آهنگ گشت آزاد یا مأموریت ندارد', 'No free ride or mission music'],
  impulse: ['کمترین سرعت آسیب از سرعت بیشترین آسیب کمتر نیست', 'Min damage speed is not below the full damage speed'], upright: ['زاویهٔ شروع از زاویهٔ اثر کامل بیشتر است', 'Start angle is above the full angle'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('EffectType', { Hit: ['برخورد گلوله', 'Bullet hit'], Miss: ['خطای گلوله', 'Bullet miss'], VehicleCollision: ['تصادف دو ماشین', 'Car crash'], IndestructibleCollision: ['برخورد با مانع محکم', 'Solid obstacle hit'],
    DestructibleCollision: ['برخورد با مانع شکستنی', 'Breakable obstacle hit'], None: ['هیچ', 'None'], DoorDetach: ['کنده شدن در', 'Door comes off'], HelicopterCrash: ['سقوط هلی‌کوپتر', 'Helicopter crash'], PartDetach: ['کنده شدن قطعه', 'Part comes off'] });
  L('WorldTagType', { Player: ['بازیکن', 'Player'], EnemyCapture: ['دشمن دستگیری', 'Capture enemy'], EnemyEscort: ['دشمن اسکورت', 'Escort enemy'], EnemyPursuit: ['دشمن تعقیب', 'Pursuit enemy'], Backup: ['نیروی کمکی', 'Backup'],
    Traffic: ['ترافیک', 'Traffic'], EscortFriend: ['اسکورت خودی', 'Friendly escort'], Obstacle: ['مانع', 'Obstacle'], Road: ['جاده', 'Road'], Terrain: ['زمین', 'Terrain'], Non: ['بی‌نوع', 'None'], Bonus: ['جایزه', 'Bonus'] });
})();

var pfCache = null;
function pfLoad(force) {
  if (!pfCache || force) pfCache = gapi('GET', '/effects').catch(function (e) { pfCache = null; throw e; });
  return pfCache;
}
function pfHref(assetId, tab) { return '#/pp/effects-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pfProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pf-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PF_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pfOn(v) { return v === true || v === 1 ? gx('روشن', 'On') : v === false || v === 0 ? gx('خاموش', 'Off') : '—'; }
function pfSummary(x) {
  var e = x.extra || {};
  if (x.kind === 'service') return gx(pgNum(e.count || 0) + ' افکت', (e.count || 0) + ' effects');
  if (x.kind === 'audio') return gx(pgNum(e.count || 0) + ' صدا، بلندی ' + pgNum(e.volume == null ? 1 : e.volume), (e.count || 0) + ' clips · volume ' + (e.volume == null ? 1 : e.volume));
  if (x.kind === 'music') return gx(pgNum(e.count || 0) + ' آهنگ، بلندی ' + pgNum(e.volume == null ? 0.4 : e.volume), (e.count || 0) + ' tracks · volume ' + (e.volume == null ? 0.4 : e.volume));
  if (x.kind === 'smoke') return gx(pgNum(e.count || 0) + ' پله', (e.count || 0) + ' steps');
  if (x.kind === 'damage') return gx(pgNum(e.count || 0) + ' ضریب، کل ×' + pgNum(e.multiplier == null ? 1 : e.multiplier), (e.count || 0) + ' factors · ×' + (e.multiplier == null ? 1 : e.multiplier));
  return pfOn(e.on);
}

function pfListPage(root, group) {
  var G = PF_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  pfLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['fx', 'sound', 'damage'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.fx || 0) + (s.sound || 0) + (s.damage || 0)), gx(pgNum(s.fx || 0) + ' افکت، ' + pgNum(s.sound || 0) + ' صدا، ' + pgNum(s.damage || 0) + ' آسیب', (s.fx || 0) + ' effects · ' + (s.sound || 0) + ' sound · ' + (s.damage || 0) + ' damage')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.effects.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Effects Sync را باز کنید و Push بزنید.', 'Open Effects Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: pfHref(x.assetId), dir: 'ltr', text: x.name, 'data-pf-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PF_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: pfSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), pfProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = pfHref(x.assetId); }), 'pf-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function pfFxPage(root) { pfListPage(root, 'fx'); }
function pfSoundPage(root) { pfListPage(root, 'sound'); }
function pfDamagePage(root) { pfListPage(root, 'damage'); }

var PF_TABS = ['spec', 'sync', 'history'];

function pfItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'effects-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/effects/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    pfItemRender(el, res[0], res[1], res[2], PF_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function pfItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PF_GROUP[it.group];
  var here = pfHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pfCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt(it.group),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('sound'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PF_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), pfProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, pgKpi(gx('نوع', 'Kind'), psLabel(PF_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), pfSummary({ kind: it.kind, extra: it.extra })))));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PF_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if (tab === 'spec') body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(card), refs, { syncHref: here + '&tab=sync', carId: '' }) }]));
  else if (tab === 'sync') pgSyncView(body, card.assetId, { card: card }, schema);
  else if (tab === 'history') pgHistoryView(body, { car: card.assetId });
  bar.refresh();
}

Object.assign(PQ_TEXT.fa, { 'nav.ui': 'صفحه‌ها', 'nav.ui-garage': 'گاراژ', 'nav.ui-map': 'نقشه', 'nav.ui-sync': 'همگام‌سازی رابط کاربری', 'nav.ui-item': 'کارت رابط کاربری' });
Object.assign(PQ_TEXT.en, { 'nav.ui': 'Screens', 'nav.ui-garage': 'Garage', 'nav.ui-map': 'Map', 'nav.ui-sync': 'User interface sync', 'nav.ui-item': 'User interface card' });

PG_FAMS.ui = { key: 'ui', ui: true, api: '/ui', icon: 'monitor', card: 'GameHudCard', win: 'UI Sync',
  list: '#/pp/ui', item: '#/pp/ui-item', sync: '#/pp/ui-sync',
  one: ['کارت رابط کاربری', 'User interface card'], many: ['رابط کاربری', 'User interface'], neu: ['', ''], pfx: 'ui', itemPage: 'ui-item' };

var PU_KIND = { hud: ['صفحهٔ بازی (HUD)', 'Game HUD'], popup: ['پنجرهٔ پیام', 'Message popup'], pause: ['منوی توقف', 'Pause menu'], result: ['نتیجهٔ مأموریت', 'Mission result'],
  stats: ['آمار و دستاوردها', 'Statistics'], bars: ['نوار جان دشمن‌ها', 'Enemy health bars'], garage: ['صفحهٔ گاراژ', 'Garage screen'], inspect: ['دوربین بازدید', 'Inspect camera'],
  category: ['دوربین دسته‌ها', 'Category camera'], preview: ['نمایش ماشین', 'Car preview'], session: ['ورود به گاراژ', 'Garage session'],
  map: ['صفحهٔ نقشه', 'Map screen'], page: ['کارت صفحهٔ نقشه', 'Map page card'], icons: ['نمادهای نقشه', 'Map icon manager'], icon: ['نماد نقشه', 'Map icon'] };
var PU_GROUP = { screens: { page: 'ui', fa: 'صفحه‌ها', en: 'Screens' }, garage: { page: 'ui-garage', fa: 'گاراژ', en: 'Garage' }, map: { page: 'ui-map', fa: 'نقشه', en: 'Map' } };
var PU_PROBLEM = { beat: ['تپش تند از تپش آرام کندتر است', 'The fast heartbeat is slower than the slow one'], format: ['پرسش مأموریت جای نام ({0}) ندارد', 'The mission question has no {0} for the name'],
  text: ['یکی از متن‌ها خالی است', 'A text is empty'], ids: ['شناسهٔ دستاورد خالی یا تکراری است', 'An achievement id is empty or repeated'],
  scale: ['کمترین اندازه یا فاصله از بیشترین بیشتر است', 'A min size or distance is above its max'], range: ['کمترین مقدار یک بازه از بیشترین بیشتر است', 'A range min is above its max'],
  page: ['کارت صفحهٔ نقشه ندارد', 'No map page card'], markers: ['نشان فصلی ندارد', 'No chapter markers'], icon: ['تصویر ندارد', 'No sprite'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('MapItemIconType', { Generic: ['عمومی', 'Generic'], Mission: ['مأموریت', 'Mission'], Garage: ['گاراژ', 'Garage'], Gas: ['پمپ بنزین', 'Gas station'], Parking: ['پارکینگ', 'Parking'],
    Police: ['پلیس', 'Police'], Enemy: ['دشمن', 'Enemy'], Collectible: ['جمع‌کردنی', 'Collectible'] });
  L('StatisticsIcon', { Distance: ['مسافت', 'Distance'], Jump: ['پرش', 'Jump'], Race: ['مسابقه', 'Race'], Drift: ['دریفت', 'Drift'], Destruction: ['تخریب', 'Destruction'], Time: ['زمان', 'Time'], Overtake: ['سبقت', 'Overtake'] });
  L('StatisticsReward', { Gem: ['الماس', 'Gem'], Coin: ['سکه', 'Coin'], Experience: ['تجربه', 'Experience'] });
  L('StatisticsTrophyTier', { Bronze: ['برنز', 'Bronze'], Silver: ['نقره', 'Silver'], Gold: ['طلا', 'Gold'], Platinum: ['پلاتین', 'Platinum'] });
})();

var puCache = null;
function puLoad(force) {
  if (!puCache || force) puCache = gapi('GET', '/ui').catch(function (e) { puCache = null; throw e; });
  return puCache;
}
function puHref(assetId, tab) { return '#/pp/ui-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function puProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pu-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PU_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function puIconType(v) {
  var name = typeof v === 'number' ? ['Generic', 'Mission', 'Garage', 'Gas', 'Parking', 'Police', 'Enemy', 'Collectible'][v] : v;
  var l = PG_ENUM_LABEL['MapItemIconType:' + name];
  return l ? gx(l[0], l[1]) : name || '—';
}
function puSummary(x) {
  var e = x.extra || {};
  if (x.kind === 'stats') return gx(pgNum(e.count || 0) + ' دستاورد', (e.count || 0) + ' achievements');
  if (x.kind === 'page') return gx(pgNum(e.count || 0) + ' نشان فصل', (e.count || 0) + ' chapter markers');
  if (x.kind === 'icon') return puIconType(e.type);
  if (x.kind === 'result') return gx('رفتن خودکار پس از ' + pgNum(e.seconds == null ? 30 : e.seconds) + ' ثانیه', 'Auto next after ' + (e.seconds == null ? 30 : e.seconds) + ' s');
  if (x.kind === 'pause') return e.text || '—';
  if (e.volume != null) return gx('بلندی صدا ' + pgNum(e.volume), 'Volume ' + e.volume);
  return '—';
}

function puListPage(root, group) {
  var G = PU_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  puLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['screens', 'garage', 'map'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.screens || 0) + (s.garage || 0) + (s.map || 0)), gx(pgNum(s.screens || 0) + ' صفحه، ' + pgNum(s.garage || 0) + ' گاراژ، ' + pgNum(s.map || 0) + ' نقشه', (s.screens || 0) + ' screens · ' + (s.garage || 0) + ' garage · ' + (s.map || 0) + ' map')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.ui.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ UI Sync را باز کنید و Push بزنید.', 'Open UI Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: puHref(x.assetId), dir: 'ltr', text: x.name, 'data-pu-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PU_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: puSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), puProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = puHref(x.assetId); }), 'pu-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function puScreensPage(root) { puListPage(root, 'screens'); }
function puGaragePage(root) { puListPage(root, 'garage'); }
function puMapPage(root) { puListPage(root, 'map'); }

var PU_TABS = ['spec', 'sync', 'history'];

function puItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'ui-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/ui/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    puItemRender(el, res[0], res[1], res[2], PU_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function puItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PU_GROUP[it.group];
  var here = puHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); puCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var uses = it.uses || [];
  var kpis = [pgKpi(gx('نوع', 'Kind'), psLabel(PU_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), puSummary({ kind: it.kind, extra: it.extra }))];
  if (it.kind === 'page') {
    kpis.push(pgKpi(gx('استفاده در', 'Used by'), uses.length ? h('span', { class: 'pu-uses' }, uses.map(function (u) { return h('a', { href: puHref(u.assetId), dir: 'ltr', text: u.name }); })) : gx('هیچ صفحه‌ای', 'No screen')));
  }
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('ui'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('monitor'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PU_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), puProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PU_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if (tab === 'spec') body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(card), refs, { syncHref: here + '&tab=sync', carId: '' }) }]));
  else if (tab === 'sync') pgSyncView(body, card.assetId, { card: card }, schema);
  else if (tab === 'history') pgHistoryView(body, { car: card.assetId });
  bar.refresh();
}

Object.assign(PQ_TEXT.fa, { 'nav.core': 'تنظیمات بازی', 'nav.core-garage': 'گاراژ و فروشگاه', 'nav.core-institute': 'آموزشگاه', 'nav.core-sync': 'همگام‌سازی تنظیمات کلی', 'nav.core-item': 'کارت تنظیمات کلی' });
Object.assign(PQ_TEXT.en, { 'nav.core': 'Game settings', 'nav.core-garage': 'Garage and shops', 'nav.core-institute': 'Institute', 'nav.core-sync': 'Game settings sync', 'nav.core-item': 'Game settings card' });

PG_FAMS.core = { key: 'core', ui: true, api: '/core', icon: 'settings', card: 'GameDatabaseCard', win: 'Core Sync',
  list: '#/pp/core', item: '#/pp/core-item', sync: '#/pp/core-sync',
  one: ['کارت تنظیمات کلی', 'Game settings card'], many: ['تنظیمات کلی بازی', 'Game settings'], neu: ['', ''], pfx: 'core', itemPage: 'core-item' };

var PC_KIND = { database: ['پایگاه دادهٔ بازی', 'Game database'], statistics: ['قاعده‌های آمار', 'Statistics rules'], backup: ['نیروی کمکی', 'Backup'], streaming: ['بارگذاری شهر', 'World streaming'],
  follow: ['دوربین دنبال‌کننده', 'Follow camera'], cutscenes: ['میان‌پرده‌های عمومی', 'General cutscenes'], testers: ['دستگاه‌های آزمایشگر', 'Tester devices'],
  garagecard: ['کارت گاراژ', 'Garage card'], shop: ['درگاه فروشگاه‌ها', 'Shop hub'], guns: ['نمایشگاه اسلحه', 'Gun gallery'], quiz: ['آموزشگاه و آزمون', 'Institute quiz'] };
var PC_GROUP = { game: { page: 'core', fa: 'تنظیمات بازی', en: 'Game settings' }, garage: { page: 'core-garage', fa: 'گاراژ و فروشگاه', en: 'Garage and shops' }, institute: { page: 'core-institute', fa: 'آموزشگاه', en: 'Institute' } };
var PC_PROBLEM = { empty: ['فهرستش خالی است', 'Its list is empty'], xp: ['امتیاز سطح‌ها از کم به زیاد نیست', 'Level XP is not increasing'], backup: ['شناسهٔ ماشین کمکی خالی یا تکراری است', 'A backup car id is empty or repeated'],
  starter: ['هلیکوپتر شروع در فهرست هلیکوپترها نیست', 'The starter helicopter is not in the list'], ids: ['شناسه خالی یا تکراری است', 'An id is empty or repeated'],
  lod: ['تعداد امتیازها با تعداد سطح‌ها جور نیست یا ترتیبش درست نیست', 'Scores do not match the level count or order'], range: ['کمترین مقدار یک بازه از بیشترین بیشتر است', 'A range min is above its max'],
  format: ['پیام خرید یا باز کردن قفل جای {0} یا {1} ندارد', 'A buy or unlock message lacks {0} or {1}'], links: ['به شناسه‌ای اشاره می‌کند که وجود ندارد', 'Points to an id that does not exist'],
  level: ['پاسخ درست لازم یا تعداد سؤال یک آزمون بیش از اندازه است', 'A test needs more answers or questions than it has'], answers: ['سؤالی هست که دقیقاً یک پاسخ درست ندارد', 'A question does not have exactly one right answer'] };
(function () {
  var L = function (u, m) { Object.keys(m).forEach(function (k) { PG_ENUM_LABEL[u + ':' + k] = m[k]; }); };
  L('MissionContentType', { Link: ['پیوند', 'Link'], Text: ['متن', 'Text'], Slideshow: ['اسلاید', 'Slideshow'], Video: ['ویدیو', 'Video'] });
  L('InstituteContentType', { Image: ['تصویر', 'Image'], Video: ['ویدیو', 'Video'], Sound: ['صدا', 'Sound'], Text: ['متن', 'Text'], Url: ['نشانی', 'URL'], File: ['فایل', 'File'] });
})();

var pcCache = null;
function pcLoad(force) {
  if (!pcCache || force) pcCache = gapi('GET', '/core').catch(function (e) { pcCache = null; throw e; });
  return pcCache;
}
function pcHref(assetId, tab) { return '#/pp/core-item?id=' + encodeURIComponent(assetId) + (tab ? '&tab=' + tab : ''); }
function pcProblems(list) {
  if (!list || !list.length) return null;
  return h('span', { class: 'gc-status gc-status--warn', 'data-pc-problems': list.join(',') }, h('span', { class: 'gc-dot' }), list.length === 1 ? psLabel(PC_PROBLEM, list[0]) : gx(pgNum(list.length) + ' ایراد', list.length + ' problems'));
}
function pcSummary(x) {
  var e = x.extra || {};
  var n = function (v) { return v == null ? 0 : v; };
  if (x.kind === 'database') return gx(pgNum(n(e.cars)) + ' ماشین، ' + pgNum(n(e.guns)) + ' اسلحه، ' + pgNum(n(e.helicopters)) + ' هلیکوپتر، ' + pgNum(n(e.chapters)) + ' فصل', n(e.cars) + ' cars · ' + n(e.guns) + ' guns · ' + n(e.helicopters) + ' helicopters · ' + n(e.chapters) + ' chapters');
  if (x.kind === 'testers') return gx(pgNum(n(e.count)) + ' آزمایشگر، ' + (e.on === false ? 'خاموش' : 'روشن'), n(e.count) + ' testers · ' + (e.on === false ? 'off' : 'on'));
  if (x.kind === 'cutscenes') return gx(pgNum(n(e.count)) + ' میان‌پرده', n(e.count) + ' cutscenes');
  if (x.kind === 'backup') return gx(pgNum(n(e.calls)) + ' درخواست در هر مأموریت', n(e.calls) + ' calls per mission');
  if (x.kind === 'streaming') return gx('بارگذاری تا ' + pgNum(n(e.range)) + ' متر، ' + pgNum(n(e.levels)) + ' سطح جزئیات', 'Loads ' + n(e.range) + ' m · ' + n(e.levels) + ' detail levels');
  if (x.kind === 'shop' || x.kind === 'guns') return gx(pgNum(n(e.count)) + ' دسته', n(e.count) + ' categories');
  if (x.kind === 'quiz') return gx(pgNum(n(e.questions)) + ' سؤال، ' + pgNum(n(e.levels)) + ' آزمون، ' + pgNum(n(e.institutes)) + ' آموزشگاه', n(e.questions) + ' questions · ' + n(e.levels) + ' tests · ' + n(e.institutes) + ' institutes');
  return '—';
}

function pcListPage(root, group) {
  var G = PC_GROUP[group];
  var el = pgFrame(root, G.page);
  gcListSkeleton(el, false);
  pcLoad(true).then(function (res) {
    clear(el);
    var s = res.stats || {};
    var all = res[group] || [];
    el.appendChild(gcHead(gx(G.fa, G.en)));
    var conf = ['game', 'garage', 'institute'].reduce(function (n, g) { return n + (res[g] || []).reduce(function (m, x) { return m + (x.conflicts || 0); }, 0); }, 0);
    var probs = all.filter(function (x) { return x.problems.length; }).length;
    el.appendChild(h('div', { class: 'gc-hero' }, h('div', { class: 'gc-kpis gc-kpis--top' },
      pgKpi(gx(G.fa, G.en), pgNum(all.length)),
      pgKpi(gx('همگام با یونیتی', 'In sync with Unity'), pgNum(all.filter(function (x) { return x.state === 'synced'; }).length)),
      pgKpi(gx('کل بخش', 'Whole section'), pgNum((s.game || 0) + (s.garage || 0) + (s.institute || 0)), gx(pgNum(s.game || 0) + ' بازی، ' + pgNum(s.garage || 0) + ' گاراژ و فروشگاه، ' + pgNum(s.institute || 0) + ' آموزشگاه', (s.game || 0) + ' game · ' + (s.garage || 0) + ' garage and shops · ' + (s.institute || 0) + ' institute')),
      pgKpi(gx('نیاز به بررسی', 'Needs a look'), conf ? h('a', { class: 'gc-neg gc-kpi-link', href: PG_FAMS.core.sync, text: gx(pgNum(conf) + ' تعارض', conf + ' conflicts') }) : pgNum(probs),
        conf ? gx('در همگام‌سازی حل کنید', 'Resolve in sync') : probs ? gx('کارت با ایراد', 'cards with problems') : gx('ایرادی نیست', 'No problems')))));
    if (!all.length) {
      el.appendChild(h('div', { class: 'gc-blank' }, h('b', { text: gx('هنوز چیزی از یونیتی نیامده', 'Nothing from Unity yet') }),
        h('span', { class: 'gc-muted', text: gx('در یونیتی پنجرهٔ Core Sync را باز کنید و Push بزنید.', 'Open Core Sync in Unity and press Push.') })));
      return;
    }
    var cols = [{ label: gx('کارت', 'Card') }, { label: gx('نوع', 'Kind') }, { label: gx('خلاصه', 'Summary') }, { label: gx('وضعیت', 'State') }];
    var rows = all.map(function (x) {
      return { id: x.assetId, item: x, cells: [h('a', { href: pcHref(x.assetId), dir: 'ltr', text: x.name, 'data-pc-open': x.assetId }), h('span', { class: 'gc-chip', text: psLabel(PC_KIND, x.kind) }),
        h('span', { class: 'gc-muted', text: pcSummary(x) }), h('div', { class: 'po-state' }, pgStateBadge(x.state, x.conflicts || x.pending), pcProblems(x.problems))] };
    });
    el.appendChild(gcTablePanel(gx(G.fa, G.en), all.length, table(cols, rows, function (x) { location.hash = pcHref(x.assetId); }), 'pc-list'));
  }).catch(function (err) { pgFail(el, err); });
}
function pcGamePage(root) { pcListPage(root, 'game'); }
function pcGaragePage(root) { pcListPage(root, 'garage'); }
function pcInstitutePage(root) { pcListPage(root, 'institute'); }

var PC_TABS = ['spec', 'sync', 'history'];

function pcItemPage(root) {
  var q = hashQuery();
  var el = pgFrame(root, 'core-item');
  psItemSkeleton(el);
  Promise.all([gapi('GET', '/core/' + encodeURIComponent(q.id || '')), pgSchema(), pgRefs()]).then(function (res) {
    pcItemRender(el, res[0], res[1], res[2], PC_TABS.indexOf(q.tab) !== -1 ? q.tab : 'spec');
  }).catch(function (err) { pgFail(el, err); });
}

function pcItemRender(el, it, schema, refs, tab) {
  clear(el);
  var card = it.card, G = PC_GROUP[it.group];
  var here = pcHref(card.assetId);
  var editors = {};
  function edFor(view) {
    if (!editors[view.assetId]) editors[view.assetId] = pgEditor(view, schema.byType[view.type], { onchange: function () { bar.refresh(); } });
    return editors[view.assetId];
  }
  var bar = pgSaveBar(function () { return Object.keys(editors).map(function (k) { return editors[k]; }); }, function () { pgInvalidate(); pcCache = null; pqMounted = null; pqSchedule(); });
  var open = (it.conflicts || []).filter(function (c) { return c.status === 'open'; });
  var kpis = [pgKpi(gx('نوع', 'Kind'), psLabel(PC_KIND, it.kind)), pgKpi(gx('خلاصه', 'Summary'), pcSummary({ kind: it.kind, extra: it.extra }))];
  el.appendChild(h('div', { class: 'gc-hero' },
    h('div', { class: 'gc-hero-top gc-hero-top--part gc-hero-top--art' }, pgKindArt('core'),
      h('div', { class: 'gc-hero-id' },
        h('span', { class: 'ps-kind' }, pgIcon('settings'), h('a', { class: 'ps-up', href: '#/pp/' + G.page, text: gx(G.fa, G.en) })),
        h('div', { class: 'gc-hero-name' }, h('h1', { class: 'gc-title pa-wrap', dir: 'ltr', text: card.name }), h('span', { class: 'gc-chip', text: psLabel(PC_KIND, it.kind) })),
        h('span', { class: 'gc-mono pa-wrap', dir: 'ltr', text: card.folder + '/' + card.name }),
        h('div', { class: 'po-state' }, open.length ? h('a', { href: here + '&tab=sync', class: 'gc-status-link' }, pgStatusLine({}, open.length)) : pgStatusLine({ pending: (card.pending || []).length }, 0), pcProblems(it.problems)))),
    h('div', { class: 'gc-kpis' }, kpis)));
  var labels = { spec: gx('تنظیم‌ها', 'Settings'), sync: gx('همگام‌سازی', 'Sync'), history: gx('تاریخچه', 'History') };
  var tabBar = pgTabs(PC_TABS.map(function (t) { return { id: t, label: labels[t], count: t === 'sync' ? open.length : 0, tone: t === 'sync' ? 'bad' : null }; }), tab, function (tid) {
    if (Object.keys(editors).some(function (k) { return editors[k].dirty(); })) { toast('warning', gx('اول تغییرها را ذخیره یا لغو کنید.', 'Save or discard your changes first.')); return; }
    location.hash = here + '&tab=' + tid;
  });
  tabBar.classList.add('gc-tabs');
  el.appendChild(tabBar);
  var body = h('div', { class: 'pg-tabbody', role: 'tabpanel', 'data-pg-panel': tab });
  el.appendChild(body);
  el.appendChild(bar);
  if (tab === 'spec') body.appendChild(pgSpecLayout([{ label: '', secs: pgSections(edFor(card), refs, { syncHref: here + '&tab=sync', carId: '' }) }]));
  else if (tab === 'sync') pgSyncView(body, card.assetId, { card: card }, schema);
  else if (tab === 'history') pgHistoryView(body, { car: card.assetId });
  bar.refresh();
}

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
})();
