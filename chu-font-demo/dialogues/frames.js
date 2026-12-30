// Every surface occupies the same 500 × 116 drawing area. The point below
// the lower edge is calculated from the selected speaker's helmet.
export const designs = [
  { id: 'letter', name: '朱印軍箋', ink: '#36291f', surface: letter },
  { id: 'bamboo', name: '青竹編簡', ink: '#263025', surface: bamboo },
  { id: 'lacquer', name: '描金漆牌', ink: '#fff0cb', surface: lacquer },
  { id: 'cloud', name: '黛墨雲頭', ink: '#25343a', surface: cloud },
];

const path = (d, attributes = '') => '<path d="' + d + '" ' + attributes + '/>';
const lines = (d, color, width = 1, extra = '') => path(d, 'fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round" ' + extra);

function letter(id, tip) {
  const edge = 'M10 8 Q85 6 154 8 Q244 9 320 6 Q399 4 466 7 L487 26 L489 98 L481 108 Q404 111 302 108 L' + (tip+12) + ' 110 L'+tip+' 139 L'+(tip-12)+' 110 Q170 108 45 111 L9 105 L7 96 Z';
  return '<defs><linearGradient id="'+id+'-sheet" x2=".13" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fcf0cd"/><stop offset=".5" stop-color="#f5e5bd"/><stop offset="1" stop-color="#eacb92"/></linearGradient><pattern id="'+id+'-fibres" width="69" height="29" patternUnits="userSpaceOnUse">'+lines('M3 5l10 -.6 M37 12l6 -.8 M23 22l7 .3 M50 26l12 -.7','#a47c4e',.7,'opacity=".5"')+'</pattern></defs>'
    +path('M12 15 L464 12 L494 31 L492 105 L480 115 L15 115 L6 106 Z','fill="#97744a" stroke="#503d2c" stroke-width="2"')
    +path(edge,'fill="url(#'+id+'-sheet)" stroke="#6d4d32" stroke-width="2.4" stroke-linejoin="round"')
    +path(edge,'fill="url(#'+id+'-fibres)" opacity=".55"')
    +path('M466 7 Q472 17 468 30 L487 26 Z','fill="#d7b582" stroke="#956d43" stroke-width="1.4"')
    +lines('M26 16l-1 79 M30 16l-1 79','#ad5c46',1.25,'opacity=".68"')
    +lines('M36 101Q116 100 166 102 M314 100q64 -1 112 0','#ba9b70',1.1)
    +'<g transform="translate(459 85) rotate(-7)"><rect x="-10" y="-10" width="21" height="21" rx="2" fill="#a24735"/>'+lines('M-7 -7h14v15H-7z M-4 -3h6 M-1 -5v7 M-4 1h8 M3 -6v5 M-4 6v-2h7v3','#f6dfad',1.3)+'</g>';
}

function bamboo(id, tip) {
  const slats = [];
  for (let i=0; i<16; i++) {
    const x=14 + i*29.5;
    const top = [10,7,9,6,8][i%5], bottom=[103,106,104,108][i%4];
    slats.push(path('M'+x+' '+(top+3)+' Q'+(x+11)+' '+(top-2)+' '+(x+26)+' '+top+' L'+(x+28)+' '+(bottom-2)+' Q'+(x+13)+' '+(bottom+3)+' '+x+' '+bottom+' Z',
      'fill="url(#'+id+'-b'+i%2+')" stroke="#a19670" stroke-width="1.1"'));
    slats.push(lines('M'+(x+3)+' '+(top+8)+'v'+(bottom-top-18),'#feefc3',.7,'opacity=".8"'));
  }
  return '<defs>'+['#e7dfae','#ded5a2'].map((color,i)=>'<linearGradient id="'+id+'-b'+i+'"><stop stop-color="#cabe91"/><stop offset=".17" stop-color="'+color+'"/><stop offset=".75" stop-color="#e5dba9"/><stop offset="1" stop-color="#c4b78a"/></linearGradient>').join('')
    +'<linearGradient id="'+id+'-wash" x2="0" y2="1"><stop stop-color="#e4dab0" stop-opacity="0"/><stop offset=".22" stop-color="#e4dab0" stop-opacity=".62"/><stop offset=".78" stop-color="#e4dab0" stop-opacity=".62"/><stop offset="1" stop-color="#e4dab0" stop-opacity="0"/></linearGradient></defs>'
    +path('M11 14 L489 12 L490 103 L484 110 L12 111 L8 101 Z','fill="#a69870" stroke="#514634" stroke-width="2"')
    +path('M'+(tip-15)+' 98 Q'+(tip-13)+' 120 '+tip+' 139 Q'+(tip+3)+' 123 '+(tip+18)+' 97','fill="#b5a677" stroke="#594e39" stroke-width="2"')
    +slats.join('')
    +'<rect x="22" y="23" width="455" height="67" fill="url(#'+id+'-wash)"/>'
    +[22,91].map(y=>lines('M11 '+y+' Q120 '+(y+2)+' 245 '+y+' T488 '+y,'#544e38',4.4)+lines('M11 '+(y-.4)+' Q120 '+(y+1.6)+' 245 '+(y-.4)+' T488 '+(y-.4),'#9b8960',1.5,'stroke-dasharray="4 3"')).join('')
    +[26,468].map(x=>'<g transform="translate('+x+' 0)">'+lines('M0 19q9 6 2 12 M3 19q9 6 2 12 M0 85q9 6 2 12 M3 85q9 6 2 12','#565e40',2.7)+'</g>').join('');
}

