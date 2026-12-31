import { titleAssets } from './ui/titleAssets.js';
import { SOURCE_KEY } from './ui/parchment.js';
import { loadGameFont } from './ui/gameFont.js';
import { fail, progress } from './loading.js';

// Fetch and decode the menu while the much larger engine module is in flight.
// Keep the same Image for Phaser so that it never has to fetch it again.
function loadImage(url, report) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('GET', url);
    request.responseType = 'blob';
    request.onprogress = event => {
      if (event.lengthComputable && event.total) report(event.loaded / event.total * 0.95);
    };
    request.onerror = () => reject(new Error(url));
    request.onload = async () => {
      if (request.status !== 200) return reject(new Error(`${request.status} ${url}`));
      const image = new Image();
      image.src = URL.createObjectURL(request.response);
      try {
        await image.decode();
        resolve(image);
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(image.src);
      }
    };
    request.send();
  });
}

async function boot() {
  const params = new URLSearchParams(location.search);
  const preview = import.meta.env.DEV && params.get('dev') === '1' && params.get('section');
  const direct = params.has('chapter') || (preview && preview !== 'title_menu');
  // The HUD and navigation overlays also need the paper on direct entry.
  // Register it once before those independent Phaser loaders can race.
  const assets = Object.entries(titleAssets).filter(([key]) => !direct || key === SOURCE_KEY);
  // Count completed jobs plus in-flight image fractions. Direct previews spend
  // most of their loading time in the first scene's own Phaser loader.
  const jobs = new Map();
  const report = (key, value = 1) => {
    jobs.set(key, value);
    const completed = [...jobs.values()].reduce((sum, n) => sum + n, 0);
    progress((direct ? 25 : 94) * completed / (assets.length + 3));
  };
  const menuFont = new URL('../assets/title/TianceKai.woff', import.meta.url).href;
  const [game, , , ...images] = await Promise.all([
    import('./main.js').then(module => { report('engine'); return module; }),
    loadGameFont().catch(() => console.warn('無法載入褚體，已使用系統字型。')).then(() => report('ink')),
    new FontFace('TianceKai', `url("${menuFont}")`).load().then(face => document.fonts.add(face))
      .catch(() => console.warn('無法載入選單楷體，已使用系統字型。')).then(() => report('menu')),
    ...assets.map(async ([key, url]) => {
      const image = await loadImage(url, fraction => report(key, fraction));
      report(key);
      return [key, image];
    }),
  ]);
  game.startGame(images);
}

boot().catch(fail);
