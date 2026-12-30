import { armies } from '../characters/huoyiArmy.js';

// Direct previews supply a sample only when no troops were dragged on the map.
const examples = {
  1: { eastUpper: 'jiancheng', eastLower: 'chaishao', lure: 'yuan', south: 'lee' },
  2: { eastUpper: 'lee', eastLower: 'jiancheng', lure: 'yuan', south: 'chaishao' },
};

export function classifyPositions(positions) {
  if (positions.lure !== 'yuan') return 3;
  return positions.south === 'lee' ? 1 : 2;
}

const sui = {
  id: 'sui', rows: 9, columns: 10, cloth: '#50494a', fold: '#24232c',
  emblem: 'M5 10 H16 L13 19 H8Z',
};

// Beats are in seconds, positions in the 1280 × 720 battle view.
// The two east slots bracket the lure. A double regiment marches as two blocks.
function eastRoute(upper, offset, weak) {
  const x = upper ? 860 : 1090;
  const y = upper ? 161 : 476;
  const contactX = upper ? 839 : 866;
  const contactY = upper ? 242 : 467;
  return [
    [0, x + offset, y], [3.7, x + offset, y],
    [6.9, contactX + offset, contactY],
    [8.9, contactX - 21 + offset, contactY + (upper ? 20 : -17)],
    [10.7, weak ? 730 : 799 + offset, weak ? (upper ? 174 : 552) : (upper ? 296 : 422)],
    [13.1, weak ? 635 : 738 + offset, upper ? 211 : 498],
  ];
}

function southRoute(index) {
  // A double right army can both storm the south gate and cut off the commander.
  return index === 0
    ? [[0, 481, 583], [4, 481, 583], [7, 311, 527], [9.2, 210, 480], [12, 208, 360]]
    : [[0, 599, 583], [4.3, 599, 583], [6.8, 633, 400],
      [8.5, 684, 357], [11, 763, 366], [13.6, 551, 344], [15.5, 351, 331]];
}

function suiRoute(upper, escapeSide) {
  const route = upper
    ? [[0, 464, 266], [0.9, 464, 266], [5.4, 702, 303], [7.3, 770, 312], [9, 774, 319]]
    : [[0, 466, 390], [1.15, 466, 390], [5.5, 697, 387], [7.3, 774, 410], [9, 780, 401]];
  if (!escapeSide) return [...route, [11.4, 829, upper ? 334 : 391]];
  const north = escapeSide === 'eastUpper';
  const delay = upper === north ? 0 : 0.58;
  return [...route, [10.7 + delay, 901, north ? 255 : 460],
    [12.4 + delay, 1031, north ? 156 : 565], [14.85 + delay, 1395, north ? 129 : 591]];
}

export function battlePlan(positions = examples[1]) {
  const deployment = classifyPositions(positions);
  const escapeSide = deployment === 2 ? (positions.eastUpper === 'lee' ? 'eastLower' : 'eastUpper') : null;
  const blocks = [];
  for (const slot of ['lure', 'eastUpper', 'eastLower', 'south']) {
    const unit = armies.find(army => army.id === positions[slot]);
    for (let i = 0; i < unit.blocks; i++) {
      const offset = (i - (unit.blocks - 1) / 2) * 114;
      let path;
      if (slot === 'lure') {
        path = [[0, 760, 355], [2.4, 760, 355], [4.7, 868, 349], [6.4, 937, 366],
          [8.4, 895, 361], [10.6, 883, 369], [13.7, 927, 357]];
      } else if (slot === 'south') {
        path = southRoute(i);
      } else {
        path = eastRoute(slot === 'eastUpper', offset, escapeSide === slot);
      }
      blocks.push({ unit, slot, path, index: i });
    }
  }
  for (const upper of [true, false]) {
    blocks.push({ unit: sui, slot: upper ? 'suiNorth' : 'suiSouth', path: suiRoute(upper, escapeSide) });
  }
  const north = escapeSide === 'eastUpper';
  const commander = [[0, 548, 359], [0.85, 548, 359], [5.5, 790, 367], [7.3, 840, 373],
    [9.6, 829, 375], ...(escapeSide
      ? [[10.8, 978, north ? 218 : 535], [12, 1095, north ? 153 : 575], [14.2, 1370, north ? 130 : 596]]
      : [[11.3, 824, 376]])];
  return { deployment, positions, escapeSide, blocks, commander };
}

export function previewPositions(deployment) {
  return examples[deployment] ?? examples[1];
}

// Blend the velocity at intermediate waypoints, keeping a true stop at holds.
export function positionAt(path, time) {
  let i = 0;
  while (i + 1 < path.length && time > path[i + 1][0]) i++;
  const a = path[i];
  const b = path[i + 1];
  if (!b || time <= path[0][0]) return { x: a[1], y: a[2] };
  const progress = (time - a[0]) / (b[0] - a[0]);
  function axis(k) {
    const diff = b[k] - a[k];
    if (!diff) return a[k];
    const before = path[i - 1], after = path[i + 2];
    const start = before && (a[k] - before[k]) * diff > 0 ? diff : 0;
    const end = after && (after[k] - b[k]) * diff > 0 ? diff : 0;
    const u = progress, v = 1 - u;
    return a[k] + u * u * (3 - 2 * u) * diff + u * v * (v * start - u * end);
  }
  return { x: axis(1), y: axis(2) };
}
