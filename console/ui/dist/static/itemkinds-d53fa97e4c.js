(function () {
'use strict';
var IK_TEXT = {
  fa: {
    'group.itemkinds': 'دارایی‌های بازی',
    'nav.itemkinds/routes': 'مسیریاب یونیتی', 'nav.itemkinds/runs': 'گزارش مسیریابی', 'nav.itemkinds/settings': 'تنظیمات دارایی‌ها',
    'desc.itemkinds/kind': 'هر ردیف یک آیتم بازی است. اطلاعات آیتم از یونیتی می‌آید و قیمت و فروشش را اینجا تعیین می‌کنید.',
    'desc.itemkinds/routes': 'یونیتی کارت‌ها را می‌فرستد و این جدول تعیین می‌کند هر کارت به کدام بخش برود. معمولاً لازم نیست به آن دست بزنید.',
    'desc.itemkinds/runs': 'هر بار که یونیتی کارت فرستاد یا به‌روزرسانی دستی زدید، نتیجه اینجا ثبت می‌شود.',
    'desc.itemkinds/settings': 'رفتار همگام‌سازی با یونیتی و تنظیمات هر نوع دارایی.',
    'save': 'ذخیره', 'saved': 'ذخیره شد', 'cancel': 'انصراف', 'close': 'بستن', 'delete': 'حذف', 'search': 'جستجو', 'all': 'همه', 'add': 'افزودن', 'edit': 'ویرایش',
    'loading': 'در حال بارگذاری…', 'empty': 'موردی پیدا نشد', 'page.first': 'صفحهٔ اول', 'page.last': 'صفحهٔ آخر', 'page.of': 'صفحهٔ {page} از {pages}', 'pager': 'صفحه‌بندی', 'range': '{from} تا {to} از {total}', 'prev': 'قبلی', 'next': 'بعدی', 'yes': 'بله', 'no': 'خیر',
    'confirm.title': 'مطمئن هستید؟', 'lang.text': '{label} ({lang})', 'updated': 'آخرین تغییر: {by} · {at}', 'none': '—',
    'f.key': 'کلید', 'f.name': 'نام', 'f.status': 'وضعیت', 'f.price': 'قیمت', 'f.currency': 'ارز قیمت', 'f.amount': 'مبلغ', 'f.unlockLevel': 'سطح لازم', 'f.active': 'در فروشگاه دیده شود',
    'f.source': 'کارت یونیتی', 'f.version': 'نسخه', 'f.parent': 'وابسته به', 'f.requires': 'پیش‌نیاز', 'f.updated': 'آخرین تغییر', 'f.noPrice': 'فروشی نیست',
    'st.ok': 'آماده', 'st.pending': 'در انتظار', 'st.deleted': 'حذف‌شده در یونیتی', 'st.unlinked': 'بدون کارت یونیتی',
    'k.new': 'آیتم تازه', 'k.create': 'ساختن آیتم', 'k.created': 'آیتم ساخته شد', 'k.searchHint': 'جستجوی نام یا کلید',
    'k.item': 'آیتم فروشگاه', 'k.profile': 'اطلاعات بازی', 'k.sourceBox': 'منبع یونیتی', 'k.view': 'آمار نهایی', 'k.unlockPrices': 'قیمت باز کردن زودتر',
    'k.pending': 'این آیتم در انتظار است: {reason}', 'k.deleted': 'کارت این آیتم در یونیتی حذف شده است. آیتم خاموش مانده تا چیزی از دست بازیکن‌هایی که آن را دارند نرود.',
    'k.unlinked': 'این آیتم در پنل ساخته شده و کارت یونیتی ندارد. اگر کارتش بعداً از یونیتی بیاید، خودش وصل می‌شود.',
    'k.readonly': 'از یونیتی', 'k.reroute': 'به‌روزرسانی از یونیتی', 'k.empty': 'وقتی یونیتی کارت‌ها را بفرستد، اینجا پر می‌شود. می‌توانید خودتان هم آیتم بسازید.',
    'rr.title': 'به‌روزرسانی همه از یونیتی', 'rr.hint': 'کارت‌هایی که از قبل روی سرور هست دوباره خوانده می‌شوند و آیتم‌ها به‌روز می‌شوند. اول پیش‌نمایش را ببینید؛ پیش‌نمایش چیزی را عوض نمی‌کند.',
    'rr.preview': 'پیش‌نمایش', 'rr.run': 'به‌روزرسانی', 'rr.force': 'حتی آیتم‌هایی که تغییری نکرده‌اند دوباره ساخته شوند', 'rr.done': 'به‌روزرسانی انجام شد', 'rr.previewDone': 'این پیش‌نمایش است؛ چیزی ذخیره نشد.',
    'act.created': 'ساخته شد', 'act.updated': 'به‌روز شد', 'act.linked': 'وصل شد', 'act.unchanged': 'بدون تغییر', 'act.pending': 'در انتظار', 'act.deactivated': 'خاموش شد',
    'act.dependency': 'وابسته', 'act.stored': 'فقط ذخیره', 'act.skipped': 'رد شد', 'act.error': 'خطا',
    'r.sourceType': 'کارت یونیتی', 'r.match': 'شرط', 'r.kind': 'نوع دارایی', 'r.role': 'کار این کارت', 'r.priority': 'اولویت', 'r.enabled': 'وضعیت', 'r.note': 'یادداشت', 'r.origin': 'پیش‌فرض',
    'role.item': 'آیتم می‌سازد', 'role.dependent': 'به‌روز می‌کند', 'role.ignore': 'نادیده',
    'r.new': 'مسیر تازه', 'r.editTitle': 'ویرایش مسیر', 'r.matchHint': 'فقط برای برنامه‌نویس. خالی یعنی همهٔ کارت‌های این نوع.',
    'r.sourceHint': 'نام کامل کلاس در یونیتی، مثل GameData.VehicleCard', 'r.badJson': 'شرط باید JSON درست باشد.', 'r.deleteDefault': 'این مسیر پیش‌فرض بازی است؛ حذف نمی‌شود و فقط خاموش می‌شود.',
    'r.deleteConfirm': 'این مسیر حذف شود؟', 'r.yes': 'پیش‌فرض بازی', 'r.custom': 'ساخته‌شده در پنل',
    'run.source': 'از کجا', 'run.at': 'زمان', 'run.actor': 'به دست', 'run.summary': 'نتیجه', 'run.dry': 'پیش‌نمایش', 'run.push': 'ارسال از یونیتی', 'run.reroute': 'به‌روزرسانی دستی',
    'run.rows': 'ردیف‌ها', 'run.asset': 'آیتم', 'run.item': 'آیتم', 'run.action': 'نتیجه', 'run.reason': 'توضیح', 'run.changes': 'تغییر', 'run.empty': 'هر بار که یونیتی کارت بفرستد، نتیجه اینجا دیده می‌شود.',
    's.routing': 'همگام‌سازی با یونیتی', 's.enabled': 'کارت‌هایی که یونیتی می‌فرستد خودکار به آیتم تبدیل شوند', 's.onMissingRef': 'اگر کارتی ناقص رسید',
    'mr.pending': 'آیتم «در انتظار» بماند', 'mr.reject': 'کل ارسال رد شود',
    's.onDelete': 'اگر کارتی در یونیتی حذف شد', 'od.deactivate': 'آیتم از فروشگاه برداشته شود', 'od.keep': 'آیتم دست نخورد',
    's.linkWritesUnity': 'بار اول، مقدارهای یونیتی روی آیتم‌های ساخته‌شده در پنل نوشته شوند', 's.maxDepth': 'عمق جستجوی کارت‌های وابسته', 's.keepRuns': 'تعداد گزارش‌های نگه‌داشته',
    's.inventory': 'فهرست دارایی بازیکن', 's.profile': 'اطلاعات بازی همراه دارایی‌ها فرستاده شود', 'pr.ask': 'فقط وقتی بازی بخواهد', 'pr.always': 'همیشه', 'pr.never': 'هیچ‌وقت',
    's.kind': 'تنظیمات «{name}»', 's.kindEnabled': 'این نوع دارایی روشن است', 's.ownership': 'هر فیلد را کجا عوض کنیم؟', 'own.unity': 'یونیتی', 'own.console': 'پنل',
    's.hint.ownership': '«یونیتی» یعنی هر ارسال از یونیتی مقدار را عوض می‌کند. «پنل» یعنی یونیتی فقط بار اول می‌نویسد و بعد تغییرهای پنل می‌ماند.', 's.badNumber': 'عدد درست نیست: {field}',
    'fm.addRow': 'افزودن ردیف', 'fm.removeRow': 'حذف', 'fm.tagsHint': 'با ویرگول جدا کنید', 'fm.badJson': 'JSON درست نیست: {field}', 'fm.badNumber': 'عدد درست نیست: {field}',
    'code.DEFAULT_LANGUAGE_REQUIRED': 'نام را به زبان اصلی بازی هم بنویسید.', 'code.INVALID_PROFILE': 'دادهٔ پروفایل درست نیست', 'code.KIND_NOT_FOUND': 'این نوع ثبت نشده است', 'code.INVALID_ROUTE': 'مسیر درست نیست', 'code.ASSETS_UNAVAILABLE': 'هنوز کارتی از یونیتی روی سرور نیست',
    'code.ITEM_NOT_FOUND': 'آیتم پیدا نشد', 'code.INVALID_KEY': 'کلید درست نیست', 'code.KEY_IMMUTABLE': 'کلید آیتم عوض نمی‌شود', 'code.INVALID_SETTING': 'تنظیم درست نیست',
    'rr.short': 'به‌روزرسانی همه',
    'refresh': 'تازه‌سازی',
    'optional': 'اختیاری',
    'k.col.item': 'آیتم',
    'k.count': '{n} مورد',
    'k.emptyTitle': 'هنوز «{name}» ندارید',
    'k.emptyFiltered': 'جستجو یا فیلتر را عوض کنید.',
    'k.hidden': 'در فروشگاه نیست',
    'k.notForSale': 'فروشی نیست',
    'k.level': 'سطح {n}',
    'k.nameIn': 'نام ({lang})',
    'k.anyLevel': 'همه',
    'k.levelHint': 'خالی یعنی از اول باز است.',
    'k.activeHint': 'اگر خاموش باشد، بازیکن‌ها آن را در فروشگاه نمی‌بینند.',
    'k.badAmount': 'مبلغ را درست بنویسید.',
    'k.badLevel': 'سطح باید عدد باشد.',
    'k.nItems': '{n} مورد',
    'k.pendingTitle': 'هنوز در فروشگاه نیست',
    'k.pendingText': 'اطلاعات این آیتم از یونیتی کامل نیست. تا درست نشود، بازیکن‌ها آن را نمی‌بینند. علت برای برنامه‌نویس:',
    'k.sale': 'فروش',
    'k.saleHint': 'قیمت و زمان باز شدن این آیتم برای بازیکن.',
    'k.fromUnity': 'اطلاعات یونیتی',
    'k.fromUnityHint': 'این‌ها از یونیتی می‌آیند و فقط از خود یونیتی عوض می‌شوند.',
    'k.viewHint': 'سرور با قطعه‌های نصب‌شده حساب می‌کند.',
    'k.tech': 'اطلاعات فنی',
    'k.anyLevelShort': 'از اول باز', 'k.json.item': 'مورد', 'jk.maxSpeedKmh': 'بیشترین سرعت (کیلومتر بر ساعت)', 'jk.maxSpeedVisualCoefficient': 'ضریب نمایش سرعت', 'jk.runtimeSpeedMultiplier': 'ضریب سرعت', 'jk.runtimeAccelerattionMultiplier': 'ضریب شتاب', 'jk.runtimeAccelerationMultiplier': 'ضریب شتاب', 'jk.nitroMaxSpeed': 'بیشترین سرعت با نیترو', 'jk.nitroDuration': 'مدت نیترو (ثانیه)', 'jk.offroadPerformance': 'کارایی در خاکی', 'jk.maxSteerAngleDegree': 'بیشترین زاویهٔ فرمان', 'jk.steerSpeed': 'سرعت فرمان', 'jk.maxBrakeTorque': 'قدرت ترمز', 'jk.wheelWidth': 'پهنای چرخ', 'jk.engineMaxTorque': 'گشتاور موتور', 'jk.engineMaxRPM': 'بیشترین دور موتور', 'jk.gem': 'جم', 'jk.coin': 'سکه', 'jk.oil': 'روغن', 'jk.fuel': 'سوخت', 'jk.tire': 'لاستیک', 'jk.brake': 'ترمز', 'jk.repair': 'تعمیر', 'jk.carWash': 'کارواش', 'jk.garageMultiplier': 'ضریب گاراژ', 'jk.repairConfigured': 'تعمیر تنظیم شده', 'jk.seconds': 'ثانیه', 'jk.minutes': 'دقیقه', 'jk.hours': 'ساعت', 'jk.level': 'سطح', 'jk.amount': 'مقدار', 'jk.price': 'قیمت', 'jk.min': 'کمینه', 'jk.max': 'بیشینه', 'jk.value': 'مقدار', 'k.kpi.total': 'همهٔ آیتم‌ها', 'k.kpi.totalHint': 'ساخته‌شده در پنل یا یونیتی', 'k.kpi.okHint': 'بازیکن‌ها می‌بینند', 'k.kpi.pendingHint': 'اطلاعات یونیتی کامل نیست', 'k.kpi.deletedHint': 'کارتش در یونیتی حذف شده',
    'k.backTo': 'بازگشت به {name}', 'k.sections': 'بخش‌های این صفحه', 'k.inShop': 'در فروشگاه', 'k.shown': 'دیده می‌شود', 'k.notShown': 'دیده نمی‌شود', 'k.noUnity': 'کارت یونیتی ندارد',
    'k.nameHint': 'نامی که بازیکن در بازی می‌بیند.', 'k.profileHint': 'تنظیم‌هایی که از پنل عوض می‌شوند.', 'k.techHint': 'برای برنامه‌نویس؛ معمولاً لازم نیست.',
    'k.newOf': 'آیتم تازه در {name}',
    'k.newHint': 'آیتمی که اینجا می‌سازید، اگر بعداً کارتش از یونیتی بیاید، به آن وصل می‌شود.',
    'k.keyHint': 'یک نام انگلیسی کوتاه و یکتا؛ بعداً عوض نمی‌شود.',
    'k.basics': 'نام و کلید',
    'k.profileNewHint': 'اگر نمی‌دانید، خالی بگذارید؛ یونیتی پرش می‌کند.',
    'k.badKey': 'کلید فقط حروف انگلیسی، عدد، نقطه، خط تیره و زیرخط دارد.',
    'run.nothing': 'بدون تغییر',
    'rr.titleOf': 'به‌روزرسانی «{name}» از یونیتی',
    'r.emptyTitle': 'مسیری نیست',
    'r.empty': 'تا مسیری نباشد، کارت‌های یونیتی آیتم نمی‌سازند.',
    'r.every': 'همهٔ کارت‌ها',
    'r.on': 'روشن',
    'r.off': 'خاموش',
    'role.hint.item': 'از هر کارت یک آیتم',
    'role.hint.dependent': 'آیتم‌های مرتبط را تازه می‌کند',
    'role.hint.ignore': 'کاری نمی‌کند',
    'r.priorityHint': 'عدد کمتر زودتر بررسی می‌شود.',
    'r.enabledLabel': 'این مسیر روشن است',
    'r.disable': 'خاموش کردن',
    'r.modalHint': 'این بخش برای برنامه‌نویس بازی است.',
    'r.needSource': 'کارت یونیتی را بنویسید.',
    'run.emptyTitle': 'هنوز گزارشی نیست',
    'run.system': 'سیستم',
    'run.admin': 'مدیر ({name})',
    'run.unity': 'یونیتی',
    'run.title': 'گزارش همگام‌سازی',
    's.routingHint': 'وقتی یونیتی کارت‌ها را می‌فرستد چه شود.',
    's.linkHint': 'بعد از بار اول، صاحب هر فیلد پایین‌تر مشخص است.',
    's.advanced': 'تنظیمات پیشرفته',
    's.maxDepthHint': 'معمولاً ۴ کافی است.',
    's.keepRunsHint': 'گزارش‌های قدیمی‌تر پاک می‌شوند.',
    's.inventoryHint': 'وقتی بازی فهرست دارایی بازیکن را می‌گیرد.',
    'nav.itemkinds/start': 'دارایی‌ها',
    'start.title': 'این بازی هنوز نوع دارایی ندارد',
    'start.hint': 'نوع‌های دارایی (مثل ماشین یا سلاح) در کد بازی تعریف می‌شوند. وقتی برنامه‌نویس اضافه‌شان کند، هر نوع اینجا یک تب می‌شود و می‌توانید آیتم بسازید.'
  },
  en: {
    'group.itemkinds': 'Game assets',
    'nav.itemkinds/routes': 'Unity router', 'nav.itemkinds/runs': 'Routing reports', 'nav.itemkinds/settings': 'Asset settings',
    'desc.itemkinds/kind': 'Each row is one game item. Its details come from Unity; you set its price and sale here.',
    'desc.itemkinds/routes': 'Unity sends cards and this table decides where each card goes. You rarely need to change it.',
    'desc.itemkinds/runs': 'Every Unity push and every manual update is recorded here.',
    'desc.itemkinds/settings': 'How syncing with Unity behaves and the settings of each asset kind.',
    'save': 'Save', 'saved': 'Saved', 'cancel': 'Cancel', 'close': 'Close', 'delete': 'Delete', 'search': 'Search', 'all': 'All', 'add': 'Add', 'edit': 'Edit',
    'loading': 'Loading…', 'empty': 'Nothing found', 'page.first': 'First page', 'page.last': 'Last page', 'page.of': 'Page {page} of {pages}', 'pager': 'Pagination', 'range': '{from}–{to} of {total}', 'prev': 'Previous', 'next': 'Next', 'yes': 'Yes', 'no': 'No',
    'confirm.title': 'Are you sure?', 'lang.text': '{label} ({lang})', 'updated': 'Last change: {by} · {at}', 'none': '—',
    'f.key': 'Key', 'f.name': 'Name', 'f.status': 'Status', 'f.price': 'Price', 'f.currency': 'Price currency', 'f.amount': 'Amount', 'f.unlockLevel': 'Required level', 'f.active': 'Show in the shop',
    'f.source': 'Unity card', 'f.version': 'Version', 'f.parent': 'Belongs to', 'f.requires': 'Requires', 'f.updated': 'Last change', 'f.noPrice': 'Not for sale',
    'st.ok': 'Ready', 'st.pending': 'Pending', 'st.deleted': 'Deleted in Unity', 'st.unlinked': 'No Unity card',
    'k.new': 'New item', 'k.create': 'Create item', 'k.created': 'Item created', 'k.searchHint': 'Search name or key',
    'k.item': 'Shop item', 'k.profile': 'Game details', 'k.sourceBox': 'Unity source', 'k.view': 'Final stats', 'k.unlockPrices': 'Early unlock price',
    'k.pending': 'This item is pending: {reason}', 'k.deleted': 'The Unity card of this item was deleted. The item stays off so players who own it lose nothing.',
    'k.unlinked': 'This item was made in the console and has no Unity card. If its card arrives from Unity later, it links by itself.',
    'k.readonly': 'from Unity', 'k.reroute': 'Update from Unity', 'k.empty': 'This fills up when Unity sends the cards. You can also create items yourself.',
    'rr.title': 'Update everything from Unity', 'rr.hint': 'Cards already on the server are read again and the items are updated. Check the preview first; the preview changes nothing.',
    'rr.preview': 'Preview', 'rr.run': 'Update', 'rr.force': 'Rebuild items that did not change too', 'rr.done': 'Update done', 'rr.previewDone': 'This is a preview; nothing was saved.',
    'act.created': 'Created', 'act.updated': 'Updated', 'act.linked': 'Linked', 'act.unchanged': 'Unchanged', 'act.pending': 'Pending', 'act.deactivated': 'Switched off',
    'act.dependency': 'Dependent', 'act.stored': 'Stored only', 'act.skipped': 'Skipped', 'act.error': 'Error',
    'r.sourceType': 'Unity card', 'r.match': 'Condition', 'r.kind': 'Asset kind', 'r.role': 'What it does', 'r.priority': 'Priority', 'r.enabled': 'Status', 'r.note': 'Note', 'r.origin': 'Default',
    'role.item': 'Makes an item', 'role.dependent': 'Refreshes', 'role.ignore': 'Ignored',
    'r.new': 'New route', 'r.editTitle': 'Edit route', 'r.matchHint': 'For developers. Empty means every card of this class.',
    'r.sourceHint': 'Full Unity class name, like GameData.VehicleCard', 'r.badJson': 'The condition must be valid JSON.', 'r.deleteDefault': 'This is a default route of the game; it is switched off, not deleted.',
    'r.deleteConfirm': 'Delete this route?', 'r.yes': 'Game default', 'r.custom': 'Made in the console',
    'run.source': 'From', 'run.at': 'Time', 'run.actor': 'By', 'run.summary': 'Result', 'run.dry': 'Preview', 'run.push': 'Unity push', 'run.reroute': 'Manual update',
    'run.rows': 'Rows', 'run.asset': 'Item', 'run.item': 'Item', 'run.action': 'Result', 'run.reason': 'Detail', 'run.changes': 'Changes', 'run.empty': 'Each Unity push shows up here.',
    's.routing': 'Sync with Unity', 's.enabled': 'Turn the cards Unity sends into items automatically', 's.onMissingRef': 'If a card arrives incomplete',
    'mr.pending': 'Keep the item pending', 'mr.reject': 'Reject the whole push',
    's.onDelete': 'If a card is deleted in Unity', 'od.deactivate': 'Take the item out of the shop', 'od.keep': 'Leave the item as is',
    's.linkWritesUnity': 'The first time, write Unity values on items made in the console', 's.maxDepth': 'How deep to look for related cards', 's.keepRuns': 'Reports to keep',
    's.inventory': 'Player inventory', 's.profile': 'Send game details with the inventory', 'pr.ask': 'Only when the game asks', 'pr.always': 'Always', 'pr.never': 'Never',
    's.kind': '"{name}" settings', 's.kindEnabled': 'This asset kind is on', 's.ownership': 'Where is each field changed?', 'own.unity': 'Unity', 'own.console': 'Console',
    's.hint.ownership': '"Unity" means every Unity push changes the value. "Console" means Unity writes it only the first time and console edits stay.', 's.badNumber': 'Not a valid number: {field}',
    'fm.addRow': 'Add row', 'fm.removeRow': 'Remove', 'fm.tagsHint': 'Separate with commas', 'fm.badJson': 'Invalid JSON: {field}', 'fm.badNumber': 'Not a valid number: {field}',
    'code.DEFAULT_LANGUAGE_REQUIRED': 'Also write the name in the game\'s main language.', 'code.INVALID_PROFILE': 'The profile data is not valid', 'code.KIND_NOT_FOUND': 'This kind is not registered', 'code.INVALID_ROUTE': 'The route is not valid', 'code.ASSETS_UNAVAILABLE': 'No Unity cards are on the server yet',
    'code.ITEM_NOT_FOUND': 'Item not found', 'code.INVALID_KEY': 'Invalid key', 'code.KEY_IMMUTABLE': 'An item key cannot change', 'code.INVALID_SETTING': 'Invalid setting',
    'rr.short': 'Update all',
    'refresh': 'Refresh',
    'optional': 'Optional',
    'k.col.item': 'Item',
    'k.count': '{n} items',
    'k.emptyTitle': 'No "{name}" yet',
    'k.emptyFiltered': 'Change the search or filter.',
    'k.hidden': 'Not in the shop',
    'k.notForSale': 'Not for sale',
    'k.level': 'Level {n}',
    'k.nameIn': 'Name ({lang})',
    'k.anyLevel': 'Any',
    'k.levelHint': 'Empty means open from the start.',
    'k.activeHint': 'When off, players do not see it in the shop.',
    'k.badAmount': 'Enter a valid amount.',
    'k.badLevel': 'The level must be a number.',
    'k.nItems': '{n} items',
    'k.pendingTitle': 'Not in the shop yet',
    'k.pendingText': 'The Unity details of this item are not complete. Players will not see it until it is fixed. Reason for the developer:',
    'k.sale': 'Sale',
    'k.saleHint': 'Price and when this item opens for the player.',
    'k.fromUnity': 'Unity details',
    'k.fromUnityHint': 'These come from Unity and change only in Unity.',
    'k.viewHint': 'Worked out by the server with the fitted parts.',
    'k.tech': 'Technical details',
    'k.anyLevelShort': 'Open from start', 'k.json.item': 'Item', 'jk.maxSpeedKmh': 'Top speed (km/h)', 'jk.maxSpeedVisualCoefficient': 'Speed display factor', 'jk.runtimeSpeedMultiplier': 'Speed factor', 'jk.runtimeAccelerattionMultiplier': 'Acceleration factor', 'jk.runtimeAccelerationMultiplier': 'Acceleration factor', 'jk.nitroMaxSpeed': 'Nitro top speed', 'jk.nitroDuration': 'Nitro time (s)', 'jk.offroadPerformance': 'Off-road performance', 'jk.maxSteerAngleDegree': 'Max steering angle', 'jk.steerSpeed': 'Steering speed', 'jk.maxBrakeTorque': 'Brake power', 'jk.wheelWidth': 'Wheel width', 'jk.engineMaxTorque': 'Engine torque', 'jk.engineMaxRPM': 'Max engine RPM', 'jk.gem': 'Gem', 'jk.coin': 'Coin', 'jk.oil': 'Oil', 'jk.fuel': 'Fuel', 'jk.tire': 'Tires', 'jk.brake': 'Brakes', 'jk.repair': 'Repair', 'jk.carWash': 'Car wash', 'jk.garageMultiplier': 'Garage multiplier', 'jk.repairConfigured': 'Repair set up', 'jk.seconds': 'Seconds', 'jk.minutes': 'Minutes', 'jk.hours': 'Hours', 'jk.level': 'Level', 'jk.amount': 'Amount', 'jk.price': 'Price', 'jk.min': 'Minimum', 'jk.max': 'Maximum', 'jk.value': 'Value', 'k.kpi.total': 'All items', 'k.kpi.totalHint': 'Made in the console or Unity', 'k.kpi.okHint': 'Players see them', 'k.kpi.pendingHint': 'Unity details are incomplete', 'k.kpi.deletedHint': 'Card deleted in Unity',
    'k.backTo': 'Back to {name}', 'k.sections': 'Sections on this page', 'k.inShop': 'In the shop', 'k.shown': 'Shown', 'k.notShown': 'Hidden', 'k.noUnity': 'No Unity card',
    'k.nameHint': 'The name players see in the game.', 'k.profileHint': 'Settings you can change from the console.', 'k.techHint': 'For developers; usually not needed.',
    'k.newOf': 'New item in {name}',
    'k.newHint': 'If its card comes from Unity later, it links to the item you make here.',
    'k.keyHint': 'A short unique English name; it cannot change later.',
    'k.basics': 'Name and key',
    'k.profileNewHint': 'Leave empty if unsure; Unity fills it in.',
    'k.badKey': 'A key has only English letters, digits, dots, dashes and underscores.',
    'run.nothing': 'No changes',
    'rr.titleOf': 'Update "{name}" from Unity',
    'r.emptyTitle': 'No routes',
    'r.empty': 'Without a route, Unity cards make no items.',
    'r.every': 'Every card',
    'r.on': 'On',
    'r.off': 'Off',
    'role.hint.item': 'one item per card',
    'role.hint.dependent': 'refreshes related items',
    'role.hint.ignore': 'does nothing',
    'r.priorityHint': 'Lower numbers are checked first.',
    'r.enabledLabel': 'This route is on',
    'r.disable': 'Switch off',
    'r.modalHint': 'This part is for the game developer.',
    'r.needSource': 'Enter the Unity card.',
    'run.emptyTitle': 'No reports yet',
    'run.system': 'System',
    'run.admin': 'Admin ({name})',
    'run.unity': 'Unity',
    'run.title': 'Sync report',
    's.routingHint': 'What happens when Unity sends cards.',
    's.linkHint': 'After the first time, the owner of each field is set below.',
    's.advanced': 'Advanced settings',
    's.maxDepthHint': 'Usually 4 is enough.',
    's.keepRunsHint': 'Older reports are removed.',
    's.inventoryHint': 'When the game asks for the player inventory.',
    'nav.itemkinds/start': 'Assets',
    'start.title': 'This game has no asset kinds yet',
    'start.hint': 'Asset kinds (like cars or weapons) are defined in the game code. Once a developer adds them, each kind becomes a tab here and you can create items.'
  }
};

function ikLang() {
  var nc = window.NakamaConsole;
  var l = nc && nc.lang ? nc.lang() : (document.documentElement.getAttribute('lang') || 'fa');
  return /^en/i.test(l) ? 'en' : 'fa';
}

function has(key) {
  return (IK_TEXT[ikLang()] || IK_TEXT.fa)[key] != null;
}

function t(key, vars) {
  var dict = IK_TEXT[ikLang()] || IK_TEXT.fa;
  var s = dict[key] != null ? dict[key] : (IK_TEXT.en[key] != null ? IK_TEXT.en[key] : key);
  if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? digits(String(vars[k])) : m; });
  return s;
}

