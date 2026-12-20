import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const AIM = 'e2e' + k + 'aim';
const BEH = 'e2e' + k + 'beh';
const ROLE = 'e2e' + k + 'shootrole';
const VIS = 'e2e' + k + 'vis';
const AUD = 'e2e' + k + 'aud';
const CFG = 'e2e' + k + 'shootcfg';
const GUN = 'e2e-shoot-gun-' + k;
const B = (n: string) => '<' + n + '>k__BackingField';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const range = (a: number, b: number) => ({ Min: a, Max: b });
let apiKey = '';
let keyId = '';
const fixed = [AIM, BEH, ROLE, VIS, AUD, CFG, GUN];

test.describe.configure({ mode: 'serial' });

const items = () => [
  { assetId: AIM, type: 'Modules.GamePlay.Shooting.Aiming.AiAim.AiAimConfig', name: 'AiAimConfig_E2E_' + k, folder: 'Assets/Common/Config/GunAiming',
    data: { [B('HitMask')]: 4294967295, [B('AutoTarget')]: 1, [B('RepickInterval')]: 0.15, [B('LineOfSight')]: 1, [B('BlockerTagMask')]: 16, [B('TargetOffset')]: { x: 0, y: 1, z: 0 }, [B('TurnSpeed')]: 30, [B('HoldPosTime')]: 5 } },
  { assetId: BEH, type: 'Modules.GamePlay.Shooting.Behaviour.AIShootingBehaviour', name: 'AIShootingBehaviour_E2E_' + k, folder: 'Assets/Common/Config/GunAiming',
    data: { [B('AimConfig')]: ref(AIM), [B('Settings')]: { [B('MissAiming')]: 0.35, [B('DelayBeforeShoot')]: range(4, 2), [B('SeamlessShootingTime')]: range(1.5, 3),
      [B('DelayBetweenShoot')]: range(1, 3), [B('DelayAfterFinalShoot')]: range(0.8, 2), [B('RangeExitGraceTime')]: 0.75, [B('TargetVelocityBiasError')]: 0.4 } } },
  { assetId: ROLE, type: 'VehicleAI.Cards.VehicleAIConfig', name: 'VehicleAIConfig_Shoot_E2E_' + k, folder: 'Assets/Common/Config/Vehicle AI Config',
    data: { type: 1, allowGun: true, characters: [], shootingBehavior: ref(BEH) } },
  { assetId: VIS, type: 'Modules.GamePlay.Shooting.Weapons.Configs.GunVisualConfig', name: 'GunVisualConfig_E2E_' + k, folder: 'Assets/Common/Config/GunVisual',
    data: { [B('FirePointLocalPosition')]: { x: 0, y: 0, z: 0.5 }, [B('HitEffectTier')]: 1, [B('CrossHairLockedColor')]: { r: 0, g: 1, b: 0, a: 1 }, [B('TargetHitEffect')]: { $object: 'old' + k + ':1', path: 'Assets/E2E/Hit.prefab' } } },
  { assetId: AUD, type: 'Modules.GamePlay.Shooting.Weapons.Configs.GunAudioConfig', name: 'GunAudioConfig_E2E_' + k, folder: 'Assets/Common/Config/GunSFX',
    data: { [B('ShootClips')]: [{ $object: 'clip' + k + ':8300000', path: 'Assets/E2E/Shot.mp3' }], [B('ShootVolume')]: 1, [B('ShootMinDistance')]: 25, [B('ShootMaxDistance')]: 150 } },
  { assetId: CFG, type: 'Modules.GamePlay.Shooting.Weapons.Configs.GunConfig', name: 'Gun_E2E_' + k, folder: 'Assets/Common/Config/Gun Config',
    data: { gunClass: 0, [B('GunNameEn')]: 'E2E', [B('GunNameFa')]: 'آزمایشی', [B('Setting')]: {}, [B('Visual')]: ref(VIS), [B('Audio')]: ref(AUD) } },
  { assetId: GUN, type: 'GameData.GunCard', name: GUN, folder: 'Assets/Modules/GameData/Guns/Data',
    data: { id: GUN, englishName: GUN, persianName: 'تفنگ شلیک آزمایشی', description: '', priceCoin: 0, unlockGemPrice: 0, requiredLevel: 1, config: ref(CFG) } },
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
  const key = await base.post('/devkit/api-keys', { name: 'e2e shooting ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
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

test('the shooting page lists the behaviour with its aim and role, and flags a wrong range', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon-shooting', 'weapon-shooting');
  const row = el.locator(`[data-pw-open="${BEH}"]`).locator('xpath=ancestor::tr');
  await expect(row).toContainText('AiAimConfig_E2E_' + k);
  await expect(row).toContainText('۱ نقش');
  await expect(row.locator('[data-pw-problems]')).toHaveAttribute('data-pw-problems', 'range');
  await expect(el.locator(`[data-pw-open="${AIM}"]`).locator('xpath=ancestor::tr')).toContainText('۳۰ درجه در ثانیه');
});

test('a behaviour edit fixes the range, keeps old Unity fields and edits its aim', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon-shoot-item?id=' + BEH, 'weapon-shoot-item');
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'aim', 'users', 'sync', 'history']);
  const p = B('Settings') + '.' + B('DelayBeforeShoot') + '.Min';
  await el.locator(`input[data-pg-path="${p}"]`).fill('1');
  await el.locator(`input[data-pg-path="${p}"]`).press('Tab');
  const miss = el.locator(`input[data-pg-path="${B('Settings')}.${B('MissAiming')}"]`);
  await miss.fill('0.2');
  await miss.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(BEH)[B('Settings')][B('DelayBeforeShoot')].Min).toBe(1);
  expect(dataOf(BEH)[B('Settings')][B('MissAiming')]).toBe(0.2);
  const aim = await openPage(page, '#/pp/weapon-shoot-item?id=' + BEH + '&tab=aim', 'weapon-shoot-item');
  const mask = aim.locator(`[data-pg-path="${B('HitMask')}"]`);
  await expect(mask.locator('[data-pg-layer]')).toHaveCount(7);
  await expect(mask.locator('[data-pg-layer="Ground"]')).toBeChecked();
  await aim.locator('[data-pg-layers="none"]').click();
  await expect(mask.locator('[data-pg-layer]:checked')).toHaveCount(0);
  await mask.locator('[data-pg-layer="Obstacle"]').check();
  await mask.locator('[data-pg-layer="Ground"]').check();
  await aim.locator(`input[data-pg-path="${B('TurnSpeed')}"]`).fill('90');
  await aim.locator(`input[data-pg-path="${B('TurnSpeed')}"]`).press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(AIM)[B('TurnSpeed')]).toBe(90);
  expect(dataOf(AIM)[B('HitMask')]).toBe(192);
  const all = await openPage(page, '#/pp/weapon-shoot-item?id=' + BEH + '&tab=aim', 'weapon-shoot-item');
  await all.locator('[data-pg-layers="all"]').click();
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(AIM)[B('HitMask')]).toBe(-1);
  const again = await openPage(page, '#/pp/weapon-shoot-item?id=' + BEH, 'weapon-shoot-item');
  await expect(again.locator('[data-pw-problems]')).toHaveCount(0);
  const users = await openPage(page, '#/pp/weapon-shoot-item?id=' + BEH + '&tab=users', 'weapon-shoot-item');
  await users.locator('[data-pg-card="pw-users"] a').first().click();
  await expect(page.locator('[data-pp-page="ai-item"] .gc-title')).toContainText('Shoot_E2E_' + k);
});

