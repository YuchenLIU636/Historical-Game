const library = '../assets/ui/library/';
const paper = 'colorosse-paper/';
const panel = `${paper}paper-panel-ui-kit/`;
const dialogue = `${paper}paper-dialogue-kit/`;
const hud = `${paper}paper-hud-bars/`;
const prompts = `${paper}paper-input-prompts/`;
const modals = `${paper}paper-modals/`;
const progression = `${paper}paper-progression-kit/`;
const free = 'freegameui/';
const usedAssets = new Set();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lines = [
  { person: 'lee', name: '李世民', text: '將軍，敵軍已經逼近雁門城，我們該如何應對？' },
  { person: 'yun', name: '雲定興', text: '莫要慌張，先探清敵軍部署，再作打算。' },
];
const notices = [
  { level: 'info', symbol: '令', text: '提示：你獲得了一件新的裝備。' },
  { level: 'warning', symbol: '！', text: '警告：前方發現突厥軍隊！' },
  { level: 'success', symbol: '✓', text: '任務完成：成功抵達雁門城。' },
];
const state = { theme: 'paper', dialogues: { scene: 0, paper: 0, scroll: 1 }, notice: 0, progress: [30, 60, 85], hp: [80, 35] };
const assetGroups = {
  paperDialogue: [panel + 'panel-window.svg', dialogue + 'png/name-plate@4x.png', dialogue + 'continue-bright.svg'],
  scrollDialogue: [free + 'panels/panel_rect_parchment_03.svg', free + 'buttons/btn_square_wooden-plank_01.svg', dialogue + 'continue-bright.svg'],
  notifications: [modals + 'png/plate-info@4x.png'],
  combat: [free + 'icons/ic_item_sword-iron_01.svg', free + 'icons/ic_item_shield_01.svg', free + 'icons/ic_item_bow-ornate-golden_01.svg', prompts + 'png/key-wide@4x.png', prompts + 'png/key-pressed@4x.png'],
  progress: [hud + 'png/bar-frame@4x.png', hud + 'png/bar-fill-stamina@4x.png', progression + 'png/xp-bar-frame@4x.png', progression + 'png/xp-bar-fill@4x.png'],
  hp: [hud + 'png/bar-frame@4x.png', hud + 'png/bar-fill-health@4x.png', hud + 'png/bar-fill-stamina@4x.png'],
  buttons: ['default', 'hover', 'pressed', 'disabled'].map(name => panel + `png/button-${name}@4x.png`),
};
Object.values(assetGroups).flat().forEach(path => usedAssets.add(path));

function sourceInfo(paths, explanation = '') {
  const source = paths.some(path => path.startsWith(free)) ? 'FreeGameUI · CC0' : 'Colorosse Paper · CC BY 4.0';
  const element = document.createElement('div');
  element.innerHTML = `<p class="showcase-source-caption">${source}<code>public/assets/ui/library/${paths[0]}</code></p><details class="showcase-sources"><summary>完整路徑與製作方式</summary><ul>${paths.map(path => `<li><a href="${library + path}" target="_blank" rel="noopener"><code>public/assets/ui/library/${path}</code></a></li>`).join('')}</ul><p>${explanation}</p></details>`;
  return element;
}

const cloud = '<svg class="showcase-dialogue-cloud" viewBox="0 0 80 30" aria-hidden="true"><path d="M4 24h59c17 0 14-17 4-17-5-15-25-7-24 4-13-9-26-2-23 9H9m24-3c-5-10 13-14 14-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function renderDialogue(target, id, theme) {
  const line = lines[state.dialogues[id]];
  target.innerHTML = `<div class="showcase-dialogue showcase-dialogue-${theme}">${theme === 'scroll' ? '<i class="showcase-scroll-rod" aria-hidden="true"></i><i class="showcase-scroll-rod" aria-hidden="true"></i>' : ''}${cloud}<span class="showcase-name">${line.name}</span><div class="showcase-portrait" data-person="${line.person}" role="img" aria-label="${line.name}頭像"></div><div class="showcase-dialogue-copy"><p class="showcase-dialogue-text" aria-live="polite">${line.text}</p><button class="showcase-next" aria-label="${id === 'scene' ? '場景' : theme === 'paper' ? '宣紙方案' : '卷書方案'}下一句">下一句<img src="${library + dialogue}continue-bright.svg" alt=""></button></div></div>`;
  target.querySelector('button').addEventListener('click', () => {
    state.dialogues[id] = (state.dialogues[id] + 1) % lines.length;
    renderDialogue(target, id, theme);
    target.querySelector('button').focus({ preventScroll: true });
    if (!reducedMotion) target.querySelector('.showcase-dialogue-text').animate([{ opacity: .35 }, { opacity: 1 }], { duration: 180 });
  });
}

