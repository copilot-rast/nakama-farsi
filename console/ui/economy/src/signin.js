var SIGNIN_ICONS = {
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7C3.42 8.1 7.36 5 12 5s8.58 3.1 9.94 6.65a1 1 0 0 1 0 .7C20.58 15.9 16.64 19 12 19s-8.58-3.1-9.94-6.65z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c4.64 0 8.58 3.1 9.94 6.65a1 1 0 0 1 0 .7 10.8 10.8 0 0 1-1.44 2.49"/><path d="M14.08 14.16a3 3 0 0 1-4.24-4.24"/><path d="M17.48 17.5A10.7 10.7 0 0 1 12 19c-4.64 0-8.58-3.1-9.94-6.65a1 1 0 0 1 0-.7 10.8 10.8 0 0 1 4.45-5.14"/><path d="m2 2 20 20"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>'
};

var SIGNIN = { root: null, app: null, router: null, head: null, headKey: '' };

var SigninPage = {
  name: 'NakamaSignin',
  render: function () { return null; },
  mounted: function () { signinMount(); },
  unmounted: function () { signinUnmount(); }
};

function installSignin(app, r) {
  SIGNIN.app = app;
  SIGNIN.router = r;
  var rec = r.getRoutes().filter(function (x) { return x.name === 'login'; })[0];
  if (!rec || rec.components && rec.components.default === SigninPage) return;
  r.addRoute({ path: rec.path, name: 'login', component: SigninPage, meta: rec.meta });
  r.isReady().then(function () {
    var cur = r.currentRoute.value;
    var stale = cur.name === 'login' && cur.matched.every(function (m) { return m.components.default !== SigninPage; });
    if (stale) r.replace({ path: cur.path, query: cur.query, hash: cur.hash, force: true });
  });
}

function signinStore() {
  var pinia = SIGNIN.app && SIGNIN.app.config.globalProperties.$pinia;
  return pinia && pinia._s && pinia._s.get('auth');
}

function signinHead() {
  var b = BRAND.data || {};
  var name = brandText(b.name) || b.shortName || '';
  var welcome = brandText(b.welcome);
  var key = lang() + '|' + JSON.stringify([b.name, b.shortName, b.logoUrl, b.logoDarkUrl, b.markUrl, b.welcome]);
  if (SIGNIN.head && SIGNIN.headKey === key) return;
  SIGNIN.headKey = key;
  var head = SIGNIN.head;
  if (!head) return;
  var label = localDigits(name || t('brand.neutral'));
  if (SIGNIN.brand) {
    clear(SIGNIN.brand);
    append(SIGNIN.brand, [signinMark(b, name), h('span', { class: 'sg-brand-name', text: label })]);
  }
  if (SIGNIN.footName) SIGNIN.footName.textContent = label;
  clear(head);
  append(head, [
    signinMark(b, name),
    h('h1', { class: 'sg-title', id: 'sg-title', text: localDigits(name || t('brand.neutral')) }),
    h('p', { class: 'sg-sub', text: localDigits(welcome || t('signin.sub')) })
  ]);
}

function signinCalm() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function signinReveal(wrap, on, after) {
  clearTimeout(wrap.sgTimer);
  if (on) {
    wrap.hidden = false;
    void wrap.offsetHeight;
    wrap.classList.add('sg-open');
    return;
  }
  if (wrap.hidden) return;
  wrap.classList.remove('sg-open');
  wrap.sgTimer = setTimeout(function () {
    wrap.hidden = true;
    if (after) after();
  }, signinCalm() ? 0 : 240);
}

function signinVariant() {
  var key = 'nakama.console.signin-variant';
  var ask = (new URLSearchParams(location.search).get('sg') || '').toLowerCase();
  try {
    if (ask === 'a' || ask === 'b') localStorage.setItem(key, ask);
    var kept = localStorage.getItem(key);
    if (kept === 'a' || kept === 'b') return kept;
  } catch (e) {}
  return ask === 'a' ? 'a' : 'b';
}

