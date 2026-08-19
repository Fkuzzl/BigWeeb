import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet} from '../functions/api/stack.js';

test('stack aggregates languages with one GitHub request for one repository page', async () => {
  const originalFetch=globalThis.fetch;
  const originalCaches=globalThis.caches;
  let fetchCount=0;
  globalThis.fetch=async()=>{fetchCount++;return new Response(JSON.stringify({data:{user:{repositories:{pageInfo:{hasNextPage:false,endCursor:null},nodes:[{isDisabled:false,languages:{pageInfo:{hasNextPage:false},edges:[{size:300,node:{name:'JavaScript'}},{size:100,node:{name:'CSS'}}]}},{isDisabled:false,languages:{pageInfo:{hasNextPage:false},edges:[{size:100,node:{name:'JavaScript'}}]}}]}}}}),{status:200,headers:{'content-type':'application/json'}});};
  globalThis.caches={default:{match:async()=>undefined,put:async()=>{}}};
  const pending=[];
  const response=await onRequestGet({request:new Request('https://example.com/api/stack'),env:{GITHUB_USERNAME:'octocat',GITHUB_TOKEN:'token'},waitUntil:(promise)=>pending.push(promise)});
  await Promise.all(pending);
  const body=await response.json();
  assert.equal(response.status,200);
  assert.equal(fetchCount,1);
  assert.equal(body.repositoryCount,2);
  assert.deepEqual(body.languages.map(({name,percentage})=>[name,percentage]),[['JavaScript',80],['CSS',20]]);
  globalThis.fetch=originalFetch;
  globalThis.caches=originalCaches;
});
