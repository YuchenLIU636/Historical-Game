import { designs as existing } from './frames.js';
import { extraDesigns } from './extra-frames.js';
import { assetDesigns } from './asset-frames.js';
import { entries, groups, layouts } from './moments.js';
import { loadGalleryFont, balanceGalleryText } from '../font/gallery-font.js';

const sketch = {
  id: 'sketch', name: '速寫密語', ink: '#302a23',
  surface(prefix, tip) {
    return `<defs><linearGradient id="${prefix}-paper" x2="0" y2="1"><stop stop-color="#ede5d3" stop-opacity=".25"/><stop offset=".8" stop-color="#eee6d4" stop-opacity=".86"/><stop offset="1" stop-color="#eee6d4" stop-opacity="0"/></linearGradient></defs>
      <path d="M${tip-14} 105l14 34 15-34" fill="#b1aca1" stroke="#25221b" stroke-width="2"/>
      <svg x="4" y="5" width="492" height="107" viewBox="0 0 320 106" preserveAspectRatio="none"><image href="./art/sketch/dialogue-whisper.svg" width="320" height="106"/></svg>
      <rect x="13" y="14" width="474" height="89" rx="4" fill="url(#${prefix}-paper)"/>`;
  },
};
const designs = [...extraDesigns, ...assetDesigns, sketch, ...existing];
const get = id => document.getElementById(id);
const lightbox = get('lightbox');
let design, line, group, fontsReady = false;

function readSelection() {
  const params = new URLSearchParams(location.search);
  design = designs.find(item => item.id === params.get('design')) ?? designs[0];
  line = entries.find(item => item.id === params.get('line')) ?? entries.find(item => item.id === 'advice-wall');
  group = groups.find(item => item.entries.includes(line));
}
function choose(styleId, lineId) {
  if (styleId === design.id && lineId === line.id) return;
  const url = new URL(location.href);
  url.searchParams.set('design', styleId);
  url.searchParams.set('line', lineId);
  history.pushState(null, '', url);
  render();
}
function linesOf(entry) {
  let text = entry.text;
  const rows = [];
  for (const phrase of entry.breakAfter ?? []) {
    const at = text.indexOf(phrase);
    if (at < 0) continue;
    const end = at + phrase.length;
    rows.push(text.slice(0, end));
    text = text.slice(end);
  }
  return rows.concat(text.split('\n'));
}

