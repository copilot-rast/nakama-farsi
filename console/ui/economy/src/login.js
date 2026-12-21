var LOGIN_METHODS = ['device', 'custom', 'email', 'google', 'apple', 'facebook', 'steam', 'gameCenter', 'phone'];
var LOGIN_GOOGLE_PLATFORMS = ['web', 'android', 'ios'];

PH_ICONS.lock = '<path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z"/>';

function loginMethodRows() {
  var out = [];
  for (var i = 0; i < LOGIN_METHODS.length; i += 3) {
    out.push({ type: 'row', fields: LOGIN_METHODS.slice(i, i + 3).map(function (m) {
      return { name: 'methods.' + m, type: 'bool', inline: true, label: 'lg.method.' + m };
    }) });
  }
  return out;
}

var LOGIN_GOOGLE_COLS = [
  { name: 'platform', type: 'select', label: 'f.lg.platform', required: true, options: function () { return LOGIN_GOOGLE_PLATFORMS.map(function (p) { return { value: p, label: t('lg.platform.' + p) }; }); } },
  { name: 'clientId', type: 'text', ltr: true, mono: true, wide: true, label: 'f.lg.clientId', required: true },
  { name: 'label', type: 'text', label: 'f.lg.clientLabel', optional: true }
];

function loginFields() {
  return [].concat(
    [{ type: 'heading', label: 'lg.methods' }],
    loginMethodRows(),
    [
      { type: 'heading', label: 'lg.google' },
      { name: 'googleClients', type: 'rows', label: 'f.lg.googleClients', hint: 'f.lg.googleClients.hint', addLabel: 'lg.google.add', emptyText: 'lg.google.empty', max: 20, empty: [], columns: LOGIN_GOOGLE_COLS, newRow: function () { return { platform: 'web', clientId: '', label: '' }; } },
      { name: 'emailCollision', type: 'select', label: 'f.lg.collision', hint: 'f.lg.collision.hint', required: true, noPlaceholder: true, options: function () { return ['link_verified', 'refuse'].map(function (v) { return { value: v, label: t('lg.collision.' + v) }; }); } },
      { type: 'heading', label: 'lg.email' },
      { type: 'row', fields: [
        { name: 'unverifiedLogin', type: 'bool', inline: true, label: 'f.lg.unverifiedLogin', hint: 'f.lg.unverifiedLogin.hint' },
        { name: 'codes.sandbox', type: 'bool', inline: true, label: 'f.lg.sandbox', hint: 'f.lg.sandbox.hint' }
      ] },
      { type: 'row', fields: [
        { name: 'codes.resetEnabled', type: 'bool', inline: true, label: 'f.lg.resetEnabled' },
        { name: 'codes.verifyEnabled', type: 'bool', inline: true, label: 'f.lg.verifyEnabled' }
      ] },
      { type: 'row', fields: [
        { name: 'codes.verifyOnSignup', type: 'bool', inline: true, label: 'f.lg.verifyOnSignup', hint: 'f.lg.verifyOnSignup.hint' },
        { name: 'codes.verifyOnReset', type: 'bool', inline: true, label: 'f.lg.verifyOnReset', hint: 'f.lg.verifyOnReset.hint' }
      ] },
      { name: 'codes.logoutOnReset', type: 'bool', inline: true, label: 'f.lg.logoutOnReset', hint: 'f.lg.logoutOnReset.hint' },
      { type: 'heading', label: 'lg.codes' },
      { type: 'row', fields: [
        { name: 'codes.codeLength', type: 'number', label: 'f.lg.codeLength', required: true, min: 4, max: 10 },
        { name: 'codes.ttlSeconds', type: 'number', label: 'f.lg.ttl', hint: 'f.lg.ttl.hint', required: true, min: 60, max: 86400 }
      ] },
      { type: 'row', fields: [
        { name: 'codes.maxAttempts', type: 'number', label: 'f.lg.attempts', required: true, min: 1, max: 20 },
        { name: 'codes.resendSeconds', type: 'number', label: 'f.lg.resend', required: true, min: 10, max: 3600 }
      ] },
      { type: 'row', fields: [
        { name: 'codes.emailHourly', type: 'number', label: 'f.lg.emailHourly', required: true, min: 1, max: 100 },
        { name: 'codes.emailDaily', type: 'number', label: 'f.lg.emailDaily', required: true, min: 1, max: 1000, check: function (v, vals) { var hr = vals.codes && vals.codes.emailHourly; return v != null && hr != null && Number(v) < Number(hr) ? t('code.DAILY_BELOW_HOURLY') : null; } }
      ] },
      { name: 'codes.ipHourly', type: 'number', label: 'f.lg.ipHourly', hint: 'f.lg.ipHourly.hint', required: true, min: 1, max: 10000 },
      { type: 'heading', label: 'lg.templates' },
      { name: 'placeholders', type: 'static', readonly: true, label: 'lg.placeholders', render: function () { return h('span', { class: 'text-sm', dir: 'ltr', text: '{code}  {minutes}  {app}  {email}' }); } },
      tr('templates.resetSubject', { label: 'f.lg.resetSubject', required: true, max: 200 }),
      tr('templates.resetBody', { label: 'f.lg.resetBody', hint: 'f.lg.body.hint', multiline: true, rows: 5, required: true, max: 4000 }),
      tr('templates.verifySubject', { label: 'f.lg.verifySubject', required: true, max: 200 }),
      tr('templates.verifyBody', { label: 'f.lg.verifyBody', hint: 'f.lg.body.hint', multiline: true, rows: 4, required: true, max: 4000 })
    ]);
}

