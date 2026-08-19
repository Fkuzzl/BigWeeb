import {buttonControls, setupGame} from '../shared-game.js';

const held = {left:false,right:false};
buttonControls(document.getElementById('touch-controls'), (direction) => {
  if (direction === 'left' || direction === 'right') pulse(direction);
}, ['left', 'right']);
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a') { held.left=true; event.preventDefault(); }
  if (event.key === 'ArrowRight' || event.key === 'd') { held.right=true; event.preventDefault(); }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a') held.left=false;
  if (event.key === 'ArrowRight' || event.key === 'd') held.right=false;
});
function pulse(side) { held[side]=true; setTimeout(() => { held[side]=false; },150); }

setupGame({canvasId:'game-canvas',scoreId:'score',statusId:'status',startId:'start',restartId:'restart',startGame:({canvas,setScore,setStatus,stop}) => {
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  let x=w/2, y=h-120, vx=2, vy=-5, score=0, lives=3;
  const targets=[{x:100,y:140,on:true},{x:240,y:100,on:true},{x:380,y:140,on:true}];
  setScore(0);
  const draw=()=>{ctx.fillStyle='#315c67';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#d7c19d';ctx.lineWidth=3;ctx.strokeRect(12,12,w-24,h-24);targets.forEach((target)=>{if(target.on){ctx.fillStyle='#e7c970';ctx.beginPath();ctx.arc(target.x,target.y,24,0,Math.PI*2);ctx.fill();}});ctx.fillStyle='#f6eee2';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b85234';ctx.fillRect(70,h-60,100,12);ctx.fillRect(w-170,h-60,100,12);};
  const timer=setInterval(()=>{x+=vx;y+=vy;if(x<25||x>w-25)vx*=-1;if(y<25)vy=Math.abs(vy);if(y>h-82){if((x<190&&held.left)||(x>w-190&&held.right))vy=-Math.abs(vy);else{lives--;if(lives<=0){clearInterval(timer);setStatus('Game over — press restart to play again.');stop();return;}x=w/2;y=h-120;vx=2;vy=-5;}}targets.forEach((target)=>{if(target.on&&Math.hypot(x-target.x,y-target.y)<32){target.on=false;vy*=-1;score+=25;setScore(score);}});if(targets.every((target)=>!target.on)){clearInterval(timer);setStatus('Board cleared — excellent run.');stop();}draw();},16);
  draw();
  return () => clearInterval(timer);
}});