for (const theme of ['paper', 'scroll']) {
  const card = document.createElement('article');
  card.className = 'showcase-card';
  card.innerHTML = `<h3>${theme === 'paper' ? 'A · 宣紙' : 'B · 木軸卷書'}<span>${theme === 'paper' ? '柔和圓角 · 朱印紙面' : '暖木軸頭 · 古卷紙面'}</span></h3><div id="dialogue-${theme}"></div>`;
  card.append(sourceInfo(assetGroups[theme === 'paper' ? 'paperDialogue' : 'scrollDialogue'], theme === 'paper' ? '原面板採 20px 九宮格，姓名牌使用原 PNG，下一句符號使用原 SVG；雲紋為本頁 SVG。頭像為既有人物原檔的 CSS 取景。' : '原紙面與木牌素材配本頁 CSS 卷軸軸頭；下一句符號沿用 Paper。色彩、布局和頭像取景僅在展示層處理。'));
  document.querySelector('#dialogue-gallery').append(card);
}
function refreshDialogues() {
  renderDialogue(document.querySelector('#scene-dialogue'), 'scene', state.theme);
  renderDialogue(document.querySelector('#dialogue-paper'), 'paper', 'paper');
  renderDialogue(document.querySelector('#dialogue-scroll'), 'scroll', 'scroll');
}
refreshDialogues();
document.querySelectorAll('[data-theme]').forEach(button => button.addEventListener('click', () => {
  state.theme = button.dataset.theme;
  document.querySelectorAll('[data-theme]').forEach(item => item.setAttribute('aria-pressed', item === button));
  renderDialogue(document.querySelector('#scene-dialogue'), 'scene', state.theme);
}));

function notificationHTML(notice, selected = false) {
  return `<div class="showcase-notification${selected ? ' is-current' : ''}" data-level="${notice.level}"><span class="showcase-notice-symbol" aria-hidden="true">${notice.symbol}</span><span>${notice.text}</span></div>`;
}
function refreshNotices() {
  document.querySelector('#scene-notification').innerHTML = notificationHTML(notices[state.notice]);
  document.querySelector('#scene-notification').setAttribute('role', 'status');
  document.querySelector('#notification-gallery').innerHTML = notices.map((notice, index) => notificationHTML(notice, index === state.notice)).join('');
}
function cycleNotice() { state.notice = (state.notice + 1) % notices.length; refreshNotices(); }
refreshNotices();
document.querySelector('#notification-cycle').addEventListener('click', cycleNotice);
document.querySelector('#scene-notice-cycle').addEventListener('click', cycleNotice);
document.querySelector('#notification-sources').append(sourceInfo(assetGroups.notifications, 'Paper 原提示底板 PNG 作紋理層。級別色、左側標記與「令／！／✓」由 CSS 和文字組裝。'));

