var CM_TEXT_KEYS = ['message', 'text', 'body', 'msg', 'content'];

function cmText(it) {
  var c = it.content;
  if (typeof c === 'string') return c;
  c = c || {};
  if (c.type === 'clan_system') {
    var key = 'cm.sys.' + c.event;
    return has(key) ? t(key, { name: c.username || t('cm.someone'), n: localDigits(c.extra || '') }) : t('cm.sys.other');
  }
  for (var i = 0; i < CM_TEXT_KEYS.length; i++) if (typeof c[CM_TEXT_KEYS[i]] === 'string' && c[CM_TEXT_KEYS[i]]) return c[CM_TEXT_KEYS[i]];
  var keys = Object.keys(c);
  return keys.length ? JSON.stringify(c) : t('cm.empty');
}

function cmChannel(it) {
  var kind = h('span', { class: 'text-xs text-secondary-500', text: t('cm.kind.' + it.kind) });
  var name;
  if (it.kind === 'group') name = it.groupId ? h('a', { href: '#/groups/' + encodeURIComponent(it.groupId), class: 'eco-link truncate', dir: 'auto', text: it.groupName || t('cm.groupGone') }) : h('span', { text: '—' });
  else if (it.kind === 'direct') name = it.peerId ? playerLink(it.peerId, it.peerName || it.peerUsername || t('rp.gone')) : h('span', { text: '—' });
  else name = h('span', { class: 'truncate', dir: 'auto', text: it.room || '—' });
  return h('div', { class: 'flex flex-col items-start gap-1 min-w-0' }, name, kind);
}

function cmSender(it) {
  if (it.system) return tag(t('cm.system'), 'secondary');
  return it.senderId ? playerLink(it.senderId, it.senderName || it.senderUsername || t('rp.gone')) : h('span', { class: 'text-secondary-400', text: '—' });
}

function cmDelete(it) {
  confirmModal({ title: t('cm.delete.title'), text: t('cm.delete.text'), ok: t('cm.delete.ok'), danger: true }).then(function (yes) {
    if (!yes) return;
    baseApi('DELETE', '/chat-messages/' + encodeURIComponent(it.id)).then(function () {
      toast('success', t('cm.delete.done'));
      if (listReloads['chat-messages']) listReloads['chat-messages']();
    }, function (err) { toast('error', errorText(err)); });
  });
}

function cmRowAction(it) {
  if (!aclCan('CHANNEL_MESSAGE', 1)) return null;
  var b = kButton({ variant: 'ghost', size: 'sm', icon: 'trash', title: t('cm.delete.ok'), onclick: function (e) { e.preventDefault(); e.stopPropagation(); cmDelete(it); } });
  b.setAttribute('data-cm-delete', it.id);
  return b;
}

function cmPurge() {
  var state = { day: null, count: null, seq: 0 };
  var info = h('div', { 'data-cm-purge-count': '' });
  var save = kButton({ variant: 'danger', label: t('cm.purge.ok'), disabled: true, onclick: function () {
    if (!state.day || !state.count) return;
    save.busy(true, t('saving'));
    baseApi('POST', '/chat-messages/purge', { before: cmDayStart(state.day) }).then(function (res) {
      m.close();
      toast('success', t('cm.purge.done', { n: fmtNum((res && res.deleted) || 0) }));
      if (listReloads['chat-messages']) listReloads['chat-messages']();
    }, function (err) { save.busy(false); field.setError(errorText(err)); });
  } });
  save.setAttribute('data-cm-purge-ok', '');
  function paint() {
    clear(info);
    save.disabled = !state.day || !state.count;
    if (!state.day) return;
    if (state.count === null) { info.appendChild(kSkeleton('60%', '16px')); return; }
    info.appendChild(kNotice({ tone: state.count ? 'warn' : 'info', text: state.count ? t('cm.purge.count', { n: fmtNum(state.count) }) : t('cm.purge.none') }));
  }
  var picker = window.NakamaDate ? window.NakamaDate.input({ mode: 'date', zoneLine: false, max: new Date().toISOString().slice(0, 10), onchange: function (v) {
    state.day = v || null;
    state.count = null;
    field.setError('');
    paint();
    if (!state.day) return;
    var my = ++state.seq;
    baseApi('POST', '/chat-messages/purge', { before: cmDayStart(state.day), dryRun: true }).then(function (res) {
      if (my !== state.seq) return;
      state.count = (res && res.count) || 0;
      paint();
    }, function (err) { if (my !== state.seq) return; state.day = null; paint(); field.setError(errorText(err)); });
  } }) : h('span', {});
  var field = kField({ label: t('cm.purge.before'), control: picker, hint: t('cm.purge.hint') });
  var m = kModal({ id: 'chat-purge', title: t('cm.purge.title'), desc: t('cm.purge.desc'), closeLabel: t('close'),
    body: h('div', { class: 'flex flex-col gap-4' }, field, info),
    foot: [kButton({ variant: 'secondary', label: t('cancel'), onclick: function () { m.close(); } }), save] });
  paint();
}

function cmDayStart(day) {
  var p = String(day).split('-').map(function (x) { return parseInt(x, 10); });
  return new Date(p[0], p[1] - 1, p[2]).toISOString();
}

LISTS['chat-messages'] = {
  api: 'base',
  noRow: true,
  create: function () {
    if (!aclCan('CHANNEL_MESSAGE', 1)) return null;
    var b = button({ variant: 'secondary', size: 'page', icon: 'trash', label: t('cm.purge.title'), onclick: cmPurge });
    b.setAttribute('data-cm-purge', '');
    return b;
  },
  filters: [
    { name: 'kind', label: 'filter.chatKind', options: function () { return ['room', 'group', 'direct'].map(function (k) { return { value: k, label: t('cm.kind.' + k) }; }); } },
    { name: 'from', label: 'filter.sender', options: function () { return [{ value: 'player', label: t('cm.from.player') }, { value: 'system', label: t('cm.from.system') }]; } },
    { name: 'senderId', label: 'filter.playerId', type: 'text' }
  ],
  columns: [
    { label: 'col.message', render: function (it) {
      return h('div', { class: 'flex flex-col items-start gap-1 min-w-0' },
        h('span', { class: 'eco-clamp-2' + (it.system ? ' text-secondary-500' : ''), dir: 'auto', text: cmText(it) }),
        it.code === 1 ? h('span', { class: 'text-xs text-secondary-500', text: t('cm.edited') }) : null);
    }, skeleton: '70%' },
    { label: 'col.sender', render: cmSender, width: 170 },
    { label: 'col.chatIn', render: cmChannel, width: 190 },
    { label: 'col.sentAt', render: function (it) { return dateCell(it.createdAt); }, width: 170 },
    { label: 'col.actions', render: cmRowAction, width: 56 }
  ]
};

function chatMessagesPage(container, query, ctx) {
  var list = listPage(container, 'chat-messages', query, ctx);
  listReloads['chat-messages'] = list.reload;
  return list;
}

CUSTOM_PAGES['chat-messages'] = function (root, route, ctl, ctx) { ctl.list = chatMessagesPage(root, route.query, ctx); };
