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
