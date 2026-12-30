// The small pictures on the picker buttons (src/_includes/tell.njk). Drawing: Marine Life Wonders.
// Each is 72 by 46 units. On the sea pictures the water line is y = 36.
const D = '#26333c', G = '#6f7d86', W = '#83b9c4', L = 'stroke="#12222f" stroke-width=".8" stroke-linejoin="round"';
const pic = (inner, water = true) => `<svg viewBox="0 0 72 46" aria-hidden="true" focusable="false"><rect width="72" height="46" rx="4" fill="#eaf4f6"/>${inner}${water ? `<path d="M0,36 q6,-3 12,0 t12,0 t12,0 t12,0 t12,0 t12,0 V42 a4,4 0 0 1 -4,4 H4 a4,4 0 0 1 -4,-4 Z" fill="${W}"/>` : ''}</svg>`;
const back = 'M8,40 C16,30 28,26.6 38,26.6 C50,26.6 60,31 66,40 Z';
const land = '<path d="M0,40 H72 V42 a4,4 0 0 1 -4,4 H4 a4,4 0 0 1 -4,-4 Z" fill="#d9c9a3"/>';
const person = (x, y, h, c = '#a8452f') => `<g transform="translate(${x},${y}) scale(${h / 100})" fill="${c}"><circle cx="0" cy="-91.6" r="8.4"/><path d="M-12,-79.6 C-12,-83.4 12,-83.4 12,-79.6 L13.9,-40.7 L8.3,-40.7 L7.4,-64.8 L6.5,0 L0.9,0 L0,-37 L-0.9,0 L-6.5,0 L-7.4,-64.8 L-8.3,-40.7 L-13.9,-40.7 Z"/></g>`;
const small = (x, y, s = 1, c = D) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,3 C3,0 6,-1 8.6,-1.2 C9.4,-3 10.4,-4.6 12.4,-5.2 C11.8,-3.6 11.8,-2 12.4,-1 C15,-0.6 17,1 18.4,3 Z" fill="${c}"/></g>`;
const blow = (d) => `<path d="${d}" fill="#fff" stroke="#8fb4bf" stroke-width=".9"/>`;
const low = `<path d="M22,40 C28,33 36,31.6 44,32 C54,32.6 62,36 68,40 Z" fill="${G}" ${L}/>`;

