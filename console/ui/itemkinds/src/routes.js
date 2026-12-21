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
