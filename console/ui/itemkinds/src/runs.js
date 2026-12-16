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
