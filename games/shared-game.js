export function setupGame({canvasId, scoreId, statusId, startId, restartId, startGame}) {
  const canvas = document.getElementById(canvasId);
  const score = document.getElementById(scoreId);
  const status = document.getElementById(statusId);
  let running = false;
  let activeRun = 0;
  let cleanup = () => {};

  const setScore = (value) => { if (score) score.textContent = String(value); };
  const setStatus = (value) => { if (status) status.textContent = value; };
  const begin = () => {
    running = false;
    cleanup();
    const run = ++activeRun;
    running = true;
    setStatus('');
    const nextCleanup = startGame({
      canvas,
      setScore,
      setStatus,
      isRunning: () => running && run === activeRun,
      stop: () => { if (run === activeRun) running = false; },
    });
    cleanup = typeof nextCleanup === 'function' ? nextCleanup : () => {};
  };

  document.getElementById(startId)?.addEventListener('click', begin);
  document.getElementById(restartId)?.addEventListener('click', begin);
  return {setScore, setStatus};
}

export function buttonControls(root, handler, directions = ['up', 'left', 'down', 'right']) {
  if (!root) return;
  const allowed = new Set(directions);
  root.classList.toggle('horizontal-controls', directions.length === 2);
  root.querySelectorAll('button[data-direction]').forEach((button) => {
    const direction = button.dataset.direction;
    button.hidden = !allowed.has(direction);
    button.setAttribute('aria-label', `${direction[0].toUpperCase()}${direction.slice(1)}`);
    if (!button.hidden) button.addEventListener('click', () => handler(direction));
  });
}

export function directionFromSwipe(startX, startY, endX, endY, minimumDistance = 24) {
  const dx = endX - startX;
  const dy = endY - startY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < minimumDistance) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

export function swipeControls(canvas, handler) {
  if (!canvas) return () => {};
  let start = null;
  canvas.classList.add('swipe-board');

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse') return;
    start = {x:event.clientX, y:event.clientY, id:event.pointerId};
    canvas.setPointerCapture?.(event.pointerId);
  };
  const finish = (event) => {
    if (!start || event.pointerId !== start.id) return;
    const direction = directionFromSwipe(start.x, start.y, event.clientX, event.clientY);
    start = null;
    if (direction) handler(direction);
  };
  const cancel = () => { start = null; };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', cancel);
  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', finish);
    canvas.removeEventListener('pointercancel', cancel);
  };
}