function loginNotices(v, meta) {
  var box = h('div', { class: 'flex flex-col gap-2 mb-4', 'data-login-notices': '' });
  var clients = (v.googleClients || []).filter(function (c) { return c && c.clientId; });
  if (v.methods && v.methods.google && !clients.length) box.appendChild(notice('warning', t('lg.notice.google')));
  if (meta.mailMode === 'none' && !(v.codes && v.codes.sandbox)) box.appendChild(notice('warning', t('lg.notice.mail'), h('a', { href: hashFor('email'), class: 'eco-link text-sm', text: t('lg.notice.mail.setup') })));
  if (v.codes && v.codes.sandbox) box.appendChild(notice('warning', t('lg.notice.sandbox')));
  if (v.methods && v.methods.phone && meta.otpEnabled === false) box.appendChild(notice('secondary', t('lg.notice.otp'), h('a', { href: hashFor('otp'), class: 'eco-link text-sm', text: t('tab.otp') })));
  return box;
}

function loginSettingsPage(container) {
  var frame = tabFrame(t('desc.login'));
  clear(container).appendChild(frame.el);
  var meta = {};
  var head = h('div', {});
  var page = apiPage(baseApi, '/login-settings', null, function (values) {
    meta = { mailMode: values.mailMode, otpEnabled: values.otpEnabled };
    return loginFields();
  }, {
    id: 'login',
    onchange: function (v) { clear(head).appendChild(loginNotices(v, meta)); },
    fixPayload: function (p) {
      p.googleClients = (p.googleClients || []).filter(function (c) { return c && (c.clientId || c.label); }).map(function (c) { return { platform: c.platform || 'web', clientId: c.clientId || '', label: c.label || '' }; });
      delete p.mailMode;
      delete p.otpEnabled;
      return p;
    }
  });
  frame.content.appendChild(head);
  frame.content.appendChild(page.el);
  page.load();
  var session = sessionLifetimeCard();
  session.el.classList.add('mt-6');
  frame.content.appendChild(session.el);
  session.load();
}

function slRound(v, step) {
  return Math.round(v / step) * step;
}

function slHours(sec) {
  return sec ? slRound(sec / 3600, 0.01) : null;
}

function slDays(sec) {
  return sec ? slRound(sec / 86400, 0.01) : null;
}

function slSpan(sec) {
  sec = Number(sec) || 0;
  if (sec >= 86400 && sec % 86400 === 0) return t('sl.span.days', { n: fmtNum(sec / 86400) });
  if (sec >= 86400) return t('sl.span.days', { n: fmtNum(slRound(sec / 86400, 0.1)) });
  if (sec >= 3600) return t('sl.span.hours', { n: fmtNum(slRound(sec / 3600, 0.1)) });
  if (sec >= 60) return t('sl.span.minutes', { n: fmtNum(Math.round(sec / 60)) });
  return t('sl.span.seconds', { n: fmtNum(sec) });
}

