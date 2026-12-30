// Independent review entry. Frozen scene captures and measured UI geometry only.
// This file imports no game scenes and cannot change the player's game state.
const $ = selector => document.querySelector(selector);
const stage = $('#pd-stage');
const overlays = $('#pd-overlays');
let views = [];
let selected = 0;
let mode = 'paper';
const paperImage = new Image();
paperImage.src = './art/parchment-reference.png';

// Paint the nine regions on one surface. CSS border-image independently scales
// its regions and leaves hairline seams inside the paper at fractional sizes.
function paintPaper(canvas, width, height) {
  const resolution = 2;
  canvas.width = Math.round(width * resolution);
  canvas.height = Math.round(height * resolution);
  const edge = Math.round(Math.min(26, height * .23) * resolution);
  const sourceX = [0, 200, paperImage.naturalWidth - 200, paperImage.naturalWidth];
  const sourceY = [0, 200, paperImage.naturalHeight - 200, paperImage.naturalHeight];
  const destX = [0, edge, canvas.width - edge, canvas.width];
  const destY = [0, edge, canvas.height - edge, canvas.height];
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      context.drawImage(paperImage,
        sourceX[col], sourceY[row], sourceX[col + 1] - sourceX[col], sourceY[row + 1] - sourceY[row],
        destX[col], destY[row], destX[col + 1] - destX[col], destY[row + 1] - destY[row]);
    }
  }
}

function position(element, rect) {
  Object.assign(element.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
  return element;
}

function node(tag, className, parent) {
  const element = document.createElement(tag);
  element.className = className;
  parent?.append(element);
  return element;
}

function showView(index, updateHash = true) {
  selected = (index + views.length) % views.length;
  const view = views[selected];
  $('#pd-title').textContent = view.title;
  $('#pd-counter').textContent = `${String(selected + 1).padStart(2, '0')} / ${views.length} · ${view.group}`;
  $('#pd-description').textContent = view.description;
  $('#pd-status').textContent = '可切換原版對照，也可點選畫面中的紙框按鈕試看回饋。';
  const image = $('#pd-scene-image');
  image.src = mode === 'paper' ? view.clean : view.original;
  image.alt = `${view.title}，${mode === 'paper' ? '紙框試樣' : '原版對照'}`;
  overlays.replaceChildren();
  overlays.hidden = mode !== 'paper';
  for (const panel of view.panels) {
    const el = position(node(panel.interactive ? 'button' : 'div', `pd-panel${panel.interactive ? ' pd-interactive' : ''}`, overlays), panel);
    el.dataset.panel = panel.label;
    el.style.borderRadius = `${panel.radius ?? 8}px`;
    paintPaper(node('canvas', 'pd-paper-skin', el), panel.w, panel.h);
    const guide = node('span', 'pd-guide', el);
    const measure = node('span', '', guide);
    measure.textContent = `${Math.round(panel.w)} × ${Math.round(panel.h)}`;
    if (panel.y + panel.h > 690) Object.assign(measure.style, { top: 'auto', bottom: '100%' });
    if (panel.interactive) {
      el.setAttribute('aria-label', `${panel.label}，展示互動`);
      el.addEventListener('click', () => {
        const next = views.findIndex(item => item.id === panel.next);
        if (next >= 0) showView(next);
        else $('#pd-status').textContent = `已點選「${panel.label}」。這是外觀試樣，不啟動正式劇情。`;
      });
    }
  }
  for (const item of view.decorations ?? []) {
    if (item.type === 'image') {
      const img = position(node('img', 'pd-asset-image', overlays), item);
      img.src = item.src;
      img.alt = item.alt ?? '';
      if (item.angle) img.style.transform = `rotate(${item.angle}deg)`;
    } else if (item.type === 'key') {
      position(node('div', 'pd-key', overlays), item);
    } else {
      const el = position(node('div', `pd-decoration ${item.className ?? ''}`, overlays), item);
      if (item.style) Object.assign(el.style, item.style);
      if (item.svg) el.innerHTML = item.svg; // Local, audited illustration markup only.
    }
  }
  for (const item of view.texts) {
    if (item.src) {
      const img = position(node('img', 'pd-paper-text', overlays), item);
      img.src = item.src;
      img.alt = item.text;
    } else {
      const label = position(node('span', 'pd-paper-text', overlays), item);
      label.textContent = item.text;
      label.style.fontSize = `${item.fontSize ?? 22}px`;
      if (item.fontFamily) label.style.fontFamily = item.fontFamily;
      if (item.fontStyle) label.style.fontWeight = item.fontStyle;
      if (item.color) label.style.color = item.color;
      if (item.lineHeight) label.style.lineHeight = `${item.lineHeight}px`;
    }
  }
  document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-current', String(button.dataset.view === view.id)));
  $('#pd-frame-list').replaceChildren();
  for (const panel of view.panels) {
    const entry = node('div', 'pd-frame-entry', $('#pd-frame-list'));
    node('strong', '', entry).textContent = panel.label;
    node('code', '', entry).textContent = panel.source ?? view.source;
    node('span', 'pd-measure', entry).textContent = `${round(panel.w)} × ${round(panel.h)} px · (${round(panel.x)}, ${round(panel.y)})`;
  }
  if (view.note) {
    const note = node('p', 'pd-status', $('#pd-frame-list'));
    note.textContent = view.note;
  }
  if (updateHash) history.replaceState(null, '', `#${view.id}`);
  window.dispatchEvent(new CustomEvent('parchment-view-change', { detail: { id: view.id, mode } }));
}

function round(value) { return Math.round(value * 10) / 10; }

function resize() {
  // Keep all scene/UI coordinates in game pixels; scale them as a single surface.
  stage.style.transform = `scale(${$('#pd-viewport').clientWidth / 1280})`;
}

document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  mode = button.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  showView(selected, false);
}));
$('#pd-prev').addEventListener('click', () => showView(selected - 1));
$('#pd-next').addEventListener('click', () => showView(selected + 1));
$('#pd-guides').addEventListener('change', event => stage.classList.toggle('pd-guides-on', event.target.checked));
window.addEventListener('hashchange', () => {
  const index = views.findIndex(view => view.id === location.hash.slice(1));
  if (index >= 0) showView(index, false);
});
new ResizeObserver(resize).observe($('#pd-viewport'));
window.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) {
    $('#pd-status').textContent = `有一張展示圖片未能讀取：${event.target.getAttribute('src')}。請重新整理或檢查伺服器。`;
  }
}, true);

try {
  await paperImage.decode();
  const response = await fetch('./views.json');
  if (!response.ok) throw new Error(`清單讀取失敗 (${response.status})`);
  views = await response.json();
  const nav = $('#pd-navigation');
  let lastGroup;
  views.forEach((view, index) => {
    if (view.group !== lastGroup) node('p', 'pd-nav-group', nav).textContent = lastGroup = view.group;
    const button = node('button', '', nav);
    button.dataset.view = view.id;
    node('span', '', button).textContent = String(index + 1).padStart(2, '0');
    button.append(document.createTextNode(view.shortTitle ?? view.title));
    button.addEventListener('click', () => showView(index));
  });
  showView(Math.max(0, views.findIndex(view => view.id === location.hash.slice(1))));
  resize();
} catch (error) {
  const label = node('p', 'pd-error', stage);
  label.textContent = `展示未能載入：${error.message}。請使用本地伺服器開啟本頁。`;
}
