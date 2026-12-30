// Frame artwork for the static specimen. All coordinates use the same viewBox
// as frames.js. The caller supplies a unique prefix for paint and mask IDs.

function scroll(id, tip) {
  const roller = `
    <rect x="14" y="2" width="13" height="109" rx="4" fill="url(#${id}-wood)" stroke="#513b2d" stroke-width="1.6"/>
    <rect x="10" y="12" width="21" height="86" rx="6" fill="url(#${id}-roll)" stroke="#817057" stroke-width="1.5"/>
    <path d="M15 18V90m3-72v68" fill="none" stroke="#fef4da" stroke-opacity=".7"/>
    <path d="M13 9h15m-15 92h15" stroke="#9e8051" stroke-width="2.8"/>`;
  return `<defs>
    <linearGradient id="${id}-silk" x2="0" y2="1"><stop stop-color="#d4c6a5"/>
      <stop offset=".13" stop-color="#eee7d1"/><stop offset=".48" stop-color="#f8f3e4"/>
      <stop offset=".83" stop-color="#f1ead4"/><stop offset="1" stop-color="#d5c6a5"/></linearGradient>
    <linearGradient id="${id}-wood"><stop stop-color="#493326"/><stop offset=".34" stop-color="#966341"/>
      <stop offset=".58" stop-color="#b4865d"/><stop offset="1" stop-color="#553829"/></linearGradient>
    <linearGradient id="${id}-roll"><stop stop-color="#bcae8c"/><stop offset=".28" stop-color="#f4e8c8"/>
      <stop offset=".57" stop-color="#fdf4d9"/><stop offset=".86" stop-color="#cabc9d"/><stop offset="1" stop-color="#a29277"/></linearGradient>
  </defs>
  <path d="M${tip-16} 97L${tip} 139L${tip+17} 97Z" fill="#e3d8bb" stroke="#706047" stroke-width="2" stroke-linejoin="round"/>
  <path d="M21 12Q107 8 171 12T306 12Q387 7 480 13V101Q395 95 316 101T165 101Q91 96 21 102Z"
    fill="url(#${id}-silk)" stroke="#74644a" stroke-width="2.2"/>
  <path d="M29 19Q105 15 173 19T305 19Q388 15 471 20M29 94Q103 90 169 94T314 94Q398 89 471 94"
    fill="none" stroke="#b09a70" stroke-width="1.2"/>
  <path d="M29 15Q103 11 172 15T306 15Q389 11 471 16M29 97Q102 93 169 97T314 97Q398 92 471 97"
    fill="none" stroke="#927b5a" stroke-width=".7" stroke-opacity=".7"/>
  <path d="M31 15q12 9 8 36t1 44h-10z M469 16q-11 19-8 42t-1 36h12z" fill="#978765" opacity=".22"/>
  ${roller}<g transform="translate(500) scale(-1 1)">${roller}</g>
  <g fill="none" stroke-linecap="round">
    <path d="M11 87q10 4 19 2q9 1 9 9q0 4-4 3q-4-2-5-10q-1 9 2 16l6 10" stroke="#985247" stroke-width="2.4"/>
    <path d="M12 86q10 3 16 2" stroke="#d59a82" stroke-width="1.1"/>
  </g><path d="M36 114q5 0 7 12l-2-1-1 2-2-2-1 1q-3-9-1-12Z" fill="#ab6554" stroke="#7f4b3c" stroke-width=".8"/>`;
}

// Fork and fold outlines adapted from the CC0 Ribbon Forked End Burgundy Gold
// by Yu-Rin-Chi Game Studio. Source asset and link are recorded on the design.
function banner(id, tip) {
  const fork = `<g transform="translate(0 -91) scale(1.22 1.2)">
    <path d="M6 114H70V166H6L24 140Z" fill="#293b4b" stroke="#202c35" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M48 152H70V166Z" fill="#182732"/>
    <path d="M14 118h29m-29 43h31" fill="none" stroke="#809497" stroke-width="1.2"/>
    </g>`;
  const wovenEdge = `<path d="M46 20v71m4-69v66" stroke="#e1d2ab" stroke-opacity=".58"/>
    <path d="M54 25l9 6-9 6m0 7l9 6-9 6m0 7l9 6-9 6" fill="none" stroke="#94aba7"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<defs>
    <linearGradient id="${id}-dye" x1="0" y1="0" x2="0.12" y2="1"><stop stop-color="#526d7c"/>
      <stop offset=".38" stop-color="#415d70"/><stop offset="1" stop-color="#304955"/></linearGradient>
    <pattern id="${id}-weave" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 1h4m-2 3h4" stroke="#d4e2d8" stroke-width=".48"/>
      <path d="M1 0v3m3 1v2" stroke="#273d47" stroke-width=".55"/></pattern>
  </defs>
  ${fork}<g transform="translate(500) scale(-1 1)">${fork}</g>
  <path d="M${tip-15} 96L${tip} 139L${tip+16} 96Z" fill="#344c59" stroke="#1e303a" stroke-width="2"/>
  <path d="M42 11Q117 6 219 12T458 11L455 98Q366 103 252 97T45 99Z" fill="url(#${id}-dye)" stroke="#23343b" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M45 14Q117 10 220 15T455 14L452 94Q366 99 251 94T48 96Z" fill="url(#${id}-weave)" opacity=".22"/>
  <path d="M47 17Q119 12 221 18T454 17M49 92Q122 86 249 92T452 91"
    fill="none" stroke="#dfcea7" stroke-width="1.7" stroke-dasharray="4.8 3.4" stroke-linecap="round"/>
  ${wovenEdge}<g transform="translate(500) scale(-1 1)">${wovenEdge}</g>`;
}

