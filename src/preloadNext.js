// Only unambiguous, data-independent image/spritesheet preloads. Maps with a
// cross-dissolve use prepareTransition instead, since both scenes must be ready.
const nextScenes = {
  Level1: 'YanmenMap',
  YanmenMap: 'YanmenWall',
  YanmenWall: 'CampOutIntro',
  CampOutIntro: 'CampInScene',
  CampInScene: 'AdviceScene',
  NightCampCutscene: 'Battle1',
  JinyangGathering: 'JinyangRoomScene',
  JinyangRoomScene: 'JinyangNextScene',
  JinyangNextScene: 'JinyangPrisonTalk',
  JinyangPrisonReflection: 'LiyuanResidence',
  LiyuanResidence: 'JinyangCityConversation',
  JinyangCityConversation: 'JinyangUprising',
  Level3: 'HuoyiFormation',
  HuoyiFormation: 'HuoyiCouncil',
  HuoyiChallenge: 'HuoyiSortie',
  HuoyiSortie: 'HuoyiBattle',
  HedongCouncil: 'JingyangMarch',
  JingyangMarch: 'JingyangCouncil',
  JingyangCouncil: 'ChanganAssault',
  ChanganAssault: 'ImperialEdict',
  ImperialEdict: 'JiangduCoup',
  JiangduCoup: 'TangCoronation',
};

export function warmNext(scene, key = nextScenes[scene.scene.key]) {
  if (!key || navigator.connection?.saveData) return;
  if (scene.scene.key === 'HuoyiChallenge' && scene.deployment === 3) return;
  const next = scene.scene.get(key);
  const queue = new Map();
  const collect = (name, url, frames) => {
    if (!scene.textures.exists(name)) queue.set(name, { url, frames });
  };
  // Reuse the same declarations without starting the scene, running its init,
  // or uploading a second copy to the GPU. The browser shares identical image
  // requests with Phaser even if the player advances during the download.
  next.preload.call({ textures: scene.textures, load: { image: collect, spritesheet: collect } });
  if (!queue.size) return;
  next.load.imageLoadType = 'HTMLImageElement';
  next.load.crossOrigin = 'anonymous';
  let stopped = false;
  scene.events.once('shutdown', () => { stopped = true; });
  const pending = queue.entries();
  async function fetchNext() {
    while (!stopped && scene.sys.isActive()) {
      const item = pending.next();
      if (item.done) break;
      const [name, { url, frames }] = item.value;
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.fetchPriority = 'low';
      image.src = url;
      try {
        await image.decode();
      } catch {
        // A speculative failure is nonfatal. The real loader retries on entry.
        continue;
      }
      if (stopped || !scene.sys.isActive() || next.load.isLoading()) return;
      if (scene.textures.exists(name)) continue;
      if (frames) scene.textures.addSpriteSheet(name, image, frames);
      else scene.textures.addImage(name, image);
    }
  }
  for (let i = 0; i < 3; i++) fetchNext();
}
