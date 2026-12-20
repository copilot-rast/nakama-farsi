import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import zlib from 'node:zlib';

export const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const DIST = path.resolve(ROOT, '..', 'dist');
const STATIC = path.join(DIST, 'static');
const INDEX = path.join(DIST, 'index.html');
const MANIFEST = path.join(ROOT, 'dist-manifest.json');
export const START = '<!-- nakama-economy:start -->';
export const END = '<!-- nakama-economy:end -->';
const L10N_START = '<!-- nakama-l10n:start -->';
export const SOURCES = ['i18n.js', 'core.js', 'ui.js', 'form.js', 'resources.js', 'pages.js', 'publication.js', 'accounts.js', 'moderation.js', 'peopleov.js', 'competeov.js', 'pubov.js', 'chatmsgs.js', 'commov.js', 'sysov.js', 'playertabs.js', 'events.js', 'relations.js', 'offers.js', 'discounts.js', 'tasks.js', 'support.js', 'growth.js', 'items.js', 'avatar.js', 'friendgifts.js', 'chatquota.js', 'stickers.js', 'comms.js', 'achievements.js', 'banners.js', 'sponsors.js', 'notify.js', 'news.js', 'chance.js', 'games.js', 'bots.js', 'stealth.js', 'updates.js', 'sdk.js', 'samples.js', 'configtransfer.js', 'handoff.js', 'serverrules.js', 'content.js', 'insights.js', 'voice.js', 'social.js', 'brand.js', 'setup.js', 'datesettings.js', 'modules.js', 'shop.js', 'settings.js', 'login.js', 'shad.js', 'hubs.js', 'native.js', 'kit-icons.js', 'kit.js', 'kitpage.js', 'signin.js', 'shell.js'];

export const VENDOR = ['tiptap.js'];

function hash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
}

export function restoreIndex(html) {
  const s = html.indexOf(START);
  const e = html.indexOf(END);
  if (s === -1 || e === -1) return html;
  return html.slice(0, s).replace(/[ \t]*$/, '') + html.slice(e + END.length).replace(/^\r?\n/, '');
}

export function injectIndex(html, cssHref, jsHref) {
  const clean = restoreIndex(html);
  const block = `    ${START}\n    <link rel="stylesheet" href="${cssHref}">\n    <script defer src="${jsHref}"></script>\n    ${END}\n`;
  const anchor = clean.indexOf(L10N_START) !== -1 ? /[ \t]*<!-- nakama-l10n:start -->/ : /[ \t]*<script type="module"/;
  if (!anchor.test(clean)) throw new Error('dist/index.html has no console bundle script');
  return clean.replace(anchor, (m) => block + m);
}

export function bundle() {
  const parts = SOURCES.map((f) => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8').trimEnd());
  const vendor = VENDOR.map((f) => fs.readFileSync(path.join(ROOT, 'vendor', f), 'utf8').trimEnd()).join('\n');
  const js = `${vendor}\n(function () {\n'use strict';\n${parts.join('\n\n')}\n})();\n`;
  const css = fs.readFileSync(path.join(ROOT, 'src', 'economy.css'), 'utf8');
  return { js, css };
}

function main() {
  const check = process.argv.includes('--check');
  const { js, css } = bundle();
  const files = [];
  const out = [];
  const emit = (name, content) => {
    for (const [rel, data] of [[`static/${name}`, content], [`static/${name}.gz`, zlib.gzipSync(content, { level: 9 })]]) {
      files.push(rel);
      out.push([path.join(DIST, rel), data]);
    }
    return `/static/${name}`;
  };
  const jsHref = emit(`economy-${hash(js)}.js`, js);
  const cssHref = emit(`economy-${hash(css)}.css`, css);
  const current = fs.readFileSync(INDEX, 'utf8');
  const html = injectIndex(current, cssHref, jsHref);
  const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).files : [];
  const stale = previous.filter((f) => !files.includes(f));

  if (check) {
    const absent = out.filter(([file, data]) => !fs.existsSync(file) || (!file.endsWith('.gz') && !fs.readFileSync(file).equals(Buffer.from(data))));
    const gzStale = fs.existsSync(INDEX + '.gz') && zlib.gunzipSync(fs.readFileSync(INDEX + '.gz')).toString('utf8') !== current;
    if (html !== current || absent.length || stale.length || gzStale) {
      console.error(`economy build: dist is out of date (index changed: ${html !== current}, missing: ${absent.map(([f]) => path.relative(DIST, f)).join(', ') || 'none'}, stale: ${stale.join(', ') || 'none'}, index.html.gz stale: ${gzStale}); run "npm run build"`);
      process.exit(1);
    }
    console.log('economy: dist is up to date');
    return;
  }
  for (const f of stale) fs.rmSync(path.join(DIST, f), { force: true });
  for (const [file, data] of out) fs.writeFileSync(file, data);
  fs.writeFileSync(INDEX, html);
  fs.writeFileSync(INDEX + '.gz', zlib.gzipSync(html, { level: 9 }));
  fs.writeFileSync(MANIFEST, JSON.stringify({ note: 'Files generated in console/ui/dist by scripts/build.mjs.', files: files.sort() }, null, 2) + '\n');
  console.log(`economy: wrote ${files.length} files (${(js.length / 1024).toFixed(1)} KB js, ${(css.length / 1024).toFixed(1)} KB css); removed ${stale.length} stale`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