function digits(s) {
  if (ikLang() !== 'fa') return s;
  return String(s).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }).replace(/,/g, '٬');
}

function fmtNum(n) {
  if (n == null || n === '') return '';
  var s = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return digits(s);
}

function fmtDate(v) {
  if (!v) return '';
  if (window.NakamaDate) return window.NakamaDate.format(v);
  var d = new Date(v);
  if (isNaN(d)) return '';
  try {
    return d.toLocaleString(ikLang() === 'fa' ? 'fa-IR' : 'en-GB', { calendar: ikLang() === 'fa' ? 'persian' : 'gregory', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return d.toISOString();
  }
}

var IK_API = '/v2/console/base';
var IK_INPUT = 'appearance-none block w-full placeholder-secondary-400 dark:placeholder-secondary-500 border-secondary-300 dark:border-secondary-700 border shadow-sm rounded-md bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 px-3 py-2 text-sm';
var IK_BTN = 'ik-btn inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap rounded-md border text-sm py-1.5 px-3';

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

function IkError(status, code, message, field, meta) {
  this.meta = meta || null;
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
  return fetch((path.indexOf('/v2/') === 0 ? '' : IK_API) + path, init).then(function (res) {
    if (res.status === 401 && !/^#\/login/.test(location.hash)) location.hash = '#/login';
    return res.text().then(function (text) {
      var data = null;
      if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
      if (!res.ok) throw new IkError(res.status, data && typeof data.error === 'string' ? data.error : 'HTTP_' + res.status, data && data.message || '', data && data.field || '', data && data.meta);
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
  var b = h('button', { type: opts.type || 'button', class: IK_BTN + ' ik-btn--' + (opts.variant || 'ghost') + (opts.class ? ' ' + opts.class : ''), disabled: !!opts.disabled, title: opts.title, 'aria-label': opts.title, onclick: opts.onclick },
    h('span', { text: opts.label }));
  if (opts.data) Object.keys(opts.data).forEach(function (k) { b.setAttribute('data-' + k, opts.data[k]); });
  return b;
}

function busy(btn, on) {
  btn.disabled = !!on;
  btn.classList.toggle('opacity-60', !!on);
}

function notice(kind, text) {
  var color = kind === 'error' ? 'error' : kind === 'success' ? 'success' : kind === 'warning' ? 'warning' : 'secondary';
  return h('div', { class: 'eco-notice eco-notice--' + color + ' flex items-center gap-2 rounded-md px-3 py-2 text-sm', role: kind === 'error' ? 'alert' : 'status' }, h('span', { class: 'flex-1', text: text }));
}

function tag(text, color) {
  return h('span', { class: 'eco-tag eco-tag--' + (color || 'secondary') + ' inline-flex leading-tight px-2 py-0.5 text-xs rounded-md whitespace-nowrap', text: text });
}

function mono(text) {
  return h('span', { class: 'font-mono text-xs', dir: 'ltr', text: text == null ? '' : String(text) });
}

var ikToastBox = null;
function toast(kind, text) {
  if (!ikToastBox || !ikToastBox.isConnected) {
    ikToastBox = h('div', { class: 'eco-toasts', 'data-l10n-skip': '', 'data-ik': 'toasts' });
    document.body.appendChild(ikToastBox);
  }
  var el = notice(kind, text);
  el.classList.add('shadow-lg');
  ikToastBox.appendChild(el);
  setTimeout(function () { el.remove(); }, kind === 'error' ? 6000 : 3000);
}

function errorText(err) {
  if (!err) return '';
  var code = err.code || '';
  return (err.message && err.message !== code ? err.message + ' ' : '') + (code ? '(' + code + ')' : '');
}

function card(children, cls) {
  return h('div', { class: 'bg-white dark:bg-secondary-800 rounded-md shadow' + (cls ? ' ' + cls : '') }, children);
}

function field(label, control, hint, extra) {
  var err = h('p', { class: 'ik-field-error eco-tf-err text-xs text-error-600 dark:text-error-400', hidden: true });
  var wrap = h('label', { class: 'ik-field eco-tbf block mb-4' + (extra ? ' ' + extra : '') },
    label ? h('span', { class: 'block font-medium text-sm text-secondary-800 dark:text-secondary-200 eco-tf-label', text: label }) : null,
    control,
    hint ? h('span', { class: 'block text-xs text-secondary-500 dark:text-secondary-400 eco-tf-hint', text: hint }) : null,
    err);
  wrap.setError = function (msg) { err.textContent = msg || ''; err.hidden = !msg; };
  if (label && control && control.tagName === 'INPUT' && control.getAttribute('placeholder') === label) wrap.classList.add('eco-tbf-q');
  return wrap;
}

function input(value, opts) {
  opts = opts || {};
  var el = h(opts.multiline ? 'textarea' : 'input', { class: IK_INPUT + (opts.mono ? ' font-mono' : ''), type: opts.multiline ? null : (opts.type || 'text'), dir: opts.ltr ? 'ltr' : 'auto', rows: opts.multiline ? (opts.rows || 3) : null, placeholder: opts.placeholder, name: opts.name, autocomplete: 'off', 'aria-label': opts.label });
  el.value = value == null ? '' : value;
  return el;
}

function select(value, options, opts) {
  opts = opts || {};
  var el = h('select', { class: IK_INPUT + ' eco-select', name: opts.name, 'aria-label': opts.label });
  options.forEach(function (o) {
    var opt = h('option', { value: o.value, text: o.label });
    if (String(o.value) === String(value == null ? '' : value)) opt.selected = true;
    el.appendChild(opt);
  });
  return el;
}

function check(checked, label, name) {
  var box = h('input', { type: 'checkbox', class: 'ik-check', name: name, checked: !!checked });
  var wrap = h('label', { class: 'ik-checkline flex items-start gap-2 mb-3 cursor-pointer text-sm text-secondary-800 dark:text-secondary-200' }, box, h('span', { text: label }));
  wrap.input = box;
  return wrap;
}

function numberValue(el) {
  var raw = String(el.value || '').replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).trim();
  if (raw === '') return null;
  var n = Number(raw);
  return isFinite(n) ? Math.round(n) : NaN;
}

var ikPanel = null;
function closePanel() {
  if (ikPanel) { ikPanel.remove(); ikPanel = null; document.removeEventListener('keydown', panelKey); }
}

function panelKey(e) { if (e.key === 'Escape') closePanel(); }

function sidePanel(title, body, footer, name) {
  closePanel();
  var holder = h('div', { class: 'ik-panel-holder' });
  var panel = h('div', { class: 'ik-panel bg-white dark:bg-secondary-900 shadow-lg', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-ik-panel': name || '' },
    h('div', { class: 'ik-panel-head flex items-center justify-between border-b px-6 py-3' },
      h('h2', { class: 'text-lg font-semibold truncate', text: title }),
      button({ label: '×', title: t('close'), onclick: closePanel, class: 'ik-close' })),
    h('div', { class: 'ik-panel-body p-6' }, body),
    footer ? h('div', { class: 'ik-panel-foot flex gap-2 justify-end bg-secondary-50 dark:bg-secondary-800 p-4' }, footer) : null);
  holder.appendChild(panel);
  holder.addEventListener('mousedown', function (e) { if (e.target === holder) closePanel(); });
  ikPanel = h('div', { 'data-ik': 'panel', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' }, h('div', { class: 'ik-shade' }), holder);
  document.body.appendChild(ikPanel);
  document.addEventListener('keydown', panelKey);
  return panel;
}

function confirmBox(text, okLabel) {
  return new Promise(function (resolve) {
    var root;
    function done(v) { root.remove(); resolve(v); }
    root = h('div', { 'data-ik': 'confirm', 'data-l10n-skip': '', class: 'ik-confirm', dir: document.documentElement.getAttribute('dir') || 'ltr' },
      h('div', { class: 'ik-confirm-box bg-white dark:bg-secondary-800 rounded-md shadow-lg p-5', role: 'alertdialog', 'aria-modal': 'true' },
        h('h3', { class: 'font-semibold mb-2', text: t('confirm.title') }),
        h('p', { class: 'text-sm mb-4', text: text }),
        h('div', { class: 'flex gap-2 justify-end' },
          button({ label: t('cancel'), onclick: function () { done(false); } }),
          button({ label: okLabel || t('yes'), variant: 'danger', data: { 'ik-confirm': 'ok' }, onclick: function () { done(true); } }))));
    document.body.appendChild(root);
  });
}

function pageFrame(page, desc, actions) {
  var content = h('div', { class: 'flex flex-col gap-4' });
  var el = h('div', { class: 'ik-page flex flex-col flex-1 px-4 md:px-6 pb-6 max-w-[1600px] w-full mx-auto', 'data-ik-page': page },
    h('div', { class: 'flex flex-col sm:flex-row gap-3 justify-between items-start mb-4' },
      h('div', {},
        h('h1', { class: 'text-xl font-semibold', text: t('nav.' + page) }),
        h('p', { class: 'text-sm text-secondary-500 dark:text-secondary-400 mt-1 max-w-3xl', text: desc })),
      h('div', { class: 'flex flex-wrap gap-2' }, actions || null)),
    content);
  return { el: el, content: content };
}

function table(columns, rows, onrow) {
  var thead = h('thead', {}, h('tr', {}, columns.map(function (c) { return h('th', { class: 'p-2.5 text-start text-sm font-medium', text: c.label }); })));
  var tbody = h('tbody', {});
  rows.forEach(function (row) {
    var tr = h('tr', { class: 'border-b border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700' + (onrow ? ' cursor-pointer' : ''), 'data-ik-row': row.id || '' });
    if (onrow) {
      tr.tabIndex = 0;
      tr.addEventListener('click', function (e) { if (!e.target.closest('a,button,input,select,label')) onrow(row.item); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') onrow(row.item); });
    }
    row.cells.forEach(function (cell, i) { tr.appendChild(h('td', { class: 'px-3 py-2 align-middle text-sm', 'data-label': columns[i].label }, cell)); });
    tbody.appendChild(tr);
  });
  return h('div', { class: 'bg-white dark:bg-secondary-800 shadow rounded-md overflow-x-auto' }, h('table', { class: 'w-full eco-table ik-table' }, thead, tbody));
}

function pager(state, onpage) {
  var total = state.total || 0;
  var nav = h('nav', { class: 'eco-pager', 'aria-label': t('pager') });
  if (!total) { nav.hidden = true; return nav; }
  var from = (state.page - 1) * state.limit + 1;
  var to = Math.min(total, state.page * state.limit);
  var last = Math.max(1, Math.ceil(total / state.limit));
  function btn(name, path, label, disabled, go) {
    var b = h('button', { type: 'button', class: 'eco-pager-btn', title: label, 'aria-label': label, disabled: !!disabled, onclick: go, 'data-page': name });
    b.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4" aria-hidden="true" data-l10n-icon="mirror">' + path + '</svg>';
    return b;
  }
  nav.appendChild(h('span', { class: 'eco-pager-range tabular-nums', 'data-ik-range': '', text: t('range', { from: from, to: to, total: total }) }));
  if (last > 1) {
    nav.appendChild(h('div', { class: 'eco-pager-nav' },
      btn('first', '<path d="M7 6v12M17 18l-6-6 6-6"/>', t('page.first'), state.page <= 1, function () { onpage(1); }),
      btn('prev', '<path d="M15 18l-6-6 6-6"/>', t('prev'), state.page <= 1, function () { onpage(state.page - 1); }),
      h('span', { class: 'eco-pager-page tabular-nums', 'aria-current': 'page', text: t('page.of', { page: state.page, pages: last }) }),
      btn('next', '<path d="M9 18l6-6-6-6"/>', t('next'), state.page >= last, function () { onpage(state.page + 1); }),
      btn('last', '<path d="M17 6v12M7 18l6-6-6-6"/>', t('page.last'), state.page >= last, function () { onpage(last); })));
  }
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

var ikLanguages = null;
function loadLanguages() {
  if (ikLanguages) return Promise.resolve(ikLanguages);
  var headers = { Accept: 'application/json' };
  var tk = token();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  return fetch('/v2/console/base/languages', { headers: headers, credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var list = d && d.items ? d.items.filter(function (l) { return l.isActive; }).map(function (l) { return { code: l.code, name: l.nativeName || l.code, isDefault: !!l.isDefault, direction: l.direction }; }) : [];
    if (!list.length) list = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    list.sort(function (a, b) { return (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0); });
    ikLanguages = list;
    return list;
  }, function () {
    ikLanguages = [{ code: 'fa', name: 'فارسی', isDefault: true, direction: 'rtl' }, { code: 'en', name: 'English', direction: 'ltr' }];
    return ikLanguages;
  });
}

function translated(label, name, value, opts) {
  opts = opts || {};
  var inputs = {};
  var box = h('div', { class: 'grid sm:grid-cols-2 gap-x-4', 'data-ik-text': name });
  (ikLanguages || []).forEach(function (l) {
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
  var l = ikLang();
  return m[l] || m.fa || m.en || Object.keys(m).map(function (k) { return m[k]; }).filter(Boolean)[0] || fallback || '';
}

function fieldError(msgBox, err) {
  clear(msgBox).appendChild(notice('error', ikErrText(err)));
}

function options(list, value) {
  return list.map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
}

function dateInput(value, name, type) {
  var el = h('input', { type: type || 'date', class: IK_INPUT, name: name, dir: 'ltr', 'aria-label': name });
  el.value = value || '';
  return el;
}

function isoDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function ikErrText(err) {
  if (err && err.code && has('code.' + err.code)) return t('code.' + err.code, err.meta || null) + (err.field ? ' · ' + err.field : '');
  return errorText(err) + (err && err.field ? ' · ' + err.field : '');
}

function section(title, children, name) {
  return card(h('div', { class: 'p-4', 'data-ik-section': name || '' },
    h('h2', { class: 'font-semibold mb-3', text: title }), children));
}

function settingsPage(root, page, base, build) {
  var frame = pageFrame(page, t('desc.' + page));
  clear(root).appendChild(frame.el);
  frame.content.appendChild(h('p', { class: 'text-sm text-secondary-500', text: t('loading') }));
  Promise.all([loadSettings(base), loadLanguages()]).then(function (res) {
    var d = res[0];
    var cur = JSON.parse(JSON.stringify(d.settings));
    var form = build(cur, d.defaults, d);
    var msg = h('div', { 'data-ik-msg': '' });
    var meta = h('p', { class: 'text-xs text-secondary-500', 'data-ik-updated': '' });
    var paintMeta = function (x) { meta.textContent = x.updatedBy ? t('updated', { by: x.updatedBy, at: fmtDate(x.updatedAt) }) : ''; };
    paintMeta(d);
    var save = button({ label: t('save'), variant: 'primary', data: { 'ik-save': page }, onclick: function () {
      busy(save, true);
      clear(msg);
      var bad = form.read(cur);
      if (bad) { busy(save, false); msg.appendChild(notice('error', bad)); return; }
      api('PUT', base + '/settings', cur).then(function (out) {
        busy(save, false);
        cur = JSON.parse(JSON.stringify(out.settings));
        paintMeta(out);
        toast('success', t('saved'));
        if (form.after) form.after(out);
      }, function (err) {
        busy(save, false);
        msg.appendChild(notice('error', ikErrText(err)));
      });
    } });
    clear(frame.content);
    form.el.forEach(function (el) { frame.content.appendChild(el); });
    frame.content.appendChild(h('div', { class: 'ik-savebar flex flex-wrap items-center justify-between gap-3' }, meta, h('div', { class: 'flex-1' }, msg), save));
  }, function (err) {
    clear(frame.content).appendChild(notice('error', ikErrText(err)));
  });
}

function numInput(value, name, label) {
  var el = input(value == null ? '' : digits(String(value)), { ltr: true, name: name, label: label });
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
  return h('a', { href: '#/players/' + id, class: 'eco-link', 'data-ik-player-link': id, dir: 'auto', text: name || id.slice(0, 8) });
}

var IK_BASE = '/itemkinds';
var ikKindCache = null;
var ikKindAt = 0;
var ikKindLoading = null;
var ikCurrencies = null;
var ikNames = {};

function K() {
  return window.NakamaKit;
}

function ikLoadKinds(force) {
  if (!force && ikKindCache && Date.now() - ikKindAt < 30000) return Promise.resolve(ikKindCache);
  if (ikKindLoading) return ikKindLoading;
  ikKindLoading = api('GET', IK_BASE + '/kinds').then(function (d) {
    ikKindLoading = null;
    ikKindCache = d.kinds || [];
    ikKindAt = Date.now();
    return ikKindCache;
  }, function (err) {
    ikKindLoading = null;
    throw err;
  });
  return ikKindLoading;
}

function ikKind(key) {
  return (ikKindCache || []).filter(function (k) { return k.key === key; })[0] || null;
}

function loadCurrencies() {
  if (ikCurrencies) return Promise.resolve(ikCurrencies);
  return api('GET', '/v2/console/economy/currencies?limit=200').then(function (d) {
    ikCurrencies = (d && (d.items || d.currencies) || []).map(function (c) { return { key: c.key, name: textOf(c.name, c.key) }; });
    return ikCurrencies;
  }, function () { ikCurrencies = []; return ikCurrencies; });
}

function ikCurName(key) {
  var c = (ikCurrencies || []).filter(function (x) { return x.key === key; })[0];
  return c ? c.name : key;
}

function ikParentNames() {
  var kinds = (ikKindCache || []).filter(function (k) { return k.enabled !== false; });
  return Promise.all(kinds.map(function (k) {
    if (ikNames['@' + k.key]) return null;
    return api('GET', IK_BASE + '/kinds/' + k.key + '/items' + qs({ limit: 200 })).then(function (d) {
      ikNames['@' + k.key] = true;
      (d.items || []).forEach(function (it) { ikNames[it.key] = textOf(it.name, it.key); });
    }, function () { return null; });
  }));
}

function ikNameOf(key) {
  return key && ikNames[key] ? ikNames[key] : '';
}

function ikPrice(p) {
  if (!p || !p.currencyKey) return null;
  return K().fmtNum(p.amount) + ' ' + ikCurName(p.currencyKey);
}

function ikStatusTag(st) {
  var tone = st === 'ok' ? 'ok' : st === 'pending' ? 'warn' : st === 'deleted' ? 'bad' : 'mute';
  return K().tag(t('st.' + st), tone, true);
}

function ikCell(main, sub, cls) {
  var k = K();
  return h('div', { class: 'ik-cell' + (cls ? ' ' + cls : '') }, typeof main === 'string' ? k.label(main, 'ik-cell-main') : main, sub ? (typeof sub === 'string' ? h('span', { class: 'ik-cell-sub', dir: 'auto', text: sub }) : sub) : null);
}

function ikColumnValue(kind, c, it) {
  var v = valueAt(it, c.path);
  var f = (kind.fields || []).filter(function (x) { return 'data.' + x.key === c.path; })[0];
  if (v == null || v === '') return null;
  if (Array.isArray(v)) return K().digits(String(v.length));
  if (typeof v === 'number') return K().fmtNum(v);
  if (typeof v === 'boolean') return v ? t('yes') : t('no');
  if (typeof v === 'object') return textOf(v, '');
  var name = ikNameOf(String(v));
  if (name) return name;
  return f && f.type === 'select' ? String(v) : String(v);
}

function ikSkeletonRows(n, cols) {
  var k = K();
  var rows = [];
  for (var i = 0; i < n; i++) {
    var r = {};
    cols.forEach(function (c, j) { r[c.key] = j === 0 ? h('div', { class: 'ik-cell' }, k.skeleton('140px', '12px'), k.skeleton('80px', '10px')) : k.skeleton(j === 1 ? '64px' : '48px', '12px'); });
    rows.push(r);
  }
  return rows;
}

function ikKindIcon(kind) {
  var name = kind && kind.icon;
  return name && window.NakamaKit && ikIconOk(name) ? name : 'box';
}

function ikIconOk(name) {
  var el = K().icon(name);
  return !!(el && el.querySelector('svg, path'));
}

function ikItemHref(kind, id) {
  return '#/itemkinds/kind/' + encodeURIComponent(kind.key) + '/' + encodeURIComponent(id);
}

function ikCardRow(label, value) {
  return h('div', { class: 'ik-card-row' }, h('dt', { text: label }), h('dd', {}, value));
}

function ikItemCard(kind, it, icon) {
  var k = K();
  var price = ikPrice(it.price);
  var rows = h('dl', { class: 'ik-card-rows' });
  (kind.columns || []).slice(0, 3).forEach(function (c) {
    var v = ikColumnValue(kind, c, it);
    rows.appendChild(ikCardRow(textOf(c.label, c.key), v == null ? h('span', { class: 'ik-muted', text: '—' }) : k.label(v)));
  });
  var tags = h('div', { class: 'ik-tags' }, ikStatusTag(it.status), it.isActive ? null : k.tag(t('k.hidden'), 'mute'));
  var a = h('a', { class: 'ik-card', href: ikItemHref(kind, it.id), 'data-ik-row': it.key },
    h('div', { class: 'ik-card-art' }, k.icon(icon)),
    h('div', { class: 'ik-card-body' },
      h('div', { class: 'ik-card-head' }, h('span', { class: 'ik-card-name', dir: 'auto', text: textOf(it.name, it.key) }), h('span', { class: 'ik-card-key k-mono', dir: 'ltr', text: it.key })),
      tags,
      rows.childNodes.length ? rows : null),
    h('div', { class: 'ik-card-foot' },
      h('span', { class: price ? 'ik-card-price' : 'ik-card-price ik-muted', text: price || t('k.notForSale') }),
      h('span', { class: 'ik-muted', text: it.unlockLevel ? t('k.level', { n: k.fmtNum(it.unlockLevel) }) : t('k.anyLevelShort') })));
  if (it.status === 'pending' && it.reason) a.setAttribute('title', it.reason);
  return a;
}

function ikCardSkeleton(n) {
  var k = K();
  var out = [];
  for (var i = 0; i < n; i++) {
    out.push(h('div', { class: 'ik-card ik-card--skel', 'aria-hidden': 'true' },
      h('div', { class: 'ik-card-art' }, k.skeleton('48px', '32px')),
      h('div', { class: 'ik-card-body' }, k.skeleton('60%', '14px'), k.skeleton('40%', '10px'), k.skeleton('56px', '20px'), k.skeleton('100%', '10px'), k.skeleton('100%', '10px')),
      h('div', { class: 'ik-card-foot' }, k.skeleton('72px', '12px'), k.skeleton('48px', '12px'))));
  }
  return out;
}

function ikKpis(kind) {
  var k = K();
  var c = kind.counts || {};
  var total = (c.ok || 0) + (c.pending || 0) + (c.deleted || 0) + (c.unlinked || 0);
  var box = h('div', { class: 'ik-kpis' },
    k.kpi({ label: t('k.kpi.total'), value: k.fmtNum(total), hint: t('k.kpi.totalHint') }),
    k.kpi({ label: t('st.ok'), value: k.fmtNum(c.ok || 0), hint: t('k.kpi.okHint') }),
    k.kpi({ label: t('st.pending'), value: k.fmtNum(c.pending || 0), hint: t('k.kpi.pendingHint') }),
    k.kpi({ label: t('st.deleted'), value: k.fmtNum(c.deleted || 0), hint: t('k.kpi.deletedHint') }));
  box.setAttribute('data-ik-counts', kind.key);
  return box;
}

function kindPage(root) {
  var k = K();
  var key = decodeURIComponent(location.hash.split('?')[0].split('/')[3] || '');
  var kind = ikKind(key);
  if (!kind) { clear(root).appendChild(h('div', { class: 'px-6' }, k.notice({ tone: 'bad', text: t('code.KIND_NOT_FOUND') }))); return; }
  var q = hashQuery();
  var state = { q: q.q || '', status: q.status || '', parent: q.parent || '', page: 1, limit: 24, total: 0 };
  var kindName = textOf(kind.label, kind.key);
  var icon = ikKindIcon(kind);
  var actions = [
    k.button({ variant: 'secondary', icon: 'refresh', label: t('k.reroute'), onclick: function () { reroutePanel(kind.key, function () { ikLoadKinds(true).then(function () { ikMounted = null; ikSchedule(); }); }); } }),
    k.button({ variant: 'primary', icon: 'plus', label: t('k.new'), onclick: function () { location.hash = ikItemHref(kind, 'new'); } })
  ];
  actions[0].setAttribute('data-ik-reroute', kind.key);
  actions[1].setAttribute('data-ik-new', kind.key);
  var frame = pageFrame('itemkinds/kind', t('desc.itemkinds/kind', { name: kindName }), actions);
  frame.el.querySelector('h1').textContent = kindName;
  clear(root).appendChild(frame.el);
  frame.content.appendChild(ikKpis(kind));
  var counts = kind.counts || {};
  var total = (counts.ok || 0) + (counts.pending || 0) + (counts.deleted || 0) + (counts.unlinked || 0);
  var segOpts = [{ value: '', label: t('all') + ' ' + k.fmtNum(total) }];
  ['ok', 'pending', 'deleted', 'unlinked'].forEach(function (st) { if (st === 'ok' || counts[st]) segOpts.push({ value: st, label: t('st.' + st) + ' ' + k.fmtNum(counts[st] || 0) }); });
  var seg = k.seg(segOpts, state.status, function (v) { state.status = v; state.page = 1; paint(); }, t('f.status'));
  var timer = null;
  var search = k.search({ value: state.q, placeholder: t('k.searchHint'), oninput: function () { clearTimeout(timer); timer = setTimeout(function () { state.q = search.input.value.trim(); state.page = 1; paint(); }, 300); } });
  search.input.setAttribute('name', 'q');
  var countEl = k.label('', 'ik-count');
  var bar = h('div', { class: 'ik-cards-bar' }, search, seg, h('span', { class: 'ik-cards-bar-end' }, countEl));
  var list = h('div', { class: 'ik-cards', 'data-ik-list': kind.key });
  var foot = h('div', { class: 'ik-foot' });
  frame.content.appendChild(bar);
  frame.content.appendChild(list);
  frame.content.appendChild(foot);
  function paint() {
    clear(list);
    list.classList.remove('ik-cards--empty');
    ikCardSkeleton(8).forEach(function (c) { list.appendChild(c); });
    clear(foot);
    Promise.all([api('GET', IK_BASE + '/kinds/' + kind.key + '/items' + qs({ q: state.q, status: state.status, parent: state.parent, page: state.page, limit: state.limit })), loadCurrencies(), ikParentNames()]).then(function (res) {
      var d = res[0];
      state.total = d.total || 0;
      countEl.textContent = t('k.count', { n: k.fmtNum(state.total) });
      clear(list);
      if (!d.items.length) {
        var filtered = state.q || state.status;
        list.classList.add('ik-cards--empty');
        list.appendChild(k.card({ body: k.empty({ icon: filtered ? 'search' : icon, title: filtered ? t('empty') : t('k.emptyTitle', { name: kindName }), hint: filtered ? t('k.emptyFiltered') : t('k.empty'), action: filtered ? null : k.button({ variant: 'primary', icon: 'plus', label: t('k.new'), onclick: function () { location.hash = ikItemHref(kind, 'new'); } }) }) }));
        return;
      }
      d.items.forEach(function (it) { list.appendChild(ikItemCard(kind, it, icon)); });
      var pages = Math.max(1, Math.ceil(state.total / state.limit));
      if (pages > 1) {
        var from = (state.page - 1) * state.limit + 1;
        foot.appendChild(k.pager({ label: t('pager'), range: t('range', { from: k.fmtNum(from), to: k.fmtNum(Math.min(state.total, state.page * state.limit)), total: k.fmtNum(state.total) }), page: state.page, pages: pages, pageText: t('page.of', { page: k.fmtNum(state.page), pages: k.fmtNum(pages) }), prevLabel: t('prev'), nextLabel: t('next'), onpage: function (p) { state.page = p; paint(); } }));
      }
    }, function (err) { clear(list).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) })); });
  }
  paint();
}

var ikModals = [];

function ikCloseModals() {
  ikModals.slice().forEach(function (m) { m.close(); });
}

function ikModal(o) {
  var k = K();
  var msg = h('div', { 'data-ik-msg': '' });
  var m = k.modal({ id: o.id, title: o.title, desc: o.desc, wide: o.wide !== false, closeLabel: t('close'), body: [msg, o.body], foot: o.foot, onclose: function () { var i = ikModals.indexOf(m); if (i !== -1) ikModals.splice(i, 1); } });
  ikModals.push(m);
  m.root.setAttribute('data-ik', 'panel');
  m.box.setAttribute('data-ik-panel', o.id || '');
  m.msg = msg;
  m.error = function (text) { clear(msg); if (text) msg.appendChild(k.notice({ tone: 'bad', text: text })); };
  return m;
}

function ikSection(title, desc, children, name) {
  return h('section', { class: 'ik-sec', 'data-ik-section': name || '' },
    h('div', { class: 'ik-sec-head' }, h('h3', { class: 'ik-sec-title', text: title }), desc ? h('p', { class: 'ik-sec-desc', text: desc }) : null),
    h('div', { class: 'ik-sec-body' }, children));
}

function ikTech(rows) {
  var dl = h('dl', { class: 'ik-dl ik-dl--tech' });
  rows.forEach(function (r) { if (r) { dl.appendChild(h('dt', { text: r[0] })); dl.appendChild(h('dd', {}, r[1])); } });
  return h('details', { class: 'ik-tech' }, h('summary', {}, K().icon('code'), K().label(t('k.tech'))), dl);
}

function ikMono(v) {
  return h('span', { class: 'k-mono', dir: 'ltr', text: v == null || v === '' ? '—' : String(v) });
}

function ikNameInputs(value, langs) {
  var k = K();
  var inputs = {};
  var box = h('div', { class: 'ik-grid', 'data-ik-text': 'name' });
  langs.forEach(function (l) {
    var el = k.input({ name: 'name-' + l.code, value: value && value[l.code] || '', dir: l.direction === 'rtl' ? 'rtl' : 'ltr' });
    inputs[l.code] = el;
    box.appendChild(k.field({ label: t('k.nameIn', { lang: l.name }), control: el }));
  });
  box.read = function () {
    var out = {};
    Object.keys(inputs).forEach(function (c) { var v = inputs[c].value.trim(); if (v) out[c] = v; });
    return out;
  };
  return box;
}

function ikSale(item, currencies) {
  var k = K();
  var opts = [{ value: '', label: t('f.noPrice') }].concat(currencies.map(function (c) { return { value: c.key, label: c.name }; }));
  var cur = k.select(opts, item.price && item.price.currencyKey || '', function () { sync(); }, { 'aria-label': t('f.currency') });
  cur.select.setAttribute('name', 'price.currency');
  var amount = k.input({ name: 'price.amount', inputmode: 'numeric', dir: 'ltr', value: item.price ? K().digits(String(item.price.amount)) : '', placeholder: K().digits('0') });
  var amountField = k.field({ label: t('f.amount'), control: amount });
  var level = k.input({ name: 'unlockLevel', inputmode: 'numeric', dir: 'ltr', value: item.unlockLevel ? K().digits(String(item.unlockLevel)) : '', placeholder: t('k.anyLevel') });
  var levelField = k.field({ label: t('f.unlockLevel'), control: level, hint: t('k.levelHint') });
  var active = k.toggle(item.isActive !== false, t('f.active'));
  active.setAttribute('data-ik-field', 'isActive');
  function sync() { amountField.hidden = !cur.value; }
  sync();
  var el = h('div', { class: 'ik-stack' }, h('div', { class: 'ik-grid' }, k.field({ label: t('f.currency'), control: cur }), amountField), levelField, h('div', { class: 'ik-toggle-row' }, active, h('p', { class: 'ik-sec-desc', text: t('k.activeHint') })));
  return {
    el: el,
    read: function (errors) {
      var out = { isActive: active.getAttribute('aria-checked') === 'true' };
      amountField.setError('');
      levelField.setError('');
      if (cur.value) {
        var raw = latinNumber(amount.value);
        var n = Number(raw);
        if (raw === '' || !isFinite(n) || n < 0) { amountField.setError(t('k.badAmount')); errors.push(t('k.badAmount')); } else out.price = { currencyKey: cur.value, amount: Math.round(n) };
      } else out.noPrice = true;
      var lv = latinNumber(level.value);
      if (lv === '') out.unlockLevel = 0;
      else if (!isFinite(Number(lv)) || Number(lv) < 0) { levelField.setError(t('k.badLevel')); errors.push(t('k.badLevel')); } else out.unlockLevel = Math.round(Number(lv));
      return out;
    }
  };
}

function ikReadValue(f, v) {
  var k = K();
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return h('span', { class: 'ik-muted', text: '—' });
  if (f.type === 'bool') return k.tag(v ? t('yes') : t('no'), v ? 'ok' : 'mute');
  if (f.type === 'number' || f.type === 'int') return k.label(k.fmtNum(v));
  if (f.type === 'i18n') return k.label(textOf(v, ''));
  if (f.type === 'tags') {
    var named = v.map(function (x) { return ikNameOf(String(x)); });
    if (named.every(Boolean)) return h('div', { class: 'ik-tags' }, named.map(function (n) { return k.tag(n, 'mute'); }));
    if (v.some(function (x) { return /^[0-9a-f]{8}-/.test(String(x)); })) return k.label(t('k.nItems', { n: k.fmtNum(v.length) }));
    return h('div', { class: 'ik-tags' }, v.map(function (x) { return k.tag(String(x), 'mute'); }));
  }
  if (f.type === 'group') {
    var dl = h('dl', { class: 'ik-dl ik-dl--grid' });
    (f.fields || []).forEach(function (s) { if (v[s.key] == null) return; dl.appendChild(h('div', { class: 'ik-dl-item' }, h('dt', { text: ikSubLabel(s) }), h('dd', {}, ikReadValue(s, v[s.key])))); });
    return dl.firstChild ? dl : h('span', { class: 'ik-muted', text: '—' });
  }
  if (f.type === 'list') {
    var cols = (f.fields || []).filter(function (s) { return s.type !== 'json'; }).slice(0, 5).map(function (s) { return { key: s.key, label: ikSubLabel(s) }; });
    var rows = (Array.isArray(v) ? v : []).map(function (row) {
      var r = {};
      (f.fields || []).forEach(function (s) {
        var x = row[s.key];
        if (s.type === 'tags' && Array.isArray(x)) r[s.key] = k.label(t('k.nItems', { n: k.fmtNum(x.length) }));
        else if (typeof x === 'string' && ikNameOf(x)) r[s.key] = k.label(ikNameOf(x));
        else if (typeof x === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(x)) r[s.key] = ikMono(x.slice(0, 8));
        else r[s.key] = x == null || x === '' ? null : typeof x === 'object' ? textOf(x, '') : String(x);
      });
      return r;
    });
    return h('div', { class: 'ik-mini' }, k.table({ columns: cols, rows: rows }));
  }
  if (f.type === 'json' || typeof v === 'object') return ikJsonView(v, 0);
  var nm = ikNameOf(String(v));
  return k.label(nm || String(v));
}

function ikPlain(v) {
  return v === null || typeof v !== 'object';
}

function ikFlat(o) {
  return o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(function (x) { return ikPlain(o[x]); });
}

function ikKeyLabel(key) {
  if ((ikCurrencies || []).some(function (c) { return c.key === key; })) return ikCurName(key);
  if (has('jk.' + key)) return t('jk.' + key);
  var s = String(key).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function ikSubLabel(s) {
  var l = textOf(s.label, '');
  return l && l !== s.key ? l : ikKeyLabel(s.key);
}

function ikPlainText(v) {
  var k = K();
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? t('yes') : t('no');
  if (typeof v === 'number') return k.fmtNum(Math.round(v * 1000) / 1000);
  return ikNameOf(String(v)) || String(v);
}

function ikJsonView(v, depth) {
  var k = K();
  if (ikPlain(v)) return k.label(ikPlainText(v));
  if (Array.isArray(v)) {
    if (!v.length) return h('span', { class: 'ik-muted', text: t('none') });
    if (v.every(ikPlain)) return h('div', { class: 'ik-tags' }, v.map(function (x) { return k.tag(ikPlainText(x), 'mute'); }));
    if (v.every(ikFlat)) {
      var keys = [];
      v.forEach(function (o) { Object.keys(o).forEach(function (x) { if (keys.indexOf(x) === -1) keys.push(x); }); });
      var cols = keys.map(function (x) { return { key: x, label: ikKeyLabel(x) }; });
      return h('div', { class: 'ik-mini', 'data-ik-json': '' }, k.table({ columns: cols, rows: v.map(function (o) { var r = {}; keys.forEach(function (x) { r[x] = ikPlainText(o[x]); }); return r; }) }));
    }
  }
  var names = Object.keys(v);
  if (!names.length) return h('span', { class: 'ik-muted', text: t('none') });
  if (ikFlat(v)) {
    var dl = h('dl', { class: 'ik-dl ik-dl--grid', 'data-ik-json': '' });
    names.forEach(function (x) { dl.appendChild(h('div', { class: 'ik-dl-item' }, h('dt', { text: ikKeyLabel(x) }), h('dd', {}, k.label(ikPlainText(v[x]))))); });
    return dl;
  }
  if (!Array.isArray(v) && names.every(function (x) { return ikFlat(v[x]); })) {
    var inner = [];
    names.forEach(function (x) { Object.keys(v[x]).forEach(function (y) { if (inner.indexOf(y) === -1) inner.push(y); }); });
    var tcols = [{ key: '__name', label: t('k.json.item'), main: true }].concat(inner.map(function (y) { return { key: y, label: ikKeyLabel(y) }; }));
    var trows = names.map(function (x) { var r = { __name: k.label(ikKeyLabel(x)) }; inner.forEach(function (y) { r[y] = ikPlainText(v[x][y]); }); return r; });
    return h('div', { class: 'ik-mini', 'data-ik-json': '' }, k.table({ columns: tcols, rows: trows }));
  }
  var objs = names.filter(function (x) { return !ikPlain(v[x]) && ikFlat(v[x]); });
  var plains = names.filter(function (x) { return ikPlain(v[x]); });
  if (!Array.isArray(v) && objs.length >= 2 && objs.length + plains.length === names.length) {
    var o2 = {}, p2 = {};
    objs.forEach(function (x) { o2[x] = v[x]; });
    plains.forEach(function (x) { p2[x] = v[x]; });
    return h('div', { class: 'ik-json-part' }, ikJsonView(o2, depth), ikJsonView(p2, depth));
  }
  if (depth > 2) return h('pre', { class: 'ik-pre', dir: 'ltr', text: JSON.stringify(v, null, 2) });
  var box = h('div', { class: 'ik-stack', 'data-ik-json': '' });
  (Array.isArray(v) ? v.map(function (x, i) { return [String(i + 1), x]; }) : names.map(function (x) { return [ikKeyLabel(x), v[x]]; })).forEach(function (pair) {
    box.appendChild(h('div', { class: 'ik-json-part' }, h('p', { class: 'ik-sub-title', text: pair[0] }), ikJsonView(pair[1], depth + 1)));
  });
  return box;
}

function ikForm(fields, data, opts) {
  opts = opts || {};
  data = data || {};
  var parts = [];
  var editable = h('div', { class: 'ik-stack', 'data-ik-form': opts.name || '' });
  var readonly = h('dl', { class: 'ik-dl', 'data-ik-readonly': opts.name || '' });
  (fields || []).forEach(function (f) {
    var path = opts.name ? opts.name + '.' + f.key : f.key;
    if (f.readOnly && !opts.editAll) {
      readonly.appendChild(h('div', { class: 'ik-dl-row' + (f.type === 'list' || f.type === 'group' || f.type === 'json' ? ' ik-dl-row--wide' : ''), 'data-ik-field': path }, h('dt', { text: textOf(f.label, f.key).replace(/\s*\([A-Za-z0-9_.]+\)\s*$/, '') }), h('dd', {}, ikReadValue(f, data[f.key]))));
      parts.push({ f: f, part: { read: function () { return data[f.key]; } } });
      return;
    }
    var part = ikControl(f, data[f.key], path);
    parts.push({ f: f, part: part });
    editable.appendChild(part.el);
  });
  return {
    editable: editable.firstChild ? editable : null,
    readonly: readonly.firstChild ? readonly : null,
    read: function (out, errors) {
      out = out || {};
      parts.forEach(function (p) {
        var v = p.part.read(errors);
        if (v === undefined) delete out[p.f.key];
        else out[p.f.key] = v;
      });
      return out;
    }
  };
}

function ikControl(f, value, path) {
  var k = K();
  var label = textOf(f.label, f.key);
  var hint = textOf(f.hint, '') || null;
  var fail = function (fieldEl, errors, text) { fieldEl.setError(text); errors.push(text); };
  switch (f.type) {
    case 'bool': {
      var sw = k.toggle(value === undefined ? !!f['default'] : !!value, label);
      sw.setAttribute('data-ik-field', path);
      sw.setAttribute('name', path);
      return { el: h('div', { class: 'ik-toggle-row' }, sw, hint ? h('p', { class: 'ik-sec-desc', text: hint }) : null), read: function () { return sw.getAttribute('aria-checked') === 'true'; } };
    }
    case 'number':
    case 'int': {
      var n = k.input({ name: path, inputmode: 'numeric', dir: 'ltr', value: value == null ? '' : k.digits(String(value)) });
      n.setAttribute('data-ik-field', path);
      var nf = k.field({ label: label, control: n, hint: hint });
      return { el: nf, read: function (errors) {
        nf.setError('');
        var raw = latinNumber(n.value);
        if (raw === '') return undefined;
        var v = Number(raw);
        if (!isFinite(v) || (f.type === 'int' && Math.round(v) !== v)) { fail(nf, errors, t('fm.badNumber', { field: label })); return value; }
        return v;
      } };
    }
    case 'select': {
      var s = k.select([{ value: '', label: t('none') }].concat((f.options || []).map(function (o) { return { value: o, label: o }; })), value == null ? '' : value, null, { 'aria-label': label });
      s.select.setAttribute('name', path);
      s.select.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: s, hint: hint }), read: function () { return s.value === '' ? undefined : s.value; } };
    }
    case 'tags': {
      var tg = k.input({ name: path, dir: 'ltr', value: Array.isArray(value) ? value.join(', ') : '' });
      tg.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: tg, hint: hint || t('fm.tagsHint') }), read: function () {
        return tg.value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      } };
    }
    case 'i18n': {
      var tx = ikNameInputs(value || {}, ikLanguages || []);
      return { el: h('div', { class: 'ik-stack' }, h('p', { class: 'ik-sub-title', text: label }), tx), read: function () { return tx.read(); } };
    }
    case 'group': {
      var inner = ikForm(f.fields, value || {}, { name: path, editAll: true });
      return { el: h('fieldset', { class: 'ik-fieldset', 'data-ik-fieldset': path }, h('legend', { text: label }), inner.editable), read: function (errors) { return inner.read(JSON.parse(JSON.stringify(value || {})), errors); } };
    }
    case 'list': {
      var rows = [];
      var holder = h('div', { class: 'ik-stack' });
      var addRow = function (v) {
        var form = ikForm(f.fields, v || {}, { name: path + '[]', editAll: true });
        var rec = { form: form, value: v || {} };
        var del = k.button({ variant: 'danger-ghost', size: 'sm', icon: 'trash', label: t('fm.removeRow'), onclick: function () { rows.splice(rows.indexOf(rec), 1); rowEl.remove(); } });
        var rowEl = h('div', { class: 'ik-list-row', 'data-ik-row-of': path }, form.editable, h('div', { class: 'ik-list-row-act' }, del));
        rows.push(rec);
        holder.appendChild(rowEl);
      };
      (Array.isArray(value) ? value : []).forEach(addRow);
      var addBtn = k.button({ variant: 'secondary', size: 'sm', icon: 'plus', label: t('fm.addRow'), onclick: function () { addRow({}); } });
      addBtn.setAttribute('data-ik-add-row', path);
      return { el: h('fieldset', { class: 'ik-fieldset', 'data-ik-fieldset': path }, h('legend', { text: label }), hint ? h('p', { class: 'ik-sec-desc', text: hint }) : null, holder, h('div', {}, addBtn)), read: function (errors) { return rows.map(function (r) { return r.form.read(JSON.parse(JSON.stringify(r.value)), errors); }); } };
    }
    case 'json': {
      var js = k.textarea({ name: path, dir: 'ltr', rows: 5, class: 'k-mono' });
      js.value = value === undefined ? '' : JSON.stringify(value, null, 2);
      js.setAttribute('data-ik-field', path);
      var jf = k.field({ label: label, control: js, hint: hint });
      return { el: jf, read: function (errors) {
        jf.setError('');
        var raw = js.value.trim();
        if (!raw) return undefined;
        try { return JSON.parse(raw); } catch (e) { fail(jf, errors, t('fm.badJson', { field: label })); return value; }
      } };
    }
    default: {
      var tx2 = k.input({ name: path, dir: f.ltr ? 'ltr' : 'auto', value: value == null ? '' : String(value) });
      tx2.setAttribute('data-ik-field', path);
      return { el: k.field({ label: label, control: tx2, hint: hint }), read: function () { var v = tx2.value.trim(); return v === '' ? undefined : v; } };
    }
  }
}

function ikPendingNotice(profile) {
  var k = K();
  if (profile.status === 'pending') {
    var n = k.notice({ tone: 'warn', title: t('k.pendingTitle'), text: t('k.pendingText') });
    if (profile.reason) n.querySelector('.k-notice-body').appendChild(h('p', { class: 'ik-reason', dir: 'ltr', text: profile.reason }));
    return n;
  }
  if (profile.status === 'deleted') return k.notice({ tone: 'bad', title: t('st.deleted'), text: t('k.deleted') });
  if (profile.status === 'unlinked') return k.notice({ tone: 'info', title: t('st.unlinked'), text: t('k.unlinked') });
  return null;
}

function ikViewBlock(view) {
  var k = K();
  var flat = Object.keys(view).every(function (x) { return view[x] == null || typeof view[x] !== 'object' || !Object.keys(view[x]).some(function (y) { return typeof view[x][y] === 'object' && view[x][y] !== null; }); });
  if (!flat) return h('pre', { class: 'ik-pre', dir: 'ltr', 'data-ik-view': '', text: JSON.stringify(view, null, 2) });
  var box = h('div', { class: 'ik-stack', 'data-ik-view': '' });
  Object.keys(view).forEach(function (sec) {
    var v = view[sec];
    if (v && typeof v === 'object') {
      var dl = h('dl', { class: 'ik-dl ik-dl--grid' });
      Object.keys(v).forEach(function (x) { dl.appendChild(h('div', { class: 'ik-dl-item' }, h('dt', { dir: 'ltr', text: x }), h('dd', {}, k.label(typeof v[x] === 'number' ? k.fmtNum(Math.round(v[x] * 100) / 100) : String(v[x]))))); });
      box.appendChild(h('div', {}, h('p', { class: 'ik-sub-title', dir: 'ltr', text: sec }), dl));
    } else box.appendChild(h('p', { dir: 'ltr', text: sec + ': ' + v }));
  });
  return box;
}

function ikDetailShell(page, kind) {
  var k = K();
  var kindName = textOf(kind.label, kind.key);
  var back = h('a', { class: 'ik-back', href: '#/itemkinds/kind/' + encodeURIComponent(kind.key) }, k.icon('back'), k.label(t('k.backTo', { name: kindName })));
  var hero = h('section', { class: 'ik-hero' });
  var note = h('div', { class: 'ik-note' });
  var main = h('div', { class: 'ik-detail-main' });
  var side = h('nav', { class: 'ik-detail-side', 'aria-label': t('k.sections') });
  var bar = h('div', { class: 'ik-savebar' });
  var el = h('div', { class: 'ik-page ik-detail flex flex-col flex-1 px-4 md:px-6 pb-6 max-w-[1600px] w-full mx-auto', 'data-ik-page': page, 'data-hub-skip': '' },
    back, hero, note, h('div', { class: 'ik-detail-grid' }, main, side), bar);
  return { el: el, hero: hero, note: note, main: main, side: side, bar: bar };
}

function ikHero(hero, o) {
  var k = K();
  clear(hero);
  var stats = h('dl', { class: 'ik-hero-stats' });
  (o.stats || []).forEach(function (s) { stats.appendChild(h('div', { class: 'ik-hero-stat' }, h('dt', { text: s[0] }), h('dd', {}, typeof s[1] === 'string' ? k.label(s[1]) : s[1]))); });
  hero.appendChild(h('div', { class: 'ik-hero-top' },
    h('div', { class: 'ik-hero-art' }, k.icon(o.icon)),
    h('div', { class: 'ik-hero-text' },
      h('h1', { class: 'ik-hero-title', dir: 'auto', text: o.title }),
      o.key ? h('span', { class: 'ik-hero-key k-mono', dir: 'ltr', text: o.key }) : null,
      o.tags ? h('div', { class: 'ik-tags' }, o.tags) : null)));
  if (o.stats && o.stats.length) hero.appendChild(stats);
}

function ikSecCard(sec) {
  var id = 'ik-sec-' + sec.name;
  var card = h('section', { class: 'ik-dsec', id: id, 'data-ik-section': sec.name },
    h('header', { class: 'ik-dsec-head' }, h('h2', { class: 'ik-dsec-title', text: sec.title }), sec.desc ? h('p', { class: 'ik-dsec-desc', text: sec.desc }) : null),
    h('div', { class: 'ik-dsec-body' }, sec.body));
  return card;
}

function ikPaintSections(shell, sections) {
  clear(shell.main);
  clear(shell.side);
  var links = [];
  sections.forEach(function (sec) {
    shell.main.appendChild(ikSecCard(sec));
    var a = h('a', { href: '#', class: 'ik-side-link', 'data-sec': sec.name, text: sec.title });
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var target = document.getElementById('ik-sec-' + sec.name);
      if (target) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      links.forEach(function (l) { l.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
    });
    links.push(a);
    shell.side.appendChild(a);
  });
  if (links[0]) links[0].setAttribute('aria-current', 'true');
  shell.side.hidden = sections.length < 2;
}

function ikDetailSkeleton(shell) {
  var k = K();
  clear(shell.hero).appendChild(h('div', { class: 'ik-hero-top' }, h('div', { class: 'ik-hero-art' }, k.skeleton('40px', '28px')), h('div', { class: 'ik-hero-text' }, k.skeleton('220px', '20px'), k.skeleton('120px', '12px'), k.skeleton('64px', '20px'))));
  var stats = h('dl', { class: 'ik-hero-stats' });
  for (var i = 0; i < 4; i++) stats.appendChild(h('div', { class: 'ik-hero-stat' }, k.skeleton('56px', '10px'), k.skeleton('88px', '16px')));
  shell.hero.appendChild(stats);
  clear(shell.main);
  for (var j = 0; j < 2; j++) shell.main.appendChild(h('section', { class: 'ik-dsec' }, h('header', { class: 'ik-dsec-head' }, k.skeleton('120px', '14px'), k.skeleton('220px', '10px')), h('div', { class: 'ik-dsec-body ik-stack' }, k.skeleton('100%', '36px'), k.skeleton('100%', '36px'), k.skeleton('60%', '36px'))));
  clear(shell.side);
  for (var x = 0; x < 4; x++) shell.side.appendChild(h('div', { class: 'ik-side-link' }, k.skeleton('70%', '12px')));
}

function ikSaveBar(shell, o) {
  var k = K();
  var meta = h('span', { class: 'ik-save-meta', text: o.meta || '' });
  var msg = h('div', { 'data-ik-msg': '', class: 'ik-save-msg' });
  var cancel = k.button({ variant: 'secondary', label: t('cancel'), onclick: function () { location.hash = '#/itemkinds/kind/' + encodeURIComponent(o.kind.key); } });
  var save = k.button({ variant: 'primary', icon: o.icon || null, label: o.label });
  save.setAttribute('data-ik-save', o.name);
  clear(shell.bar).appendChild(h('div', { class: 'ik-savebar-in' }, meta, msg, h('div', { class: 'ik-savebar-btns' }, cancel, save)));
  return {
    save: save,
    meta: meta,
    error: function (text) { clear(msg); if (text) msg.appendChild(k.notice({ tone: 'bad', text: text })); }
  };
}

function itemPage(root) {
  var k = K();
  var parts = location.hash.split('?')[0].split('/');
  var kind = ikKind(decodeURIComponent(parts[3] || ''));
  var id = decodeURIComponent(parts[4] || '');
  if (!kind) { clear(root).appendChild(h('div', { class: 'px-6' }, k.notice({ tone: 'bad', text: t('code.KIND_NOT_FOUND') }))); return; }
  if (id === 'new') { createPage(root, kind); return; }
  var shell = ikDetailShell('itemkinds/item', kind);
  clear(root).appendChild(shell.el);
  ikDetailSkeleton(shell);
  var icon = ikKindIcon(kind);
  function load() {
    Promise.all([api('GET', IK_BASE + '/items/' + encodeURIComponent(id)), loadCurrencies(), loadLanguages(), ikParentNames()]).then(function (res) {
      var d = res[0];
      var item = d.item;
      var profile = d.profile || { status: 'unlinked', data: {} };
      var status = profile.status || 'unlinked';
      var price = ikPrice(item.price);
      ikHero(shell.hero, {
        icon: icon,
        title: textOf(item.name, item.key),
        key: item.key,
        tags: [ikStatusTag(status), item.isActive ? null : k.tag(t('k.hidden'), 'mute')],
        stats: [
          [t('f.price'), price || t('k.notForSale')],
          [t('f.unlockLevel'), item.unlockLevel ? t('k.level', { n: k.fmtNum(item.unlockLevel) }) : t('k.anyLevelShort')],
          [t('k.inShop'), item.isActive ? t('k.shown') : t('k.notShown')],
          [t('f.version'), profile.sourceVersion ? k.fmtNum(profile.sourceVersion) : t('k.noUnity')]
        ]
      });
      clear(shell.note);
      var note = ikPendingNotice(profile);
      if (note) shell.note.appendChild(note);
      var sale = ikSale(item, res[1]);
      var names = ikNameInputs(item.name || {}, res[2]);
      var form = ikForm(kind.fields, profile.data || {}, { name: 'data' });
      var sections = [
        { name: 'item', title: t('k.sale'), desc: t('k.saleHint'), body: sale.el },
        { name: 'name', title: t('f.name'), desc: t('k.nameHint'), body: names }
      ];
      if (form.editable) sections.push({ name: 'profile', title: t('k.profile'), desc: t('k.profileHint'), body: form.editable });
      if (form.readonly) sections.push({ name: 'unity', title: t('k.fromUnity'), desc: t('k.fromUnityHint'), body: form.readonly });
      if (d.view && Object.keys(d.view).length) sections.push({ name: 'view', title: t('k.view'), desc: t('k.viewHint'), body: ikViewBlock(d.view) });
      if (d.hasUnlockPrices) sections.push({ name: 'unlock', title: t('k.unlockPrices'), body: (d.unlockPrices || []).length ? h('div', { class: 'ik-tags', 'data-ik-unlock': '' }, d.unlockPrices.map(function (p) { return k.tag(ikPrice(p) || '—', 'mute'); })) : h('span', { class: 'ik-muted', text: t('none') }) });
      var tech = h('dl', { class: 'ik-dl' });
      [
        [t('f.key'), ikMono(item.key)],
        [t('f.source'), d.source ? h('span', { class: 'ik-tags' }, ikMono(d.source.assetId), ikMono(d.source.type)) : ikMono(profile.sourceAssetId)],
        [t('f.parent'), item.parentKey ? k.label(ikNameOf(item.parentKey) || item.parentKey) : ikMono('')],
        [t('f.requires'), item.requiresKey ? k.label(ikNameOf(item.requiresKey) || item.requiresKey) : ikMono('')]
      ].forEach(function (r) { tech.appendChild(h('div', { class: 'ik-dl-row' }, h('dt', { text: r[0] }), h('dd', {}, r[1]))); });
      sections.push({ name: 'tech', title: t('k.tech'), desc: t('k.techHint'), body: tech });
      ikPaintSections(shell, sections);
      var bar = ikSaveBar(shell, { kind: kind, name: 'item', label: t('save'), meta: profile.updatedBy ? t('updated', { by: ikActor(profile.updatedBy), at: k.fmtDate(profile.updatedAt) }) : '' });
      bar.save.addEventListener('click', function () {
        var errors = [];
        var payload = sale.read(errors);
        payload.name = names.read();
        payload.data = form.read(JSON.parse(JSON.stringify(profile.data || {})), errors);
        bar.error('');
        if (errors.length) { bar.error(errors[0]); return; }
        bar.save.busy(true);
        api('PUT', IK_BASE + '/items/' + encodeURIComponent(id) + qs({ kind: kind.key }), payload).then(function () {
          bar.save.busy(false);
          toast('success', t('saved'));
          ikNames[item.key] = textOf(payload.name, item.key);
          ikLoadKinds(true);
          load();
        }, function (err) { bar.save.busy(false); bar.error(ikErrText(err)); });
      });
    }, function (err) {
      clear(shell.hero);
      clear(shell.main).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) }));
      clear(shell.side);
    });
  }
  load();
}

function createPage(root, kind) {
  var k = K();
  var shell = ikDetailShell('itemkinds/new', kind);
  clear(root).appendChild(shell.el);
  ikDetailSkeleton(shell);
  var kindName = textOf(kind.label, kind.key);
  Promise.all([loadCurrencies(), loadLanguages()]).then(function (res) {
    ikHero(shell.hero, { icon: ikKindIcon(kind), title: t('k.newOf', { name: kindName }), tags: [h('span', { class: 'ik-sec-desc', text: t('k.newHint') })] });
    var key = k.input({ name: 'key', dir: 'ltr', placeholder: 'audi_q2' });
    var keyField = k.field({ label: t('f.key'), control: key, hint: t('k.keyHint') });
    var names = ikNameInputs({}, res[1]);
    var sale = ikSale({ isActive: true }, res[0]);
    var form = ikForm(kind.fields, {}, { name: 'data', editAll: true });
    var sections = [
      { name: 'basics', title: t('k.basics'), body: h('div', { class: 'ik-stack' }, keyField, names) },
      { name: 'item', title: t('k.sale'), desc: t('k.saleHint'), body: sale.el }
    ];
    if (form.editable) sections.push({ name: 'profile', title: t('k.profile'), desc: t('k.profileNewHint'), body: form.editable });
    ikPaintSections(shell, sections);
    var bar = ikSaveBar(shell, { kind: kind, name: 'create', label: t('k.create'), icon: 'plus' });
    key.focus();
    bar.save.addEventListener('click', function () {
      var errors = [];
      keyField.setError('');
      var payload = sale.read(errors);
      payload.key = key.value.trim();
      if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(payload.key)) { keyField.setError(t('k.badKey')); errors.unshift(t('k.badKey')); }
      payload.name = names.read();
      payload.data = form.read({}, errors);
      bar.error('');
      if (errors.length) { bar.error(errors[0]); return; }
      bar.save.busy(true);
      api('POST', IK_BASE + '/kinds/' + kind.key + '/items', payload).then(function (out) {
        bar.save.busy(false);
        toast('success', t('k.created'));
        ikLoadKinds(true);
        var newId = out && (out.id || (out.item && out.item.id));
        location.hash = newId ? ikItemHref(kind, newId) : '#/itemkinds/kind/' + encodeURIComponent(kind.key);
      }, function (err) { bar.save.busy(false); bar.error(ikErrText(err)); });
    });
  }, function (err) { clear(shell.main).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) })); });
}

