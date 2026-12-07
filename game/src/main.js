// Emberfield Cup — game loop and glue: input, possession, shooting,
// goal handling and the phase machine. Deterministic staging via the
// ?stage= URL parameter, used only for deterministic screenshots:
//   kickoff  — title screen over the pitch
//   play     — mid-match, ball loose, players spread
//   goal     — just after an Ember goal, confetti falling
//   fulltime — the result screen after a 3–2 win

import { PITCH, drawPitch, drawGoals, pitchCentre } from './pitch.js';
import { makeBall, stepBall, kickBall, drawBall } from './ball.js';
import { makeTeam, stepTeamAI, drawPlayers, moveToward, clampToPitch, nearestTo, TEAMS } from './players.js';
import { makeMatch, resetKickoff, stepMatch, clockText } from './match.js';
import { makeSound } from './sound.js';
import { makeInput } from './input.js';
import { drawScoreboard, drawBanner, drawConfetti, drawTitle, drawFulltime, drawPaused } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const ember = makeTeam(-1, true);
const azure = makeTeam(1, false);
const ball = makeBall(640, 400);
const match = makeMatch();
const sound = makeSound();
const input = makeInput(canvas);
let paused = false;
let charge = 0; // shot charge while Space is held

// Staging hook: deterministic setups for screenshots and testing.
function applyStage(stage) {
  if (stage === 'kickoff') {
    match.phase = 'title';
    return;
  }
  if (stage === 'play') {
    resetKickoff(match, ember, azure, ball, null);
    match.clock = 74;
    ball.x = 760; ball.y = 330; ball.vx = 240; ball.vy = 90;
    ember.captain.x = 700; ember.captain.y = 360;
    azure.players[3].x = 800; azure.players[3].y = 300;
    return;
  }
  if (stage === 'goal') {
    resetKickoff(match, ember, azure, ball, null);
    match.clock = 61;
    match.score.ember = 1;
    match.phase = 'goal';
    match.phaseT = 0.4;
    match.lastGoal = 'ember';
    match.message = 'GOAL! Ember Foxes score!';
    match.confetti = [];
    for (let i = 0; i < 90; i++) {
      match.confetti.push({
        x: 200 + ((i * 97) % 880), y: 120 + ((i * 53) % 200),
        vx: ((i % 7) - 3) * 30, vy: 40 + (i % 5) * 30,
        color: ['#ff7a1a', '#ffd23f', '#1e90d6', '#ffffff', '#7CFC00'][i % 5],
        size: 4 + (i % 5),
      });
    }
    ball.x = 1240; ball.y = 400; ball.vx = 0; ball.vy = 0;
    return;
  }
  if (stage === 'fulltime') {
    match.phase = 'fulltime';
    match.clock = 0;
    match.score.ember = 3;
    match.score.azure = 2;
    return;
  }
}

const stage = new URLSearchParams(location.search).get('stage');
if (stage) applyStage(stage);

