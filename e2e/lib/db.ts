import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DB, ROOT, STATE_DIR } from './env';

function run(args: string[]): string {
  return execFileSync(DB.psql, ['-h', DB.host, '-p', DB.port, '-U', DB.user, '-d', DB.name, '-At', '-v', 'ON_ERROR_STOP=1', ...args], {
    env: { ...process.env, PGPASSWORD: DB.password },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

export function sql(query: string): string {
  return run(['-c', query]).trim();
}

export function sqlFile(name: string): string {
  return run(['-f', path.join(ROOT, 'sql', name)]).trim();
}

export function configHashes(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of sqlFile('snapshot.sql').split('\n')) {
    const [k, v] = line.split('|');
    if (k) out[k] = v;
  }
  return out;
}

export function leftovers(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const line of sqlFile('leftovers.sql').split('\n')) {
    const [k, v] = line.split('|');
    if (k && Number(v)) out[k] = Number(v);
  }
  return out;
}

const HASH_FILE = path.join(STATE_DIR, 'hashes-before.json');

export function backupConfig() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const hashes = configHashes();
  sqlFile('backup.sql');
  fs.writeFileSync(HASH_FILE, JSON.stringify(hashes, null, 2));
  return hashes;
}

export function savedHashes(): Record<string, string> {
  return JSON.parse(fs.readFileSync(HASH_FILE, 'utf8'));
}

export function restoreConfig(final = false) {
  sqlFile('restore.sql');
  if (final) return;
  const file = path.join(STATE_DIR, 'adjusted.json');
  const adjusted: string[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (adjusted.includes('H-setup')) sql("UPDATE base_setup SET status = 'completed'");
}

export function cleanupLeftovers() {
  sqlFile('cleanup.sql');
}

export function dropBackup() {
  sql('DROP SCHEMA IF EXISTS zz_e2e_backup CASCADE');
}

const TRACK_FILE = path.join(STATE_DIR, 'tracked-assets.jsonl');
const GUARD_FILE = path.join(STATE_DIR, 'real-e2e-rows.json');
const UUIDISH = `'^e2e[0-9a-f]{5}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|^e2e[0-9a-f]{29}'`;
const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;

export function trackAssets(opts: { prefix?: string; ids?: string[] }) {
  if (opts.prefix !== undefined && !/^e2e.*[g-z_]/i.test(opts.prefix)) throw new Error('an e2e asset prefix needs a letter after f or an underscore so no UUID or GUID can match it: ' + opts.prefix);
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.appendFileSync(TRACK_FILE, JSON.stringify({ prefix: opts.prefix, ids: (opts.ids || []).filter(Boolean) }) + '\n');
}

export function cleanupTrackedAssets() {
  if (!fs.existsSync(TRACK_FILE)) return;
  const ids = new Set<string>();
  const prefixes = new Set<string>();
  for (const line of fs.readFileSync(TRACK_FILE, 'utf8').split('\n').filter(Boolean)) {
    const t = JSON.parse(line);
    if (t.prefix) prefixes.add(t.prefix);
    for (const id of t.ids || []) ids.add(id);
  }
  const cond = (col: string) => [ids.size ? `${col} IN (${[...ids].map(quote).join(',')})` : '', ...[...prefixes].map((p) => `starts_with(${col}, ${quote(p)})`)].filter(Boolean).join(' OR ') || 'false';
  const garage = sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`) === 't';
  const stmts = [
    garage ? `DELETE FROM pp_garage_conflict WHERE ${cond('asset_id')}` : '',
    garage ? `DELETE FROM pp_garage_change WHERE ${cond('asset_id')}` : '',
    garage ? `DELETE FROM pp_garage_sync WHERE ${cond('asset_id')}` : '',
    `DELETE FROM assets_entry_history WHERE ${cond('asset_id')}`,
    `DELETE FROM assets_entry WHERE ${cond('asset_id')}`,
  ].filter(Boolean);
  sql(stmts.join('; '));
  fs.rmSync(TRACK_FILE, { force: true });
}

function realE2eRows(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, q] of [
    ['assets', `SELECT string_agg(asset_id, ',' ORDER BY asset_id) FROM assets_entry WHERE asset_id ~* ${UUIDISH}`],
    ['items', `SELECT string_agg(key, ',' ORDER BY key) FROM economy_item WHERE key ~* ${UUIDISH}`],
  ]) {
    out[name] = sql(q);
  }
  return out;
}

export function rememberRealE2eRows() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.rmSync(TRACK_FILE, { force: true });
  fs.writeFileSync(GUARD_FILE, JSON.stringify(realE2eRows()));
}

export function realE2eRowsLost(): string[] {
  if (!fs.existsSync(GUARD_FILE)) return [];
  const before: Record<string, string> = JSON.parse(fs.readFileSync(GUARD_FILE, 'utf8'));
  const after = realE2eRows();
  const lost: string[] = [];
  for (const k of Object.keys(before)) {
    const now = new Set((after[k] || '').split(',').filter(Boolean));
    for (const id of (before[k] || '').split(',').filter(Boolean)) if (!now.has(id)) lost.push(k + ':' + id);
  }
  return lost;
}