function rubbing(id, tip) {
  const grit = `<path d="m2 3 6-1m13 2 2-1m12 2 10-2m11 2 4-1m9-2 3 1m9 2 12-1"
    stroke="#e8e2cf" stroke-width="1.6" stroke-linecap="round"/>
    <path d="m0 6 3-1m12 3 4-1m9-2h2m16 1 2-2m16 3h1m8-1 3-1" stroke="#adaea1" stroke-width="1.1"/>`;
  return `<defs>
    <linearGradient id="${id}-soot" x2=".23" y2="1"><stop stop-color="#4b4e4b"/>
      <stop offset=".48" stop-color="#343836"/><stop offset="1" stop-color="#41443e"/></linearGradient>
    <pattern id="${id}-rubs" width="94" height="10" patternUnits="userSpaceOnUse">${grit}</pattern>
  </defs>
  <path d="M9 16l18-8 26 2 6-3 34 1 28-3 72 2 9-2 73 2 39-2 43 3 26-2 47 3 28-2 22 3 12 10-2 15 3 6-2 34 2 7-3 18-14 8-15-1-10 3L${tip+14} 109L${tip} 139L${tip-16} 110L46 109l-27 1-13-10 2-20-2-19 3-15-1-14z"
    fill="#ede7d5" stroke="#444741" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M15 19l16-6 59 1 22-3 84 1 68-1 54 2 63-2 50 3 35-1 18 8 1 13-2 43 2 16-9 9L${tip+11} 103L${tip} 131L${tip-11} 103L48 101l-25 2-10-8 2-20-2-14 2-19z"
    fill="url(#${id}-soot)"/>
  <path d="M31 16Q147 8 231 13T472 16L480 23Q378 17 270 19T21 25Z
    M18 89Q127 95 216 92T482 91L473 101Q383 99 275 100T24 98Z" fill="url(#${id}-rubs)" opacity=".87"/>
  <g fill="none" stroke="#c7c7b7" stroke-width="1.4" stroke-linecap="round">
    <path d="m19 32 3 13-3 8 2 14m5-32 2 3m-6 36 2 5m454-47-2 7 1 6m2 19-2 4 1 14" opacity=".8"/>
    <path d="m37 95 20 2 8-1m371-78 12 1 9-1m-150 80 7-1m-158-84 11-1" opacity=".55"/>
  </g>`;
}

function jade(id, tip) {
  const tablet = 'M20 17Q31 9 65 9Q120 14 183 10Q249 4 315 10Q382 15 434 9Q468 8 480 19Q491 32 490 56Q492 84 477 96Q466 105 439 104Q369 98 311 104Q251 111 188 104Q115 99 64 104Q34 106 21 96Q9 83 10 56Q8 31 20 17Z';
  const eye = `<circle cx="31" cy="55" r="9.6" fill="none" stroke="#688e7f" stroke-width="1.5"/>
    <circle cx="31" cy="55" r="7.9" fill="none" stroke="#eaf3d9" stroke-width="1.6"/>
    <path d="M4 40q19-8 29 9q5 12-6 10q-7-3-11-10q-3-3-10-2"
      fill="none" stroke="#71372d" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M4 39q19-7 27 9q4 7 0 9" fill="none" stroke="#bd7860" stroke-width="1.7" stroke-linecap="round"/>`;
  return `<defs>
    <linearGradient id="${id}-stone" x2=".32" y2="1"><stop stop-color="#b4cbb8"/>
      <stop offset=".22" stop-color="#dbe7ce"/><stop offset=".48" stop-color="#edf1db"/>
      <stop offset=".79" stop-color="#d4e4ce"/><stop offset="1" stop-color="#b7d0bc"/></linearGradient>
    <mask id="${id}-holes"><rect x="0" y="0" width="500" height="116" fill="white"/>
      <circle cx="31" cy="55" r="7.1"/><circle cx="469" cy="55" r="7.1"/></mask>
  </defs>
  <path d="M${tip-16} 94Q${tip-9} 121 ${tip} 139Q${tip+13} 116 ${tip+17} 95"
    fill="#bbd0ba" stroke="#608576" stroke-width="1.8"/>
  <g mask="url(#${id}-holes)">
    <path d="${tablet}" transform="translate(0 3)" fill="#8fad9e" stroke="#4d7164" stroke-width="2.8"/>
    <path d="${tablet}" fill="url(#${id}-stone)" stroke="#648879" stroke-width="1.5"/>
    <path d="M21 29q7-15 33-16q36-1 63 3m14 0q26 0 50-3m172 2q35 2 67-1q40-4 54 7"
      fill="none" stroke="#f6f8e4" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M44 98q26-12 51-5t53 6m223-81q14 4 36 1t34-3m-15 81q18 4 35-2"
      fill="none" stroke="#84a797" stroke-opacity=".43" stroke-width="1.6"/>
  </g>${eye}<g transform="translate(500) scale(-1 1)">${eye}</g>`;
}

export const extraDesigns = [
  { id: 'scroll', name: '絹本手卷', ink: '#3e3225', surface: scroll },
  { id: 'banner', name: '靛染旌帶', ink: '#fff2d7', surface: banner,
    source: 'https://freegameui.net/assets/decorations/deco_ribbon_forked-end_burgundy-gold_01/',
    sourceAsset: 'public/assets/ui/library/freegameui/decorations/deco_ribbon_forked-end_burgundy-gold_01.svg' },
  { id: 'rubbing', name: '碑拓墨箋', ink: '#f6f2df', surface: rubbing },
  { id: 'jade', name: '白玉璧牒', ink: '#224239', surface: jade },
];