function ikActionTag(a) {
  var tone = a === 'created' || a === 'linked' ? 'ok' : a === 'updated' ? 'info' : a === 'pending' ? 'warn' : a === 'error' || a === 'deactivated' ? 'bad' : 'mute';
  return K().tag(t('act.' + a), tone);
}

function runRowsTable(rows) {
  var k = K();
  if (!rows || !rows.length) return k.empty({ icon: 'list', title: t('empty') });
  var cols = [{ key: 'card', label: t('run.asset'), main: true }, { key: 'kind', label: t('r.kind') }, { key: 'action', label: t('run.action') }, { key: 'reason', label: t('run.reason') }];
  return k.table({ columns: cols, rows: rows.slice(0, 500).map(function (r) {
    var ch = (r.changes || []).map(function (c) { return c.field; }).join('، ');
    return {
      card: ikCell(ikNameOf(r.itemKey) || r.itemKey || r.assetId || '—', h('span', { class: 'k-mono ik-cell-key', dir: 'ltr', text: r.type || '' })),
      kind: r.kind ? k.label(textOf((ikKind(r.kind) || {}).label, r.kind)) : h('span', { class: 'ik-muted', text: '—' }),
      action: ikActionTag(r.action),
      reason: h('span', { class: 'ik-reason', dir: 'auto', text: (r.code ? r.code + ' ' : '') + (r.reason || (r.parents && r.parents.length ? r.parents.join(', ') : '')) + (ch ? (r.reason ? ' · ' : '') + ch : '') })
    };
  }) });
}

