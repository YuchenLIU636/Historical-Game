// Dimensions are in the room illustration's pixels. X runs along the desk,
// depth runs towards the viewer, and height measures the paper above the wood.
const RIGHT = 69;
const LEFT = -68;
const TRAVEL = 120;
const HALF_DEPTH = 24;
const FULL_RADIUS = 5.7;
const CORE_RADIUS = 4.5;
const TAU = Math.PI * 2;

export const SCROLL_BOUNDS = { width: 176, height: 84 };

function contactShadow(ctx, x, rx, ry, pitch, opacity) {
  ctx.save();
  ctx.transform(rx, 0, -0.14 * ry, pitch * ry, x - 1, 0.8);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, `rgba(44,28,16,${opacity})`);
  shade.addColorStop(0.65, `rgba(44,28,16,${opacity * 0.57})`);
  shade.addColorStop(1, 'rgba(44,28,16,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function paintSheet(ctx, paper, project, left, radius, progress, lifted) {
  const swell = Math.sin(progress * Math.PI);
  function profile(x) {
    const d = x - left;
    // The unwinding lip raises the paper just behind the moving roll. Each
    // exposed part settles onto the desk as the roll moves farther from it.
    const lip = (radius * 0.4 + 0.7) * Math.exp(-d * d / 48);
    const ripple = (2.7 * swell + 0.55) * Math.exp(-((d - 12) ** 2) / 110);
    const sag = lifted * 1.8 * Math.cos(TAU * (x - LEFT) / (RIGHT - LEFT));
    return 0.7 + lip + ripple + sag;
  }

  const far = [], near = [];
  const slices = Math.ceil((RIGHT - left) / 2.4);
  for (let i = 0; i <= slices; i++) {
    const x = left + (RIGHT - left) * i / slices;
    const z = profile(x);
    far.push(project(x, -HALF_DEPTH, z));
    near.push(project(x, HALF_DEPTH, z));
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(far[0].x, far[0].y);
  for (const p of far) ctx.lineTo(p.x, p.y);
  for (let i = slices; i >= 0; i--) ctx.lineTo(near[i].x, near[i].y);
  ctx.closePath();
  ctx.fillStyle = '#d6bd8b';
  ctx.fill();
  ctx.clip();
  const span = (RIGHT - left) / slices;
  const texels = paper.width / (RIGHT - LEFT);
  for (let i = 0; i < slices; i++) {
    const a = far[i], b = far[i + 1], c = near[i];
    ctx.save();
    ctx.transform((b.x - a.x) / span, (b.y - a.y) / span,
      (c.x - a.x) / (HALF_DEPTH * 2), (c.y - a.y) / (HALF_DEPTH * 2), a.x, a.y);
    // Texture coordinates stay anchored to the straight end of the scroll.
    // Adjacent strips overlap slightly to avoid subpixel seams on the curved lip.
    const sx = (left + i * span - LEFT) * texels;
    const sw = Math.min((span + 0.25) * texels, paper.width - sx);
    ctx.drawImage(paper, sx, 0, sw, paper.height, 0, 0, sw / texels, HALF_DEPTH * 2);
    ctx.restore();
  }
  const localShade = ctx.createLinearGradient(left, 0, left + radius * 2.6, 0);
  localShade.addColorStop(0, 'rgba(71,45,27,0.54)');
  localShade.addColorStop(0.48, 'rgba(97,61,31,0.18)');
  localShade.addColorStop(0.83, 'rgba(255,240,198,0.11)');
  localShade.addColorStop(1, 'rgba(255,240,198,0)');
  ctx.fillStyle = localShade;
  ctx.fillRect(left - 10, -40, RIGHT - left + 20, 80);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(near[0].x, near[0].y);
  for (const p of near) ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = '#a18559';
  ctx.lineWidth = 0.42;
  ctx.stroke();
}

// A cylinder lying along the depth axis. Its end face stays round in the low
// tabletop view and becomes an ellipse when the player lifts the scroll to read.
function cylinder(ctx, a, b, radius, vertical, tones) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const angle = Math.atan2(-dx * vertical, dy);
  const rx = radius, ry = radius * vertical;
  const ox = rx * Math.cos(angle), oy = ry * Math.sin(angle);
  const light = ctx.createLinearGradient(a.x - ox, a.y - oy, a.x + ox, a.y + oy);
  for (const [stop, color] of tones) light.addColorStop(stop, color);
  ctx.beginPath();
  ctx.ellipse(a.x, a.y, rx, ry, 0, angle, angle - Math.PI, true);
  ctx.lineTo(b.x - ox, b.y - oy);
  ctx.ellipse(b.x, b.y, rx, ry, 0, angle - Math.PI, angle - TAU, true);
  ctx.closePath();
  ctx.fillStyle = light;
  ctx.fill();
  ctx.strokeStyle = '#705237';
  ctx.lineWidth = 0.38;
  ctx.stroke();
}

