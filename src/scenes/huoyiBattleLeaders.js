import { createHuoyiRider } from '../characters/HuoyiRider.js';
import { entryProgress, flagProgress, garrisonPosts } from '../characters/huoyiBattleRanks.js';
import { progress } from '../effects/huoyiClash.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { horse, huoyiCommanders } from './HuoyiFormation.js';
import { positionAt } from './huoyiBattlePlan.js';

// Reuse the exact mounted portraits and colours from the deployment map.
function leaderMarker(scene, unit, name) {
  const mount = scene.textures.get(horse).getSourceImage();
  const rider = createHuoyiRider(scene, mount, unit.id, huoyiCommanders[unit.id].key,
    74, 'huoyi-commander-' + unit.id).setScale(0.43);
  const shadow = scene.add.ellipse(0, -2, 32, 5, 0x392212, 0.4);
  const text = gameText(scene, 0, -79, unit.commander, gameTextStyle(17, {
    color: '#fff5d9', padding: 2, resolution: 3,
  })).setOrigin(0.5).setShadow(0, 0, '#fff5d9', 1);
  const width = text.width + 11;
  const plaque = scene.add.graphics();
  plaque.fillStyle(0x412716, 0.85).fillRoundedRect(-width / 2 - 1, -92, width + 2, 27, 5);
  plaque.fillStyle(parseInt(unit.fold.slice(1), 16)).fillRoundedRect(-width / 2, -91, width, 24, 4);
  plaque.lineStyle(1.4, 0xffda8d).strokeRoundedRect(-width / 2, -91, width, 24, 4);
  const group = scene.add.container(0, 0, [shadow, rider, plaque, text]).setName(name);
  return { group, rider };
}

// Keep the two wings clear of the duel, and lead the decoy along its retreat.
function offset(block, time) {
  if (block.slot === 'lure') return [56, 23];
  if (block.slot === 'south') return [-66 + 35 * progress(time, 8.6, 11.4), 19];
  return [-71, block.slot === 'eastLower' ? 64 : -4];
}

export function createBattleLeaders(scene, plan) {
  // Each command's first block leads. Its other blocks keep their own flags.
  const troops = plan.blocks.filter(b => b.unit.commander && b.index === 0);
  const leaders = troops.map(block => ({
    block, ...leaderMarker(scene, block.unit, 'huoyi-leader-' + block.slot + '-' + block.index),
  }));
  const captor = troops.find(b => b.slot === 'south').unit;
  const posts = garrisonPosts.map(([x, y, at], i) => {
    const { group } = leaderMarker(scene, captor, 'huoyi-garrison-' + i);
    group.setPosition(x - 31, y + 2).setVisible(false);
    return { group, at };
  });

  function place(time) {
    for (const { block, group, rider } of leaders) {
      const alpha = 1 - entryProgress(block, time);
      group.setVisible(alpha > 0).setAlpha(alpha);
      if (!alpha) continue;
      const { x, y } = positionAt(block.path, time);
      const prev = positionAt(block.path, time - 0.04);
      const motion = Math.min(1, Math.hypot(x - prev.x, y - prev.y) / 2);
      const [dx, dy] = offset(block, time);
      group.setPosition(x + dx, y + dy);
      rider.setY(-motion * Math.abs(Math.sin(time * 10)) * 3);
    }
    for (const { group, at } of posts) {
      const raised = flagProgress(time, at);
      group.setVisible(raised > 0.5).setAlpha(Math.max(0, 2 * raised - 1));
    }
  }
  place(0);
  return place;
}