function summaryTags(sum) {
  var k = K();
  var box = h('div', { class: 'ik-tags', 'data-ik-summary': '' });
  Object.keys(sum || {}).sort().forEach(function (a) { var tg = ikActionTag(a); tg.appendChild(h('b', { class: 'ik-tag-n', text: k.fmtNum(sum[a]) })); tg.setAttribute('data-ik-sum', a); box.appendChild(tg); });
  if (!box.firstChild) box.appendChild(h('span', { class: 'ik-muted', text: t('run.nothing') }));
  return box;
}

function reroutePanel(kindKey, done) {
  var k = K();
  var force = k.toggle(false, t('rr.force'));
  force.setAttribute('data-ik-field', 'force');
  var result = h('div', { class: 'ik-stack', 'data-ik-result': '' });
  var preview = k.button({ variant: 'secondary', icon: 'eye', label: t('rr.preview') });
  preview.setAttribute('data-ik-preview', '');
  var go = k.button({ variant: 'primary', icon: 'refresh', label: t('rr.run') });
  go.setAttribute('data-ik-run', '');
  var m = ikModal({ id: 'reroute', title: kindKey ? t('rr.titleOf', { name: textOf((ikKind(kindKey) || {}).label, kindKey) }) : t('rr.title'), desc: t('rr.hint'), body: h('div', { class: 'ik-stack' }, h('div', { class: 'ik-toggle-row' }, force), result), foot: [k.button({ variant: 'secondary', label: t('close'), onclick: function () { m.close(); } }), preview, go] });
  var run = function (dry, btn) {
    m.error('');
    btn.busy(true);
    clear(result).appendChild(k.skeleton('100%', '80px'));
    api('POST', IK_BASE + '/reroute', { dryRun: dry, force: force.getAttribute('aria-checked') === 'true', kind: kindKey || '' }).then(function (out) {
      btn.busy(false);
      clear(result);
      result.appendChild(k.notice({ tone: dry ? 'info' : 'ok', text: dry ? t('rr.previewDone') : t('rr.done') }));
      result.appendChild(summaryTags(out.summary));
      result.appendChild(h('div', { class: 'ik-mini' }, runRowsTable(out.rows)));
      if (!dry) { ikLoadKinds(true); if (done) done(); }
    }, function (err) { btn.busy(false); clear(result); m.error(ikErrText(err)); });
  };
  preview.addEventListener('click', function () { run(true, preview); });
  go.addEventListener('click', function () { run(false, go); });
}

