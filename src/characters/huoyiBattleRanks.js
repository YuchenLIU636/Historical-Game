import { infantryStamp, drawStandard } from './huoyiArmy.js';
import { positionAt } from '../scenes/huoyiBattlePlan.js';
import { progress, burst, drawClashes, drawStrike, planClashes } from '../effects/huoyiClash.js';

// Reuse the deployment map's tiny infantry and standards. Cache the action poses
// so each moving soldier is a single blit, including in the Canvas renderer.
function regimentArt(unit) {
  const flag = document.createElement('canvas');
  flag.width = 96;
  flag.height = 84;
  const ctx = flag.getContext('2d');
  ctx.scale(2, 2);
  ctx.translate(10, 0);
  ctx.lineCap = ctx.lineJoin = 'round';
  drawStandard(ctx, unit);
  const pose = options => infantryStamp(unit.cloth, options);
  return {
    flag, ready: pose(), march: [pose({ step: 1.1 }), pose({ step: -1.1 })],
    bow: pose({ bow: true }), spear: pose({ thrust: 1 }), lower: pose({ thrust: 0.55 }),
  };
}

function prepareBlock(block, art, random) {
  const { columns, rows, id } = block.unit;
  const men = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      men.push({
        dx: (col - (columns - 1) / 2) * 12 + (rows / 2 - row) * 1.4,
        dy: (row - (rows - 1) / 2) * 9,
        phase: random() * Math.PI * 2, death: Infinity, shots: [],
      });
    }
  }
  return { ...block, men, art, enemy: id === 'sui', phase: random() * 6 };
}

function standard(ctx, flag, x, y, size, time, direction = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction * size, size);
  ctx.transform(1, Math.sin(time * 5 + y * 0.02) * 0.08, 0, 1, 0, 0);
  ctx.drawImage(flag, -10, -40, 48, 42);
  ctx.restore();
}

