var PL_KEY = 'nakama.plane';
var PL_RAIL_KEY = 'nakama.plane.rail';
var root = document.documentElement;

function plEnabled() {
  var m = /[?&]plane=([01])\b/.exec(location.search) || /[?&]plane=([01])\b/.exec(location.hash);
  try {
    if (m && m[1] === '0') localStorage.setItem(PL_KEY, '0');
    else if (m && m[1] === '1') localStorage.removeItem(PL_KEY);
    return localStorage.getItem(PL_KEY) !== '0';
  } catch (e) {
    return !(m && m[1] === '0');
  }
}

if (!plEnabled()) return;
root.classList.add('pl');

var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
var mqMobile = window.matchMedia ? window.matchMedia('(max-width: 767px)') : { matches: false };

function reduced() {
  return !!mqReduce.matches;
}

function isRtl() {
  return (root.getAttribute('dir') || 'ltr') === 'rtl';
}

function nc() {
  return window.NakamaConsole || null;
}

function el(tag, props) {
  var e = document.createElement(tag);
  if (props) {
    for (var k in props) {
      var v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
  }
  for (var i = 2; i < arguments.length; i++) {
    var c = arguments[i];
    if (c === null || c === undefined || c === false) continue;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function plIcon(name, cls) {
  var p = PL_ICONS[name] || PL_ICONS.page;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' + (cls || 'pl-ic') + (name === 'chevron' ? ' pl-ic-dir' : '') + '">' + p + '</svg>';
}

function plIconD(name, cls) {
  var p = PL_ICONS[name] || PL_ICONS.page;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' + (cls || 'pl-ic') + ' pl-duo">' + p + '</svg>';
}

function currentHash() {
  var h = location.hash || '#/';
  return h === '#' ? '#/' : h;
}

function routePath(hash) {
  return (hash || currentHash()).replace(/^#/, '').split('?')[0] || '/';
}

function hrefActive(href, hash) {
  if (!href || href.indexOf('#/') !== 0) return false;
  var p = routePath(hash);
  var base = href.split('?')[0].replace(/^#/, '');
  if (base === '/') return p === '/';
  return p === base || p.indexOf(base + '/') === 0;
}

var plCleanups = [];
function onIdle(fn) {
  if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 300 });
  else setTimeout(fn, 60);
}

window.NakamaPlane = { icon: plIcon, iconD: plIconD };