// Frame artwork is laid out in its own 500×139 units; text retains the scene's
// optical size. Only the projecting tail leans when the speaker is off to a side.
function composition(variant, entry, id) {
  const layout = layouts[entry.layout];
  const rows = linesOf(entry);
  const chars = Math.max(...rows.map(row => Array.from(row).length));
  const w = Math.max(layout.min, (chars + 1) * layout.size / .79);
  const leading = layout.size * 1.18;
  const panelH = rows.length * leading + (entry.layout === 'whisper' || entry.thought ? 22 : 31);
  const sx = w / 500, sy = panelH / 110;
  const [ax, ay] = layout.anchor;
  const x = Math.max(10, Math.min(1270 - w, layout.left ?? ax - layout.tipRatio * w));
  const y = ay - 139 * sy;
  const end = (ax - x) / sx;
  const tip = Math.min(444, Math.max(55, end));
  const lean = (end - tip) / 30;
  const symbol = id + '-skin';
  let art = variant.surface(id, tip);
  if (entry.thought || lean !== 0) {
    const limit = entry.thought ? 111 : 109;
    const mask = `<clipPath id="${id}-body"><path d="M-6 -6H506V151H${tip+20}V${limit}H${tip-20}V151H-6Z"/></clipPath>`;
    const pointer = entry.thought
      ? `<g fill="#efe8d1" stroke="#554b3b" stroke-width="1.6"><ellipse cx="${end+3}" cy="120" rx="7" ry="5.5"/><ellipse cx="${end}" cy="134" rx="4" ry="3.2"/></g>`
      : `<clipPath id="${id}-tail"><rect x="${tip-20}" y="${limit}" width="40" height="38"/></clipPath>
         <g transform="matrix(1 0 ${lean} 1 ${-lean*limit} 0)"><use href="#${symbol}" clip-path="url(#${id}-tail)"/></g>`;
    art = `<defs><g id="${symbol}">${art}</g>${mask}</defs><use href="#${symbol}" clip-path="url(#${id}-body)"/>${pointer}`;
  }
  const top = 56 * sy - leading * rows.length / 2;
  const body = `<g transform="scale(${sx} ${sy})">${art}</g>
    <foreignObject x="0" y="${top}" width="${w}" height="${leading * rows.length + 3}">
      <div xmlns="http://www.w3.org/1999/xhtml" class="copy" style="color:${variant.ink};--size:${layout.size}px;--leading:${leading}px">
      ${rows.map(row => '<div class="speech-text">' + row + '</div>').join('')}</div>
    </foreignObject>`;
  return { body, x, y, w, h: 143 * sy, leftEdge: Math.min(0, end * sx) };
}
function applyFont(node) {
  if (fontsReady) node.querySelectorAll('.speech-text').forEach(balanceGalleryText);
}
function paintScene(svg, prefix) {
  const box = composition(design, line, prefix);
  const shot = line.image ?? layouts[line.layout].image;
  const path = shot === 'camp-clean' ? './camp-clean.webp' : './scenes/' + shot + '.webp';
  svg.innerHTML = `<image href="${path}" width="1280" height="720"/><g transform="translate(${box.x} ${box.y})">${box.body}</g>`;
  applyFont(svg);
}
function createControls() {
  for (const section of groups) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.group = section.id;
    button.textContent = section.name;
    button.addEventListener('click', () => {
      if (section !== group) choose(design.id, section.entries[0].id);
    });
    get('groups').append(button);
  }
  for (const variant of designs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.dataset.design = variant.id;
    button.innerHTML = '<svg viewBox="-6 -1 512 146" aria-hidden="true">' +
      variant.surface('thumb-' + variant.id, 295) + '</svg><span>' + variant.name + '</span>';
    button.addEventListener('click', () => choose(variant.id, line.id));
    get('choices').append(button);
  }
}
function paintComparison() {
  const grid = get('compare-grid');
  grid.replaceChildren();
  if (!get('comparison').open) return;
  for (const variant of designs) {
    const b = composition(variant, line, 'compare-' + variant.id);
    const tile = document.createElement('button');
    tile.className = 'compared';
    tile.type = 'button';
    tile.setAttribute('aria-label', '在場景中查看' + variant.name);
    tile.setAttribute('aria-pressed', String(variant.id === design.id));
    tile.innerHTML = `<svg viewBox="${b.leftEdge-6} -4 ${b.w-b.leftEdge+12} ${b.h+9}" aria-hidden="true">${b.body}</svg><span>${variant.name}</span>`;
    tile.addEventListener('click', () => {
      choose(variant.id, line.id);
      get('scene').scrollIntoView({block:'center'});
      get('enlarge').focus({preventScroll:true});
    });
    grid.append(tile);
    applyFont(tile);
  }
}
function render() {
  readSelection();
  const index = entries.indexOf(line);
  document.title = line.title + ' · 對話框試樣';
  get('back-to-folio').href = '../?page=' + encodeURIComponent(line.id);
  get('current-name').textContent = line.title;
  get('active-style').textContent = design.name;
  get('caption-speaker').textContent = line.speaker;
  get('caption-words').textContent = line.text.replaceAll('\n', ' ');
  if (fontsReady) balanceGalleryText(get('caption-words'));
  get('position').textContent = (index + 1) + ' / ' + entries.length;
  get('prev').disabled = index === 0;
  get('next').disabled = index === entries.length - 1;
  document.querySelectorAll('[data-group]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === group.id)));
  document.querySelectorAll('.choice').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.design === design.id)));
  const select = get('line');
  if (select.dataset.group !== group.id) {
    select.replaceChildren(...group.entries.map(item => new Option(item.title, item.id)));
    select.dataset.group = group.id;
  }
  select.value = line.id;
  get('line-choice').hidden = group.entries.length === 1;
  paintScene(get('scene'), 'main');
  paintComparison();
}

function turn(delta) {
  const target = entries[entries.indexOf(line) + delta];
  if (target) choose(design.id, target.id);
}
function enlarge() {
  get('large-title').textContent = line.title + ' · ' + design.name;
  const svg = get('large-scene');
  svg.setAttribute('aria-label', get('scene-caption').textContent);
  paintScene(svg, 'zoom');
  lightbox.showModal();
  const port = lightbox.querySelector('.enlargement');
  const b = composition(design, line, 'position');
  port.scrollLeft = b.x + b.w / 2 - port.clientWidth / 2;
  port.scrollTop = b.y + b.h / 2 - port.clientHeight / 2;
}

createControls();
render();
get('line').addEventListener('change', e => choose(design.id, e.target.value));
get('prev').addEventListener('click', () => turn(-1));
get('next').addEventListener('click', () => turn(1));
get('enlarge').addEventListener('click', enlarge);
get('close').addEventListener('click', () => lightbox.close());
get('comparison').addEventListener('toggle', paintComparison);
window.addEventListener('popstate', () => { if (lightbox.open) lightbox.close(); render(); });
loadGalleryFont().then(() => {
  fontsReady = true;
  render();
  if (lightbox.open) paintScene(get('large-scene'), 'zoom');
}).catch(error => console.error('無法載入對話框試樣字體', error));
