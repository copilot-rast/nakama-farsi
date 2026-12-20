import { expect, test } from '../../lib/fixtures';
import type { Page } from '@playwright/test';
import { base, uid } from '../../lib/api';
import { noHorizontalScroll } from '../../lib/console';
import { sql, trackAssets } from '../../lib/db';
import { API_URL, CONSOLE_URL } from '../../lib/env';

const k = uid().replace(/_/g, '');
const CAR = 'e2e' + k + 'aicar';
const LOOSE = 'e2e' + k + 'ailoose';
const ROLE = 'e2e' + k + 'airole';
const DRIVE = 'e2e' + k + 'aidrive';
const SETTINGS = 'e2e' + k + 'aiset';
const MISSION = 'e2e' + k + 'aimission';
const LEVEL = 'e2e' + k + 'ailevel';
const FR = '000e2e' + k + 'fr';
const REPO = '000e2e' + k + 'frrepo';
const VSET = 'e2e' + k + 'aivset';
const CAM = 'e2e' + k + 'aicam';
const CAMCAR = 'e2e' + k + 'aicamcar';
const ref = (assetId: string) => ({ $asset: assetId });
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
let apiKey = '';
let keyId = '';
const fixed = [CAR, LOOSE, ROLE, DRIVE, SETTINGS, MISSION, LEVEL, FR, REPO, VSET, CAM, CAMCAR];

test.describe.configure({ mode: 'serial' });

