import { positionAt } from '../scenes/huoyiBattlePlan.js';

export const progress = (n, a, b) => Math.max(0, Math.min(1, (n - a) / (b - a)));
const tau = 2 * Math.PI;

// Flight time, aim and casualties refer to the same soldier in the moving line.
export function planClashes(blocks, escapeSide, random) {
  const missiles = [];
  const bursts = [];
  const find = slot => blocks.filter(b => b.slot === slot);
  function volley(at, from, to, count) {
    const archers = find(from);
    const targets = find(to);
    for (let i = 0; i < count; i++) {
      const a = archers[i % archers.length];
      const b = targets[i % targets.length];
      const launch = at + random() * 0.29;
      const shooter = a.men.find(m => m.death > launch && !m.shots.some(t => Math.abs(t - launch) < 0.6));
      if (!shooter) continue;
      const origin = positionAt(a.path, launch);
      const x = origin.x + shooter.dx;
      const y = origin.y + shooter.dy - 10;
      const target = positionAt(b.path, launch);
      const flight = Math.min(1.03, 0.40 + Math.hypot(target.x - x, target.y - y) / 790);
      const end = launch + flight;
      const live = b.men.filter(m => m.death > end);
      if (!live.length) continue;
      const victim = live[Math.floor(random() * live.length)];
      const aim = positionAt(b.path, end);
      shooter.shots.push(launch);
      const hit = i % 3 === 0;
      if (hit) victim.death = end;
      const tx = aim.x + victim.dx;
      const ty = aim.y + victim.dy - (hit ? 9 : 0);
      missiles.push({ x, y, tx, ty, launch, flight, arc: 75 * flight + random() * 42, enemy: a.enemy });
      bursts.push({ x: tx, y: ty, at: end, size: hit ? 13 : 6 });
    }
  }
  volley(1.3, 'suiNorth', 'lure', 11);
  volley(1.75, 'suiSouth', 'lure', 10);
  volley(2.2, 'lure', 'suiNorth', 9);
  volley(3.1, 'eastUpper', 'suiNorth', 16);
  volley(3.65, 'eastLower', 'suiSouth', 17);
  volley(4.38, 'suiNorth', 'eastUpper', 14);
  volley(4.82, 'suiSouth', 'eastLower', 12);
  volley(5.35, 'eastUpper', 'suiSouth', 14);
  volley(5.8, 'eastLower', 'suiNorth', 15);
  volley(6.55, 'lure', 'suiNorth', 9);
  if (escapeSide) {
    volley(7.35, 'suiNorth', escapeSide, 13);
    volley(7.85, 'suiSouth', escapeSide, 13);
  } else {
    volley(7.45, 'south', 'suiSouth', 17);
  }

  // Individual front ranks buckle first. Survivors close ranks for the breakout.
  for (const b of blocks) {
    let survivors = 0;
    for (const m of b.men) {
      if (m.death === Infinity && !(b.slot === 'south' && !b.index)) {
        const loss = b.enemy ? (escapeSide ? 0.76 : 1) : b.slot === escapeSide ? 0.6 : 0.22;
        if (random() < loss) {
          const front = b.enemy ? -m.dx : m.dx;
          const start = b.enemy ? 6.7 : 7.1;
          const duration = escapeSide ? 2.6 : 4.6;
          m.death = start + duration * (0.8 * random() + 0.2 * (0.5 + front / 130));
        }
      }
      if (m.death < Infinity) {
        const spot = positionAt(b.path, m.death);
        m.fallX = spot.x + m.dx;
        m.fallY = spot.y + m.dy;
        if (m.death > 6.75) {
          bursts.push({ x: m.fallX, y: m.fallY - 8, at: m.death, size: 11 + random() * 13 });
        }
      } else {
        m.rank = survivors++;
      }
    }
    b.survivors = survivors;
  }
  return { missiles, bursts };
}

function arrow(ctx, m, u) {
  const dx = m.tx - m.x;
  const dy = m.ty - m.y;
  const x = m.x + dx * u;
  const y = m.y + dy * u - 4 * m.arc * u * (1 - u);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy + 4 * m.arc * (2 * u - 1), dx));
  ctx.fillStyle = m.enemy ? '#ffeeabbd' : '#fffde7d9';
  ctx.beginPath();
  ctx.moveTo(-51, 0);
  ctx.lineTo(-4, -2);
  ctx.lineTo(-4, 2);
  ctx.fill();
  ctx.fillStyle = '#3b271c';
  ctx.fillRect(-22, -0.9, 19, 1.8);
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(-6, -2.7);
  ctx.lineTo(-6, 2.7);
  ctx.fill();
  ctx.fillStyle = m.enemy ? '#45382e' : '#b73921';
  ctx.fillRect(-23, -1.8, 5, 3.6);
  ctx.restore();
}

export function burst(ctx, x, y, t, size) {
  if (t < 0 || t >= 1) return;
  const radius = size * (0.35 + Math.sqrt(t));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(x + y);
  ctx.globalAlpha = 1 - t;
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, '#fffee5');
  light.addColorStop(0.32, '#ffc83dd9');
  light.addColorStop(1, '#f5771300');
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.fillStyle = '#fffbd0';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(tau / 6);
    ctx.beginPath();
    ctx.moveTo(radius * t, -1.5);
    ctx.lineTo(radius * (i % 2 ? 1.25 : 0.87), 0);
    ctx.lineTo(radius * t, 1.5);
    ctx.fill();
  }
  ctx.restore();
}

export function drawClashes(ctx, time, effects) {
  for (const m of effects.missiles) {
    const u = (time - m.launch) / m.flight;
    if (u >= 0 && u < 1) arrow(ctx, m, u);
  }
  for (const spark of effects.bursts) {
    if (time >= spark.at && time < spark.at + 0.28) {
      burst(ctx, spark.x, spark.y, (time - spark.at) / 0.28, spark.size);
    }
  }
}

// Two crossing sword strokes, a flash and a falling sword mark the commander's defeat.
export function drawStrike(ctx, x, y, time) {
  for (const side of [-1, 1]) {
    const u = (time - (side === -1 ? 11.12 : 11.35)) / 0.46;
    if (u < 0 || u >= 1) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * 0.72);
    ctx.globalAlpha = Math.sin(Math.PI * u);
    ctx.scale(Math.min(1, u * 3.2), 1);
    ctx.fillStyle = '#fffbd5';
    ctx.shadowColor = '#f49120';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-100, 12);
    ctx.quadraticCurveTo(-9, -26, 103, 7);
    ctx.quadraticCurveTo(-9, -5, -100, 12);
    ctx.fill();
    ctx.restore();
  }
  burst(ctx, x, y, (time - 11.42) / 0.62, 56);
  const fall = progress(time, 11.44, 12.25);
  if (fall <= 0 || time > 14) return;
  ctx.save();
  ctx.globalAlpha = 1 - progress(time, 13, 14);
  ctx.translate(x + fall * 48, y - 31 - 72 * Math.sin(Math.PI * fall) + 72 * fall);
  ctx.rotate(fall * tau + 0.39);
  ctx.strokeStyle = '#462817';
  ctx.fillStyle = '#fff9cd';
  ctx.lineWidth = 1.6;
  const blade = new Path2D('M-2 -11 L-2 13 L0 19 L2 13 L2 -11 Z');
  ctx.fill(blade);
  ctx.stroke(blade);
  ctx.fillStyle = '#8a4820';
  ctx.fillRect(-1.6, -23, 3.2, 12);
  ctx.fillRect(-7, -13, 14, 3);
  ctx.restore();
}
