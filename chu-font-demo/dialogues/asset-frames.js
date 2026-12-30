const silk = new URL('./art/gold-lozenge-silk.webp', import.meta.url).href;
const paperBubble = '/assets/ui/library/colorosse-paper/paper-dialogue-kit/bark-bubble.svg';

function plainPaper(prefix, tip) {
  // Use the source bubble's paper surface while anchoring its pointer to this speaker.
  const silhouette = `M47 6 H453 Q491 6 491 32 V83 Q491 109 453 109 H${tip + 12}
    L${tip} 139 Q${tip - 2} 120 ${tip - 13} 109 H47 Q9 109 9 83 V32 Q9 6 47 6 Z`;
  return `<defs><g id="${prefix}-reeds">
    <path d="M17 92 Q25 80 36 73 M24 82 Q26 71 32 64" fill="none" stroke="#697060" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M22 86 Q12 82 12 76 Q19 77 22 86 Z M25 81 Q29 77 36 78 Q33 83 25 81 Z M28 74 Q23 67 25 62 Q29 65 28 74 Z M32 76 Q37 70 43 70 Q40 74 32 76 Z" fill="#7d8270"/>
  </g></defs>
  <path d="${silhouette}" fill="#e8e2d3" stroke="#585749" stroke-width="2.6" stroke-linejoin="round"/>
  <svg x="9" y="6" width="482" height="103" viewBox="0 0 180 60" preserveAspectRatio="none" overflow="hidden">
    <image href="${paperBubble}" width="180" height="76"/>
  </svg>
  <use href="#${prefix}-reeds"/>
  <use href="#${prefix}-reeds" transform="translate(499 114) rotate(180)" opacity=".65"/>`;
}

function wovenSilk(prefix, tip) {
  const body = 'M19 5 H481 L494 18 V96 L480 110 H19 L6 97 V18 Z';
  const panel = 'M38 17 H462 Q462 26 476 28 V87 Q462 90 462 99 H38 Q38 90 24 87 V28 Q38 26 38 17 Z';

  return `<defs>
    <image id="${prefix}-weave" href="${silk}" width="135" height="60" preserveAspectRatio="none"/>
    <pattern id="${prefix}-damask" patternUnits="userSpaceOnUse" width="270" height="120">
      <use href="#${prefix}-weave"/>
      <use href="#${prefix}-weave" transform="translate(270 0) scale(-1 1)"/>
      <use href="#${prefix}-weave" transform="translate(0 120) scale(1 -1)"/>
      <use href="#${prefix}-weave" transform="translate(270 120) scale(-1 -1)"/>
    </pattern>
    <linearGradient id="${prefix}-ivory" x2="0" y2="1">
      <stop stop-color="#fff7dd"/><stop offset=".55" stop-color="#f9edce"/><stop offset="1" stop-color="#efdbb1"/>
    </linearGradient>
  </defs>
  <path d="M${tip - 14} 106 Q${tip - 9} 123 ${tip} 139 Q${tip + 8} 121 ${tip + 15} 106 Z" fill="#dfbc83" stroke="#654526" stroke-width="2"/>
  <path d="${body}" fill="#c99758" stroke="#614426" stroke-width="3" stroke-linejoin="round"/>
  <path d="${body}" fill="url(#${prefix}-damask)" stroke="#c5a571" stroke-width="1"/>
  <path d="M22 9 H478 L489 20 V94 L478 106 H22 L11 95 V20 Z" fill="none" stroke="#755532" stroke-width="1.25" stroke-dasharray="2 3" stroke-linejoin="round"/>
  <path d="${panel}" fill="url(#${prefix}-ivory)" stroke="#89683d" stroke-width="1.7"/>
  <path d="M41 20 H459 M41 96 H459" fill="none" stroke="#fdf8da" stroke-width="1"/>
  <g fill="#e3c586" stroke="#6f542f" stroke-width="1.1">
    <path d="M14 49 L19 57 L14 65 L9 57 Z"/>
    <path d="M486 49 L491 57 L486 65 L481 57 Z"/>
  </g>`;
}

export const assetDesigns = [
  {
    id: 'silk', name: '菱花織錦', ink: '#3b2e24', surface: wovenSilk,
    source: 'https://www.clevelandart.org/art/1954.70.kk',
    sourceAsset: 'chu-font-demo/dialogues/art/gold-lozenge-silk.webp',
  },
  {
    id: 'whisper', name: '素紙輕語', ink: '#31372f', surface: plainPaper,
    source: 'https://www.colorosse.com/assets/2d/ui/paper-dialogue-kit',
    sourceAsset: 'public/assets/ui/library/colorosse-paper/paper-dialogue-kit/bark-bubble.svg',
  },
];
