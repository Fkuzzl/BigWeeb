import test from 'node:test';
import assert from 'node:assert/strict';
import {findWeeklyUsage, publicStressRecord} from '../scripts/stress-sync-lib.mjs';

test('selects the standard weekly secondary window', () => {
  const used = findWeeklyUsage({rateLimits:{
    primary:{usedPercent:12,windowDurationMins:300},
    secondary:{usedPercent:28.44,windowDurationMins:10080},
  }});
  assert.equal(used, 28.44);
});

test('supports named rate-limit buckets and publishes no private fields', () => {
  const used = findWeeklyUsage({rateLimitsByLimitId:{codex:{
    secondary:{usedPercent:50.04,windowDurationMins:10080,resetsAt:1787130000},
  }}});
  assert.deepEqual(publicStressRecord(used, new Date('2026-08-19T11:00:00Z')), {
    usedPercent:50,
    updatedAt:'2026-08-19T11:00:00.000Z',
  });
});

test('rejects missing and invalid weekly usage', () => {
  assert.throws(() => findWeeklyUsage({rateLimits:{primary:{usedPercent:10,windowDurationMins:300}}}), /weekly rate-limit window/);
  assert.throws(() => findWeeklyUsage({rateLimits:{secondary:{usedPercent:101,windowDurationMins:10080}}}), /weekly rate-limit window/);
});
