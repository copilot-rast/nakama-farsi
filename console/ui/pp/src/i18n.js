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