export default {
  // Back fins
  tri: pic(`<path d="M30,28 L39,15 C40.4,14 41.4,15 42,16.6 L46,28 Z" fill="${G}" ${L}/><path d="${back}" fill="${G}" ${L}/>`),
  hook: pic(`<path d="M27,28 C32,20 38,11 49,8 C45,14 44,22 46,28 Z" fill="${G}" ${L}/><path d="${back}" fill="${G}" ${L}/>`),
  tall: pic(`<path d="M28,29 C31,20 35,8 38,2.6 C39,1.6 40.4,2 40.8,3.4 C42.4,12 45,22 48,29 Z" fill="${D}" ${L}/><path d="M8,40 C16,32 28,28.6 38,28.6 C50,28.6 60,32 66,40 Z" fill="${D}" ${L}/>`),
  round: pic(`<path d="M28,28 C30,19 35,14.6 42,14.6 C49.6,14.6 50,21 46,28 Z" fill="${G}" ${L}/><path d="${back}" fill="${G}" ${L}/>`),
  none: pic(`<path d="M6,40 C16,30 30,28 42,28.6 C54,29.4 62,34 68,40 Z" fill="${D}" ${L}/>`),
  // How it came up
  roll: pic(`<path d="M20,40 C25,33 31,30.4 36,30 L40,24.6 L43,30.6 C48,32 52,35 55,40 Z" fill="${G}" ${L}/><path d="M12,20 C24,9 44,9 57,20 M57,20 l-6,-.6 M57,20 l-1.4,-6" fill="none" stroke="#a8452f" stroke-width="1.6" stroke-linecap="round"/>`),
  leap: pic(`<path d="M9,26 C14,21 16,15 24,11 C32,7.6 42,8 49,13 C55,17 59,23 60,28 C62.4,29 65,32 66,35 C62,33 59,32.6 55,34 C55.4,31.6 56,30.4 57,29 C53,23.6 47,20 40,19.4 C32,19 22,21.6 16,26 C13,27.4 10.6,27.4 9,26 Z M34,8.6 C36,4.6 39,2.4 43,2 C41.4,4.6 41.4,7.4 42.6,10 Z" fill="${G}" ${L}/>`),
  spray: pic(`<path d="M8,38 C8,28 14,16 26,9 C24,16 27,18 34,16 C31,21 34,24 40,24 L46,38 Z" fill="#fff" stroke="#8fb4bf" stroke-width=".9"/><path d="M28,40 C33,33 39,31 45,31 L49,26 L51,32 C56,34 60,37 62,40 Z" fill="${D}" ${L}/>`),
  // Face
  beak: pic(`<path d="M72,10 C56,6 40,8 30,15 C27,17.4 25,19 22,20 C15,21 9,22.4 6,24.4 C5,26.6 7,27.6 10,27.8 C17,28.4 23,28.6 28,30 C42,35 58,35 72,32 Z" fill="${G}" ${L}/><path d="M7,25.6 C16,25.4 24,25.4 32,24" fill="none" stroke="#12222f" stroke-width="1"/><circle cx="36" cy="19.6" r="1.4" fill="#0c1720"/>`, false),
  blunt: pic(`<path d="M72,8 C54,4 34,5 23,11 C15,16 12,23 14.6,28 C18,33.6 30,36 44,36.6 C56,37 64,36 72,34 Z" fill="${G}" ${L}/><path d="M14,26 C20,28 26,27.4 30,25" fill="none" stroke="#12222f" stroke-width="1"/><circle cx="33" cy="19" r="1.4" fill="#0c1720"/>`, false),
  // Size beside a person. The bar is the animal, to the person's scale.
  short: pic(`${person(12, 40, 17)}<path d="M24,38 C28,32 36,31.6 40,38 Z" fill="${G}" ${L}/><path d="M24,41.6 h17" stroke="${D}" stroke-width="1.4"/>`, false),
  mid: pic(`${person(9, 40, 17)}<path d="M18,38 C26,28 42,28 52,38 Z" fill="${G}" ${L}/><path d="M18,41.6 h34" stroke="${D}" stroke-width="1.4"/>`, false),
  long: pic(`${person(6, 40, 17)}<path d="M13,38 C24,22 54,22 70,38 Z" fill="${G}" ${L}/><path d="M13,41.6 h57" stroke="${D}" stroke-width="1.4"/>`, false),
  // Group
  few: pic(`${small(10, 32, 1.2, G)}${small(38, 33, 1.2, G)}`),
  some: pic(`${small(4, 24, 0.95, G)}${small(26, 21, 0.95, G)}${small(48, 25, 0.95, G)}${small(12, 33, 1.05, G)}${small(38, 33, 1.05, G)}`),
  many: pic([[2, 12], [18, 9], [34, 12], [50, 9], [8, 18], [25, 17], [42, 18], [57, 17], [1, 25], [17, 25], [33, 25], [50, 25], [9, 33], [27, 33], [45, 33]].map(([x, y]) => small(x, y, 0.72, G)).join('')),
  // Seals: how it rests
  flat: pic(`${land}<path d="M6,29 C5,26 7,24 10,24 C14,24 18,27 24,27.6 C36,25.4 50,31 60,36 C63,35.4 67,34 69,33 C68,36 68,38 69,40 C63,40.6 30,41 20,40 C14,38 8,33 6,29 Z" fill="${G}" ${L}/><circle cx="10.4" cy="27" r="1" fill="#0c1720"/><path d="M22,35 l6,5 l-7,0" fill="${D}" ${L}/>`, false),
  up: pic(`${land}<path d="M14,8.4 C16,5 21,4 24,6.4 C30,13 34,21 44,28 C52,33 58,36 62,39.6 L30,40.4 C24,34 20,26 19.4,17 C18,14.4 15,13 13,12 C11.6,11 12.4,9.6 14,8.4 Z" fill="#6b4f3a" ${L}/><path d="M24,24 C24,32 20,38 13,40 C20,41.6 30,40 32,30 Z" fill="#4b3728" ${L}/><circle cx="17" cy="9" r="1" fill="#0c1720"/><path d="M22,8.4 l2.6,3" stroke="#12222f" stroke-width="1.4"/>`, false),
  bottle: pic(`<path d="M28,40 C27,30 27,22 30,16 C33,10 41,10 44,16 C47,22 47,30 46,40 Z" fill="${G}" ${L}/><circle cx="34" cy="18" r="1.4" fill="#0c1720"/><circle cx="41" cy="18" r="1.4" fill="#0c1720"/><path d="M35.6,23 h4 M37.6,23 v2.4" stroke="#12222f" stroke-width="1.2" stroke-linecap="round"/>`),
  raft: pic(`<path d="M10,40 C9,26 9,16 14,9 C17,12 18,24 18,40 Z M28,40 C28,24 30,14 35,8 C37.6,12 37,26 36,40 Z" fill="#4b3728" ${L}/><path d="M46,38 C48,30 54,28 58,30 C62,31 64,33 66,34 C64,36 60,36 58,38 Z" fill="#6b4f3a" ${L}/>`),
  // How it moves on land
  wriggle: pic(`${land}<path d="M6,30 C8,26 13,26 17,29 C23,23 32,22 38,30 C44,24 54,26 58,34 C62,33 66,33 68,31 C67,35 67,38 69,40 L16,40 C11,38 7,34 6,30 Z" fill="${G}" ${L}/><path d="M16,16 q6,-8 12,0 t12,0 t12,0" fill="none" stroke="#a8452f" stroke-width="1.6" stroke-linecap="round"/>`, false),
  walk: pic(`${land}<path d="M8,14 C10,10 16,10 19,13 C27,20 40,20 51,24 C58,27 62,31 63,34 L58,35 L55,40 L48,40 L50,33 C42,33 34,32 30,30 L29,40 L20,40 L23,31 C20,26 17,21 14,18.6 C11,18 8,17 8,14 Z" fill="#6b4f3a" ${L}/><circle cx="12" cy="13.6" r="1" fill="#0c1720"/>`, false),
  // Front flipper
  claws: pic(`<path d="M14,8 C28,6 42,12 48,24 C50,30 46,36 40,37 C30,38 18,28 12,18 Z" fill="${G}" ${L}/><path d="M48,25 l6,2 M47.4,29.6 l6,3.4 M45,33.6 l4.6,4.6 M41,36.4 l2.4,5.4 M36,37 l.6,5.6" stroke="#12222f" stroke-width="1.8" stroke-linecap="round"/><path d="M26,14 L42,26 M22,18 L38,32" stroke="${D}" stroke-width=".9"/>`, false),
  paddle: pic(`<path d="M6,6 C20,4 36,8 48,18 C58,26 66,34 68,42 C56,42 40,36 28,28 C18,22 10,16 6,6 Z" fill="#4b3728" ${L}/><path d="M16,10 C32,16 48,26 60,37" fill="none" stroke="#7a5b45" stroke-width="1"/>`, false),
  // Heads, from the side
  dished: pic(`<path d="M72,10 C60,5 46,5 38,10 C34,13 32,18 27,20.4 C20,21.6 15,24 14.6,28 C16,32.6 22,34 30,34.6 C44,37 58,40 72,40 Z" fill="#a9aa9f" ${L}/><circle cx="37" cy="18.6" r="2.2" fill="#0c1720"/><path d="M15,29 C21,30.6 26,30.4 30,28.6 M17.6,23.4 l3,1.6" fill="none" stroke="#12222f" stroke-width="1.1" stroke-linecap="round"/>`, false),
  roman: pic(`<path d="M72,7 C58,2 44,3 34,8 C24,12.6 15,17 11.6,22.4 C10.4,28 14,33 24,35 C40,38 58,41 72,41 Z" fill="#6c7579" ${L}/><circle cx="41" cy="16" r="2.2" fill="#0c1720"/><path d="M12,28 C20,30.6 26,30 31,28 M13.6,21 l3.4,.6" fill="none" stroke="#12222f" stroke-width="1.1" stroke-linecap="round"/>`, false),
  trunk: pic(`<path d="M72,6 C58,1 42,2 32,6 C22,8 13,13 10,20 C8,27 9,33 13,36 C17,37 20,34 21,30 C27,34 34,35 42,36 C54,40 64,42 72,42 Z" fill="#8d7762" ${L}/><circle cx="38" cy="15" r="2.2" fill="#0c1720"/><path d="M21,30 C26,31 31,30 34,28 M16,14 C18,17 18,20 16,23" fill="none" stroke="#12222f" stroke-width="1.1" stroke-linecap="round"/>`, false),
  ears: pic(`<path d="M72,10 C62,4 50,3 42,7 C36,11 30,16 20,17.6 C13,19 10,22 11,25.6 C14,30 24,30.6 34,31 C46,34 60,40 72,41 Z" fill="#6b4f3a" ${L}/><path d="M51,15 C57,16 60,20 59,25 C54,23.6 51,20 51,15 Z" fill="#4b3728" ${L}/><circle cx="36" cy="16.6" r="2" fill="#0c1720"/><path d="M11.4,26 C20,27 27,26.4 32,24.4" fill="none" stroke="#12222f" stroke-width="1.1" stroke-linecap="round"/>`, false),
  tusks: pic(`<path d="M72,6 C56,1 38,4 30,11 C27,15 25,19 25,24 C28,30 40,34 48,36 C58,40 66,42 72,42 Z" fill="#a5785f" ${L}/><path d="M26,24 C25,33 24,39 21,44 C19,38 18,30 19,23 Z M34,25 C34,34 33,40 31,44.6 C28.6,39 27.4,32 27.6,25 Z" fill="#f3ead6" ${L}/><ellipse cx="25" cy="20" rx="9" ry="6.4" fill="#b98c73" ${L}/><circle cx="39" cy="13" r="1.8" fill="#0c1720"/>`, false),
  // Coats
  spots: pic(`<path d="M4,24 C10,10 30,6 46,8 C60,10 68,18 72,24 C66,36 50,40 34,39 C18,38 8,33 4,24 Z" fill="#b4b8b2" ${L}/><g fill="#4d5354"><circle cx="16" cy="20" r="2"/><circle cx="24" cy="13" r="1.8"/><circle cx="26" cy="25" r="2.2"/><circle cx="35" cy="17" r="2"/><circle cx="37" cy="30" r="1.8"/><circle cx="46" cy="13" r="1.8"/><circle cx="47" cy="24" r="2.2"/><circle cx="57" cy="18" r="1.8"/><circle cx="58" cy="29" r="2"/><circle cx="18" cy="30" r="1.8"/><circle cx="66" cy="24" r="1.5"/></g>`, false),
  plain: pic(`<path d="M4,24 C10,10 30,6 46,8 C60,10 68,18 72,24 C66,36 50,40 34,39 C18,38 8,33 4,24 Z" fill="#7b6a5a" ${L}/>`, false),
  bold: pic(`<path d="M4,24 C10,10 30,6 46,8 C60,10 68,18 72,24 C66,36 50,40 34,39 C18,38 8,33 4,24 Z" fill="#e6e8e3" ${L}/><path d="M4,24 C7,17 12,12.6 18,10.4 C20,18 18,28 14,34 C9,31.6 6,28 4,24 Z" fill="#23292d"/><path d="M30,8.4 C38,16 52,17 66,17.6 C60,24 46,23 38,19 C33,16 31,12 30,8.4 Z" fill="#33393d"/>`, false),
  // Whales: the blow
  column: pic(`${low}${blow('M29,33 C27,22 26,12 26.6,5 C27,2 33,2 33.6,5 C34,12 33,22 32,33 Z')}`),
  bushy: pic(`${low}${blow('M29,33 C20,31 17,22 23,17 C25,13 36,13 38,17 C44,22 41,31 32,33 Z')}`),
  vee: pic(`${low}${blow('M30,33 C25,27 18,20 14,17 C13,12 20,10 24,14 C28,19 30,25 30.6,29 C31,25 33,19 37,14 C41,10 48,12 47,17 C43,20 36,27 31.4,33 Z')}`),
  slant: pic(`${low}${blow('M26,34 C18,31 8,26 5,20 C4,14 11,11 16,15 C22,20 27,27 29,33.4 Z')}`),
  faint: pic(`${low}${blow('M29,33 C27,30 27,27.6 29,26.6 C31,26 33,27.6 32,33 Z')}`),
  // Whales: the back. Left is the head.
  tinyfin: pic(`<path d="M3,40 C14,29 40,26.6 58,31 L60.6,28.6 C61.4,28.6 61.6,30 62,32.2 C66,34 69,37 71,40 Z" fill="#7b8f9c" ${L}/>`),
  farfin: pic(`<path d="M3,40 C14,28 32,25 45,28 C48,23.6 52,20 57.4,18.6 C55.4,22 55.4,26 57,30.4 C62,32.6 66,36 69,40 Z" fill="${G}" ${L}/>`),
  hump: pic(`<path d="M8,40 C16,24 30,17 40,18.6 C43,15 47,14 50,15 C49.4,18 50.6,21 53,23.4 C60,27 65,33 67,40 Z" fill="${D}" ${L}/>`),
  knuckles: pic(`<path d="M6,40 C16,27 28,21 38,20.4 C41,17.6 45,18 47,22 C49,21 51,22 51.6,24.4 C53.6,24 55,25.4 55.6,27.6 C57.4,27.6 58.6,29 59,31 C63,33.6 66,37 68,40 Z" fill="${G}" ${L}/>`),
  smooth: pic(`<path d="M5,40 C14,26 28,21 42,22 C55,23 64,30 69,40 Z" fill="${D}" ${L}/>`),
  midfin: pic(`<path d="M8,40 C16,31 24,28.4 31,28 C34,20 39,14 47,11 C44.6,16 44.6,23 47,29 C54,30.6 60,34 65,40 Z" fill="${D}" ${L}/>`),
  whitefin: pic(`<path d="M5,40 C16,28 38,24 60,30 C65,33 68,36 70,40 Z" fill="#f7f9f9" ${L}/>`),
  // Whales: the tail
  high: pic(`<path d="M33,40 C33.6,32 34.4,26 35,22 C27,20 18,16 11,7 C20,6 29,8 35.4,14 L36,17 L36.6,14 C43,8 52,6 61,7 C54,16 45,20 37,22 C37.6,26 38.4,32 39,40 Z" fill="${D}" ${L}/>`),
  slip: pic(`<path d="M10,40 C22,31 36,29 46,32 C54,34.4 59,37 62,40 Z" fill="${G}" ${L}/><path d="M20,18 C32,12 46,14 54,26 M54,26 l-6.4,-2 M54,26 l1.4,-6.6" fill="none" stroke="#a8452f" stroke-width="1.6" stroke-linecap="round"/>`),
};
