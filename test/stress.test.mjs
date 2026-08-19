import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet} from '../functions/api/stress.js';

test('stress endpoint publishes only the derived public reading', async () => {
  const response = await onRequestGet({env:{STRESS_INDEX:{get:async()=>({usedPercent:28.4,updatedAt:'2026-08-19T10:00:00Z',privateField:'hidden'})}}});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=60, s-maxage=300');
  assert.deepEqual(await response.json(), {stressIndex:28,remainingPercent:72,updatedAt:'2026-08-19T10:00:00.000Z'});
});

test('stress endpoint fails quietly without a binding or valid data', async () => {
  const missing = await onRequestGet({env:{}});
  const invalid = await onRequestGet({env:{STRESS_INDEX:{get:async()=>({usedPercent:101,updatedAt:'not-a-date'})}}});
  assert.equal(missing.status, 200);
  assert.deepEqual(await missing.json(), {available:false});
  assert.equal(invalid.status, 503);
});