function sessionLifetimeFields(meta) {
  var cfg = meta.config || {};
  return [
    { type: 'row', fields: [
      { name: 'accessHours', type: 'number', label: 'f.sl.access', hint: 'f.sl.access.hint', int: false, optional: true, min: 1 / 60, max: 720 },
      { name: 'refreshDays', type: 'number', label: 'f.sl.refresh', hint: 'f.sl.refresh.hint', int: false, optional: true, min: 1 / 24, max: 730,
        check: function (v, vals) {
          var a = vals.accessHours != null && vals.accessHours !== '' ? Number(vals.accessHours) * 3600 : Number(cfg.accessSec || 0);
          var r = v != null && v !== '' ? Number(v) * 86400 : Number(cfg.refreshSec || 0);
          return r && a && r < a ? t('code.REFRESH_BELOW_ACCESS') : null;
        } }
    ] }
  ];
}

function sessionLifetimeInfo(meta, reset) {
  var eff = meta.effective || {};
  function line(label, sec, source) {
    return h('div', { class: 'flex flex-wrap items-center gap-2 text-sm', 'data-sl-effective': label },
      h('span', { class: 'text-secondary-500 dark:text-secondary-400', text: t('sl.effective.' + label) }),
      h('span', { class: 'font-medium tabular-nums text-secondary-800 dark:text-secondary-100', text: slSpan(sec) }),
      h('span', { class: 'eco-badge text-xs rounded-md px-2 py-0.5 bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300', 'data-sl-source': source, text: t('sl.source.' + source) }));
  }
  var custom = eff.accessSource === 'console' || eff.refreshSource === 'console';
  return h('div', { class: 'flex flex-col gap-2 border-t border-secondary-200 dark:border-secondary-700 pt-4 mb-2', 'data-sl-info': '' },
    line('access', eff.accessSec, eff.accessSource || 'config'),
    line('refresh', eff.refreshSec, eff.refreshSource || 'config'),
    h('p', { class: 'text-xs text-secondary-500 dark:text-secondary-400', text: t('sl.note') }),
    custom ? h('div', { class: 'flex' }, button({ variant: 'link', size: 'sm', icon: 'refresh', label: t('sl.reset'), onclick: reset })) : null);
}

function sessionLifetimeCard() {
  var meta = {};
  var page;
  function toForm(res) {
    meta = res || {};
    var st = meta.settings || {};
    return { accessHours: slHours(st.accessSec), refreshDays: slDays(st.refreshSec) };
  }
  function call(method, path, body) {
    if (method === 'PUT') {
      var payload = {
        accessSec: body.accessHours == null || body.accessHours === '' ? 0 : Math.round(Number(body.accessHours) * 3600),
        refreshSec: body.refreshDays == null || body.refreshDays === '' ? 0 : Math.round(Number(body.refreshDays) * 86400)
      };
      return baseApi('PUT', path, payload).then(toForm, function (err) {
        if (err && err.field === 'accessSec') err.field = 'accessHours';
        if (err && err.field === 'refreshSec') err.field = 'refreshDays';
        throw err;
      });
    }
    return baseApi(method, path, body).then(toForm);
  }
  function reset() {
    confirmModal({ title: t('sl.reset.title'), text: t('sl.reset.text'), ok: t('sl.reset') }).then(function (ok) {
      if (!ok) return;
      baseApi('DELETE', '/session-lifetime').then(function () {
        toast('success', t('saved'));
        page.load();
      }, function (err) { toast('error', errorText(err)); });
    });
  }
  page = apiPage(call, '/session-lifetime', 'sl.title', function () { return sessionLifetimeFields(meta); }, {
    id: 'session-lifetime',
    desc: 'sl.desc',
    onchange: function (v, extra) { clear(extra).appendChild(sessionLifetimeInfo(meta, reset)); }
  });
  return page;
}