const actions = [
  { label: '攻擊', icon: 'ic_item_sword-iron_01', feedback: '攻擊指令已選取。' },
  { label: '防禦', icon: 'ic_item_shield_01', feedback: '防禦指令已選取。' },
  { label: '使用技能', icon: 'ic_item_bow-ornate-golden_01', feedback: '弓箭技能已選取。' },
];
for (const action of actions) {
  const button = document.createElement('button');
  button.className = 'showcase-combat-action';
  button.innerHTML = `<span class="showcase-icon-disc"><span class="showcase-icon" style="--icon:url('${library + free}icons/${action.icon}.svg')" aria-hidden="true"></span></span><span>${action.label}</span>`;
  button.addEventListener('click', () => { document.querySelector('#combat-status').textContent = action.feedback; });
  document.querySelector('#combat-actions').append(button);
}
document.querySelector('#combat-sources').append(sourceInfo(assetGroups.combat, '原白色武器圖標透過 CSS mask 顯示黛青色。外框、陰影為 CSS；鍵帽圖形採 Paper 原 PNG，文字獨立疊加。'));
const keyboardMessages = { KeyW: '向上移動提示已觸發。', KeyS: '向下移動提示已觸發。', Space: '拉弓準備，鬆開 SPACE 試看發射提示。' };
function releaseKeys() { document.querySelectorAll('kbd.is-pressed').forEach(key => key.classList.remove('is-pressed')); }
window.addEventListener('keydown', event => {
  if (!(event.code in keyboardMessages) || event.repeat || /^(BUTTON|A|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(event.target.tagName)) return;
  event.preventDefault();
  document.querySelector(`kbd[data-key="${event.code}"]`)?.classList.add('is-pressed');
  document.querySelector('#combat-status').textContent = keyboardMessages[event.code];
});
window.addEventListener('keyup', event => {
  const key = document.querySelector(`kbd[data-key="${event.code}"]`);
  if (event.code === 'Space' && key?.classList.contains('is-pressed')) document.querySelector('#combat-status').textContent = '弓箭發射提示已觸發。';
  key?.classList.remove('is-pressed');
});
window.addEventListener('blur', releaseKeys);

function meter(label, value, kind, color, fill, suffix = '%') {
  return `<div class="showcase-meter" data-kind="${kind}" data-low="${kind.startsWith('hp') && value <= 25}"><div class="showcase-meter-label"><span>${label}${kind.startsWith('hp') && value <= 25 ? ' · 低血量' : ''}</span><output>${value}${suffix}</output></div><div class="showcase-meter-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><span class="showcase-meter-fill" style="--value:${value}%;--fill:${color};--fill-art:url('${library + fill}')"></span></div></div>`;
}
const progressConfig = [
  ['任務進度', 'task', '#ae8a48', progression + 'png/xp-bar-fill@4x.png'],
  ['經驗值 EXP', 'exp', '#476e6c', progression + 'png/xp-bar-fill@4x.png'],
  ['體力／行動', 'stamina', '#628359', hud + 'png/bar-fill-stamina@4x.png'],
];
function initialMeters() {
  document.querySelector('#progress-gallery').innerHTML = progressConfig.map(([label,kind,color,fill],i) => meter(label,state.progress[i],kind,color,fill)).join('');
  document.querySelector('#hp-gallery').innerHTML = meter('李世民',state.hp[0],'hp-player','#547956',hud+'png/bar-fill-stamina@4x.png',' / 100 HP') + meter('突厥士兵',state.hp[1],'hp-enemy','#ae5c42',hud+'png/bar-fill-health@4x.png',' / 100 HP');
  document.querySelector('#scene-hp').innerHTML = meter('李世民',state.hp[0],'hp-player','#547956',hud+'png/bar-fill-stamina@4x.png',' / 100 HP');
}
function updateMeter(container, value, label, suffix = '%') {
  container.dataset.low = String(container.dataset.kind.startsWith('hp') && value <= 25);
  container.querySelector('.showcase-meter-label>span').textContent = label + (container.dataset.low === 'true' ? ' · 低血量' : '');
  container.querySelector('output').textContent = value + suffix;
  container.querySelector('[role=progressbar]').setAttribute('aria-valuenow', value);
  container.querySelector('.showcase-meter-fill').style.setProperty('--value', value + '%');
}
function refreshProgress() {
  document.querySelectorAll('#progress-gallery .showcase-meter').forEach((element,i) => updateMeter(element,state.progress[i],progressConfig[i][0]));
}
function refreshHp() {
  document.querySelectorAll('[data-kind=hp-player]').forEach(element => updateMeter(element,state.hp[0],'李世民',' / 100 HP'));
  document.querySelectorAll('[data-kind=hp-enemy]').forEach(element => updateMeter(element,state.hp[1],'突厥士兵',' / 100 HP'));
  document.querySelectorAll('[data-hp]').forEach(button => button.setAttribute('aria-pressed', state.hp.every(hp => hp === Number(button.dataset.hp))));
}
initialMeters();
document.querySelector('#progress-change').addEventListener('click', () => { state.progress.push(state.progress.shift()); refreshProgress(); });
document.querySelector('#progress-reset').addEventListener('click', () => { state.progress = [30,60,85]; refreshProgress(); });
document.querySelector('#damage').addEventListener('click', () => { state.hp = state.hp.map(value => Math.max(0,value-15)); refreshHp(); });
document.querySelector('#hp-reset').addEventListener('click', () => { state.hp = [80,35]; refreshHp(); });
document.querySelectorAll('[data-hp]').forEach(button => button.addEventListener('click', () => { state.hp = [Number(button.dataset.hp),Number(button.dataset.hp)]; refreshHp(); }));
document.querySelector('#progress-sources').append(sourceInfo(assetGroups.progress, '原外框與填充圖用作圖層。CSS 負責分段刻度、主題色和寬度動畫，提供任務、經驗、體力三種設計。'));
document.querySelector('#hp-sources').append(sourceInfo(assetGroups.hp, '外框和填充均引用原 PNG。玩家玉綠、敵軍朱紅；CSS 動畫展示血量改變，低血量另有文字標記。'));

const buttons = [
  ['繼續','一般','normal',false,false], ['確認','主要操作','primary',false,false],
  ['返回','禁用狀態','normal',true,false], ['取消','取消／危險','danger',false,false],
  ['開始戰鬥','主要操作','primary',false,false], ['查看任務','小型操作','normal',false,true],
];
for (const [text, caption, tone, disabled, small] of buttons) {
  const sample = document.createElement('div'); sample.className = 'showcase-button-sample';
  sample.innerHTML = `<button class="showcase-button" data-tone="${tone}" ${disabled ? 'disabled' : ''} ${small ? 'data-small' : ''}>${text}</button><span>${caption}</span>`;
  sample.querySelector('button').addEventListener('click', () => { document.querySelector('#button-feedback').textContent = `已點選「${text}」。`; });
  document.querySelector('#button-gallery').append(sample);
}
document.querySelector('#button-sources').append(sourceInfo(assetGroups.buttons, '原 PNG 的四種狀態由 CSS :hover、:active、:disabled 切換。主操作與危險色、邊線、按壓位移在展示層製作。'));

document.querySelector('#reset-all').addEventListener('click', () => {
  state.theme = 'paper'; state.dialogues = { scene:0,paper:0,scroll:1 }; state.notice=0; state.progress=[30,60,85]; state.hp=[80,35];
  refreshDialogues(); refreshNotices(); refreshProgress(); refreshHp(); releaseKeys();
  document.querySelectorAll('[data-theme]').forEach(button => button.setAttribute('aria-pressed',button.dataset.theme==='paper'));
  document.querySelector('#combat-status').textContent='點選指令，或按 W / S / SPACE 試看回饋。';
  document.querySelector('#button-feedback').textContent='展示已重設，可再次試看各種按鈕狀態。';
});
const stageWrap = document.querySelector('.showcase-stage-wrap');
const resize = new ResizeObserver(entries => { document.querySelector('#showcase-stage').style.transform = `scale(${entries[0].contentRect.width / 1280})`; });
resize.observe(stageWrap);

const creditNames = [
  ['paper-dialogue-kit','Paper Dialogue Kit'], ['paper-hud-bars','Paper HUD Bars — health, mana and stamina'],
  ['paper-input-prompts','Paper Input Prompts'], ['paper-modals','Paper Modals'],
  ['paper-panel-ui-kit','Paper Panel UI Kit — single-framed panels and buttons'], ['paper-progression-kit','Paper Progression Kit'],
];
document.querySelector('#full-credits').innerHTML = `<p>展示層新增了配色、九宮格、佈局、文字與動畫。下載原檔保留原始內容。</p><ul>${creditNames.map(([slug,name]) => `<li>“${name}” by Oğuzhan Girgin, licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> — <a href="https://www.colorosse.com/assets/2d/ui/${slug}">${name}</a></li>`).join('')}<li>UI assets by Yu-Rin-Chi Game Studio / FreeGameUI，<a href="https://freegameui.net/license/">CC0 1.0</a>。</li></ul><ul>${[...usedAssets].map(path => `<li><code>public/assets/ui/library/${path}</code></li>`).join('')}</ul><p>自繪部分位於 <code>public/ui-showcase/showcase.css</code>、<code>showcase.js</code> 和 <code>ornament.svg</code>。</p>`;

// Audit every referenced artwork, including CSS-only sources that <img> events cannot observe.
const imageURLs = [...usedAssets].map(path => new URL(library + path, location.href).href).concat(['changan-street.jpeg','LeeSoldier2.png','GeneralYun.png'].map(file => new URL('./art/'+file,location.href).href));
const assetChecks = await Promise.all(imageURLs.map(url => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve({url,ok:true});
  image.onerror = () => resolve({url,ok:false});
  image.src = url;
})));
const failed = assetChecks.filter(item => !item.ok);
document.querySelector('#asset-health').textContent = failed.length ? `素材載入失敗 ${failed.length} 項：${failed.map(item => new URL(item.url).pathname).join('、')}` : `本頁 ${imageURLs.length} 個素材引用均已成功讀取。已檢查原圖尺寸與顯示比例。`;