function ikConfirm(text, okLabel) {
  return K().dialog({ title: t('confirm.title'), text: text, ok: okLabel || t('yes'), cancel: t('cancel'), danger: true });
}

function valueAt(obj, path) {
  var cur = obj;
  String(path || '').split('.').forEach(function (x) { cur = cur == null ? cur : cur[x]; });
  return cur;
}

function latinNumber(raw) {
  return String(raw == null ? '' : raw).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/٫/g, '.').replace(/[٬,]/g, '').trim();
}

function routesPage(root) {
  var k = K();
  var meta = { kinds: [], roles: [] };
  var rr = k.button({ variant: 'secondary', icon: 'refresh', label: t('rr.short'), onclick: function () { reroutePanel('', function () { paint(); }); } });
  rr.setAttribute('data-ik-reroute', 'all');
  var add = k.button({ variant: 'primary', icon: 'plus', label: t('r.new'), onclick: function () { routePanel(null, meta, paint); } });
  add.setAttribute('data-ik-route-new', '');
  var frame = pageFrame('itemkinds/routes', t('desc.itemkinds/routes'), [rr, add]);
  clear(root).appendChild(frame.el);
  var list = h('div', { 'data-ik-routes': '' });
  var countEl = k.label('', 'ik-count');
  var state = { role: '' };
  var seg = k.seg([{ value: '', label: t('all') }, { value: 'item', label: t('role.item') }, { value: 'dependent', label: t('role.dependent') }, { value: 'ignore', label: t('role.ignore') }], '', function (v) { state.role = v; draw(); }, t('r.role'));
  var card = k.card({ flush: true, body: [k.toolbar({ filters: [seg], end: [countEl, k.button({ variant: 'ghost', size: 'sm', icon: 'refresh', title: t('refresh'), onclick: function () { paint(); } })] }), list] });
  card.classList.add('ik-list-card');
  frame.content.appendChild(card);
  var cols = [{ key: 'src', label: t('r.sourceType'), main: true }, { key: 'role', label: t('r.role') }, { key: 'kind', label: t('r.kind') }, { key: 'match', label: t('r.match') }, { key: 'prio', label: t('r.priority'), width: '90px' }, { key: 'on', label: t('r.enabled'), width: '90px' }];
  function draw() {
    var rows = (meta.routes || []).filter(function (r) { return !state.role || r.role === state.role; });
    countEl.textContent = t('k.count', { n: k.fmtNum(rows.length) });
    clear(list);
    if (!rows.length) { list.appendChild(k.empty({ icon: 'list', title: t('r.emptyTitle'), hint: t('r.empty') })); return; }
    var tbl = k.table({ columns: cols, onrow: function (r) { routePanel(r.r, meta, paint); }, rows: rows.map(function (r) {
      var parts = r.sourceType.split('.');
      var match = Object.keys(r.match || {});
      return {
        r: r,
        src: ikCell(parts[parts.length - 1], h('span', { class: 'k-mono ik-cell-key', dir: 'ltr', text: parts.length > 1 ? r.sourceType : (r.origin ? t('r.yes') : t('r.custom')) })),
        role: k.tag(t('role.' + r.role), r.role === 'item' ? 'ok' : r.role === 'dependent' ? 'info' : 'mute'),
        kind: r.kind ? k.label(textOf((ikKind(r.kind) || {}).label, r.kind)) : h('span', { class: 'ik-muted', text: '—' }),
        match: match.length ? h('span', { class: 'k-mono ik-cell-key', dir: 'ltr', text: match.map(function (x) { return x.replace(/\.\$\.?\$?/g, ' › ').replace(/^\$/, '') + ' = ' + JSON.stringify(r.match[x]); }).join('، ') }) : h('span', { class: 'ik-muted', text: t('r.every') }),
        prio: k.label(k.fmtNum(r.priority)),
        on: k.tag(r.enabled ? t('r.on') : t('r.off'), r.enabled ? 'ok' : 'mute', true)
      };
    }) });
    Array.prototype.forEach.call(tbl.querySelectorAll('tbody tr'), function (tr, i) { tr.setAttribute('data-ik-row', String(rows[i].id)); });
    list.appendChild(tbl);
  }
  function paint() {
    clear(list).appendChild(k.table({ columns: cols, rows: ikSkeletonRows(6, cols) }));
    api('GET', IK_BASE + '/routes').then(function (d) { meta = d; draw(); }, function (err) { clear(list).appendChild(h('div', { class: 'ik-pad' }, k.notice({ tone: 'bad', text: ikErrText(err) }))); });
  }
  paint();
}