test('the weapon look and sound tabs edit the linked cards', async ({ page }) => {
  const el = await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=look', 'weapon-item');
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'look', 'sound', 'upgrades', 'sale', 'sync', 'history']);
  await expect(el.locator(`select[data-pg-path="${B('HitEffectTier')}"] option:checked`)).toContainText('متوسط');
  await el.locator(`select[data-pg-path="${B('MissEffectTier')}"]`).selectOption('Heavy', { force: true });
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(VIS)[B('MissEffectTier')]).toBe('Heavy');
  expect(dataOf(VIS)[B('TargetHitEffect')].path).toBe('Assets/E2E/Hit.prefab');
  const snd = await openPage(page, '#/pp/weapon-item?id=' + GUN + '&tab=sound', 'weapon-item');
  await snd.locator(`input[data-pg-path="${B('ShootMaxDistance')}"]`).fill('200');
  await snd.locator(`input[data-pg-path="${B('ShootMaxDistance')}"]`).press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(AUD)[B('ShootMaxDistance')]).toBe(200);
  expect(dataOf(AUD)[B('ShootClips')]).toHaveLength(1);
});

test('the shooting pages fit a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, name] of [['#/pp/weapon-shooting', 'weapon-shooting'], ['#/pp/weapon-shoot-item?id=' + BEH, 'weapon-shoot-item'], ['#/pp/weapon-shoot-item?id=' + BEH + '&tab=aim', 'weapon-shoot-item']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
});
