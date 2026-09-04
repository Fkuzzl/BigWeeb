import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyPick,
  createQuickPick,
  createQuickPicks,
  createSavedPick,
  createSimulatedDraw,
  isValidPick,
  normalizeStoredState,
  secureRandomInt,
} from '../marksix/logic.js';
import {
  MARKSIX_DRAW_QUERY,
  MARKSIX_RESULTS_QUERY,
  fetchHkjcGraphql,
  formatDrawNumber,
  normalizeMarkSix,
  normalizeNextDraw,
  normalizeResult,
} from '../functions/shared/marksix.js';
import {handleMarkSixRequest, loadMarkSix} from '../functions/api/marksix.js';

function sequenceRandom() {
  let value = 0;
  return (maximum) => {
    const result = value % maximum;
    value += 7;
    return result;
  };
}

const resultDraw = {
  id: '202695N', year: '2026', no: 95, drawDate: '2026-08-29+08:00', status: 'Result',
  lotteryPool: {
    totalInvestment: '68293616', jackpot: '24831694', unitBet: 10,
    lotteryPrizes: Array.from({length: 7}, (_, index) => ({type: index + 1, winningUnit: 10, dividend: String((index + 1) * 100)})),
  },
  drawResult: {drawnNo: [4, 7, 8, 11, 26, 30], xDrawnNo: 42},
};

const nextDraw = {
  id: '202696N', year: '2026', no: 96, drawDate: '2026-09-05+08:00', closeDate: '2026-09-05T21:15:00+08:00', status: 'Defined',
  snowballName_en: 'Anniversary Snowball', snowballName_ch: '週年金多寶',
  lotteryPool: {totalInvestment: '192031920', jackpot: '185000000', derivedFirstPrizeDiv: '228000000', unitBet: 10},
  drawResult: {drawnNo: [], xDrawnNo: 10},
};

test('secureRandomInt rejects values outside the unbiased range', () => {
  const values = [0xffffffff, 15];
  assert.equal(secureRandomInt(10, (array) => { array[0] = values.shift(); }), 5);
  assert.equal(values.length, 0);
});

test('Quick Pick and simulator produce valid distinct values', () => {
  const pick = createQuickPick(sequenceRandom());
  assert.equal(isValidPick(pick), true);
  assert.deepEqual([...pick].sort((a, b) => a - b), pick);
  const lines = createQuickPicks(10, sequenceRandom());
  assert.equal(lines.length, 10);
  assert.equal(lines.every(isValidPick), true);
  const draw = createSimulatedDraw(sequenceRandom());
  assert.equal(isValidPick(draw.mainNumbers), true);
  assert.equal(draw.mainNumbers.includes(draw.extraNumber), false);
});

test('ticket checking classifies all seven divisions and no prize', () => {
  const result = normalizeResult(resultDraw);
  const cases = [
    [[4, 7, 8, 11, 26, 30], 1],
    [[4, 7, 8, 11, 26, 42], 2],
    [[4, 7, 8, 11, 26, 49], 3],
    [[4, 7, 8, 11, 42, 49], 4],
    [[4, 7, 8, 11, 48, 49], 5],
    [[4, 7, 8, 42, 48, 49], 6],
    [[4, 7, 8, 46, 48, 49], 7],
    [[1, 2, 3, 5, 6, 9], null],
  ];
  for (const [pick, division] of cases) assert.equal(classifyPick(pick, result).division, division);
});

test('saved-state parsing validates records and enforces the cap', () => {
  const valid = createSavedPick([1, 2, 3, 4, 5, 6], {id: 'one', label: '  My   line  ', createdAt: '2026-09-05T00:00:00.000Z'});
  const state = normalizeStoredState(JSON.stringify({version: 1, language: 'zh', savedPicks: [valid, {id: 'bad', numbers: [1]}]}));
  assert.equal(state.language, 'zh');
  assert.equal(state.savedPicks.length, 1);
  assert.equal(state.savedPicks[0].label, 'My line');
  assert.equal(state.invalidCount, 1);
  assert.deepEqual(normalizeStoredState('{broken'), {version: 1, language: null, savedPicks: [], invalidCount: 0});
});

test('HKJC normalization preserves field meanings and official formatting', () => {
  assert.equal(formatDrawNumber(2026, 96), '26/096');
  const upcoming = normalizeNextDraw(nextDraw);
  assert.equal(upcoming.drawDate, '2026-09-05');
  assert.equal(upcoming.jackpotHkd, 185000000);
  assert.equal(upcoming.estimatedFirstPrizeHkd, 228000000);
  const ordinaryDraw = normalizeNextDraw({...nextDraw, snowballName_en: '', snowballName_ch: '', lotteryPool: {...nextDraw.lotteryPool, unitBet: null}});
  assert.deepEqual(ordinaryDraw.eventName, {en: null, zh: null});
  assert.equal(ordinaryDraw.unitStakeHkd, null);
  const result = normalizeResult(resultDraw);
  assert.deepEqual(result.mainNumbers, [4, 7, 8, 11, 26, 30]);
  assert.equal(result.extraNumber, 42);
  assert.equal(result.prizeDivisions[0].winningUnits, 1);
});

