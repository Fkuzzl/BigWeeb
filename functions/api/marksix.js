import {json} from '../shared/github.js';
import {
  MARKSIX_DRAW_QUERY,
  MARKSIX_RESULTS_QUERY,
  fetchHkjcGraphql,
  normalizeMarkSix,
} from '../shared/marksix.js';

const FRESH_SECONDS = 120;
const STALE_SECONDS = 24 * 60 * 60;
const CACHE_VERSION = '1';

function logFailure(operation, error) {
  console.error(JSON.stringify({
    event: 'marksix_api_failure',
    operation,
    message: error?.message || 'Unknown error',
  }));
}

export async function loadMarkSix(fetchImpl = fetch, now = () => new Date()) {
  const [drawResult, historyResult] = await Promise.allSettled([
    fetchHkjcGraphql('marksixDraw', MARKSIX_DRAW_QUERY, {}, fetchImpl),
    fetchHkjcGraphql('marksixResult', MARKSIX_RESULTS_QUERY, {lastNDraw: 10, drawType: 'All'}, fetchImpl),
  ]);

  if (drawResult.status === 'rejected') logFailure('marksixDraw', drawResult.reason);
  if (historyResult.status === 'rejected') logFailure('marksixResult', historyResult.reason);
  if (drawResult.status === 'rejected' && historyResult.status === 'rejected') throw new Error('All HKJC Mark Six operations failed');

  return normalizeMarkSix(
    drawResult.status === 'fulfilled' ? drawResult.value : null,
    historyResult.status === 'fulfilled' ? historyResult.value : null,
    now().toISOString(),
  );
}

function cacheResponse(data, cachedAt) {
  const response = json(data, 200, {
    'cache-control': `public, max-age=60, s-maxage=${STALE_SECONDS}`,
    'x-data-cached-at': String(cachedAt),
    'x-data-source': 'hkjc',
  });
  return response;
}

async function staleResponse(cached) {
  const payload = await cached.json();
  return json({...payload, freshness: 'stale'}, 200, {
    'cache-control': 'public, max-age=30, s-maxage=60',
    warning: '110 - "Response is stale"',
    'x-data-cached-at': cached.headers.get('x-data-cached-at') || '',
    'x-data-source': 'stale-cache',
  });
}

export async function handleMarkSixRequest(context, {
  cache = caches.default,
  fetchImpl = fetch,
  now = () => new Date(),
} = {}) {
  const cacheKey = new Request(new URL(`/api/marksix?v=${CACHE_VERSION}`, context.request.url), {method: 'GET'});
  const cached = await cache.match(cacheKey);
  const cachedAt = Number(cached?.headers.get('x-data-cached-at') || 0);
  const currentTime = now();
  const ageSeconds = cachedAt ? (currentTime.getTime() - cachedAt) / 1000 : Number.POSITIVE_INFINITY;

  if (cached && ageSeconds >= 0 && ageSeconds <= FRESH_SECONDS) {
    const response = new Response(cached.body, cached);
    response.headers.set('x-data-source', 'edge-cache');
    return response;
  }

  try {
    const data = await loadMarkSix(fetchImpl, () => currentTime);
    const prepared = cacheResponse(data, currentTime.getTime());
    const cacheWrite = cache.put(cacheKey, prepared.clone());
    if (typeof context.waitUntil === 'function') context.waitUntil(cacheWrite);
    else await cacheWrite;
    return prepared;
  } catch (error) {
    logFailure('request', error);
    if (cached && ageSeconds >= 0 && ageSeconds <= STALE_SECONDS) return staleResponse(cached);
    return json({available: false, code: 'UPSTREAM_UNAVAILABLE'}, 503, {'cache-control': 'no-store'});
  }
}

export async function onRequestGet(context) {
  return handleMarkSixRequest(context);
}
