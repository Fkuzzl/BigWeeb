import test from 'node:test';
import assert from 'node:assert/strict';
import {setupGame} from '../games/shared-game.js';

test('restart cleans up the previous game before starting another', () => {
  const listeners=new Map();
  const elements={canvas:{},score:{textContent:''},status:{textContent:''},start:{addEventListener:(_,handler)=>listeners.set('start',handler)},restart:{addEventListener:(_,handler)=>listeners.set('restart',handler)}};
  globalThis.document={getElementById:(id)=>elements[id]};
  let starts=0,cleanups=0;
  setupGame({canvasId:'canvas',scoreId:'score',statusId:'status',startId:'start',restartId:'restart',startGame:()=>{starts++;return()=>{cleanups++;};}});
  listeners.get('start')();
  listeners.get('restart')();
  assert.equal(starts,2);
  assert.equal(cleanups,1);
  delete globalThis.document;
});
