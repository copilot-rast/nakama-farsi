function kitText(fa, en) {
  return lang() === 'fa' ? fa : en;
}

function kitPage(root) {
  clear(root);
  var T = kitText;
  var page = h('div', { class: 'k-page', 'data-kit-page': '' });

  page.appendChild(kPageHead({
    title: T('کیت رابط', 'Interface kit'),
    desc: T('همهٔ قطعه‌های مشترک کنسول در همهٔ حالت‌ها. صفحه‌ها فقط از همین‌ها ساخته می‌شوند.', 'Every shared console part in every state. Pages are built from these only.'),
    actions: [
      kButton({ variant: 'secondary', icon: 'upload', label: T('خروجی', 'Export') }),
      kButton({ variant: 'primary', icon: 'plus', label: T('بازیکن تازه', 'New player') })
    ]
  }));

  page.appendChild(h('div', { class: 'k-grid k-grid--4' },
    kKpi({ label: T('آنلاین الان', 'Online now'), value: fmtNum(128), icon: 'users', delta: { dir: 'up', text: fmtNum(12, { signDisplay: 'exceptZero' }) }, hint: T('نسبت به یک ساعت پیش', 'vs an hour ago') }),
    kKpi({ label: T('بازیکن تازه', 'New players'), value: fmtNum(0), icon: 'players', delta: { dir: 'flat', text: fmtNum(0) }, hint: T('دیروز', 'yesterday') }),
    kKpi({ label: T('خرید امروز', 'Purchases today'), value: fmtNum(1204), icon: 'payments', delta: { dir: 'down', text: fmtNum(-0.03, { style: 'percent', signDisplay: 'exceptZero' }) }, hint: T('نسبت به دیروز', 'vs yesterday') }),
    kKpi({ label: T('درآمد امروز', 'Revenue today'), value: fmtNum(42.8), unit: T('میلیون تومان', 'M toman'), icon: 'cash', delta: { dir: 'up', text: fmtNum(0.08, { style: 'percent', signDisplay: 'exceptZero' }) }, hint: T('نسبت به دیروز', 'vs yesterday') })));

  var busy = kButton({ variant: 'primary', icon: 'check', label: T('ذخیره', 'Save') });
  busy.busy(true, T('در حال ذخیره…', 'Saving…'));
  page.appendChild(kCard({
    title: T('دکمه‌ها', 'Buttons'),
    desc: T('چهار نوع، دو اندازه، با آیکون، فقط آیکون، در حال کار و غیرفعال.', 'Four variants, two sizes, with icon, icon only, busy and disabled.'),
    body: h('div', { class: 'k-stack' },
      h('div', { class: 'k-row' },
        kButton({ variant: 'primary', label: T('ذخیره', 'Save') }),
        kButton({ variant: 'secondary', label: T('انصراف', 'Cancel') }),
        kButton({ variant: 'ghost', label: T('بیشتر', 'More') }),
        kButton({ variant: 'danger', icon: 'trash', label: T('حذف', 'Delete') }),
        busy,
        kButton({ variant: 'primary', label: T('غیرفعال', 'Disabled'), disabled: true })),
      h('div', { class: 'k-row' },
        kButton({ variant: 'primary', size: 'sm', icon: 'plus', label: T('افزودن', 'Add') }),
        kButton({ variant: 'secondary', size: 'sm', icon: 'refresh', label: T('تازه‌سازی', 'Refresh') }),
        kButton({ variant: 'ghost', size: 'sm', label: T('همه', 'All') }),
        kButton({ variant: 'secondary', icon: 'refresh', title: T('تازه‌سازی', 'Refresh') }),
        kButton({ variant: 'ghost', icon: 'dots', title: T('کارها', 'Actions') }),
        kButton({ variant: 'ghost', size: 'sm', icon: 'close', title: T('بستن', 'Close') })))
  }));

  var name = kField({ label: T('نام نمایشی', 'Display name'), control: kInput({ value: T('علی رضایی', 'Ali Rezaei'), dir: 'auto' }), hint: T('در بازی به بقیه نشان داده می‌شود.', 'Shown to other players in the game.') });
  var mail = kField({ label: T('ایمیل', 'Email'), control: kInput({ value: 'ali@example', dir: 'ltr', type: 'email' }) });
  mail.setError(T('ایمیل کامل نیست.', 'The email is not complete.'));
  var formBody = h('div', { class: 'k-form' },
    h('div', { class: 'k-grid k-grid--2' },
      name,
      mail,
      kField({ label: T('نقش', 'Role'), control: kSelect([{ value: 'p', label: T('بازیکن', 'Player') }, { value: 'm', label: T('ناظر', 'Moderator') }, { value: 'a', label: T('مدیر', 'Admin') }, { value: 's', label: T('پشتیبان', 'Support') }], 'p') }),
      kField({ label: T('شناسه', 'ID'), optional: T('اختیاری', 'optional'), control: kInput({ value: '1d294bfe-575b-42b7', dir: 'ltr', class: 'k-input k-mono', disabled: true }) })),
    kField({ label: T('یادداشت', 'Note'), control: kTextarea({ placeholder: T('چیزی که بقیهٔ ناظرها باید بدانند', 'Something other moderators should know') }) }),
    h('div', { class: 'k-row k-row--wide' },
      kSwitch(true, T('حساب فعال است', 'Account is active')),
      kSwitch(false, T('سکوت در گفتگو', 'Muted in chat')),
      kCheck(true, T('ارسال اعلان', 'Send a notification')),
      kSeg([{ value: 'd', label: T('روز', 'Day') }, { value: 'w', label: T('هفته', 'Week') }, { value: 'm', label: T('ماه', 'Month') }], 'w', null, T('بازه', 'Range'))));
  page.appendChild(kCard({
    title: T('فرم', 'Form'),
    desc: T('برچسب بالای فیلد، راهنما و خطا زیر آن.', 'Label above the field, hint and error below it.'),
    body: formBody,
    foot: [kButton({ variant: 'secondary', label: T('انصراف', 'Cancel') }), kButton({ variant: 'primary', label: T('ذخیرهٔ تغییرات', 'Save changes') })]
  }));

  page.appendChild(h('div', { class: 'k-grid k-grid--2' },
    kCard({
      title: T('برچسب‌ها', 'Tags'),
      body: h('div', { class: 'k-row' },
        kTag(T('فعال', 'Active'), 'ok', true),
        kTag(T('در انتظار', 'Pending'), 'warn', true),
        kTag(T('مسدود', 'Banned'), 'bad', true),
        kTag(T('تازه', 'New'), 'info'),
        kTag(T('سیستمی', 'System'), 'mute'),
        kTag('iOS', 'mute'))
    }),
    kCard({
      title: T('پیام‌ها', 'Notices'),
      body: h('div', { class: 'k-stack' },
        kNotice({ tone: 'info', text: T('تغییرها بعد از انتشار برای بازیکنان دیده می‌شوند.', 'Changes reach players after you publish.') }),
        kNotice({ tone: 'ok', text: T('تنظیمات ذخیره شد.', 'Settings saved.') }),
        kNotice({ tone: 'warn', title: T('یک مورد نیاز به رسیدگی دارد', 'One item needs attention'), text: T('یک محتوا منتظر بررسی است.', 'One content item is waiting for review.'), action: kButton({ variant: 'secondary', size: 'sm', label: T('دیدن', 'View') }) }),
        kNotice({ tone: 'bad', text: T('اتصال به سرور قطع شد.', 'The connection to the server dropped.') }))
    })));

  var rows = [
    { id: '03e8fea8-7fac-41ec', user: 'PPHtbdMMEd', name: T('سارا', 'Sara'), status: kTag(T('فعال', 'Active'), 'ok', true), seen: T(localDigits('7 آبان'), 'Oct 29'), coins: fmtNum(12400) },
    { id: '0fee58ff-58a8-4a9e', user: 'iGPywCogcE', name: '', status: kTag(T('در انتظار', 'Pending'), 'warn', true), seen: T(localDigits('20 آبان'), 'Nov 11'), coins: fmtNum(0) },
    { id: '1563601c-4bda-4c95', user: 'mltestdevicemfa', name: T('محمد', 'Mohammad'), status: kTag(T('مسدود', 'Banned'), 'bad', true), seen: T(localDigits('19 آبان'), 'Nov 10'), coins: fmtNum(380) },
    { id: '1d294bfe-575b-42b7', user: 'csYzYgcydH', name: T('نیلوفر', 'Niloufar'), status: kTag(T('فعال', 'Active'), 'ok', true), seen: T(localDigits('9 آبان'), 'Oct 31'), coins: fmtNum(5020) }
  ];
  var cols = [
    { key: 'user', label: T('نام کاربری', 'Username'), main: true },
    { key: 'name', label: T('نام نمایشی', 'Display name') },
    { key: 'status', label: T('وضعیت', 'Status') },
    { key: 'id', label: T('شناسه', 'ID'), mono: true },
    { key: 'coins', label: T('سکه', 'Coins'), num: true, align: 'end' },
    { key: 'seen', label: T('آخرین ورود', 'Last seen'), align: 'end' }
  ];
  var tableCard = kCard({
    title: T('بازیکنان', 'Players'),
    desc: T('جدول با جستجو، فیلتر، کار روی هر ردیف و صفحه‌بندی.', 'A table with search, a filter, row actions and paging.'),
    flush: true,
    body: h('div', {},
      h('div', { class: 'k-card-pad' },
        kToolbar({
          search: kSearch({ placeholder: T('جستجو با نام کاربری، شناسه یا ایمیل', 'Search by username, ID or email') }),
          filters: [kSelect([{ value: '', label: T('همهٔ وضعیت‌ها', 'Any status') }, { value: 'a', label: T('فعال', 'Active') }, { value: 'w', label: T('در انتظار', 'Pending') }, { value: 'b', label: T('مسدود', 'Banned') }], '', null, { 'aria-label': T('وضعیت', 'Status') }), kSwitch(false, T('حذف‌شده‌ها', 'Deleted'))],
          end: [kButton({ variant: 'ghost', icon: 'refresh', title: T('تازه‌سازی', 'Refresh') })]
        })),
      kTable({ columns: cols, rows: rows, onrow: function () {}, actions: function (row, btn) { kMenu(btn, [{ icon: 'edit', label: T('ویرایش', 'Edit') }, { icon: 'copy', label: T('کپی شناسه', 'Copy ID') }, 'sep', { icon: 'ban', label: T('مسدود کردن', 'Ban'), danger: true }]); }, actionsLabel: T('کارها', 'Actions') })),
    foot: kPager({ page: 1, pages: 3, range: localDigits(T('1 تا 20 از 45', '1–20 of 45')), pageText: localDigits(T('صفحهٔ 1 از 3', 'Page 1 of 3')), prevLabel: T('قبلی', 'Previous'), nextLabel: T('بعدی', 'Next'), onpage: function () {} })
  });
  page.appendChild(h('div', { class: 'k-stack' },
    kTabs([{ id: 'acc', label: T('حساب‌ها', 'Accounts'), count: 45 }, { id: 'mod', label: T('مدیریت', 'Moderation') }, { id: 'act', label: T('فعالیت', 'Activity') }], 'acc'),
    tableCard));

  page.appendChild(h('div', { class: 'k-grid k-grid--2' },
    kCard({ title: T('حالت خالی', 'Empty state'), body: kEmpty({ icon: 'players', title: T('هنوز بازیکنی نیست', 'No players yet'), hint: T('بازیکن‌ها بعد از اولین ورود اینجا دیده می‌شوند.', 'Players show up here after they first sign in.'), action: kButton({ variant: 'secondary', size: 'sm', icon: 'plus', label: T('ساخت بازیکن آزمایشی', 'Create a test player') }) }) }),
    kCard({ title: T('در حال بارگذاری', 'Loading'), body: h('div', { class: 'k-stack' }, kSkeleton('60%'), kSkeleton('90%'), kSkeleton('75%'), kSkeleton('40%')) })));

  page.appendChild(kCard({
    title: T('پنجرهٔ تأیید', 'Confirm dialog'),
    body: h('div', { class: 'k-row' },
      kButton({ variant: 'danger', icon: 'trash', label: T('حذف بازیکن…', 'Delete player…'), onclick: function () {
        kDialog({ danger: true, title: T('این بازیکن حذف شود؟', 'Delete this player?'), text: T('حساب و همهٔ داده‌هایش پاک می‌شود و برنمی‌گردد.', 'The account and all its data are removed. This cannot be undone.'), ok: T('حذف', 'Delete'), cancel: T('انصراف', 'Cancel') });
      } }))
  }));

  root.appendChild(page);
}

CUSTOM_PAGES.kit = function (root) { kitPage(root); };
