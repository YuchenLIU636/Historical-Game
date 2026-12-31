const screen = document.getElementById('loading');
const track = screen.querySelector('.track');
const fill = screen.querySelector('.fill');
const output = screen.querySelector('output');
const overlays = new Set(['GameMenu', 'HuoyiNavigation', 'YanmenNavigation']);
const prepared = new WeakMap();
let percent = 0;
let current;
let showTimer;
let watchdog = screen.bootTimeout;

export function fail(reason) {
  console.error('遊戲載入失敗', reason);
  clearTimeout(watchdog);
  clearTimeout(showTimer);
  screen.classList.add('failed');
  screen.removeAttribute('aria-hidden');
}

export function progress(value) {
  if (screen.classList.contains('failed')) return;
  clearTimeout(watchdog);
  // An inactivity timeout, never a minimum loading time.
  watchdog = setTimeout(() => {
    // Phaser suspends rendering in background tabs.
    if (document.hidden) progress(percent);
    else fail('連線逾時');
  }, 45000);
  percent = Math.max(percent, Math.round(value));
  fill.style.width = percent + '%';
  output.value = percent ? percent + '%' : '';
  if (percent) track.setAttribute('aria-valuenow', percent);
  else track.removeAttribute('aria-valuenow');
}

function begin(scene, first) {
  current = scene;
  clearTimeout(showTimer);
  if (!first) {
    percent = 0;
    // Cached scenes typically render on this frame. Never flash the screen for them.
    showTimer = setTimeout(() => screen.removeAttribute('aria-hidden'), 120);
  }
  progress(percent);
}

function finish(scene) {
  if (current !== scene || screen.classList.contains('failed')) return;
  current = null;
  progress(100);
  clearTimeout(watchdog);
  clearTimeout(showTimer);
  screen.setAttribute('aria-hidden', 'true');
}

// XHR progress covers transfers. Only filecomplete includes decoding and
// registration in the texture manager. Reserve the last step for the first draw.
function trackFiles(loader, base) {
  const fractions = new Map();
  const update = (key, fraction) => {
    fractions.set(key, fraction);
    const sum = [...fractions.values()].reduce((total, n) => total + n, 0);
    progress(base + (96 - base) * sum / loader.totalToLoad);
  };
  const partial = (file, fraction) => update(file.key, fraction * 0.9);
  let decoded = 0;
  const complete = key => { decoded++; update(key, 1); };
  const error = file => fail(file.url);
  loader.on('fileprogress', partial);
  loader.on('filecomplete', complete);
  loader.on('loaderror', error);
  loader.once('postprocess', () => {
    loader.off('fileprogress', partial);
    loader.off('filecomplete', complete);
    loader.off('loaderror', error);
    // Bad image data can arrive with HTTP 200, without a loaderror event.
    if (decoded !== loader.totalToLoad) {
      if (!loader.totalFailed) fail('圖片解碼失敗');
      // Do not enter or checkpoint a scene with missing textures.
      loader.scene.game.scene.stop(loader.scene);
    }
  });
}

// Dissolves need BOTH cameras ready from frame one. Use the visible scene's
// loader during the preceding animation, only showing a wait if the user
// reaches the transition faster than the network.
export function prepareTransition(scene, enqueue) {
  const loader = scene.load;
  enqueue(scene);
  if (!loader.list.size) return;
  const state = { decoded: 0, waiting: false };
  prepared.set(scene, state);
  const complete = () => {
    state.decoded++;
    if (state.waiting) progress(96 * state.decoded / loader.totalToLoad);
  };
  loader.on('filecomplete', complete);
  loader.once('postprocess', () => loader.off('filecomplete', complete));
  scene.events.once('shutdown', () => prepared.delete(scene));
  loader.start();
}

export function whenPrepared(scene, enter) {
  const state = prepared.get(scene);
  if (!state) return enter();
  const loader = scene.load;
  const proceed = () => {
    if (state.decoded !== loader.totalToLoad) return fail('場景圖片載入失敗');
    if (state.waiting) finish(scene);
    enter();
  };
  if (!loader.isLoading()) return proceed();
  if (state.waiting) return;
  state.waiting = true;
  begin(scene, false);
  progress(96 * state.decoded / loader.totalToLoad);
  loader.once('complete', proceed);
}

export function watchScenes(game, onFirstRender) {
  for (const scene of game.scene.scenes) {
    if (overlays.has(scene.scene.key)) continue;
    const { events, load } = scene;
    const rendered = () => {
      finish(scene);
      onFirstRender(scene);
    };
    const created = () => events.once('render', rendered);
    const watch = first => {
      begin(scene, first);
      // The initial scene has already started its loader at postBoot.
      if (scene.sys.isActive()) created();
      else if (load.isLoading()) trackFiles(load, percent);
      else load.once('start', () => trackFiles(load, percent));
    };
    // Phaser clears loader listeners on shutdown. Reattach on each visit.
    events.on('ready', () => watch(false));
    events.on('create', created);
    events.on('shutdown', () => {
      events.off('render', rendered);
      if (current === scene) finish(scene);
    });
    if (scene === game.scene.scenes[0]) watch(true);
  }
}
