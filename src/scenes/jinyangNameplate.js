import { gameText, gameTextStyle } from '../ui/gameFont.js';

const SOURCE = 'liu-wenjing-sandalwood';
const WOOD = 'jinyang-blank-sandalwood';

export function preloadJinyangNameplate(scene) {
  if (!scene.textures.exists(SOURCE)) {
    scene.load.image(SOURCE, new URL('../../assets/ui/liu-wenjing-sandalwood.png', import.meta.url).href);
  }
}

function blankWood(scene) {
  // Keep the carved ends and extend the bare grain above the original lettering.
  if (scene.textures.exists(WOOD)) return;
  const source = scene.textures.get(SOURCE).getSourceImage();
  const { width, height } = source;
  const texture = scene.textures.createCanvas(WOOD, width, height);
  const ctx = texture.getContext();
  ctx.drawImage(source, 0, 0, width, 60, 0, 0, width, 60);
  ctx.drawImage(source, 0, 60, width, 10, 0, 60, width, height - 120);
  ctx.drawImage(source, 0, height - 60, width, 60, 0, height - 60, width, 60);
  texture.refresh();
}

export function addJinyangNameplate(scene, actor, name, headOffset) {
  blankWood(scene);
  const wood = scene.add.image(0, 0, WOOD);
  const plate = scene.add.container(0, 0, [wood]).setName('jinyang-name-' + name);
  const style = gameTextStyle(headOffset ? 19 : 24, { color: '#ffdfac', padding: 2 });
  const step = headOffset ? 21 : 28;
  if (headOffset) {
    wood.setDisplaySize(31, 24 + name.length * step);
    // Follow the crown, independent of extra padding in the walking frames.
    const follow = () => {
      const crown = actor.getTopCenter();
      plate.setPosition(crown.x + headOffset.x, crown.y + headOffset.y);
    };
    follow();
    scene.events.on('postupdate', follow);
    plate.once('destroy', () => scene.events.off('postupdate', follow));
  } else {
    const bounds = actor.getBounds();
    wood.setDisplaySize(45, 124);
    plate.setPosition(bounds.left - 32, bounds.top + 79);
  }
  Array.from(name).forEach((letter, index) => {
    const offset = (index - (name.length - 1) / 2) * step;
    plate.add(gameText(scene, 0, offset, letter, style).setOrigin(0.5));
  });
  return plate;
}
