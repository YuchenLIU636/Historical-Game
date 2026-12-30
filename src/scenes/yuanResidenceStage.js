import { createConversationMurmurs } from '../ui/portraitConversation.js';
import { preloadParchment } from '../ui/parchment.js';

const ROOM = 'yuan-residence-room';
const ROOM_URL = new URL('../../assets/2/YuanRoom.png', import.meta.url).href;
// Bounds of the visible ink in the original 2000 × 2000 transparent illustrations.
const figures = {
  yuan: { key: 'residence-li-yuan', url: new URL('../../assets/2/LeeYuan/LeeYuan.png', import.meta.url).href, bounds: [813, 325, 534, 1419] },
  lee: { key: 'jinyang-lee-2', url: new URL('../../assets/2/Lee2/Lee2.png', import.meta.url).href, bounds: [777, 274, 609, 1552] },
  pei: { key: 'residence-pei-ji', url: new URL('../../assets/2/Peiji/Peiji.png', import.meta.url).href, bounds: [775, 274, 615, 1582] },
  liu: { key: 'residence-liu-wenjing', url: new URL('../../assets/2/LiuWenJing/LiuWenjing.png', import.meta.url).href, bounds: [773, 274, 617, 1545] },
};

export { figures as residenceFigures };

export function preloadYuanResidence(scene) {
  preloadResidenceRoom(scene);
  preloadResidenceFigures(scene);
}

export function preloadResidenceRoom(scene) {
  preloadParchment(scene);
  if (!scene.textures.exists(ROOM)) scene.load.image(ROOM, ROOM_URL);
}

export function preloadResidenceFigures(scene) {
  for (const { key, url } of Object.values(figures)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export function placeResidenceFigure(scene, id, x, feet, visibleHeight) {
  const { key, bounds } = figures[id];
  const texture = scene.textures.get(key);
  if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
  return scene.add.image(x, feet, key, 'figure').setOrigin(0.5, 1)
    .setScale(visibleHeight / bounds[3]);
}

export function placeResidenceRoom(scene) {
  const { width, height } = scene.scale;
  // Frame the room just above the bottom imprint so the next arrow sits on clear floor.
  const room = scene.add.image(width / 2, 0, ROOM).setOrigin(0.5, 0);
  const floorEdge = 1050;
  room.setScale(Math.max(width / room.width, height / floorEdge));
  return room;
}

export function createYuanResidenceStage(scene) {
  const room = placeResidenceRoom(scene);
  const stage = scene.add.container(0, 0, [room]).setName('yuan-residence-stage');

  // Align Li Yuan's feet with the drawer cabinet. Leave a gap between
  // the three visitors' silhouettes, with Pei Ji a step behind.
  const placements = [
    ['pei', 932, 638, 260], ['yuan', 369, 692, 296],
    ['lee', 1052, 673, 289], ['liu', 811, 678, 312],
  ];
  const actors = {};
  for (const [id, x, y, figureHeight] of placements) {
    const figure = placeResidenceFigure(scene, id, x, y, figureHeight).setName('yuan-residence-' + id);
    const shadow = scene.add.ellipse(x, y - 2, figure.displayWidth * 0.83, 12, 0x241910, 0.32);
    stage.add([shadow, figure]);
    actors[id] = figure;
  }
  stage.add(createConversationMurmurs(scene, [[actors.yuan, 18], [actors.liu, -18]])
    .setName('estate-murmurs'));
  return stage;
}

export function createResidencePortrait(scene, speaker) {
  const height = scene.scale.height;
  return placeResidenceFigure(scene, speaker, 249, height, height * 0.60)
    .setName(`yuan-${speaker}-portrait`);
}
