// Confetti bursts drawn on the full-screen #confetti canvas.

import { $ } from './dom.js';
import { pick, reduceMotion } from '../utils.js';

const COLORS = ['#ff3d8b', '#ffd23f', '#3ee8ff', '#4dff9a', '#b388ff', '#ffffff'];
const GRAVITY = 0.35;
const DRAG = 0.985;

const canvas = $('#confetti');
const ctx = canvas.getContext('2d');
let parts = [];
let raf = null;
let dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
}
resize();
window.addEventListener('resize', resize);

// One piece of confetti, fired up and inwards from the left or right edge.
function makePiece(fromLeft) {
  return {
    x: fromLeft ? -10 : innerWidth + 10,
    y: innerHeight * (0.5 + Math.random() * 0.4),
    vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 9),
    vy: -(10 + Math.random() * 12),
    w: 6 + Math.random() * 8,
    h: 8 + Math.random() * 10,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: pick(COLORS),
    life: 0,
  };
}

function step(p) {
  p.life++;
  p.vy += GRAVITY;
  p.vx *= DRAG;
  p.vy *= DRAG;
  p.x += p.vx;
  p.y += p.vy;
  p.r += p.vr;
}

function draw(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.r);
  ctx.scale(1, Math.cos(p.life * 0.15)); // fake a 3D flip
  ctx.fillStyle = p.color;
  ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  ctx.restore();
}

function loop() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach((p) => {
    step(p);
    draw(p);
  });
  parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 400);
  raf = parts.length ? requestAnimationFrame(loop) : null;
  if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
}

// Fire `n` pieces of confetti from both sides of the screen.
export function burst(n = 150) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) parts.push(makePiece(i % 2 === 0));
  if (!raf) raf = requestAnimationFrame(loop);
}
