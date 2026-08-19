import {buttonControls, setupGame} from '../shared-game.js';

const keys={left:false,right:false};
buttonControls(document.getElementById('touch-controls'),(direction)=>{keys.left=direction==='left';keys.right=direction==='right';setTimeout(()=>{keys.left=false;keys.right=false;},120);},['left','right']);
window.addEventListener('keydown',(event)=>{if(event.key==='ArrowLeft'||event.key==='a')keys.left=true;if(event.key==='ArrowRight'||event.key==='d')keys.right=true;});
window.addEventListener('keyup',(event)=>{if(event.key==='ArrowLeft'||event.key==='a')keys.left=false;if(event.key==='ArrowRight'||event.key==='d')keys.right=false;});

setupGame({canvasId:'game-canvas',scoreId:'score',statusId:'status',startId:'start',restartId:'restart',startGame:({canvas,setScore,setStatus,stop})=>{
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const paddle={x:w/2-48,y:h-30,width:96,height:10};
  const ball={x:w/2,y:h-50,vx:3,vy:-3,r:7};
  const bricks=[];
  for(let row=0;row<5;row++)for(let col=0;col<9;col++)bricks.push({x:42+col*63,y:45+row*24,w:54,h:14,on:true,row});
  let score=0,lives=3;
  setScore(0);
  const draw=()=>{ctx.fillStyle='#e1e5df';ctx.fillRect(0,0,w,h);bricks.forEach((brick)=>{if(brick.on){ctx.fillStyle=['#315c67','#628a82','#b59c69','#b85234','#697984'][brick.row];ctx.fillRect(brick.x,brick.y,brick.w,brick.h);}});ctx.fillStyle='#242322';ctx.fillRect(paddle.x,paddle.y,paddle.width,paddle.height);ctx.fillStyle='#b85234';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();};
  const timer=setInterval(()=>{paddle.x+=(keys.right?6:0)-(keys.left?6:0);paddle.x=Math.max(20,Math.min(w-20-paddle.width,paddle.x));ball.x+=ball.vx;ball.y+=ball.vy;if(ball.x<ball.r||ball.x>w-ball.r)ball.vx*=-1;if(ball.y<ball.r)ball.vy=Math.abs(ball.vy);if(ball.y+ball.r>paddle.y&&ball.y-ball.r<paddle.y+paddle.height&&ball.x>paddle.x&&ball.x<paddle.x+paddle.width)ball.vy=-Math.abs(ball.vy);bricks.forEach((brick)=>{if(brick.on&&ball.x>brick.x&&ball.x<brick.x+brick.w&&ball.y-ball.r<brick.y+brick.h&&ball.y+ball.r>brick.y){brick.on=false;ball.vy*=-1;score+=10;setScore(score);}});if(ball.y>h){lives--;if(lives<=0){clearInterval(timer);setStatus('Game over — press restart to try again.');stop();return;}ball.x=w/2;ball.y=h-50;ball.vy=-3;}if(bricks.every((brick)=>!brick.on)){clearInterval(timer);setStatus('Every brick is gone — you win.');stop();}draw();},16);
  draw();
  return () => clearInterval(timer);
}});
