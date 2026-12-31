import { SOURCE_KEY, SOURCE_URL } from './parchment.js';

// The tiny boot module and Phaser use the same URLs and texture keys.
export const titleAssets = {
  [SOURCE_KEY]: SOURCE_URL,
  'tiance-dawn': new URL('../../assets/title/TianceDawn.webp', import.meta.url).href,
  'tiance-lee': new URL('../../assets/title/TianceLee.webp', import.meta.url).href,
  'tiance-ink': new URL('../../assets/title/TianceInk.webp', import.meta.url).href,
};