function routePanel(route, meta, done) {
  var k = K();
  var r = route || { sourceType: '', match: {}, role: 'item', kind: (meta.kinds || [])[0] || '', priority: 100, enabled: true, note: '' };
  var src = k.input({ name: 'sourceType', dir: 'ltr', value: r.sourceType, placeholder: 'GameData.VehicleCard' });
  var srcField = k.field({ label: t('r.sourceType'), control: src, hint: t('r.sourceHint') });
  var role = k.select((meta.roles || ['item', 'dependent', 'ignore']).map(function (x) { return { value: x, label: t('role.' + x) + ' · ' + t('role.hint.' + x) }; }), r.role, function () { syncKind(); }, { 'aria-label': t('r.role') });
  role.select.setAttribute('name', 'role');
  var kind = k.select([{ value: '', label: t('none') }].concat((meta.kinds || []).map(function (x) { return { value: x, label: textOf((ikKind(x) || {}).label, x) }; })), r.kind || '', null, { 'aria-label': t('r.kind') });
  kind.select.setAttribute('name', 'kind');
  var kindField = k.field({ label: t('r.kind'), control: kind });
  var prio = k.input({ name: 'priority', inputmode: 'numeric', dir: 'ltr', value: k.digits(String(r.priority == null ? 100 : r.priority)) });
  var prioField = k.field({ label: t('r.priority'), control: prio, hint: t('r.priorityHint') });
  var on = k.toggle(r.enabled !== false, t('r.enabledLabel'));
  on.setAttribute('data-ik-field', 'enabled');
  var match = k.textarea({ name: 'match', dir: 'ltr', rows: 3, class: 'k-mono', placeholder: '{"category.$.$name": "Vehicle"}' });
  match.value = Object.keys(r.match || {}).length ? JSON.stringify(r.match, null, 2) : '';
  var matchField = k.field({ label: t('r.match'), optional: t('optional'), control: match, hint: t('r.matchHint') });
  var note = k.input({ name: 'note', value: r.note || '' });
  function syncKind() { kindField.hidden = role.value !== 'item'; }
  syncKind();
  var save = k.button({ variant: 'primary', label: t('save') });
  save.setAttribute('data-ik-save', 'route');
  var foot = [k.button({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save];
  if (route) {
    var del = k.button({ variant: 'danger-ghost', icon: route.origin ? 'ban' : 'trash', label: route.origin ? t('r.disable') : t('delete'), class: 'ik-foot-start', onclick: function () {
      ikConfirm(route.origin ? t('r.deleteDefault') : t('r.deleteConfirm'), route.origin ? t('r.disable') : t('delete')).then(function (ok) {
        if (!ok) return;
        api('DELETE', IK_BASE + '/routes/' + route.id).then(function () { toast('success', t('saved')); m.close(); done(); }, function (err) { m.error(ikErrText(err)); });
      });
    } });
    del.setAttribute('data-ik-route-delete', String(route.id));
    foot.unshift(del);
  }
  var m = ikModal({ id: 'route', title: route ? t('r.editTitle') : t('r.new'), desc: t('r.modalHint'), body: h('div', { class: 'ik-stack ik-stack--lg' },
    srcField,
    h('div', { class: 'ik-grid' }, k.field({ label: t('r.role'), control: role }), kindField),
    matchField,
    h('div', { class: 'ik-grid' }, prioField, k.field({ label: t('r.note'), optional: t('optional'), control: note })),
    h('div', { class: 'ik-toggle-row' }, on)), foot: foot });
  save.addEventListener('click', function () {
    m.error('');
    srcField.setError('');
    matchField.setError('');
    var mm = {};
    var raw = match.value.trim();
    if (raw) { try { mm = JSON.parse(raw); } catch (e) { mm = null; } }
    if (!mm || typeof mm !== 'object' || Array.isArray(mm)) { matchField.setError(t('r.badJson')); m.error(t('r.badJson')); return; }
    if (!src.value.trim()) { srcField.setError(t('r.needSource')); return; }
    var p = Number(latinNumber(prio.value) || 100);
    var body = { sourceType: src.value.trim(), match: mm, role: role.value, kind: role.value === 'item' ? kind.value : '', priority: isFinite(p) ? Math.round(p) : 100, enabled: on.getAttribute('aria-checked') === 'true', note: note.value.trim() };
    save.busy(true);
    api(route ? 'PUT' : 'POST', IK_BASE + '/routes' + (route ? '/' + route.id : ''), body).then(function () {
      save.busy(false); toast('success', t('saved')); m.close(); done();
    }, function (err) { save.busy(false); m.error(ikErrText(err)); });
  });
}

function runsPage(root) {
  var k = K();
  var frame = pageFrame('itemkinds/runs', t('desc.itemkinds/runs'));
  clear(root).appendChild(frame.el);
  var list = h('div', { 'data-ik-runs': '' });
  var card = k.card({ flush: true, body: list });
  card.classList.add('ik-list-card');
  frame.content.appendChild(card);
  var cols = [{ key: 'at', label: t('run.at'), width: '190px' }, { key: 'src', label: t('run.source') }, { key: 'actor', label: t('run.actor') }, { key: 'sum', label: t('run.summary'), main: true }];
  clear(list).appendChild(k.table({ columns: cols, rows: ikSkeletonRows(5, cols) }));
  Promise.all([api('GET', IK_BASE + '/runs?limit=50'), ikParentNames()]).then(function (res) {
    var d = res[0];
    clear(list);
    if (!d.runs.length) { list.appendChild(k.empty({ icon: 'list', title: t('run.emptyTitle'), hint: t('run.empty') })); return; }
    var tbl = k.table({ columns: cols, onrow: function (r) { runPanel(r.r); }, rows: d.runs.map(function (r) {
      return {
        r: r,
        at: k.label(k.fmtDate(r.createdAt)),
        src: h('div', { class: 'ik-tags' }, k.tag(t('run.' + r.source), r.source === 'push' ? 'info' : 'mute'), r.dryRun ? k.tag(t('run.dry'), 'warn') : null),
        actor: k.label(ikActor(r.actor)),
        sum: summaryTags(r.summary)
      };
    }) });
    Array.prototype.forEach.call(tbl.querySelectorAll('tbody tr'), function (tr, i) { tr.setAttribute('data-ik-row', String(d.runs[i].id)); });
    list.appendChild(tbl);
  }, function (err) { clear(list).appendChild(h('div', { class: 'ik-pad' }, k.notice({ tone: 'bad', text: ikErrText(err) }))); });
}

function ikActor(a) {
  if (!a) return t('run.system');
  if (a.indexOf('console:') === 0) return t('run.admin', { name: a.slice(8) });
  if (a === 'unity' || a.indexOf('apikey:') === 0) return t('run.unity');
  return a;
}

function runPanel(run) {
  var k = K();
  var body = h('div', { class: 'ik-stack' }, k.skeleton('60%', '14px'), k.skeleton('100%', '160px'));
  var m = ikModal({ id: 'run', title: t('run.title'), desc: k.fmtDate(run.createdAt) + ' · ' + t('run.' + run.source) + ' · ' + ikActor(run.actor), body: body, foot: [k.button({ variant: 'secondary', label: t('close'), onclick: function () { m.close(); } })] });
  api('GET', IK_BASE + '/runs/' + run.id).then(function (d) {
    clear(body);
    body.appendChild(summaryTags(d.summary));
    body.appendChild(h('div', { class: 'ik-mini' }, runRowsTable(d.rows)));
  }, function (err) { clear(body).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) })); });
}

