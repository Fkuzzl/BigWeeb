import {setupGame} from '../shared-game.js';

const flagButton = document.getElementById('flag-mode');
let flagMode = false;

function setFlagMode(enabled) {
  flagMode = enabled;
  flagButton.setAttribute('aria-pressed', String(enabled));
  flagButton.textContent = `Flag mode: ${enabled ? 'on' : 'off'}`;
}

flagButton.addEventListener('click', () => setFlagMode(!flagMode));

setupGame({canvasId:'game-canvas',scoreId:'score',statusId:'status',startId:'start',restartId:'restart',startGame:({canvas,setScore,setStatus,stop}) => {
  const ctx=canvas.getContext('2d'),n=10,size=canvas.width/n,mines=15,cells=[];
  for(let index=0;index<n*n;index++) cells.push({mine:false,revealed:false,flag:false,count:0});
  const neighbors=(index)=>{const x=index%n,y=Math.floor(index/n),out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if((dx||dy)&&nx>=0&&nx<n&&ny>=0&&ny<n)out.push(ny*n+nx);}return out;};
  let placed=false,over=false,revealed=0;
  setFlagMode(false);

  const draw=()=>{ctx.fillStyle='#e1e5df';ctx.fillRect(0,0,canvas.width,canvas.height);cells.forEach((cell,index)=>{const x=(index%n)*size,y=Math.floor(index/n)*size;ctx.strokeStyle='#b8c3bb';ctx.strokeRect(x,y,size,size);if(cell.revealed){ctx.fillStyle=cell.mine?'#b85234':'#f7f5ef';ctx.fillRect(x+1,y+1,size-2,size-2);if(cell.mine){ctx.fillStyle='#242322';ctx.beginPath();ctx.arc(x+size/2,y+size/2,10,0,Math.PI*2);ctx.fill();}else if(cell.count){ctx.fillStyle='#315c67';ctx.font='bold 20px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(cell.count,x+size/2,y+size/2);}}else{ctx.fillStyle='#d4ded9';ctx.fillRect(x+2,y+2,size-4,size-4);if(cell.flag){ctx.fillStyle='#b85234';ctx.font='20px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('⚑',x+size/2,y+size/2);}}});};
  const reveal=(index)=>{const cell=cells[index];if(!cell||cell.revealed||cell.flag||over)return;if(!placed){let count=0;while(count<mines){const mine=Math.floor(Math.random()*cells.length);if(mine!==index&&!cells[mine].mine){cells[mine].mine=true;count++;}}cells.forEach((item,itemIndex)=>{item.count=neighbors(itemIndex).filter((neighbor)=>cells[neighbor].mine).length;});placed=true;}cell.revealed=true;revealed++;if(cell.mine){over=true;cells.forEach((item)=>{if(item.mine)item.revealed=true;});draw();setStatus('Mine found — press restart to try again.');stop();return;}if(cell.count===0)neighbors(index).forEach(reveal);setScore(revealed);if(revealed>=n*n-mines){over=true;setStatus('Every safe square is clear — you win.');stop();}};
  const indexFromEvent=(event)=>{const rect=canvas.getBoundingClientRect(),x=Math.floor((event.clientX-rect.left)/rect.width*n),y=Math.floor((event.clientY-rect.top)/rect.height*n);return y*n+x;};
  const toggleFlag=(index)=>{const cell=cells[index];if(cell&&!cell.revealed&&!over){cell.flag=!cell.flag;draw();}};
  const onClick=(event)=>{const index=indexFromEvent(event);if(event.shiftKey||flagMode)toggleFlag(index);else{reveal(index);draw();}};
  const onContextMenu=(event)=>{event.preventDefault();toggleFlag(indexFromEvent(event));};

  canvas.addEventListener('click',onClick);
  canvas.addEventListener('contextmenu',onContextMenu);
  setScore(0);
  setStatus('');
  draw();
  return ()=>{canvas.removeEventListener('click',onClick);canvas.removeEventListener('contextmenu',onContextMenu);};
}});
