import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeQuote, onRequestGet} from '../functions/api/quote.js';

test('daily quote exposes only normalized public fields', () => {
  assert.deepEqual(normalizeQuote([{q:'  Make   it clear. ',a:' Ada Lovelace ',date:'2026-08-20',h:'<b>ignored</b>',i:'ignored.jpg'}]), {
    available:true,
    quote:'Make it clear.',
    author:'Ada Lovelace',
    date:'2026-08-20',
    sourceName:'ZenQuotes',
    sourceUrl:'https://zenquotes.io/',
  });
});

test('daily quote endpoint caches a bounded provider response', async () => {
  const originalFetch = globalThis.fetch;
  const originalCaches = globalThis.caches;
  const writes = [];
  globalThis.caches = {default:{match:async()=>undefined, put:async(_key,response)=>writes.push(await response.json())}};
  globalThis.fetch = async()=>new Response(JSON.stringify([{q:'A useful thought.',a:'Test Author',date:'2026-08-20'}]));
  try {
    const pending=[];
    const response=await onRequestGet({request:new Request('https://bigweeb.example/api/quote'),waitUntil:(promise)=>pending.push(promise)});
    await Promise.all(pending);
    assert.equal(response.status,200);
    assert.equal((await response.json()).quote,'A useful thought.');
    assert.equal(writes.length,1);
  } finally {
    globalThis.fetch=originalFetch;
    globalThis.caches=originalCaches;
  }
});