const WOOD = [[0, '#523621'], [0.38, '#865933'], [0.67, '#bf955c'], [1, '#664326']];
const PAPER = [[0, '#987852'], [0.23, '#c9ae81'], [0.55, '#efdbb2'], [0.74, '#f7e6c0'], [1, '#b39468']];

function paintRoll(ctx, project, vertical, x, radius, rotation) {
  const z = radius + 0.35;
  const at = d => project(x, d, z);
  const back = at(-HALF_DEPTH), front = at(HALF_DEPTH);
  const spindle = 1.85;
  cylinder(ctx, at(-HALF_DEPTH - 5), back, spindle, vertical, WOOD);
  cylinder(ctx, back, front, radius, vertical, PAPER);

  // A seam rides over the cylinder as it turns. The highlight stays on the
  // candle side while the seam and the spiral at the cut end rotate together.
  const seam = rotation + 0.8;
  if (Math.sin(seam) > 0) {
    const sx = radius * Math.cos(seam), sy = -vertical * radius * Math.sin(seam);
    ctx.beginPath();
    ctx.moveTo(back.x + sx, back.y + sy);
    ctx.lineTo(front.x + sx, front.y + sy);
    ctx.strokeStyle = `rgba(113,82,48,${0.42 * Math.sin(seam)})`;
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(front.x, front.y);
  ctx.scale(1, vertical);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fillStyle = '#dac198';
  ctx.fill();
  ctx.strokeStyle = '#785b3d';
  ctx.lineWidth = 0.52;
  ctx.stroke();
  const coils = (radius - spindle) / 1.85;
  const segments = Math.ceil(coils * 32);
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const r = spindle + (radius - spindle - 0.35) * t;
    const theta = seam + (t - 1) * coils * TAU;
    const px = r * Math.cos(theta), py = -r * Math.sin(theta);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#99794f';
  ctx.lineWidth = 0.55;
  ctx.stroke();
  ctx.restore();
  const end = at(HALF_DEPTH + 4);
  cylinder(ctx, front, end, spindle, vertical, WOOD);
  ctx.beginPath();
  ctx.ellipse(end.x, end.y, spindle, spindle * vertical, 0, 0, TAU);
  ctx.fillStyle = '#85613e';
  ctx.fill();
}

export function paintHandscroll(ctx, density, paper, progress, lifted) {
  const { width, height } = SCROLL_BOUNDS;
  ctx.setTransform(density, 0, 0, density, width * density / 2, height * density / 2);
  ctx.clearRect(-width / 2, -height / 2, width, height);
  const pitch = 0.32 + 0.60 * lifted;
  const vertical = Math.sqrt(1 - pitch * pitch);
  const skew = -0.17 + 0.12 * lifted;
  const project = (x, depth, z) => ({ x: x + skew * depth, y: pitch * depth - vertical * z });
  const left = LEFT + TRAVEL * (1 - progress);
  // Wound paper length is proportional to the area of its cross-section.
  const radius = Math.sqrt(CORE_RADIUS ** 2 + (FULL_RADIUS ** 2 - CORE_RADIUS ** 2) * (1 - progress));
  const rotation = 2 * TRAVEL * progress / (FULL_RADIUS + radius);
  contactShadow(ctx, (left + RIGHT) / 2, (RIGHT - left) * 0.59 + 3, 29, pitch, 0.27 * (1 - lifted));
  contactShadow(ctx, left, radius * 1.65, 32, pitch, 0.63 * (1 - lifted));
  contactShadow(ctx, RIGHT, 7, 30, pitch, 0.45 * (1 - lifted));
  paintSheet(ctx, paper, project, left, radius, progress, lifted);
  paintRoll(ctx, project, vertical, RIGHT, 3.15, 2.25);
  paintRoll(ctx, project, vertical, left, radius, rotation);
}
