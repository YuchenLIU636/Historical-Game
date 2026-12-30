import { createResidencePortrait, residenceFigures } from './yuanResidenceStage.js';
import { residenceSpeakerNames } from './liyuanResidenceSpeech.js';
import { gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { beginPortraitConversation } from '../ui/portraitConversation.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { checkpoint, resumePoint } from '../progress.js';

const CAPTION = '遇到連綿秋雨，唐軍的行軍、運糧道路受阻，軍中糧草將盡，軍心渙散。';

const rainCampSpeech = [
  { speaker: 'yuan', lines: [
    '連日大雨，道路泥濘，行軍不利而糧草將盡，',
    '前有宋老生二萬精兵扼守霍邑。',
    '不如暫且還師太原，等候時機成熟再舉兵攻打。',
  ] },
  { speaker: 'lee', lines: [
    '父親起義以救蒼生，當須先入咸陽，號令天下！',
    '若遇小敵便即班師，恐怕義軍會一朝解體。',
    '且守晉陽一城之地，如何能自全？',
  ] },
  { speaker: 'yuan', lines: [
    '天時不利，事勢如此，若今日戰敗，便再無機會。',
    '且先整軍，見機再戰吧。',
  ] },
  { speaker: 'lee', lines: [
    '如今我軍以義舉動兵，進戰則必克，退還則必散。',
    '兵潰散於前，若敵軍追擊於後，',
    '則死亡在須臾之間，所以斷不可退！',
  ] },
  { speaker: 'yuan', lines: [
    '二郎所言極是，待天氣轉晴便攻打霍邑城！',
  ] },
];

export const armouredLee = {
  key: 'huoyi-lee-soldier3', url: new URL('../../assets/3/LeeSoldier3.png', import.meta.url).href,
  bounds: [748, 143, 640, 1692],
};

// The guard stands just inside the right flap. The other three stand on the
// wet ground between the cooking fire and the tent, with Li Yuan a step back.
const cast = [
  {
    key: 'huoyi-guard', url: new URL('../../assets/3/TangSoldier.png', import.meta.url).href,
    bounds: [821, 313, 611, 1507], x: 836, feet: 501, height: 191,
  },
  { ...residenceFigures.yuan, x: 601, feet: 553, height: 231 },
  { ...residenceFigures.pei, x: 704, feet: 571, height: 220 },
  { ...armouredLee, x: 493, feet: 576, height: 250 },
];

export function preloadRainCamp(scene) {
  for (const { key, url } of cast) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function addFigure(scene, stage, { key, bounds, x, feet, height }) {
  const surfaceKey = 'rain-camp-' + key;
  if (!scene.textures.exists(surfaceKey)) {
    const image = scene.textures.get(key).getSourceImage();
    const width = Math.round(height * bounds[2] / bounds[3]);
    const texture = scene.textures.createCanvas(surfaceKey, width * 2, height * 2);
    const ctx = texture.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.filter = key === 'huoyi-guard'
      ? 'saturate(64%) brightness(72%)'
      : 'saturate(73%) brightness(86%)';
    ctx.drawImage(image, ...bounds, 0, 0, texture.width, texture.height);
    texture.refresh();
  }
  const actor = scene.add.image(x, feet, surfaceKey).setOrigin(0.5, 1).setScale(0.5);
  const shadow = scene.add.ellipse(x, feet - 2, actor.displayWidth * 0.9, 9, 0x10141b, 0.42);
  stage.add([shadow, actor]);
}

function createCampPortrait(scene, speaker) {
  if (speaker !== 'lee') return createResidencePortrait(scene, speaker);
  const { key, bounds } = armouredLee;
  const texture = scene.textures.get(key);
  if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
  const { height } = scene.scale;
  return scene.add.image(249, height, key, 'figure').setOrigin(0.5, 1)
    .setScale(height * 0.60 / bounds[3]).setName('huoyi-lee-portrait');
}

export function showRainCamp(scene, fadeDuration, navigation) {
  const stage = scene.add.container(0, 0).setAlpha(0);
  for (const figure of cast) addFigure(scene, stage, figure);

  const { width, height } = scene.scale;
  const rows = prepareTypewriterRows(scene, [CAPTION], gameTextStyle(26, {
    color: PARCHMENT_INK, padding: 3, resolution: 3,
  }));
  const panelWidth = rows.width + 76;
  const y = height - 49;
  const panel = createParchmentPanel(scene, (width - panelWidth) / 2, y - 30, panelWidth, 60);
  rows.centerAt(width / 2, y);
  const caption = scene.add.container(0, 0, [panel, ...rows.labels]);
  stage.add(caption);
  function startConversation() {
    // Fade the narration out like the estate's opening speech bubbles.
    beginPortraitConversation(scene, {
      stage, murmurs: caption, pages: rainCampSpeech, navigation,
      speakerNames: residenceSpeakerNames, createPortrait: createCampPortrait,
      onFinished: () => {
        navigation.advance = null;
        const camera = scene.cameras.main;
        camera.once('camerafadeoutcomplete', () => scene.scene.start('HuoyiFormation'));
        camera.fadeOut(450);
      },
    });
  }
  const saved = resumePoint(scene);
  const ready = saved.captionReady || Number.isInteger(saved.dialogue);
  const finishCaption = ready ? null : typeAdviceLine(scene, CAPTION, rows.reveal, () => {
    checkpoint(scene, { step: 'huoyi-camp', captionReady: true });
    startConversation();
  }, 240);
  if (ready) rows.reveal(CAPTION);
  scene.tweens.add({
    targets: stage, alpha: 1, duration: fadeDuration, ease: 'Sine.easeInOut',
    onComplete: () => {
      if (ready) startConversation();
      else navigation.advance = finishCaption;
    },
  });
}