function nearestTeammate(p) {
  let best = null, bd = Infinity;
  for (const q of ember.players) {
    if (q === p) continue;
    const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}

function captainHasBall() {
  const c = ember.captain;
  return Math.hypot(ball.x - c.x, ball.y - c.y) < c.r + ball.r + 6;
}

function step(dt) {
  const ev = input.poll(dt);
  if (ev.pausePressed && match.phase === 'play') paused = !paused;
  if (match.phase === 'title' && ev.enterPressed) {
    sound.click();
    resetKickoff(match, ember, azure, ball, null);
    sound.whistle(false);
  }
  if (match.phase === 'fulltime' && ev.enterPressed) {
    sound.click();
    match.score.ember = 0; match.score.azure = 0;
    match.clock = 120;
    resetKickoff(match, ember, azure, ball, null);
    sound.whistle(false);
  }
  if (paused || match.phase !== 'play') {
    if (match.phase === 'goal') stepMatch(match, dt);
    return;
  }

  // Captain movement.
  const cap = ember.captain;
  const mv = input.moveVector();
  if (mv.active) {
    moveToward(cap, cap.x + mv.x * 10, cap.y + mv.y * 10, 230, dt, input.sprint());
  } else {
    cap.vx = 0; cap.vy = 0;
    cap.stamina = Math.min(100, cap.stamina + 9 * dt);
  }
  clampToPitch(cap);

  // Ball sticks to the captain's feet while he has it.
  if (captainHasBall() && Math.hypot(ball.vx, ball.vy) < 60) {
    ball.x = cap.x + 16; ball.y = cap.y + 8;
    ball.vx = 0; ball.vy = 0;
  }

  // Space: tap = short pass to the nearest teammate, hold = charged shot.
  if (ev.spacePressed) charge = 0;
  if (ev.spaceHeld > 0) charge = Math.min(1, ev.spaceHeld);
  if (ev.spaceReleased && captainHasBall()) {
    if (charge < 0.25) {
      const mate = nearestTeammate(cap);
      if (mate) {
        kickBall(ball, mate.x - cap.x, mate.y - cap.y, 380);
        sound.kick(380);
      }
    } else {
      const goalX = PITCH.x + PITCH.w;
      const c = pitchCentre();
      kickBall(ball, goalX - cap.x, c.y - cap.y + (Math.random() - 0.5) * 90, 520 + charge * 420);
      sound.kick(900);
    }
    charge = 0;
  }
  // Mouse click shoots toward the cursor.
  if (ev.mouseClicked && captainHasBall()) {
    kickBall(ball, ev.clickX - cap.x, ev.clickY - cap.y, 700);
    sound.kick(700);
  }

  // AI for the rest of both teams.
  stepTeamAI(ember, ball, PITCH.x + PITCH.w, dt, 0);
  stepTeamAI(azure, ball, PITCH.x, dt, 0);

  // Any outfielder close to a loose ball traps it briefly, then nudges
  // it on: a simple dribble so play keeps flowing.
  for (const team of [ember, azure]) {
    for (const p of team.players) {
      if (team.isHuman && p === team.captain) continue;
      const d = Math.hypot(ball.x - p.x, ball.y - p.y);
      if (d < p.r + ball.r + 4 && Math.hypot(ball.vx, ball.vy) < 420) {
        const goalX = team.side === -1 ? PITCH.x + PITCH.w : PITCH.x;
        const c = pitchCentre();
        kickBall(ball, goalX - p.x, c.y - p.y + (Math.random() - 0.5) * 120, 300);
        sound.kick(300);
      }
    }
  }

  const goal = stepBall(ball, dt);
  if (goal) {
    const scorer = goal === 'right' ? 'ember' : 'azure';
    match.score[scorer] += 1;
    match.lastGoal = scorer;
    match.phase = 'goal';
    match.phaseT = 0;
    sound.cheer();
    sound.whistle(false);
    resetKickoff(match, ember, azure, ball, scorer);
    match.phase = 'goal';
    match.phaseT = 0;
  }
  const whistle = stepMatch(match, dt);
  if (whistle === 'fulltime') sound.whistle(true);
}

function draw() {
  ctx.clearRect(0, 0, 1280, 800);
  drawPitch(ctx);
  drawGoals(ctx);
  drawPlayers(ctx, ember, azure);
  drawBall(ctx, ball);
  drawScoreboard(ctx, match);
  if (match.phase === 'goal') {
    drawConfetti(ctx, match);
    drawBanner(ctx, 'GOAL!', match.message);
  }
  if (match.phase === 'title') drawTitle(ctx);
  if (match.phase === 'fulltime') drawFulltime(ctx, match);
  if (paused) drawPaused(ctx);
  if (match.phase === 'play' && charge > 0 && captainHasBall()) {
    // Shot-power meter above the captain.
    const cap = ember.captain;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(cap.x - 30, cap.y - 34, 60, 8);
    ctx.fillStyle = charge < 0.5 ? '#7CFC00' : '#ff4444';
    ctx.fillRect(cap.x - 29, cap.y - 33, 58 * charge, 6);
  }
  void clockText; void TEAMS;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