function ikSettingsPage(root) {
  var k = K();
  var page = 'itemkinds/settings';
  var frame = pageFrame(page, t('desc.' + page));
  clear(root).appendChild(frame.el);
  frame.content.appendChild(k.card({ title: ' ', body: h('div', { class: 'ik-stack' }, k.skeleton('50%', '14px'), k.skeleton('100%', '36px'), k.skeleton('100%', '36px')) }));
  Promise.all([api('GET', IK_BASE + '/settings'), loadLanguages(), loadCurrencies()]).then(function (res) {
    var d = res[0];
    var cur = JSON.parse(JSON.stringify(d.settings));
    var r = cur.routing || {};
    var sel = function (name, value, list, label) {
      var s = k.select(list, value, null, { 'aria-label': label });
      s.select.setAttribute('name', name);
      return s;
    };
    var num = function (name, value) { return k.input({ name: name, inputmode: 'numeric', dir: 'ltr', value: value == null ? '' : k.digits(String(value)) }); };
    var on = k.toggle(!!r.enabled, t('s.enabled'));
    on.setAttribute('data-ik-field', 'routing.enabled');
    var link = k.toggle(!!r.linkWritesUnity, t('s.linkWritesUnity'));
    link.setAttribute('data-ik-field', 'routing.linkWritesUnity');
    var missing = sel('routing.onMissingRef', r.onMissingRef, [{ value: 'pending', label: t('mr.pending') }, { value: 'reject', label: t('mr.reject') }], t('s.onMissingRef'));
    var del = sel('routing.onDelete', r.onDelete, [{ value: 'deactivate', label: t('od.deactivate') }, { value: 'keep', label: t('od.keep') }], t('s.onDelete'));
    var depth = num('routing.maxDepth', r.maxDepth);
    var keep = num('routing.keepRuns', r.keepRuns);
    var depthField = k.field({ label: t('s.maxDepth'), control: depth, hint: t('s.maxDepthHint') });
    var keepField = k.field({ label: t('s.keepRuns'), control: keep, hint: t('s.keepRunsHint') });
    var prof = sel('inventory.profile', (cur.inventory || {}).profile || 'ask', ['ask', 'always', 'never'].map(function (x) { return { value: x, label: t('pr.' + x) }; }), t('s.profile'));
    clear(frame.content);
    frame.content.appendChild(k.card({ title: t('s.routing'), desc: t('s.routingHint'), body: h('div', { class: 'ik-stack ik-stack--lg', 'data-ik-section': 'routing' },
      h('div', { class: 'ik-toggle-row' }, on),
      h('div', { class: 'ik-grid' }, k.field({ label: t('s.onMissingRef'), control: missing }), k.field({ label: t('s.onDelete'), control: del })),
      h('div', { class: 'ik-toggle-row' }, link, h('p', { class: 'ik-sec-desc', text: t('s.linkHint') })),
      h('details', { class: 'ik-tech' }, h('summary', {}, k.icon('sliders'), k.label(t('s.advanced'))), h('div', { class: 'ik-grid ik-tech-body' }, depthField, keepField))) }));
    frame.content.appendChild(k.card({ title: t('s.inventory'), desc: t('s.inventoryHint'), body: h('div', { 'data-ik-section': 'inventory' }, k.field({ label: t('s.profile'), control: prof })) }));
    var kindForms = [];
    (d.kinds || []).forEach(function (kd) {
      var cfg = (cur.kinds || {})[kd.key] || {};
      var enabled = k.toggle(cfg.enabled !== false, t('s.kindEnabled'));
      enabled.setAttribute('data-ik-field', 'kinds.' + kd.key + '.enabled');
      var merged = {};
      Object.keys(kd.defaults || {}).forEach(function (x) { merged[x] = kd.defaults[x]; });
      Object.keys(cfg).forEach(function (x) { merged[x] = cfg[x]; });
      var form = ikForm(kd.settings || [], merged, { name: 'kinds.' + kd.key, editAll: true });
      var owners = (kd.ownership || []).map(function (o) {
        var val = ((cur.ownership || {})[kd.key] || {})[o.field] || o.value || o['default'] || 'unity';
        var seg = k.seg([{ value: 'unity', label: t('own.unity') }, { value: 'console', label: t('own.console') }], val, function (v) { val = v; }, textOf(o.label, o.field));
        seg.setAttribute('data-ik-owner', kd.key + '.' + o.field);
        return { o: o, get: function () { return val; }, el: h('div', { class: 'ik-own-row' }, k.label(textOf(o.label, o.field)), seg) };
      });
      kindForms.push({ k: kd, enabled: enabled, form: form, owners: owners, base: cfg });
      frame.content.appendChild(k.card({ title: t('s.kind', { name: textOf(kd.label, kd.key) }), body: h('div', { class: 'ik-stack ik-stack--lg', 'data-ik-section': 'kind-' + kd.key },
        h('div', { class: 'ik-toggle-row' }, enabled),
        form.editable,
        owners.length ? h('div', { class: 'ik-stack' }, h('p', { class: 'ik-sub-title', text: t('s.ownership') }), h('p', { class: 'ik-sec-desc', text: t('s.hint.ownership') }), h('div', { class: 'ik-own' }, owners.map(function (x) { return x.el; }))) : null) }));
    });
    var msg = h('div', { 'data-ik-msg': '', class: 'ik-save-msg' });
    var meta = h('p', { class: 'ik-sec-desc', 'data-ik-updated': '' });
    var paintMeta = function (x) { meta.textContent = x.updatedBy ? t('updated', { by: ikActor(x.updatedBy), at: k.fmtDate(x.updatedAt) }) : ''; };
    paintMeta(d);
    var save = k.button({ variant: 'primary', label: t('save') });
    save.setAttribute('data-ik-save', page);
    frame.content.appendChild(h('div', { class: 'ik-savebar' }, meta, msg, save));
    save.addEventListener('click', function () {
      clear(msg);
      depthField.setError('');
      keepField.setError('');
      var errors = [];
      var n = function (el, fld, label) { var v = Number(latinNumber(el.value)); if (latinNumber(el.value) === '' || !isFinite(v)) { fld.setError(t('s.badNumber', { field: label })); errors.push(t('s.badNumber', { field: label })); return 0; } return Math.round(v); };
      cur.routing = { enabled: on.getAttribute('aria-checked') === 'true', onMissingRef: missing.value, onDelete: del.value, linkWritesUnity: link.getAttribute('aria-checked') === 'true', maxDepth: n(depth, depthField, t('s.maxDepth')), keepRuns: n(keep, keepField, t('s.keepRuns')) };
      cur.inventory = { profile: prof.value };
      cur.kinds = cur.kinds || {};
      cur.ownership = cur.ownership || {};
      kindForms.forEach(function (kf) {
        var v = kf.form.read(JSON.parse(JSON.stringify(kf.base)), errors);
        v.enabled = kf.enabled.getAttribute('aria-checked') === 'true';
        cur.kinds[kf.k.key] = v;
        var own = {};
        kf.owners.forEach(function (x) { if (x.get() !== (x.o['default'] || 'unity')) own[x.o.field] = x.get(); });
        cur.ownership[kf.k.key] = own;
      });
      if (errors.length) { msg.appendChild(k.notice({ tone: 'bad', text: errors[0] })); return; }
      save.busy(true);
      api('PUT', IK_BASE + '/settings', cur).then(function (out) {
        save.busy(false);
        cur = JSON.parse(JSON.stringify(out.settings));
        paintMeta(out);
        toast('success', t('saved'));
        ikLoadKinds(true);
      }, function (err) {
        save.busy(false);
        msg.appendChild(k.notice({ tone: 'bad', text: ikErrText(err) }));
      });
    });
  }, function (err) {
    clear(frame.content).appendChild(k.notice({ tone: 'bad', text: ikErrText(err) }));
  });
}