const curve = { keys: [{ time: 0, value: 1, inTangent: 0, outTangent: 0, inWeight: 0, outWeight: 0, weightedMode: 0 }, { time: 150, value: 1.5, inTangent: 0, outTangent: 0, inWeight: 0, outWeight: 0, weightedMode: 0 }], preWrapMode: 2, postWrapMode: 2 };
const items = () => [
  { assetId: DRIVE, type: 'AISettingsSO', name: 'EnemyDriveSettings_E2E_' + k, folder: 'Assets/Common/Settings/Driving Setting', data: { meetPointRadius: 25, idealSpeedKmhOnCurve: 180, stuckEnterTime: 3, obstacleScanTagMask: 1279, brakeOverDistance: curve } },
  { assetId: ROLE, type: 'VehicleAI.Cards.VehicleAIConfig', name: 'VehicleAIConfig_E2E_' + k, folder: 'Assets/Common/Config/Vehicle AI Config',
    data: { type: 1, autorizedRoads: { minRoadLines: 0, types: -1 }, enemySpawnPointSceneRef: { id: 'Enemy Start E2E' }, pathFollow: true, pathModuleSceneRef: { id: '' }, characters: [], allowGun: false, characterShootingType: 1, futureRole: 2 } },
  { assetId: CAR, type: 'VehicleAI.VehicleConfig', name: 'VehicleConfig_Enemy_E2E_' + k, folder: 'Assets/Common/Config/Vehicle Config/Enemy',
    data: { vehicleAIConfig: ref(ROLE), driveSettings: ref(DRIVE), vehicleSetting: { $object: 'vs' + k + ':11400000', path: 'Assets/Common/Config/VehicleSetting_Enemy_Vitara(Base).asset' },
      aiConfig: { speedMax: 150, acceleration: 0.5, handling: 0.6, escapeSpeedCurve: curve, chaseSpeedCurve: curve, bodyPower: { health: 100, deathMode: 1 },
        missionBehavior: { startMode: 1, seenZone: 80, escapeZone: 300, endBehavior: 0 }, futureAI: 4 }, showGpsArrow: true } },
  { assetId: LOOSE, type: 'VehicleAI.VehicleConfig', name: 'VehicleConfig_Traffic_E2E_' + k, folder: 'Assets/Common/Config/Vehicle Config/Traffic',
    data: { aiConfig: { speedMax: 90, missionBehavior: { seenZone: 200, escapeZone: 100 } } } },
  { assetId: SETTINGS, type: 'Missions.MissionVehicleSettingsCard', name: 'MissionSettingsCard_E2E_' + k, folder: 'Assets/Common/Config/Mission/E2E',
    data: { Mode: 1, Targets: [{ '<MissionType>k__BackingField': 3, '<Position>k__BackingField': { x: 0, y: 0, z: 0 }, SceneRef: { id: '' }, '<VehicleConfiguration>k__BackingField': ref(CAR) }] } },
  { assetId: MISSION, type: 'Missions.MissionCard', name: 'MissionCard_E2E_' + k, folder: 'Assets/Common/Config/Mission/E2E', data: { MissionId: 'E2E_AI_' + k, MissionSettings: ref(SETTINGS) } },
  { assetId: LEVEL, type: 'Levels.LevelCard', name: 'LevelCard_E2E_' + k, folder: 'Assets/Common/Config/Mission/E2E', data: { id: LEVEL, displayName: 'مرحلهٔ تعقیب آزمایشی', missions: [ref(MISSION)] } },
  { assetId: FR, type: 'FreeRide.FreeRideMissionConfig', name: 'FreeRideMissionConfig', folder: 'Assets/Common/Config/Freeride',
    data: { hostileShare: { x: 0.7, y: 1.2 }, secondsBeforeFirstOffer: 30, secondsBetweenOffers: 90, secondsToDecide: 20, nearestSpawnDistance: 500, furthestSpawnDistance: 400, spawnAttempts: 12, logOffers: true } },
  { assetId: CAM, type: 'Vehicles.Config.VehicleCameraSettings', name: 'VehicleCameraSettings_E2E_' + k, folder: 'Assets/Common/Config/Camera Settings/VehicleCar',
    data: { follow: { bindingMode: 2, followOffset: { x: 0, y: 1.2, z: -4.25 }, driftRotationAngle: 30, futureCam: 7 } } },
  { assetId: VSET, type: 'Vehicles.Config.VehicleSettings', name: 'VehicleSetting_Backup_E2E_' + k, folder: 'Assets/Common/Config/Vehicle Setting/Backup', data: { cameraSettings: ref(CAM) } },
  { assetId: CAMCAR, type: 'VehicleAI.VehicleConfig', name: 'VehicleConfig_Backup_E2E_' + k, folder: 'Assets/Common/Config/Vehicle Config/Backup',
    data: { vehicleAIConfig: ref(ROLE), vehicleSetting: ref(VSET), aiConfig: { speedMax: 120, missionBehavior: { seenZone: 80, escapeZone: 300 } } } },
  { assetId: REPO, type: 'FreeRide.FreeRideMissionRepository', name: 'FreeRideMissionRepository', folder: 'Assets/Common/Config/Freeride', data: { levels: [ref(LEVEL)] } },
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
  const key = await base.post('/devkit/api-keys', { name: 'e2e ai cars ' + k, scopes: ['assets:read', 'assets:write'], expiresInDays: 1 });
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

test('the car list shows role, model and missions and flags a car without a role', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai', 'ai');
  const row = el.locator(`[data-pa-open="${CAR}"]`).locator('xpath=ancestor::tr');
  await expect(row).toContainText('دستگیری');
  await expect(row).toContainText('Enemy_Vitara(Base)');
  await expect(row).toContainText('E2E_AI_' + k);
  const loose = el.locator(`[data-pa-open="${LOOSE}"]`).locator('xpath=ancestor::tr');
  await expect(loose.locator('[data-pa-problems]')).toHaveAttribute('data-pa-problems', 'role,model,zones');
  await page.locator('select[data-pg-path="filter-group"]').selectOption('Traffic', { force: true });
  await expect(el.locator(`[data-pa-open="${CAR}"]`)).toHaveCount(0);
  await expect(el.locator(`[data-pa-open="${LOOSE}"]`)).toBeVisible();
});

test('a car edit keeps unknown fields and the role edits from the car page', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai-item?id=' + CAR, 'ai-item');
  await expect.poll(() => el.locator('[data-pg-tab]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-pg-tab')))).toEqual(['spec', 'role', 'camera', 'uses', 'sync', 'history']);
  await expect(el.locator('[data-pa-problems]')).toHaveAttribute('data-pa-problems', 'path');
  await expect(el.locator('select[data-pg-path="aiConfig.missionBehavior.startMode"] option:checked')).toContainText('می‌ایستد تا بازیکن را ببیند');
  await el.locator('input[data-pg-path="aiConfig.speedMax"]').fill('170');
  await el.locator('input[data-pg-path="aiConfig.speedMax"]').press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(CAR).aiConfig.speedMax).toBe(170);
  expect(dataOf(CAR).aiConfig.futureAI).toBe(4);
  expect(dataOf(CAR).aiConfig.chaseSpeedCurve.keys).toHaveLength(2);
  const rl = await openPage(page, '#/pp/ai-item?id=' + CAR + '&tab=role', 'ai-item');
  await rl.locator('input[data-pg-path="pathModuleSceneRef"]').fill('Path_E2E');
  await rl.locator('input[data-pg-path="pathModuleSceneRef"]').press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(ROLE).pathModuleSceneRef.id).toBe('Path_E2E');
  expect(dataOf(ROLE).futureRole).toBe(2);
  const again = await openPage(page, '#/pp/ai-item?id=' + CAR, 'ai-item');
  await expect(again.locator('[data-pa-problems]')).toHaveCount(0);
});

