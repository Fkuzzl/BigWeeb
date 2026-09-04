export const HKJC_GRAPHQL_URL = 'https://info.cld.hkjc.com/graphql/base/';
export const HKJC_RESULTS_URL = 'https://bet.hkjc.com/en/marksix/results';
export const MAX_UPSTREAM_BYTES = 256 * 1024;
export const UPSTREAM_TIMEOUT_MS = 6000;

const DRAW_FRAGMENT = `fragment lotteryDrawsFragment on LotteryDraw {
  id
  year
  no
  openDate
  closeDate
  drawDate
  status
  snowballCode
  snowballName_en
  snowballName_ch
  lotteryPool {
    sell
    status
    totalInvestment
    jackpot
    unitBet
    estimatedPrize
    derivedFirstPrizeDiv
    lotteryPrizes {
      type
      winningUnit
      dividend
    }
  }
  drawResult {
    drawnNo
    xDrawnNo
  }
}`;

export const MARKSIX_DRAW_QUERY = `${DRAW_FRAGMENT}

query marksixDraw {
  timeOffset {
    m6
    ts
  }
  lotteryDraws {
    ...lotteryDrawsFragment
  }
}`;

export const MARKSIX_RESULTS_QUERY = `${DRAW_FRAGMENT}

query marksixResult($lastNDraw: Int, $startDate: String, $endDate: String, $drawType: LotteryDrawType) {
  lotteryDraws(lastNDraw: $lastNDraw, startDate: $startDate, endDate: $endDate, drawType: $drawType) {
    ...lotteryDrawsFragment
  }
}`;

const REQUEST_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  'User-Agent': 'bigweeb-pages',
  Origin: 'https://bet.hkjc.com',
  Referer: HKJC_RESULTS_URL,
};

function integer(value, {minimum = 0, maximum = Number.MAX_SAFE_INTEGER, nullable = true} = {}) {
  if (value === '' || value === null || value === undefined) return nullable ? null : undefined;
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) return nullable ? null : undefined;
  return parsed;
}

function boundedText(value, maximum = 160) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\s+/g, ' ').trim();
  return text.length <= maximum ? text : text.slice(0, maximum);
}

function isCalendarDate(value) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function dateOnly(value) {
  const match = typeof value === 'string' ? value.match(/^(\d{4}-\d{2}-\d{2})/) : null;
  return match && isCalendarDate(match[1]) ? match[1] : null;
}

function timestamp(value) {
  if (typeof value !== 'string' || value.length > 40) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  return isCalendarDate(value.slice(0, 10)) && !Number.isNaN(Date.parse(value)) ? value : null;
}

export function formatDrawNumber(year, drawNumber) {
  const normalizedYear = integer(year, {minimum: 0, maximum: 9999, nullable: false});
  const normalizedNumber = integer(drawNumber, {minimum: 1, maximum: 9999, nullable: false});
  if (normalizedYear === undefined || normalizedNumber === undefined) return null;
  return `${String(normalizedYear % 100).padStart(2, '0')}/${String(normalizedNumber).padStart(3, '0')}`;
}

function normalizePool(pool) {
  const source = pool && typeof pool === 'object' ? pool : {};
  const unitStakeHkd = integer(source.unitBet, {minimum: 1, maximum: 10000});
  const prizeDivisions = Array.isArray(source.lotteryPrizes)
    ? source.lotteryPrizes.flatMap((entry) => {
        const division = integer(entry?.type, {minimum: 1, maximum: 7, nullable: false});
        if (division === undefined) return [];
        const rawWinningUnits = integer(entry?.winningUnit, {minimum: 0});
        return [{
          division,
          dividendHkd: integer(entry?.dividend, {minimum: 0}),
          winningUnits: rawWinningUnits === null || unitStakeHkd === null ? null : rawWinningUnits / unitStakeHkd,
        }];
      }).sort((left, right) => left.division - right.division)
    : [];

  return {
    turnoverHkd: integer(source.totalInvestment, {minimum: 0}),
    jackpotHkd: integer(source.jackpot, {minimum: 0}),
    estimatedFirstPrizeHkd: integer(source.derivedFirstPrizeDiv, {minimum: 0}) ?? integer(source.estimatedPrize, {minimum: 0}),
    unitStakeHkd,
    prizeDivisions,
  };
}

