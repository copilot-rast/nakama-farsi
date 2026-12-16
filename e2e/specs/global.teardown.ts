import { expect, test } from '../lib/fixtures';
import fs from 'node:fs';
import path from 'node:path';
import { cleanupLeftovers, cleanupTrackedAssets, configHashes, dropBackup, leftovers, realE2eRowsLost, restoreConfig, savedHashes } from '../lib/db';
import { STATE_DIR } from '../lib/env';

test('specs left shared config and data as they found it', async () => {
  const before = savedHashes();
  const adjusted: string[] = JSON.parse(fs.readFileSync(path.join(STATE_DIR, 'adjusted.json'), 'utf8'));
  const after = configHashes();
  const changed = Object.keys(before).filter((k) => before[k] !== after[k] && !adjusted.includes(k));
  cleanupTrackedAssets();
  const left = leftovers();
  if (Object.keys(left).length) cleanupLeftovers();
  const lost = realE2eRowsLost();
  restoreConfig(true);
  const restored = configHashes();
  dropBackup();
  console.log('config hashes', JSON.stringify({ changedBySpecs: changed, leftovers: left, realRowsLost: lost, restoredEqual: JSON.stringify(restored) === JSON.stringify(before) }));
  expect(restored, 'restore from the backup gives the exact rows of the start').toEqual(before);
  expect(changed, 'config rows changed by specs and not restored').toEqual([]);
  expect(left, 'e2e rows left behind').toEqual({});
  expect(lost, 'real rows whose id only looks like an e2e id were deleted').toEqual([]);
});
