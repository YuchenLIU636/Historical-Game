import Phaser from 'phaser';

// Only story scenes own a save. Navigation runs alongside them and advice
// needs its sleeping CampInScene underneath it to return to the tent.
const excluded = new Set(['TitleMenu', 'GameMenu', 'YanmenNavigation', 'HuoyiNavigation', 'AdviceScene']);
const version = 1;
const preview = import.meta.env.DEV && new URLSearchParams(location.search).get('dev') === '1';
const slot = preview ? 'tiance.preview.progress' : 'tiance.progress';
const backup = slot + '.previous';
const controlsKey = slot + '.controlsSeen';
let controlsSeen = false;
const visits = new WeakMap();
let owner;
let warned = false;
let newerVersion = false;

// Reading the controls unlocks Start without creating a game save.
export function hasSeenControls() {
  if (controlsSeen) return true;
  try { return localStorage.getItem(controlsKey) === '1'; }
  catch { return false; }
}

export function markControlsSeen() {
  controlsSeen = true;
  try { localStorage.setItem(controlsKey, '1'); }
  catch { /* Still allow play in this tab when storage is blocked. */ }
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function decode(game, raw) {
  if (!raw) return null;
  let save;
  try { save = JSON.parse(raw); } catch { return null; }
  if (save?.version > version) newerVersion = true;
  if (save?.version !== version || typeof save.scene !== 'string' || excluded.has(save.scene)
    || !Object.hasOwn(game.scene.keys, save.scene) || !record(save.point) || !record(save.data)) return null;
  const { deployment, positions, outcome } = save.data;
  if (save.scene === 'ResultsScene' && !['unrest', 'dodge', 'sortie', 'survived'].includes(outcome)) return null;
  if (deployment !== undefined && ![1, 2, 3].includes(deployment)) return null;
  if (positions !== undefined) {
    if (!record(positions)) return null;
    const ids = ['lure', 'eastUpper', 'eastLower', 'south'].map(key => positions[key]);
    if (!['yuan', 'lee', 'jiancheng', 'chaishao'].every(id => ids.includes(id))) return null;
  }
  return save;
}

function warn(scene, text) {
  if (warned) return;
  warned = true;
  const message = scene.add.text(640, 42, text, {
    fontSize: '22px', fontFamily: 'serif', color: '#ffedcd', backgroundColor: '#452418',
    padding: { x: 18, y: 8 }, resolution: 2,
  }).setOrigin(0.5).setDepth(10000).setScrollFactor(0);
  scene.time.delayedCall(4200, () => message.destroy());
}

export function readProgress(scene) {
  try {
    const raw = localStorage.getItem(slot);
    const saved = decode(scene.game, raw);
    if (newerVersion) {
      warn(scene, '存檔來自較新版本，請更新遊戲後再讀取。');
      return null;
    }
    if (saved || !raw) return saved;
    const fallback = decode(scene.game, localStorage.getItem(backup));
    warn(scene, fallback ? '存檔損毀，將從上一次備份繼續。' : '無法讀取存檔，請重新開始遊戲。');
    return fallback;
  } catch {
    warn(scene, '瀏覽器無法使用本機儲存，進度將無法保存。');
    return null;
  }
}

// Pass only the original scene arguments through Phaser. In particular,
// a deployment can be passed on to several later scenes, but a page cannot.
export function continueGame(menu, save) {
  const scene = menu.game.scene.getScene(save.scene);
  visits.set(scene, { initial: save.point, point: save.point });
  menu.scene.start(save.scene, save.data);
}

export function resumePoint(scene) {
  return visits.get(scene)?.initial ?? {};
}

function sceneData(scene) {
  const key = scene.scene.key;
  if (key === 'ResultsScene') return { outcome: scene.outcome };
  if (!key.startsWith('Huoyi') || key === 'HuoyiMap') return {};
  const data = scene.sys.settings.data;
  return {
    deployment: data?.deployment ?? scene.deployment ?? undefined,
    positions: data?.positions ?? scene.positions,
  };
}

function persist(scene, visit) {
  if (scene !== owner || newerVersion) return;
  try {
    const next = JSON.stringify({ version, scene: scene.scene.key, data: visit.data, point: visit.point });
    if (next === visit.last) return;
    const previous = localStorage.getItem(slot);
    if (previous !== next) {
      const valid = decode(scene.game, previous);
      if (newerVersion) return;
      if (valid) localStorage.setItem(backup, previous);
      localStorage.setItem(slot, next);
    }
    visit.last = next;
  } catch {
    warn(scene, '無法儲存進度，請檢查瀏覽器的網站儲存設定。');
  }
}

export function checkpoint(scene, point) {
  const visit = visits.get(scene) ?? {};
  visit.point = point;
  visits.set(scene, visit);
  if (visit.data) persist(scene, visit);
}

export function installProgress(game) {
  for (const scene of game.scene.scenes) {
    if (excluded.has(scene.sys.settings.key)) continue;
    const created = () => {
      if (scene.scene.key === 'HuoyiOutcome' && scene.deployment === 3) return;
      const visit = visits.get(scene) ?? {};
      visit.data = sceneData(scene);
      visit.point ??= {};
      visits.set(scene, visit);
      owner = scene;
      persist(scene, visit);
    };
    // The first scene can already be running at postBoot on a direct preview.
    scene.sys.events.on('create', created);
    if (scene.sys.settings.status === Phaser.Scenes.RUNNING) created();
    scene.sys.events.on('shutdown', () => {
      visits.delete(scene);
      if (owner === scene) owner = null;
    });
  }
}

// Remember which page belongs to this particular conversation in a multi-part scene.
export function dialogueProgress(scene, length) {
  const visit = visits.get(scene);
  const base = visit?.point ?? {};
  const initial = resumePoint(scene);
  const page = initial.step === base.step ? initial.dialogue : undefined;
  const resuming = Number.isInteger(page) && page >= 0 && page < length;
  return {
    resuming, index: resuming ? page : 0,
    show: dialogue => checkpoint(scene, { ...base, dialogue }),
  };
}

// Movement is sampled at most four times a second. Flush the final coordinates
// immediately when a tab is hidden, even if Phaser has paused its game clock.
export function trackPosition(scene, readPoint) {
  function flush() {
    if (scene !== owner || !(scene.sys.isActive() || scene.sys.isPaused())) return;
    const point = readPoint();
    if (point) checkpoint(scene, point);
  }
  const timer = scene.time.addEvent({ delay: 250, loop: true, callback: flush });
  const keyboard = scene.input.keyboard;
  keyboard?.on('keyup', flush);
  // Opening the menu can interrupt a step between two movement samples.
  scene.events.on('pause', flush);
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', flush);
  scene.events.once('shutdown', () => {
    timer.remove();
    keyboard?.off('keyup', flush);
    scene.events.off('pause', flush);
    window.removeEventListener('pagehide', flush);
    document.removeEventListener('visibilitychange', flush);
  });
}
