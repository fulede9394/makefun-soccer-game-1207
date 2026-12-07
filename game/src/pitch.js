// Emberfield Cup — pitch geometry and pitch drawing.
// The pitch is a fixed logical rectangle; everything else is placed
// relative to it, so the game looks the same on every load.

export const PITCH = {
  x: 40, y: 90, w: 1200, h: 620,
  goalW: 14, goalH: 150, boxW: 170, boxH: 260, arcR: 90,
};

export function pitchCentre() {
  return { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2 };
}

// The two goal mouths, as {x, yTop, yBottom} on the left and right edges.
export function goalMouths() {
  const c = pitchCentre();
  const top = c.y - PITCH.goalH / 2;
  return {
    left: { x: PITCH.x, top, bottom: top + PITCH.goalH },
    right: { x: PITCH.x + PITCH.w, top, bottom: top + PITCH.goalH },
  };
}

export function drawPitch(ctx) {
  const p = PITCH;
  const c = pitchCentre();
  // Mow stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f8f3a' : '#2a7f34';
    ctx.fillRect(p.x + (i * p.w) / 10, p.y, p.w / 10, p.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  // Touchlines.
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(c.x, p.y);
  ctx.lineTo(c.x, p.y + p.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(c.x, c.y, 80, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const bx = side === 0 ? p.x : p.x + p.w - p.boxW;
    ctx.strokeRect(bx, c.y - p.boxH / 2, p.boxW, p.boxH);
    const sx = side === 0 ? p.x : p.x + p.w - 70;
    ctx.strokeRect(sx, c.y - 90, 70, 180);
    // Penalty spot and arc.
    const px = side === 0 ? p.x + 120 : p.x + p.w - 120;
    ctx.beginPath();
    ctx.arc(px, c.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    const ax = side === 0 ? p.x + 120 : p.x + p.w - 120;
    ctx.arc(ax, c.y, PITCH.arcR, side === 0 ? -0.9 : Math.PI - 0.9, side === 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [cx, cy, a0, a1] of [
    [p.x, p.y, 0, Math.PI / 2], [p.x + p.w, p.y, Math.PI / 2, Math.PI],
    [p.x, p.y + p.h, -Math.PI / 2, 0], [p.x + p.w, p.y + p.h, Math.PI, Math.PI * 1.5],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, a0, a1);
    ctx.stroke();
  }
}

export function drawGoals(ctx) {
  const g = goalMouths();
  for (const mouth of [g.left, g.right]) {
    const gx = mouth.x === PITCH.x ? PITCH.x - PITCH.goalW : PITCH.x + PITCH.w;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx, mouth.top, PITCH.goalW, PITCH.goalH);
    // Net mesh.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let y = mouth.top + 12; y < mouth.bottom; y += 12) {
      ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + PITCH.goalW, y); ctx.stroke();
    }
    for (let x = gx + 4; x < gx + PITCH.goalW; x += 4) {
      ctx.beginPath(); ctx.moveTo(x, mouth.top); ctx.lineTo(x, mouth.bottom); ctx.stroke();
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(gx, mouth.top, PITCH.goalW, PITCH.goalH);
  }
}