var IK_ROOT = 'itemkinds-root';
var IK_STATIC = ['routes', 'runs', 'settings'];
var IK_HASH = /^#\/(itemkinds)(?:\/([^/?]*))?(?:\/([^/?]+))?(?:\/([^/?]+))?/;
var ikPending = null;
var ikRouter = null;
var ikMounted = null;
var ikScheduled = false;
var ikFetched = false;

function ikRoute(hash) {
  var m = IK_HASH.exec(hash === undefined ? location.hash : hash);
  if (!m) return null;
  if (m[2] === 'kind' && m[3] && m[4]) return 'itemkinds/item';
  if (m[2] === 'kind' && m[3]) return 'itemkinds/kind';
  if (IK_STATIC.indexOf(m[2]) !== -1) return 'itemkinds/' + m[2];
  if (m[2] === 'start') return 'itemkinds/start';
  var first = (ikKindCache || []).filter(function (k) { return k.enabled !== false; })[0];
  return first ? 'itemkinds/kind' : 'itemkinds/start';
}

function ikAllowed() {
  return !!token();
}

function ikNavItems() {
  var out = [];
  (ikKindCache || []).forEach(function (k) {
    if (k.enabled === false) return;
    out.push({ id: 'itemkinds/kind/' + k.key, label: textOf(k.label, k.key) });
  });
  IK_STATIC.forEach(function (p) { out.push({ id: 'itemkinds/' + p, label: t('nav.itemkinds/' + p) }); });
  return out;
}

function ikTitle() {
  var page = ikRoute();
  if (!page) return '';
  if (page === 'itemkinds/kind' || page === 'itemkinds/item') {
    var k = ikKind(decodeURIComponent(location.hash.split('?')[0].split('/')[3] || ''));
    return t('group.itemkinds') + ' - ' + (k ? textOf(k.label, k.key) : '');
  }
  return t('group.itemkinds') + ' - ' + t('nav.' + page);
}

function ikAddRoutes() {
  var nc = window.NakamaConsole;
  var r = nc && nc.router;
  if (!r || ikRouter) return !!ikRouter;
  try {
    var layout = r.resolve('/').matched[0];
    if (!r.hasRoute('itemkinds')) {
      r.addRoute({ path: '/itemkinds/:rest(.*)*', component: layout.components.default, meta: { requiresAuth: true }, children: [{ path: '', name: 'itemkinds', component: { name: 'ItemKindsPage', render: function () { return null; } }, meta: { get title() { return ikTitle(); } } }] });
    }
    ikRouter = r;
  } catch (e) {
    return false;
  }
  if (ikPending) {
    var target = ikPending;
    ikPending = null;
    r.replace(target.slice(1));
  }
  return true;
}

function ikActiveId() {
  var page = ikRoute();
  if (page === 'itemkinds/kind' || page === 'itemkinds/item') return 'itemkinds/kind/' + (location.hash.split('?')[0].split('/')[3] || '');
  return page;
}

function ikNavLink(item, active) {
  var on = item.id === active;
  return h('li', {}, h('a', { href: '#/' + item.id, 'data-ik-nav': item.id, 'aria-current': on ? 'page' : null,
    class: 'h-[37px] px-3 py-2 flex items-center gap-2 text-secondary-800 hover:text-primary-700 dark:text-[#afbccb] dark:hover:text-primary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-md border-l-[2px] border-transparent' + (on ? ' !text-primary-700 dark:!text-primary-300 !bg-secondary-50 dark:!bg-secondary-800 !border-primary-700' : '') },
    h('div', { class: 'font-medium relative truncate flex-1' }, h('span', { text: item.label }))));
}

function ikModOn(id) {
  var M = window.NakamaConsole && window.NakamaConsole.modules;
  return !M || !M.on || M.on(id);
}

function ikSyncNav() {
  var dev = document.querySelector('.x-drawer a[href="#/api-explorer"], .x-drawer a[href="#/runtime"]');
  var group = dev && dev.closest('.x-drawer .grid > div');
  var existing = document.querySelectorAll('[data-ik-group]');
  if (!group || !ikAllowed() || !ikModOn('itemkinds')) { Array.prototype.forEach.call(existing, function (e) { e.remove(); }); return; }
  var target = document.querySelector('.x-drawer [data-cup-group]') || document.querySelector('.x-drawer [data-clan-group="trophies"]') || document.querySelector('.x-drawer [data-quiz-group]') || document.querySelector('.x-drawer [data-campaign-group]') || document.querySelector('.x-drawer [data-shopx-group]') || document.querySelector('.x-drawer [data-account-group]') || document.querySelector('.x-drawer [data-analytics-group]') || group;
  var active = ikActiveId();
  var items = ikMenuItems();
  if (!items.length) { Array.prototype.forEach.call(existing, function (e) { e.remove(); }); return; }
  var key = ikLang() + '|' + active + '|' + items.map(function (i) { return i.id + ':' + i.label; }).join(',');
  var mine = document.querySelector('[data-ik-group="itemkinds"]');
  if (mine && existing.length === 1 && mine.getAttribute('data-key') === key && mine.nextElementSibling === target) return;
  Array.prototype.forEach.call(existing, function (e) { e.remove(); });
  target.before(h('div', { 'data-ik-group': 'itemkinds', 'data-plane-group': 'itemkinds', 'data-l10n-skip': '', 'data-key': key, class: 'eco-nav-next' },
    h('div', { class: 'mb-2 text-secondary-500 font-bold tracking-wide uppercase truncate h-4 px-3 text-[10px]', text: t('group.itemkinds') }),
    h('nav', { 'aria-label': t('group.itemkinds') }, h('ul', { class: 'space-y-0.5' }, items.map(function (i) { return ikNavLink(i, active); })))));
}

function ikShowMains() {
  var hidden = document.querySelectorAll('[data-ik-hidden]');
  for (var i = 0; i < hidden.length; i++) { hidden[i].style.display = ''; hidden[i].removeAttribute('data-ik-hidden'); }
}

function ikUnmount() {
  var root = document.getElementById(IK_ROOT);
  if (root) root.remove();
  ikShowMains();
  closePanel();
  ikCloseModals();
  ikMounted = null;
}

function ikRender(page, root) {
  if (page === 'itemkinds/kind') {
    var key = location.hash.split('?')[0].split('/')[3] || '';
    if (!key && ikKindCache && ikKindCache[0]) { location.replace('#/itemkinds/kind/' + ikKindCache[0].key); return; }
    kindPage(root);
  } else if (page === 'itemkinds/item') itemPage(root);
  else if (page === 'itemkinds/routes') routesPage(root);
  else if (page === 'itemkinds/runs') runsPage(root);
  else ikSettingsPage(root);
}

function ikSync() {
  ikAddRoutes();
  if (ikAllowed() && !ikFetched && !ikKindLoading) {
    ikFetched = true;
    ikLoadKinds().then(function () { ikMounted = null; ikSchedule(); }, function () { ikFetched = false; });
  }
  if (!ikAllowed()) ikFetched = false;
  var page = ikRoute();
  ikSyncNav();
  if (!page) { if (ikMounted || document.getElementById(IK_ROOT)) ikUnmount(); return; }
  var mains = document.querySelectorAll('#main > main');
  if (!mains.length) return;
  for (var i = 0; i < mains.length; i++) {
    if (mains[i].style.display !== 'none') { mains[i].style.display = 'none'; mains[i].setAttribute('data-ik-hidden', ''); }
  }
  var root = document.getElementById(IK_ROOT);
  if (!root) {
    root = h('div', { id: IK_ROOT, class: 'flex flex-col flex-1 pt-4', 'data-l10n-skip': '', 'data-ik': 'root' });
    ikMounted = null;
  }
  if (root.previousElementSibling !== mains[mains.length - 1]) mains[mains.length - 1].after(root);
  if (!ikKindCache) {
    if (ikMounted !== 'loading') { ikMounted = 'loading'; clear(root).appendChild(h('p', { class: 'px-6 text-sm text-secondary-500', text: t('loading') })); }
    return;
  }
  var key = page + '|' + ikLang() + '|' + ikModOn('itemkinds') + '|' + location.hash.split('?')[0];
  if (ikMounted !== key) {
    ikMounted = key;
    closePanel();
  ikCloseModals();
    if (ikModOn('itemkinds')) ikRender(page, root);
    else window.NakamaConsole.modules.offPage(root, 'itemkinds');
  }
}

function ikSchedule() {
  if (ikScheduled) return;
  ikScheduled = true;
  requestAnimationFrame(function () { ikScheduled = false; ikSync(); });
}

function ikBoot() {
  window.addEventListener('hashchange', ikSchedule);
  window.addEventListener('popstate', ikSchedule);
  window.addEventListener('nakama-console:ready', ikSchedule);
  window.addEventListener('nakama-console:modules', ikSchedule);
  new MutationObserver(ikSchedule).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function () { ikMounted = null; ikSchedule(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var waited = 0;
  var poll = setInterval(function () {
    waited += 100;
    if (ikAddRoutes() || waited > 8000) clearInterval(poll);
  }, 100);
  ikSync();
}

function ikStartPage(root) {
  var k = K();
  var frame = pageFrame('itemkinds/start', '');
  clear(root).appendChild(frame.el);
  var desc = frame.el.querySelector('h1 + p');
  if (desc) desc.remove();
  var card = k.card({ body: k.empty({ icon: 'box', title: t('start.title'), hint: t('start.hint') }) });
  frame.content.appendChild(card);
}

function ikMenuItems() {
  if (window.NakamaPp && !(ikKindCache || []).some(function (k) { return k.enabled !== false; })) return [];
  if (!ikKindCache) return [{ id: 'itemkinds', label: t('nav.itemkinds/start') }];
  var items = ikNavItems();
  if (!ikKindCache.some(function (k) { return k.enabled !== false; })) items.unshift({ id: 'itemkinds/start', label: t('nav.itemkinds/start') });
  return items;
}

window.NakamaItemKinds = { version: 1, pages: function () {
  return ikMenuItems().map(function (i) { return { id: i.id, group: 'itemkinds', href: '#/' + i.id, label: i.label }; });
}, reload: function () { return ikLoadKinds(true).then(function () { ikMounted = null; ikSchedule(); }); } };

if (IK_HASH.test(location.hash)) {
  ikPending = location.hash;
  history.replaceState(history.state, '', location.pathname + location.search + '#/');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ikBoot);
else ikBoot();
})();
