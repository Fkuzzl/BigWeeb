import {json} from '../shared/github.js';

const SOURCE_URL = 'https://zenquotes.io/';
const API_URL = 'https://zenquotes.io/api/today';
const MAX_RESPONSE_BYTES = 16 * 1024;

function cleanText(value, maximumLength) {
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  return text && text.length <= maximumLength ? text : '';
}

export function normalizeQuote(payload) {
  const entry = Array.isArray(payload) ? payload[0] : null;
  const quote = cleanText(entry?.q, 320);
  const author = cleanText(entry?.a, 100);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(entry?.date || '') ? entry.date : new Date().toISOString().slice(0, 10);
  if (!quote || !author) throw new Error('Quote provider returned invalid data');
  return {available:true, quote, author, date, sourceName:'ZenQuotes', sourceUrl:SOURCE_URL};
}

async function readLimitedJson(response) {
  if (!response.body) throw new Error('Quote provider returned an empty response');
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      throw new Error('Quote provider response exceeded the size limit');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function onRequestGet(context) {
  const day = new Date().toISOString().slice(0, 10);
  const cacheKey = new Request(new URL(`/api/quote?day=${day}`, context.request.url), {method:'GET'});
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(API_URL, {
      headers:{Accept:'application/json', 'User-Agent':'bigweeb-pages'},
      signal:AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Quote provider returned status ${response.status}`);
    const quote = normalizeQuote(await readLimitedJson(response));
    const now = new Date();
    const nextDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const ttl = Math.max(60, Math.ceil((nextDay - now.getTime()) / 1000));
    const prepared = json(quote, 200, {'cache-control':`public, max-age=${ttl}, s-maxage=${ttl}`});
    const cacheWrite = caches.default.put(cacheKey, prepared.clone());
    if (typeof context.waitUntil === 'function') context.waitUntil(cacheWrite);
    else await cacheWrite;
    return prepared;
  } catch (error) {
    console.error(JSON.stringify({event:'daily_quote_failure', message:error?.message || 'Unknown error'}));
    return json({available:false}, 503);
  }
}
