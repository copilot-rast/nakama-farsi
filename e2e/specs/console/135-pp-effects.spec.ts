import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const FX = 'e2e' + k + 'fx';
const SCRAPE = 'e2e' + k + 'scrape';
const CRASH = 'e2e' + k + 'crash';
const DAMAGE = 'e2e' + k + 'damage';
const MUSIC = 'e2e' + k + 'music';
const B = (n: string) => '<' + n + '>k__BackingField';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [FX, SCRAPE, CRASH, DAMAGE, MUSIC];

test.describe.configure({ mode: 'serial' });

const entry = (t: number, i: number) => ({ [B('Type')]: t, [B('Intensity')]: i, [B('Prefab')]: { $object: 'p' + k + t + i + ':1', path: 'Assets/E2E/Fx' + t + i + '.prefab' }, [B('PoolInitialSize')]: 3, [B('PoolMaxSize')]: 10 });
const items = () => [
  { assetId: FX, type: 'Modules.GamePlay.Effects.EffectConfig', name: 'ParticleEffects_E2E_' + k, folder: 'Assets/Common/Settings/Effects', data: { [B('Effects')]: [entry(0, 0), entry(0, 1), entry(0, 1)] } },
  { assetId: SCRAPE, type: 'Modules.GamePlay.Actor.Vehicles.Car.Scripts.Modules.ScrapeEffect.ScrapeEffectConfigSO', name: 'Scrape_E2E_' + k, folder: 'Assets/Common/Settings/Effects', data: { scrapeEnabled: 1, minSparkSpeed: 1, maxDirectHitSpeed: 6, contactTimeout: 0.3 } },
  { assetId: CRASH, type: 'Modules.GamePlay.Actor.Vehicles.Car.Scripts.Modules.CollisionEffect.CollisionEffectConfigSO', name: 'Crash_E2E_' + k, folder: 'Assets/Common/Settings/Effects', data: { collisionEffectEnabled: 1, crashCooldown: 0.5, scrapeConfig: ref(SCRAPE), newCrashDelay: 0.2 } },
  { assetId: DAMAGE, type: 'CollisionDamageConfig', name: 'CollisionDamage_E2E_' + k, folder: 'Assets/Common/Config/DamageFactors/Resources',
    data: { minCollisionImpulse: 1, maxCollisionImpulse: 35, damageFactors: [{ tag: 0, damageFactor: 15 }, { tag: 5, damageFactor: 2 }], defaultDamageFactor: 2, globalDamageMultiplier: 2, futureDamage: 7 } },
  { assetId: MUSIC, type: 'GameMusicConfig', name: 'GameMusic_E2E_' + k, folder: 'Assets/Common/Config/Audio', data: { freeRideMusic: [{ $object: 'm' + k + ':8300000', path: 'Assets/E2E/Ride.mp3' }], missionMusic: [], gameplayVolume: 0.36 } },
];

async function unityPush(list: any[]) {
  const r = await fetch(API_URL + '/v2/pp/garage/editor/push', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Api-Key': apiKey }, body: JSON.stringify({ items: list }) });
  const data = await r.json();
  expect(r.status, JSON.stringify(data).slice(0, 300)).toBe(200);
  return data;
}

const dataOf = (a: string) => JSON.parse(sql(`SELECT data::text FROM assets_entry WHERE asset_id=${q(a)}`));

async function openPage(page: Page, hash: string, name: string) {
  await page.goto(CONSOLE_URL + '/' + hash);
  const el = page.locator(`[data-pp-page="${name}"]`);
  await el.waitFor({ timeout: 20_000 });
  await expect(el.locator('.animate-pulse, .pg-skel')).toHaveCount(0, { timeout: 15_000 });
  return el;
}

test.beforeAll(async () => {
  test.skip(sql(`SELECT to_regclass('pp_garage_sync') IS NOT NULL`).trim() !== 't', 'the garage migration has not run on this server');
  trackAssets({ ids: fixed });
  const key = await base.post('/devkit/api-keys', { name: 'e2e effects ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
  apiKey = key.key;
  keyId = key.item.id;
  await unityPush(items());
});

test.afterAll(async () => {
  if (keyId) {
    await base.post('/devkit/api-keys/' + keyId + '/revoke', {});
    await base.del('/devkit/api-keys/' + keyId);
  }
  const list = fixed.map(q).join(',');
  sql(`DELETE FROM pp_garage_conflict WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_change WHERE asset_id IN (${list})`);
  sql(`DELETE FROM pp_garage_sync WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry_history WHERE asset_id IN (${list})`);
  sql(`DELETE FROM assets_entry WHERE asset_id IN (${list})`);
});

test('the effects list flags a doubled effect and the fix saves', async ({ page }) => {
  const el = await openPage(page, '#/pp/effects', 'effects');
  const row = el.locator(`[data-pf-open="${FX}"]`).locator('xpath=ancestor::tr');
  await expect(row).toContainText('۳ افکت');
  await expect(row.locator('[data-pf-problems]')).toHaveAttribute('data-pf-problems', 'duplicate');
  await expect(el.locator(`[data-pf-open="${CRASH}"]`).locator('xpath=ancestor::tr')).toContainText('روشن');
  const it = await openPage(page, '#/pp/effects-item?id=' + FX, 'effects-item');
  await expect(it.locator('select:has(option[value="VehicleCollision"])').first().locator('option:checked')).toContainText('برخورد گلوله');
  await it.locator('select:has(option[value="Heavy"])').nth(2).selectOption('Heavy', { force: true });
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(FX)[B('Effects')][2][B('Intensity')]).toBe('Heavy');
  expect(dataOf(FX)[B('Effects')][2][B('Prefab')].path).toBe('Assets/E2E/Fx01.prefab');
  const again = await openPage(page, '#/pp/effects-item?id=' + FX, 'effects-item');
  await expect(again.locator('[data-pf-problems]')).toHaveCount(0);
});

test('crash damage edits keep unknown fields and music without mission tracks is flagged', async ({ page }) => {
  const el = await openPage(page, '#/pp/effects-item?id=' + DAMAGE, 'effects-item');
  await expect(el.locator('select:has(option[value="Traffic"])').nth(1).locator('option:checked')).toContainText('ترافیک');
  await el.locator('input[data-pg-path="globalDamageMultiplier"]').fill('3');
  await el.locator('input[data-pg-path="globalDamageMultiplier"]').press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(DAMAGE).globalDamageMultiplier).toBe(3);
  expect(dataOf(DAMAGE).futureDamage).toBe(7);
  const snd = await openPage(page, '#/pp/effects-sound', 'effects-sound');
  await expect(snd.locator(`[data-pf-open="${MUSIC}"]`).locator('xpath=ancestor::tr').locator('[data-pf-problems]')).toHaveAttribute('data-pf-problems', 'music');
});

test('the effects pages fit a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, name] of [['#/pp/effects', 'effects'], ['#/pp/effects-damage', 'effects-damage'], ['#/pp/effects-item?id=' + FX, 'effects-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
});
