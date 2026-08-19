import test from 'node:test';
import assert from 'node:assert/strict';
import {buttonControls, directionFromSwipe, setupGame} from '../games/shared-game.js';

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

test('swipe direction uses the dominant axis and ignores short gestures', () => {
  assert.equal(directionFromSwipe(100,100,40,108),'left');
  assert.equal(directionFromSwipe(100,100,165,96),'right');
  assert.equal(directionFromSwipe(100,100,105,35),'up');
  assert.equal(directionFromSwipe(100,100,94,170),'down');
  assert.equal(directionFromSwipe(100,100,116,112),null);
});

test('horizontal controls hide irrelevant directions and add accessible labels', () => {
  const handlers = new Map();
  const buttons = ['up','left','down','right'].map((direction) => ({
    dataset:{direction},
    hidden:false,
    setAttribute:(name,value) => { if (name === 'aria-label') handlers.set(`${direction}-label`,value); },
    addEventListener:(_,handler) => handlers.set(direction,handler),
  }));
  const classes = new Map();
  const root = {
    classList:{toggle:(name,value) => classes.set(name,value)},
    querySelectorAll:() => buttons,
  };
  const moves=[];

  buttonControls(root,(direction)=>moves.push(direction),['left','right']);
  handlers.get('left')();

  assert.equal(classes.get('horizontal-controls'),true);
  assert.deepEqual(buttons.map((button)=>button.hidden),[true,false,true,false]);
  assert.equal(handlers.get('left-label'),'Left');
  assert.equal(handlers.get('right-label'),'Right');
  assert.deepEqual(moves,['left']);
});