function lacquer(id, tip) {
  const profile = 'M26 6 L473 6 L492 24 L492 92 L477 109 L'+(tip+13)+' 109 L'+tip+' 139 L'+(tip-13)+' 109 L22 109 L7 94 L7 26 Z';
  return '<defs><linearGradient id="'+id+'-lac" x2=".2" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#36504c"/><stop offset=".58" stop-color="#263b38"/><stop offset="1" stop-color="#1c2b2a"/></linearGradient></defs>'
    +path(profile,'fill="url(#'+id+'-lac)" stroke="#291f19" stroke-width="4" stroke-linejoin="round"')
    +path('M27 12 H470 L486 27 V91 L473 102 H24 L13 91 V28 Z','fill="none" stroke="#d3b272" stroke-width="1.6"')
    +[false,true].map(mirror=>'<g transform="'+(mirror?'translate(499 0) scale(-1 1)':'translate(0 0)')+'">'+path('M12 28L27 12H61V18H32L19 31V43H12Z','fill="#c4a370"')+
      lines('M24 37 V29L34 20H49 M18 79v9l10 9h28 M26 79v5l8 7h10','#d9bb81',2)+
      '<circle cx="30" cy="31" r="3.5" fill="#79603e" stroke="#efd69f"/><circle cx="29" cy="30" r=".8" fill="#f5d396"/></g>').join('')
    +lines('M'+(tip-5)+' 115 L'+tip+' 127 L'+(tip+5)+' 115','#b69664',1.6);
}

function cloud(id, tip) {
  const edge = 'M39 19 Q45 3 63 10 Q72 -1 90 6 Q123 6 147 9 Q251 4 334 8 Q373 4 397 7 Q412 0 425 10 Q448 1 459 19 Q481 16 484 38 Q502 46 490 61 Q501 78 481 85 Q481 100 462 99 Q452 114 432 106 Q417 115 401 107 Q373 109 352 106 L'+(tip+15)+' 108 Q'+(tip+11)+' 120 '+tip+' 139 Q'+(tip+2)+' 121 '+(tip-16)+' 107 Q176 111 108 106 Q83 116 70 106 Q49 115 40 100 Q21 105 17 89 Q-1 81 10 65 Q0 48 17 41 Q14 21 39 19Z';
  const curl = 'M19 61q4 -12 15 -10q8 2 7 9q-2 5 -7 4 M27 39q10 -10 23 -4q9 3 13 -5 M32 85q6 4 15 2q10 -2 15 3';
  return '<defs><linearGradient id="'+id+'-cloud" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff9e9"/><stop offset=".64" stop-color="#f3efe0"/><stop offset="1" stop-color="#d7dfd7"/></linearGradient></defs>'
    +path(edge,'transform="translate(1 3)" fill="#6d7d79" stroke="#354a48" stroke-width="1.8"')
    +path(edge,'fill="url(#'+id+'-cloud)" stroke="#384d4b" stroke-linejoin="round" stroke-width="2.9"')
    +[false,true].map(mirror=>'<g transform="'+(mirror?'translate(501 -2) scale(-1 1)':'translate(0 0)')+'">'+lines(curl,'#718e86',2.1)+lines('M20 68q5 -4 10 -2 M44 94q7 0 10 3 M68 18q13 -4 24 -2','#a5b9ac',1.4)+'</g>').join('');
}