function dust(ctx, x, y, age, size) {
  ctx.save();
  ctx.globalAlpha = 0.34 * Math.sin(age * Math.PI);
  ctx.fillStyle = '#be8d4f';
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.72, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#ffe8b8';
  ctx.beginPath();
  ctx.arc(x - 2, y - 3, size * 0.8, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

export function entryProgress(block, time) {
  if (block.slot !== 'south') return 0;
  return block.index === 0 ? progress(time, 9.3, 11.5) : progress(time, 14.8, 15.5);
}

function paintBlock(ctx, b, time, escapeSide) {
  const { x, y } = b.center;
  const prev = positionAt(b.path, time - 0.05);
  const motion = Math.min(1, Math.hypot(x - prev.x, y - prev.y) / 2);
  const retreat = b.enemy && escapeSide ? progress(time, 9.3, 11.2) : 0;
  const scattering = b.slot === escapeSide ? progress(time, 8, 10.6) : 0;
  const assault = b.slot === 'south' && b.index === 0;
  const entering = entryProgress(b, time);
  const fighting = !assault && time > 6.5 && time < (escapeSide ? 9.5 : 11.6);
  const facingRight = b.enemy || (b.slot === 'south' && b.index === 1 && time < 11.3);
  const squeeze = assault ? progress(time, 8.6, 10.5) : entering;
  const living = b.men.filter(m => m.death > time);
  if (!living.length || entering === 1) return;
  const strength = living.length / b.men.length;
  const spread = 1 - retreat * 0.28 - squeeze * 0.78;
  const height = 1 - retreat * 0.29 - squeeze * 0.4;
  const scale = 1.09 - squeeze * 0.3;
  ctx.save();
  ctx.globalAlpha = (1 - entering) * Math.min(1, strength * 8);
  ctx.fillStyle = 'rgba(81, 51, 20, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, b.unit.columns * 7 * spread, b.unit.rows * 5.4 * height, 0, 0, 2 * Math.PI);
  ctx.fill();
  if (motion > 0.2 || fighting) {
    for (let i = 0; i < 13; i++) {
      const age = (time * 1.4 + i * 0.317 + b.phase) % 1;
      const trail = (x - prev.x) * age * 8;
      dust(ctx, x - trail + Math.cos(i * 4) * Math.min(45, b.unit.columns * 6) * spread,
        y + Math.sin(i * 5) * Math.min(31, b.unit.rows * 4) - 11 * age, age, 6 + age * 10);
    }
  }
  for (const m of living) {
    const stride = time * 18 + m.phase * 0.64;
    const strike = (time * 1.6 + m.phase) % 1;
    const firing = m.shots.some(t => time >= t - 0.42 && time < t + 0.08);
    const combat = fighting && !firing;
    let dx = m.dx, dy = m.dy;
    if (retreat && m.rank != null) {
      const cols = 6;
      dx += ((m.rank % cols - 2.5) * 17 - dx) * retreat;
      dy += ((Math.floor(m.rank / cols) - (Math.ceil(b.survivors / cols) - 1) / 2) * 14 - dy) * retreat;
    }
    const wander = (combat ? 2.5 : 0.4) + scattering * 7 + retreat * 2;
    const lunge = combat ? Math.max(0, Math.sin(strike * 2 * Math.PI)) : 0;
    const mx = x + dx * spread + Math.cos(m.phase) * wander + (facingRight ? 1 : -1) * 5 * lunge;
    const my = y + dy * height + Math.sin(m.phase) * wander;
    const step = Math.sin(stride);
    let sprite = b.art.ready;
    if (firing) sprite = b.art.bow;
    else if (lunge > 0.7) sprite = b.art.spear;
    else if (lunge > 0.2) sprite = b.art.lower;
    else if (motion > 0.3) sprite = b.art.march[Number(step < 0)];
    ctx.fillStyle = '#36231266';
    ctx.fillRect(mx - 5, my - 1, 11, 3);
    const lift = motion * Math.abs(step) * 2.4 + Math.sin(time * 3 + m.phase) * 0.5;
    ctx.save();
    ctx.translate(mx, my - lift);
    ctx.scale(facingRight ? -scale : scale, scale);
    ctx.rotate(-0.12 * lunge - motion * 0.055);
    ctx.drawImage(sprite, sprite.width === 78 ? -19 : -8, -21, sprite.width / 3, 24);
    ctx.restore();
  }
  const behind = facingRight ? -1 : 1;
  // Centre the full-size pennant over the narrower decoy, clear of Li Yuan's name.
  const poleX = b.slot === 'lure' ? x - 17 : x + behind * 13;
  standard(ctx, b.art.flag, poleX, y - height * b.unit.rows * 4.4 - 4,
    Math.min(1.17, strength * 4) * (1 - squeeze * 0.5), time + b.phase, behind);
  ctx.restore();
}

function fallen(ctx, block, time) {
  for (const m of block.men) {
    const t = time - m.death;
    if (t < 0 || t > 2.3) continue;
    const drop = progress(t, 0, 0.34);
    const dir = block.enemy ? -1 : 1;
    ctx.save();
    ctx.globalAlpha = 1 - progress(t, 0.4, 2.3);
    ctx.translate(m.fallX + dir * drop * 7, m.fallY - 6 * Math.sin(drop * Math.PI));
    ctx.rotate(dir * drop * 1.53);
    ctx.drawImage(block.art.ready, -8, -21, 15, 24);
    ctx.restore();
  }
}

function paintCommander(ctx, plan, mount, time) {
  const { x, y } = positionAt(plan.commander, time);
  const prev = positionAt(plan.commander, time - 0.03);
  const moving = Math.min(1, Math.hypot(x - prev.x, y - prev.y) / 1.5);
  const fall = plan.escapeSide ? 0 : progress(time, 11.41, 12.19);
  if (fall < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - fall * fall;
    ctx.fillStyle = '#38221473';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.translate(x - fall * 21, y - Math.abs(Math.sin(10 * time)) * moving * 4);
    ctx.rotate(-1.36 * fall + moving * Math.sin(10 * time) * 0.045);
    ctx.scale(-1, 1);
    ctx.drawImage(mount, 218, 10, 882, 1182, -33, -80, 60, 80);
    ctx.restore();
  }
  if (!plan.escapeSide) drawStrike(ctx, x, y - 40, time);
}

export const garrisonPosts = [[208, 388, 11], [210, 175, 11.65], [366, 284, 12.2]];
export const flagProgress = (time, at) => progress(time, at, at + 0.68);

function garrison(ctx, time, sui, tang) {
  for (const [x, y, at] of garrisonPosts) {
    const raised = flagProgress(time, at);
    const enemy = raised < 0.5;
    standard(ctx, enemy ? sui : tang, x, y, Math.abs(1 - 2 * raised) * 1.28, time);
    burst(ctx, x, y - 26, (time - at - 0.33) / 0.54, 24);
  }
}

export function createBattlePainter(plan, mount, random) {
  const art = new Map();
  const blocks = plan.blocks.map(b => {
    if (!art.has(b.unit.id)) art.set(b.unit.id, regimentArt(b.unit));
    return prepareBlock(b, art.get(b.unit.id), random);
  });
  const effects = planClashes(blocks, plan.escapeSide, random);
  return (ctx, time) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    garrison(ctx, time, art.get('sui').flag, art.get(plan.positions.south).flag);
    for (const b of blocks) {
      b.center = positionAt(b.path, time);
      fallen(ctx, b, time);
    }
    blocks.sort((a, b) => a.center.y - b.center.y);
    for (const b of blocks) paintBlock(ctx, b, time, plan.escapeSide);
    paintCommander(ctx, plan, mount, time);
    drawClashes(ctx, time, effects);
  };
}
