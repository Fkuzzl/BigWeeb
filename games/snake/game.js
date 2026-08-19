import {buttonControls, setupGame} from '../shared-game.js';

let direction = {x: 1, y: 0};
let queued = direction;

buttonControls(document.getElementById('touch-controls'), setDirection);
window.addEventListener('keydown', (event) => {
  const keys = {ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right'};
  if (keys[event.key]) {
    event.preventDefault();
    setDirection(keys[event.key]);
  }
});

function setDirection(value) {
  const next = {up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0}}[value];
  if (next && next.x !== -direction.x && next.y !== -direction.y) queued = next;
}

setupGame({canvasId:'game-canvas', scoreId:'score', statusId:'status', startId:'start', restartId:'restart', startGame:({canvas,setScore,setStatus,stop}) => {
  const ctx = canvas.getContext('2d');
  const size = 20;
  const cell = canvas.width / size;
  let snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  let food = {x:14,y:10};
  let score = 0;
  direction = {x:1,y:0};
  queued = direction;
  setScore(0);
  setStatus('');

  const draw = () => {
    ctx.fillStyle = '#e1e5df';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#b85234';
    ctx.fillRect(food.x*cell+3,food.y*cell+3,cell-6,cell-6);
    snake.forEach((part,index) => {
      ctx.fillStyle = index === 0 ? '#315c67' : '#628a82';
      ctx.fillRect(part.x*cell+2,part.y*cell+2,cell-4,cell-4);
    });
  };

  const tick = () => {
    direction = queued;
    const head = {x:snake[0].x+direction.x,y:snake[0].y+direction.y};
    if (head.x<0 || head.x>=size || head.y<0 || head.y>=size || snake.some((part) => part.x===head.x && part.y===head.y)) {
      clearInterval(timer);
      setStatus('Game over — press restart to try again.');
      stop();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      setScore(score);
      do { food={x:Math.floor(Math.random()*size),y:Math.floor(Math.random()*size)}; } while (snake.some((part) => part.x===food.x && part.y===food.y));
    } else {
      snake.pop();
    }
    draw();
  };

  draw();
  const timer = setInterval(tick,125);
  return () => clearInterval(timer);
}});