function signinField(opts) {
  var id = 'sg-' + opts.name;
  var input = h('input', Object.assign({ id: id, name: opts.name, class: 'sg-input', 'aria-describedby': id + '-err', spellcheck: 'false', autocapitalize: 'none' }, opts.attrs));
  var err = h('p', { class: 'sg-err', id: id + '-err' });
  var wrap = h('div', { class: 'sg-reveal', hidden: true }, h('div', { class: 'sg-err-in' }, err));
  var control = h('div', { class: 'sg-control' }, input, opts.after || null);
  var row = h('div', { class: 'sg-field' }, h('label', { class: 'sg-label', for: id, text: opts.label }), control, wrap);
  return {
    row: row,
    input: input,
    error: function (msg) {
      if (msg) {
        err.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        signinReveal(wrap, true);
        return;
      }
      input.removeAttribute('aria-invalid');
      signinReveal(wrap, false, function () { err.textContent = ''; });
    }
  };
}

function signinSlide(box, change, forward) {
  if (signinCalm() || !box.animate) { change(); return null; }
  var from = box.offsetHeight;
  change();
  var to = box.offsetHeight;
  if (from !== to) box.animate([{ height: from + 'px', overflow: 'clip' }, { height: to + 'px', overflow: 'clip' }], { duration: 240, easing: 'cubic-bezier(.2, 0, 0, 1)' });
  return function (el) {
    var rtl = (box.closest('[dir]') || document.documentElement).getAttribute('dir') === 'rtl';
    var dx = (forward ? 16 : -16) * (rtl ? -1 : 1);
    el.animate([{ opacity: 0, transform: 'translateX(' + dx + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(0, 0, .2, 1)' });
  };
}

function signinMount() {
  if (SIGNIN.root) SIGNIN.root.remove();
  SIGNIN.root = null;
  signinUnmount();
  var state = { busy: false, mfa: false };
  var alertText = h('span', { class: 'sg-alert-text' });
  var alertBox = h('div', { class: 'sg-alert', role: 'alert' }, h('span', { class: 'sg-alert-ic', html: SIGNIN_ICONS.alert }), alertText);
  var alertWrap = h('div', { class: 'sg-reveal sg-alert-wrap', hidden: true }, h('div', { class: 'sg-alert-in' }, alertBox));
  var eye = h('button', { type: 'button', class: 'sg-eye', 'aria-controls': 'sg-password' });
  var user = signinField({ name: 'username', label: t('signin.username'), attrs: { type: 'text', autocomplete: 'username', dir: 'ltr', required: true } });
  var pass = signinField({ name: 'password', label: t('signin.password'), attrs: { type: 'password', autocomplete: 'current-password', dir: 'ltr', required: true }, after: eye });
  var code = signinField({ name: 'mfa', label: t('signin.code'), attrs: { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '8', dir: 'ltr', class: 'sg-input sg-code', placeholder: ' ' } });
  var codeNote = h('p', { class: 'sg-note' });
  var credBox = h('div', { class: 'sg-step' }, user.row, pass.row);
  var codeBox = h('div', { class: 'sg-step', hidden: true }, codeNote, code.row);
  var label = h('span', { class: 'sg-btn-label' });
  var submit = h('button', { type: 'submit', class: 'sg-btn' }, h('span', { class: 'sg-spin', html: SIGNIN_ICONS.spin, 'aria-hidden': 'true' }), label);
  var back = h('button', { type: 'button', class: 'sg-link', hidden: true }, h('span', { class: 'sg-link-ic', html: SIGNIN_ICONS.back }), h('span', { class: 'sg-link-label', text: t('signin.back') }));
  var form = h('form', { class: 'sg-form', novalidate: true, 'aria-labelledby': 'sg-title' }, alertWrap, credBox, codeBox, submit, back);
  SIGNIN.head = h('div', { class: 'sg-head' });
  SIGNIN.headKey = '';
  var box = h('div', { class: 'sg-box' }, SIGNIN.head, form);
  signinHead();

  function paintEye() {
    var shown = pass.input.type === 'text';
    eye.innerHTML = shown ? SIGNIN_ICONS.eyeOff : SIGNIN_ICONS.eye;
    var tip = t(shown ? 'signin.hide' : 'signin.show');
    eye.setAttribute('aria-label', tip);
    eye.setAttribute('title', tip);
    eye.setAttribute('aria-pressed', shown ? 'true' : 'false');
  }
  eye.addEventListener('click', function () {
    pass.input.type = pass.input.type === 'password' ? 'text' : 'password';
    paintEye();
    pass.input.focus();
  });
  paintEye();

  function showAlert(msg) {
    if (msg) {
      alertText.textContent = msg;
      signinReveal(alertWrap, true);
      return;
    }
    signinReveal(alertWrap, false, function () { alertText.textContent = ''; });
  }

  function paintLabel(text) {
    if (label.textContent === text) return;
    label.textContent = text;
    label.classList.remove('sg-swap');
    void label.offsetWidth;
    label.classList.add('sg-swap');
  }

  function setBusy(on) {
    state.busy = on;
    submit.disabled = on;
    submit.classList.toggle('sg-busy', on);
    submit.setAttribute('aria-busy', on ? 'true' : 'false');
    paintLabel(on ? t('signin.wait') : t(state.mfa ? 'signin.verify' : 'signin.submit'));
    [user.input, pass.input, code.input, eye, back].forEach(function (el) { el.disabled = on; });
  }

  function setStep(mfa) {
    state.mfa = mfa;
    var enter = signinSlide(box, function () {
      credBox.hidden = mfa;
      codeBox.hidden = !mfa;
      back.hidden = !mfa;
      codeNote.textContent = '';
      if (mfa) {
        var parts = t('signin.codeFor').split('{who}');
        append(codeNote, [parts[0], h('bdi', { class: 'sg-who', text: user.input.value.trim() }), parts[1] || '']);
      }
      code.input.value = '';
      code.error('');
      showAlert('');
      setBusy(false);
    }, mfa);
    if (enter) { enter(mfa ? codeBox : credBox); enter(back); }
    (mfa ? code.input : pass.input).focus({ preventScroll: true });
  }

  back.addEventListener('click', function () { setStep(false); });

  var capsWrap = h('div', { class: 'sg-reveal', hidden: true }, h('div', { class: 'sg-err-in' }, h('p', { class: 'sg-caps', id: 'sg-caps', text: t('signin.caps') })));
  pass.row.appendChild(capsWrap);
  function paintCaps(e) {
    var on = !!(e && e.getModifierState && e.getModifierState('CapsLock'));
    signinReveal(capsWrap, on && document.activeElement === pass.input);
  }
  pass.input.addEventListener('keydown', paintCaps);
  pass.input.addEventListener('keyup', paintCaps);
  pass.input.addEventListener('blur', function () { signinReveal(capsWrap, false); });

  [user, pass, code].forEach(function (f) {
    f.input.addEventListener('input', function () { f.error(''); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (state.busy) return;
    showAlert('');
    var name = user.input.value.trim();
    var pw = pass.input.value;
    var mfa = toLatinDigits(code.input.value).replace(/\s+/g, '');
    if (state.mfa) {
      if (!/^\d{6,8}$/.test(mfa)) { code.error(t('signin.err.codeFormat')); code.input.focus(); return; }
    } else {
      var miss = false;
      if (!name) { user.error(t('signin.err.username')); miss = true; }
      if (!pw) { pass.error(t('signin.err.password')); miss = true; }
      if (miss) { (name ? pass.input : user.input).focus(); return; }
    }
    var store = signinStore();
    if (!store || typeof store.login !== 'function') { showAlert(t('signin.err.app')); return; }
    setBusy(true);
    Promise.resolve(store.login(name, pw, state.mfa ? mfa : '')).then(function (res) {
      if (res && res.mfa_code) {
        try { sessionStorage.setItem('reset-mfa-refreshToken', res.token); } catch (err) {}
        return SIGNIN.router.push({ name: 'reset-mfa', query: { token: res.mfa_code } });
      }
    }).catch(function (err) {
      var r = err && err.response;
      var status = r ? r.status : 0;
      var c = r && r.data ? r.data.code : null;
      setBusy(false);
      if (status === 403 && c === 7) { setStep(true); return; }
      if (state.mfa && ((status === 400 && c === 3) || (status === 401 && c === 16))) {
        code.error(t(c === 3 ? 'signin.err.codeFormat' : 'signin.err.code'));
        code.input.select();
        return;
      }
      if ((status === 401 || status === 404) && (c === 16 || c === 5)) {
        showAlert(t('signin.err.credentials'));
        pass.input.select();
        return;
      }
      if (status === 429) { showAlert(t('signin.err.rate')); return; }
      showAlert(t(r ? 'signin.err.server' : 'signin.err.network'));
    });
  });

  var theme = h('button', { type: 'button', class: 'sg-tool', 'data-signin-theme': '' });
  function paintTheme() {
    var dark = isDarkTheme();
    var tip = t(dark ? 'theme.toLight' : 'theme.toDark');
    theme.innerHTML = dark ? THEME_ICONS.sun : THEME_ICONS.moon;
    theme.setAttribute('aria-label', tip);
    theme.setAttribute('title', tip);
    theme.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  theme.addEventListener('click', function () { toggleTheme(paintTheme); });
  paintTheme();

  var tools = h('div', { class: 'sg-tools' }, signinLangSwitch(), theme);
  var variant = signinVariant();
  SIGNIN.brand = h('div', { class: 'sg-brand' });
  SIGNIN.footName = h('span', { class: 'sg-foot-name' });
  SIGNIN.headKey = '';
  signinHead();
  var top = variant === 'a' ? h('header', { class: 'sg-top' }, SIGNIN.brand, tools) : null;
  var foot = variant === 'a' ? null : h('footer', { class: 'sg-foot' }, SIGNIN.footName, tools);

  SIGNIN.root = h('div', { class: 'sg sg-v-' + variant, 'data-signin': '', 'data-l10n-skip': '', dir: document.documentElement.getAttribute('dir') || 'ltr' },
    top,
    h('main', { class: 'sg-main' }, box),
    foot);
  document.body.appendChild(SIGNIN.root);
  document.documentElement.classList.add('sg-on');
  setBusy(false);
  setTimeout(function () { user.input.focus(); }, 0);
}

function signinLangSwitch() {
  var L = window.NakamaL10n;
  if (!L || !L.locales || Object.keys(L.locales).length < 2) return null;
  var seg = h('div', { class: 'sg-seg', role: 'radiogroup', 'aria-label': t('brand.signInLang') });
  Object.keys(L.locales).forEach(function (code) {
    var info = L.locales[code] || {};
    var on = L.locale === code;
    seg.appendChild(h('button', {
      type: 'button', role: 'radio', class: 'sg-seg-btn', lang: info.lang || code, 'data-locale': code,
      'aria-checked': on ? 'true' : 'false',
      onclick: function () {
        if (on || !L.setLocale) return;
        if (SIGNIN.root) SIGNIN.root.classList.add('sg-leave');
        setTimeout(function () { L.setLocale(code); }, signinCalm() ? 0 : 140);
      }
    }, h('span', { class: 'sg-seg-label', text: info.name || info.short || code })));
  });
  return seg;
}

function signinUnmount() {
  var root = SIGNIN.root;
  if (root) {
    root.classList.add('sg-leave');
    root.removeAttribute('data-signin');
    setTimeout(function () { root.remove(); }, signinCalm() ? 0 : 160);
  }
  SIGNIN.root = null;
  SIGNIN.head = null;
  SIGNIN.brand = null;
  SIGNIN.footName = null;
  document.documentElement.classList.remove('sg-on');
}