test('the camera tab edits the camera of the car settings and waits for Unity', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai-item?id=' + CAMCAR + '&tab=camera', 'ai-item');
  const angle = el.locator('input[data-pg-path="follow.driftRotationAngle"]');
  await expect(angle).toHaveValue('۳۰');
  await angle.fill('45');
  await angle.press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(CAM).follow.driftRotationAngle).toBe(45);
  expect(dataOf(CAM).follow.futureCam).toBe(7);
  const sync = await openPage(page, '#/pp/ai-item?id=' + CAMCAR + '&tab=sync', 'ai-item');
  await expect(sync.locator('.gc-sync')).toContainText('تنظیم دوربین');
  await expect(sync.locator('.gc-sync')).toContainText('زاویهٔ چرخش در دریفت');
  const none = await openPage(page, '#/pp/ai-item?id=' + LOOSE + '&tab=camera', 'ai-item');
  await expect(none.locator('.gc-blank')).toContainText('این ماشین تنظیم دوربین ندارد');
});

test('the uses tab links to the mission that targets the car', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai-item?id=' + CAR + '&tab=uses', 'ai-item');
  await el.locator('[data-pg-card="ai-uses"] a', { hasText: 'E2E_AI_' + k }).click();
  const ms = page.locator('[data-pp-page="story-mission"]');
  await expect(ms.locator('.gc-title')).toHaveText('E2E_AI_' + k);
  await expect(ms.locator('select:has(option[value="VehicleConfig"]) option:checked')).toContainText('ماشین هوش مصنوعی');
});

test('a role page lists its cars and the drive settings page counts them', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai-item?id=' + ROLE + '&tab=cars', 'ai-item');
  await expect(el.locator('[data-pg-card="ai-cars"]')).toContainText('Enemy_E2E_' + k);
  const roles = await openPage(page, '#/pp/ai-roles', 'ai-roles');
  await expect(roles.locator(`[data-pa-open="${ROLE}"]`).locator('xpath=ancestor::tr')).toContainText('Enemy Start E2E');
  const drive = await openPage(page, '#/pp/ai-drive', 'ai-drive');
  await expect(drive.locator(`[data-pa-open="${DRIVE}"]`).locator('xpath=ancestor::tr')).toContainText('۲۵ متر');
});

test('free ride flags a spawn range the wrong way round and saves the fix', async ({ page }) => {
  const el = await openPage(page, '#/pp/ai-freeride', 'ai-freeride');
  await expect(el.locator('[data-pa-problems]')).toHaveAttribute('data-pa-problems', 'spawn');
  await el.locator('input[data-pg-path="nearestSpawnDistance"]').fill('150');
  await el.locator('input[data-pg-path="nearestSpawnDistance"]').press('Tab');
  await page.locator('[data-pg-save]').click();
  await expect.poll(() => dataOf(FR).nearestSpawnDistance).toBe(150);
  expect(dataOf(FR).logOffers).toBe(true);
  const lv = await openPage(page, '#/pp/ai-freeride?tab=levels', 'ai-freeride');
  await expect(lv.locator('[data-pg-card="freeride-levels"]')).toContainText('مرحلهٔ تعقیب آزمایشی');
  await expect(lv.locator('[data-pa-problems]')).toHaveCount(0);
});

test('the AI pages fit a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, name] of [['#/pp/ai', 'ai'], ['#/pp/ai-item?id=' + CAR, 'ai-item'], ['#/pp/ai-freeride', 'ai-freeride']]) {
    await openPage(page, hash, name);
    await noHorizontalScroll(page);
  }
});