test('combined normalization supports complete and partial responses', () => {
  const currentPayload = {data: {timeOffset: {ts: '2026-09-05+08:00'}, lotteryDraws: [resultDraw, nextDraw]}};
  const historyPayload = {data: {lotteryDraws: [resultDraw]}};
  const complete = normalizeMarkSix(currentPayload, historyPayload, '2026-09-05T00:00:00.000Z');
  assert.equal(complete.completeness, 'complete');
  assert.equal(complete.nextDraw.number, '26/096');
  assert.equal(complete.latestResult.number, '26/095');
  const partial = normalizeMarkSix(null, historyPayload, '2026-09-05T00:00:00.000Z');
  assert.equal(partial.completeness, 'partial');
  assert.equal(partial.nextDraw, null);
});

test('invalid results are rejected instead of displayed', () => {
  assert.equal(normalizeResult({...resultDraw, drawResult: {drawnNo: [1, 1, 2, 3, 4, 5], xDrawnNo: 6}}), null);
  assert.equal(normalizeNextDraw({...nextDraw, drawDate: 'not-a-date'}), null);
  assert.equal(normalizeNextDraw({...nextDraw, drawDate: '2026-02-30+08:00'}), null);
  assert.equal(normalizeNextDraw({...nextDraw, closeDate: '2026-02-30T21:15:00+08:00'}).closeAt, null);
});

test('page keeps next-draw picks separate from completed history and exposes dividends', async () => {
  const [{readFile}, {fileURLToPath}, {dirname, resolve}] = await Promise.all([
    import('node:fs/promises'),
    import('node:url'),
    import('node:path'),
  ]);
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const [markup, client] = await Promise.all([
    readFile(resolve(root, 'marksix/index.html'), 'utf8'),
    readFile(resolve(root, 'marksix/app.js'), 'utf8'),
  ]);
  assert.ok(markup.indexOf('class="saved-check-panel"') < markup.indexOf('class="history-section'));
  assert.match(markup, /<section class="prize-details"/);
  assert.doesNotMatch(markup, /<details[^>]*prize-details/);
  assert.doesNotMatch(client, /selectedResultId|data-result-id/);
});

test('HKJC fetch sends the required request boundary', async () => {
  let captured;
  const fetchImpl = async (url, options) => {
    captured = {url, options};
    return new Response(JSON.stringify({data: {lotteryDraws: []}}), {status: 200});
  };
  await fetchHkjcGraphql('marksixDraw', MARKSIX_DRAW_QUERY, {}, fetchImpl);
  assert.equal(captured.options.headers.Origin, 'https://bet.hkjc.com');
  assert.match(captured.options.headers.Referer, /marksix\/results/);
  assert.equal(JSON.parse(captured.options.body).operationName, 'marksixDraw');
});

test('loader returns partial data if one upstream operation fails', async () => {
  const fetchImpl = async (_url, options) => {
    const operation = JSON.parse(options.body).operationName;
    if (operation === 'marksixDraw') return new Response('failed', {status: 502});
    return new Response(JSON.stringify({data: {lotteryDraws: [resultDraw]}}), {status: 200});
  };
  const data = await loadMarkSix(fetchImpl, () => new Date('2026-09-05T00:00:00.000Z'));
  assert.equal(data.completeness, 'partial');
  assert.equal(data.latestResult.number, '26/095');
});

test('API serves a recent cache and a stale fallback without inventing data', async () => {
  const payload = normalizeMarkSix(
    {data: {timeOffset: {ts: '2026-09-05+08:00'}, lotteryDraws: [resultDraw, nextDraw]}},
    {data: {lotteryDraws: [resultDraw]}},
    '2026-09-05T00:00:00.000Z',
  );
  const cachedAt = Date.parse('2026-09-05T00:00:00.000Z');
  const makeCached = () => new Response(JSON.stringify(payload), {headers: {'content-type': 'application/json', 'x-data-cached-at': String(cachedAt)}});
  let cached = makeCached();
  const cache = {match: async () => cached.clone(), put: async (_key, response) => { cached = response; }};
  const context = {request: new Request('https://example.com/api/marksix')};
  const unexpectedFetch = async () => { throw new Error('fresh cache should avoid upstream fetch'); };

  const fresh = await handleMarkSixRequest(context, {cache, fetchImpl: unexpectedFetch, now: () => new Date(cachedAt + 60_000)});
  assert.equal(fresh.headers.get('x-data-source'), 'edge-cache');
  assert.equal((await fresh.json()).freshness, 'fresh');

  const failedFetch = async () => { throw new Error('upstream unavailable'); };
  const stale = await handleMarkSixRequest(context, {cache, fetchImpl: failedFetch, now: () => new Date(cachedAt + 121_000)});
  assert.equal(stale.status, 200);
  assert.equal(stale.headers.get('x-data-source'), 'stale-cache');
  assert.equal((await stale.json()).freshness, 'stale');
});

test('allowlisted operation names remain present in their documents', () => {
  assert.match(MARKSIX_DRAW_QUERY, /query marksixDraw/);
  assert.match(MARKSIX_RESULTS_QUERY, /query marksixResult/);
});
