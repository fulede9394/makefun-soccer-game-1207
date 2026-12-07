// Emberfield Cup — keyboard and mouse input.
// WASD/arrows move the captain, Shift sprints, Space passes or shoots
// (tap = short pass toward the nearest teammate, hold = charge a shot),
// mouse click shoots toward the cursor, P pauses, Enter starts/restarts.

export function makeInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 };
  let spaceHeld = 0; // seconds Space has been held
  let spacePressed = false;
  let enterPressed = false;
  let pausePressed = false;

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key === ' ' && !e.repeat) { spacePressed = true; spaceHeld = 0; }
    if (e.key === 'Enter' && !e.repeat) enterPressed = true;
    if ((e.key === 'p' || e.key === 'P') && !e.repeat) pausePressed = true;
    keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.down = true;
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    mouse.clicked = true; mouse.clickX = mouse.x; mouse.clickY = mouse.y;
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  return {
    moveVector() {
      let x = 0, y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
    sprint() { return keys.has('shift'); },
    // Call once per frame; returns the Space state and clears edge flags.
    poll(dt) {
      if (keys.has(' ')) spaceHeld += dt;
      const out = {
        spacePressed, spaceHeld, spaceReleased: !keys.has(' ') && spaceHeld > 0,
        enterPressed, pausePressed,
        mouseClicked: mouse.clicked, clickX: mouse.clickX, clickY: mouse.clickY,
      };
      spacePressed = false; enterPressed = false; pausePressed = false;
      mouse.clicked = false;
      if (!keys.has(' ')) spaceHeld = 0;
      return out;
    },
    aimPoint() { return { x: mouse.x, y: mouse.y }; },
  };
}