function baseDraw(draw) {
  if (!draw || typeof draw !== 'object') return null;
  const number = formatDrawNumber(draw.year, draw.no);
  const drawDate = dateOnly(draw.drawDate);
  const id = boundedText(draw.id, 40);
  if (!id || !number || !drawDate) return null;
  return {id, number, drawDate};
}

export function normalizeNextDraw(draw) {
  if (draw?.status !== 'Defined') return null;
  const base = baseDraw(draw);
  if (!base) return null;
  const pool = normalizePool(draw.lotteryPool);
  return {
    ...base,
    closeAt: timestamp(draw.closeDate),
    status: 'Defined',
    eventName: {
      en: boundedText(draw.snowballName_en) || null,
      zh: boundedText(draw.snowballName_ch) || null,
    },
    turnoverHkd: pool.turnoverHkd,
    jackpotHkd: pool.jackpotHkd,
    estimatedFirstPrizeHkd: pool.estimatedFirstPrizeHkd,
    unitStakeHkd: pool.unitStakeHkd,
  };
}

export function normalizeResult(draw) {
  if (draw?.status !== 'Result') return null;
  const base = baseDraw(draw);
  if (!base) return null;
  const mainNumbers = Array.isArray(draw.drawResult?.drawnNo)
    ? draw.drawResult.drawnNo.map((value) => integer(value, {minimum: 1, maximum: 49, nullable: false}))
    : [];
  const extraNumber = integer(draw.drawResult?.xDrawnNo, {minimum: 1, maximum: 49, nullable: false});
  if (mainNumbers.length !== 6 || mainNumbers.includes(undefined) || new Set(mainNumbers).size !== 6 || extraNumber === undefined || mainNumbers.includes(extraNumber)) return null;
  const pool = normalizePool(draw.lotteryPool);
  return {
    ...base,
    mainNumbers: [...mainNumbers].sort((left, right) => left - right),
    extraNumber,
    turnoverHkd: pool.turnoverHkd,
    jackpotHkd: pool.jackpotHkd,
    prizeDivisions: pool.prizeDivisions,
  };
}

export function normalizeMarkSix(drawPayload, resultsPayload, fetchedAt = new Date().toISOString()) {
  const drawItems = Array.isArray(drawPayload?.data?.lotteryDraws) ? drawPayload.data.lotteryDraws : [];
  const resultItems = Array.isArray(resultsPayload?.data?.lotteryDraws) ? resultsPayload.data.lotteryDraws : [];
  const nextDraw = drawItems.map(normalizeNextDraw).find(Boolean) || null;
  const resultMap = new Map();
  for (const item of [...drawItems, ...resultItems]) {
    const result = normalizeResult(item);
    if (result) resultMap.set(result.id, result);
  }
  const recentResults = [...resultMap.values()]
    .sort((left, right) => right.drawDate.localeCompare(left.drawDate) || right.number.localeCompare(left.number))
    .slice(0, 10);
  if (!nextDraw && recentResults.length === 0) throw new Error('HKJC returned no valid Mark Six records');
  return {
    available: true,
    freshness: 'fresh',
    completeness: drawPayload && resultsPayload ? 'complete' : 'partial',
    fetchedAt,
    officialTime: boundedText(drawPayload?.data?.timeOffset?.ts, 40) || null,
    sourceUrl: HKJC_RESULTS_URL,
    nextDraw,
    latestResult: recentResults[0] || null,
    recentResults,
  };
}

export async function readLimitedJson(response, maximumBytes = MAX_UPSTREAM_BYTES) {
  if (!response.body) throw new Error('HKJC returned an empty response');
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maximumBytes) {
      await reader.cancel();
      throw new Error('HKJC response exceeded the size limit');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function fetchHkjcGraphql(operationName, query, variables, fetchImpl = fetch) {
  const response = await fetchImpl(HKJC_GRAPHQL_URL, {
    method: 'POST',
    headers: REQUEST_HEADERS,
    body: JSON.stringify({operationName, query, variables}),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HKJC returned status ${response.status}`);
  const payload = await readLimitedJson(response);
  if (Array.isArray(payload?.errors) && payload.errors.length) throw new Error('HKJC GraphQL operation failed');
  if (!payload?.data) throw new Error('HKJC returned no GraphQL data');
  return payload;
}
