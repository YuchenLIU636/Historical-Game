import { loadGameFont } from '../../src/ui/gameFont.js';
import { drawChuInk, GALLERY_FAMILY } from '../../chu-font-demo/font/chu-ink.js';

const styles = [
  { id: 'sandalwood', name: '素面紫檀', detail: '深紅木紋，素邊金字', ink: '#ffe8b9' },
  { id: 'brass', name: '銅角軍牌', detail: '古銅包角，方正俐落', ink: '#ffeac0' },
  { id: 'ruyi', name: '如意繫穗', detail: '如意牌首，穗結垂飾', ink: '#fbe7bb' },
];

// Use the same calibrated brush glyphs as the game and keep each character upright.
function makePlate(style, family) {
  const plate = document.createElement('span');
  plate.className = 'plate';
  plate.setAttribute('aria-hidden', 'true');
  const wood = new Image();
  wood.src = './plates/' + style.id + '.svg';
  wood.alt = '';
  const label = document.createElement('canvas');
  label.width = 64 * 4;
  label.height = 176 * 4;
  const ctx = label.getContext('2d');
  ctx.scale(4, 4);
  ctx.font = '28px ' + family;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = style.ink;
  Array.from('雲定興').forEach((char, i) => drawChuInk.call(ctx, char, 32, 65 + i * 33));
  plate.append(wood, label);
  return plate;
}

const family = await loadGameFont().then(() => GALLERY_FAMILY).catch(() => '"Songti TC", serif');
const placed = document.querySelector('#placed');
const choices = document.querySelector('#choices');
const initialId = new URLSearchParams(location.search).get('style');
const initialStyle = styles.find(style => style.id === initialId) ?? styles[0];
for (const style of styles) {
  const option = document.createElement('label');
  option.className = 'choice';
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'style';
  radio.value = style.id;
  radio.checked = style === initialStyle;
  const sample = makePlate(style, family);
  const words = document.createElement('span');
  const name = document.createElement('strong');
  name.textContent = style.name;
  const detail = document.createElement('small');
  detail.textContent = style.detail;
  words.append(name, detail);
  option.append(radio, sample, words);
  choices.append(option);
  radio.addEventListener('change', () => {
    placed.replaceChildren(makePlate(style, family));
    const url = new URL(location.href);
    url.searchParams.set('style', style.id);
    history.replaceState(null, '', url);
  });
}
placed.append(makePlate(initialStyle, family));

const frame = document.querySelector('.frame');
const viewButtons = document.querySelectorAll('button[data-view]');
for (const button of viewButtons) {
  button.addEventListener('click', () => {
    frame.dataset.view = button.dataset.view;
    for (const item of viewButtons) item.setAttribute('aria-pressed', String(item === button));
  });
}
