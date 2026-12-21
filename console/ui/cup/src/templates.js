function templatesPage(root) {
  var frame = pageFrame('cups/templates', t('desc.cups/templates'), [
    button({ label: t('tp.new'), variant: 'primary', data: { 'cup-action': 'new-template' }, onclick: function () { templateEditor(null, reload); } })]);
  clear(root).appendChild(frame.el);
  var listBox = h('div', { class: 'flex flex-col gap-3' });
  frame.content.appendChild(listBox);
  function reload() {
    clear(listBox).appendChild(skelTable());
    Promise.all([api('GET', '/cups/templates'), loadLanguages(), loadRefs('cups')]).then(function (res) {
      var items = res[0].items || [];
      clear(listBox);
      if (!items.length) { listBox.appendChild(emptyCard(t('tp.empty'))); return; }
      listBox.appendChild(h('div', { 'data-cup-list': 'templates' }, table([
        { label: t('f.name') }, { label: t('f.state') }, { label: t('tp.schedule') }, { label: t('tp.nextStart') }, { label: t('tp.openCups') }, { label: t('f.updated') }
      ], items.map(function (x) {
        return { id: x.key, item: x, cells: [
          h('div', { class: 'cu-name' }, h('span', { class: 'font-medium', dir: 'auto', text: textOf(x.name, x.key) }), mono(x.key), h('span', { class: 'text-xs text-secondary-500', text: rulesSummary(x.rules) })),
          tag(x.active ? t('active') : t('inactive'), x.active ? 'success' : 'secondary'),
          x.schedule ? mono(x.schedule) : h('span', { class: 'text-secondary-500', text: t('tp.manual') }),
          h('span', { class: 'text-xs', text: x.active && x.nextStart ? fmtDate(x.nextStart) : t('none') }),
          x.openCups ? h('a', { href: '#/cups/list?template=' + encodeURIComponent(x.key), class: 'eco-link tabular-nums', text: fmtNum(x.openCups) }) : h('span', { text: fmtNum(0) }),
          h('div', { class: 'cu-name' }, h('span', { class: 'text-xs', text: fmtDate(x.updatedAt) }), x.updatedBy ? h('span', { class: 'text-xs text-secondary-500', dir: 'auto', text: x.updatedBy }) : null)
        ] };
      }), function (x) { templateEditor(x, reload); })));
    }, function (err) { clear(listBox).appendChild(notice('error', cuErrText(err))); });
  }
  reload();
}

function templateEditor(x, done) {
  var editing = !!(x && x.id);
  var save = button({ label: t('save'), variant: 'primary', data: { 'cup-action': 'save-template' }, disabled: true });
  var foot = [button({ label: t('cancel'), onclick: closePanel }), save];
  if (editing) {
    foot.unshift(button({ label: t('tp.runNow'), data: { 'cup-action': 'run-template' }, onclick: function () {
      confirmBox(t('tp.runConfirm'), t('tp.runNow')).then(function (ok) {
        if (!ok) return;
        api('POST', '/cups/templates/' + x.id + '/run', {}).then(function (out) { closePanel(); toast('success', t('cu.created')); location.hash = viewHref(out.cup.id); }, function (err) { toast('error', cuErrText(err)); });
      });
    } }));
    foot.unshift(button({ label: t('delete'), variant: 'danger', data: { 'cup-action': 'delete-template' }, onclick: function () {
      confirmBox(t('tp.deleteConfirm', { key: x.key }), t('delete')).then(function (ok) {
        if (!ok) return;
        api('DELETE', '/cups/templates/' + x.id).then(function () { closePanel(); toast('success', t('deleted')); done(); }, function (err) { toast('error', cuErrText(err)); });
      });
    } }));
  }
  var sp = stepPanel(editing ? t('tp.edit') : t('tp.new'), t('tp.hint'),
    cupSteps({ id: 'repeat', title: t('steps.repeat'), sub: t('steps.repeat.sub'), desc: t('steps.repeat.desc') }), { name: 'template', save: save, editing: editing, extra: foot.slice(0, foot.length - 2) });
  sp.panel.setAttribute('data-cup-form', 'template');
  Promise.all([loadRefs('cups', true), loadLanguages()]).then(function (res) {
    var refs = res[0];
    var key = input(x ? x.key : '', { name: 'key', ltr: true, mono: true, placeholder: 'weekly_cup' });
    var lt = langTabs([{ label: t('f.name'), name: 'name', value: x && x.name }, { label: t('f.description'), name: 'description', value: x && x.description, multiline: true }]);
    var name = lt.readers[0], desc = lt.readers[1];
    var icon = input(x && x.iconUrl || '', { name: 'iconUrl', ltr: true, placeholder: 'https://' });
    var active = check(x ? x.active : false, t('tp.active'), 'active');
    var schedule = input(x ? x.schedule : '0 18 * * 5', { name: 'schedule', ltr: true, mono: true, placeholder: '0 18 * * 5' });
    var signup = numInput(x ? x.signupMinutes : 1440, 'signupMinutes', t('tp.signupMinutes'));
    var announce = numInput(x ? x.announceMinutes : 0, 'announceMinutes', t('tp.announceMinutes'));
    var sort = numInput(x ? x.sort : 0, 'sort', t('f.sort'));
    var rules = rulesForm(x ? x.rules : refs.defaults);
    var msg = sp.msg;
    sp.fill('repeat', [
      stepGroup(t('steps.identity'), null, [lt.el, grid(field(t('f.key'), key, t('hint.key')), field(t('f.icon'), icon))], lt.tabs),
      stepGroup(t('steps.when'), null, [
        grid(field(t('tp.schedule'), schedule, t('tp.hint.schedule'))),
        grid3(field(t('tp.signupMinutes'), signup, t('tp.hint.signup')), field(t('tp.announceMinutes'), announce, t('tp.hint.announce')), field(t('f.sort'), sort)),
        active])
    ]);
    fillRules(sp, rules);
    save.addEventListener('click', function () {
      clear(msg);
      var rr = rules.read();
      if (rr.error) { sp.fail(rr.target, rr.error); return; }
      var n = [signup, announce, sort].map(function (el) { return numberValue(el); });
      if (n.some(function (v) { return v === null || isNaN(v); })) { sp.fail(signup, t('ru.badNumber', { field: t('tp.signupMinutes') })); return; }
      var payload = { key: key.value.trim(), name: name.read(), description: desc.read(), iconUrl: icon.value.trim(), active: active.input.checked, schedule: schedule.value.trim(),
        signupMinutes: n[0], announceMinutes: n[1], sort: n[2], rules: rr.rules };
      busy(save, true);
      api(editing ? 'PUT' : 'POST', '/cups/templates' + (editing ? '/' + x.id : ''), payload).then(function () { closePanel(); toast('success', t('saved')); done(); }, function (err) { busy(save, false); sp.serverFail(err); });
    });
    save.disabled = false;
    sp.ready();
  }, function (err) { sp.fail(null, cuErrText(err)); });
}
