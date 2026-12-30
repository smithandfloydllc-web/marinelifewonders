import more from './deepShapesMore.js';

// Our own drawings of deep sea animals, made from written descriptions (see RESEARCH-NOTES.md), never traced.
// Each is drawn 100 units long, or 100 units tall where `tall` is set, so scale(length / 100) puts it to scale.
// `box` is [x, y, width, height] and holds the whole drawing, legs, feelers and lures included.
// Used through src/_data/seaTool.js. Colors are what a camera's lights show, not what an eye would see down there.

// Walking and swimming legs, drawn as jointed strokes: [x, y, kneeX, kneeY, footX, footY]
const legs = (list, w, c) => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${list.map((l) => `<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}"/>`).join('')}</g>`;
const dots = (list, r, c) => `<g fill="${c}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

// A scavenging amphipod seen from the side: a curved back of plates, deep side plates and bent legs.
const amphipod = (shell, edge, leg, eye) => {
  const back = [[9, 18, 21, 11], [19, 11.5, 30, 8], [28, 8.5, 39, 6.5], [37, 6.8, 48, 6.5], [46, 6.4, 57, 7.6], [55, 7.3, 66, 10.5], [64, 10, 74, 15], [72, 14, 82, 21]];
  const plates = back.map(([x1, y1, x2, y2], i) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 2.4} ${x2} ${y2}L${x2 - 1.5 - i * 0.35} ${y2 + 19 - i * 1.5}Q${(x1 + x2) / 2} ${y1 + 22 - i * 1.7} ${x1 + 1} ${y1 + 17 - i}Z" fill="${shell}" stroke="${edge}" stroke-width=".7"/>`).join('');
  return `${legs([[20, 27, 14, 37, 21, 43], [27, 27, 22, 39, 29, 45], [36, 26, 33, 40, 39, 47], [44, 26, 51, 38, 47, 48], [51, 26, 61, 36, 58, 47], [58, 26, 70, 34, 69, 45]], 1.7, leg)}
<g fill="none" stroke="${leg}" stroke-width="1.5" stroke-linecap="round"><path d="M10 21C4 21 1 25 0 32"/><path d="M11 23C6 25 5 30 6 36"/><path d="M66 27l3 9M72 28l3 8M77 28l3 7"/></g>
<path d="M80 19L92 25L100 23L93 28L99 31L90 31L80 29Z" fill="${shell}" stroke="${edge}" stroke-width=".7" stroke-linejoin="round"/>
${plates}
<path d="M9 18Q6 22 8 28Q13 31 20 29L22 12Q14 12 9 18Z" fill="${shell}" stroke="${edge}" stroke-width=".7"/>
<ellipse cx="12.4" cy="21.5" rx="1.5" ry="2.7" fill="${eye}"/>`;
};

export default {
  ...more,
  snailfish: {
    body: 95, box: [0, 0, 100, 34],
    svg: `<path d="M30 7C45 1 70 6 100 16C72 23 48 32 30 27Z" fill="#f2cdc8" opacity=".75"/>
<path d="M2 17C2 7 13 3 25 5C44 8 66 12 99 16C68 19 48 24 32 27C16 30 2 27 2 17Z" fill="#eeb9b4"/>
<path d="M26 8C44 11 66 14 95 16.2C66 17 46 19 28 20Z" fill="#f8dcd7"/>
<path d="M15 13C21 12 27 15 27 20C26 25 20 26 15 24C12 21 12 16 15 13Z" fill="#d98f8c" opacity=".75"/>
<path d="M16 23C20 21 27 22 32 26C30 31 24 34 17 33L19 30L14 31L16 28L12 28Z" fill="#f2cdc8" stroke="#d9918c" stroke-width=".5" stroke-linejoin="round"/>
<g fill="none" stroke="#cf8f8a" stroke-width=".45"><path d="M34 16H92M40 13.6l-3 5.6M48 13.7l-3 5M56 14.2l-3 4.2M64 14.8l-3 3.4M72 15.2l-3 2.6"/></g>
<path d="M2.3 19.5C5 21.5 9 21.6 12 20.4" fill="none" stroke="#a65f5e" stroke-width=".9" stroke-linecap="round"/><circle cx="9.5" cy="13.4" r="1.25" fill="#26191d"/>`,
  },
  amphipod: { box: [0, 3, 100, 47], svg: amphipod('#f3e4c8', '#b99a68', '#cfae7a', '#b5563f') },
  giantAmphipod: { box: [0, 3, 100, 47], svg: amphipod('#f6f1ea', '#a9a097', '#cbbfb1', '#8c6f63') },
  plasticAmphipod: { box: [0, 3, 100, 47], svg: amphipod('#ead9d0', '#a98b80', '#c6a99d', '#8a4a3c') },
  hunterAmphipod: { box: [0, 3, 100, 47], svg: amphipod('#e4dfd2', '#8f8a78', '#aea78f', '#e4dfd2') }, // it has no eyes
  shrimp: {
    box: [-34, 0, 134, 46],
    svg: `<g fill="none" stroke="#c9463c" stroke-width=".8" stroke-linecap="round"><path d="M8 14C-6 8-20 9-33 3"/><path d="M8 16C-8 16-22 24-33 34"/></g>
${legs([[17, 23, 8, 31, 13, 40], [21, 24, 13, 34, 18, 43], [25, 24, 21, 36, 26, 44], [30, 24, 30, 36, 35, 44], [34, 23, 40, 34, 45, 42]], 1, '#c9463c')}
<g fill="#d8584b"><path d="M43 23l-3 9 5-1 3-8ZM51 25l-2 9 5-1 2-8ZM60 26l-1 9 5-2 1-7ZM69 27l0 8 5-2 0-6Z"/></g>
<path d="M0 10L12 9.5C20 4 34 6 40 11L41 23C31 28 18 27 10 21L9 13Z" fill="#cf4a3f"/>
<path d="M39 10.5C46 9 52 10 53 12L52 25C46 27 42 25 40 23Z" fill="#d8584b"/><path d="M51 11.5C58 10.8 63 13 64 15L62 27C57 28 53 27 51 25Z" fill="#cf4a3f"/><path d="M62 14.5C68 14 74 17 75 19L72 29C67 30 63 29 61 27Z" fill="#d8584b"/><path d="M73 18.5C79 19 84 22 85 24L81 31C77 32 73 31 71 29Z" fill="#cf4a3f"/>
<path d="M83 23L98 24L100 28L88 29L99 32L96 36L80 31Z" fill="#b93d34"/>
<circle cx="11.5" cy="13" r="1.9" fill="#1d1216"/>`,
  },
  rattail: {
    box: [0, -5, 100, 34],
    svg: `<path d="M25 5L29-5L34 6Z" fill="#6c6a72"/><path d="M38 7C60 9 80 13 100 16C78 17 56 22 34 24L34 8Z" fill="#8f8c95" opacity=".7"/>
<path d="M1 13C3 6 14 2 26 4C44 7 70 12 100 16C72 17 52 21 34 23C22 25 9 24 5 19Z" fill="#7f7b86"/>
<path d="M5 19C14 21 24 19 40 19C58 18 76 17 98 16C72 17 52 21 34 23C22 25 9 24 5 19Z" fill="#a8a4ad"/>
<path d="M27 13C33 11 40 13 43 16C38 18 31 18 27 16Z" fill="#6c6a72"/><path d="M20 23L17 29L25 24Z" fill="#6c6a72"/>
<path d="M4 17.5C8 18.6 12 18.4 15 17.4M8 20l0 4" fill="none" stroke="#3c3942" stroke-width=".8" stroke-linecap="round"/>
<path d="M22 6C24 11 24 17 21 21" fill="none" stroke="#5a5762" stroke-width=".7"/>
<circle cx="12" cy="10.5" r="3.3" fill="#cfe0e6"/><circle cx="12" cy="10.5" r="2.1" fill="#15212b"/>`,
  },
  seaCucumber: {
    box: [0, 0, 100, 48],
    svg: `<g fill="none" stroke="#d9c6cf" stroke-width="4.2" stroke-linecap="round"><path d="M22 34L18 45M36 37L34 46M50 38L50 47M64 37L67 46M77 33L83 43"/></g>
<g fill="none" stroke="#eadbe1" stroke-width="3" stroke-linecap="round"><path d="M27 13C25 7 20 4 15 3M41 9C41 4 38 2 35 1"/></g>
<path d="M4 25C5 13 24 8 48 8C74 8 95 14 96 25C96 36 76 41 48 41C22 41 4 37 4 25Z" fill="#efe2e8"/>
<path d="M12 24C22 17 40 15 58 16C74 17 85 20 90 25C78 32 62 33 46 33C30 33 18 30 12 24Z" fill="#dcc3ce" opacity=".75"/>
<path d="M18 25C32 21 44 29 58 24C68 21 78 23 85 26" fill="none" stroke="#b18c9c" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
<g fill="none" stroke="#cfa9b8" stroke-width="2" stroke-linecap="round"><path d="M5 28L1 33M8 32L5 38M12 35L11 41"/></g>`,
  },
  xenophyophore: {
    box: [0, 0, 100, 62],
    svg: `<ellipse cx="50" cy="56" rx="49" ry="5.5" fill="#cbb795"/>
<path d="M8 55C2 43 6 26 18 22C18 9 34 1 45 8C56-1 74 4 77 17C91 18 98 32 93 45C93 51 91 54 88 56Z" fill="#b89d78"/>
<g fill="none" stroke="#8f7450" stroke-width="2.1" stroke-linecap="round"><path d="M16 49C11 41 14 32 21 31C28 30 29 38 24 42C20 45 22 51 28 50C36 49 32 38 38 33C43 29 50 34 47 41C44 47 49 53 55 49C61 45 55 36 61 31C67 27 74 32 71 39C68 45 73 50 79 47C86 44 85 34 80 29"/><path d="M24 25C28 17 36 13 42 18C47 23 53 18 55 13C61 8 70 12 70 20C71 25 66 27 62 25"/></g>
<g fill="none" stroke="#dcc7a4" stroke-width="1.3" stroke-linecap="round"><path d="M13 37C13 30 17 26 23 27M36 14C40 11 45 12 47 15M61 11C67 9 72 12 73 17M88 28C91 33 91 39 89 43"/></g>`,
  },
  foraminifera: {
    box: [0, 0, 100, 60],
    svg: `<g fill="#e7d6b5" stroke="#a88a58" stroke-width="1.1"><path d="M4 30C4 20 12 15 20 17C30 19 37 25 48 28L48 32C37 35 30 41 20 43C12 45 4 40 4 30Z"/><circle cx="66" cy="16" r="9"/><circle cx="78" cy="13" r="6.5"/><circle cx="87" cy="12.4" r="4.4"/><path d="M58 47C58 39 67 36 73 39C80 42 88 43 97 42L97 46C88 46 80 50 73 54C66 57 58 54 58 47Z"/></g>
<g fill="#b98f58" opacity=".55"><ellipse cx="17" cy="30" rx="8" ry="7"/><circle cx="65" cy="16" r="4.6"/><circle cx="78" cy="13" r="3"/><ellipse cx="68" cy="47" rx="6" ry="4.5"/></g>`,
  },
  lanternfish: {
    body: 84, box: [0, 0, 100, 34],
    svg: `<path d="M40 6L46 0L58 8ZM52 26L56 33L68 23ZM80 16L100 4L93 17L100 30Z" fill="#5f7f92"/>
<path d="M1 17C5 8 18 4 34 5C54 7 70 12 84 15L84 19C70 22 54 28 34 28C16 29 4 26 1 17Z" fill="#6f93a6"/>
<path d="M3 20C16 21 40 20 84 18C70 22 54 28 34 28C18 29 7 26 3 20Z" fill="#c9dbe3"/>
<path d="M24 7C27 13 27 21 23 27" fill="none" stroke="#47697c" stroke-width=".9"/><path d="M3 20.5C7 22 13 22 18 20" fill="none" stroke="#2c4555" stroke-width=".9" stroke-linecap="round"/>
<circle cx="12" cy="13.4" r="4.6" fill="#e6eef0"/><circle cx="12" cy="13.4" r="3" fill="#0d1a24"/>
${dots([[27, 25.6], [32, 26], [37, 26], [42, 25.6], [47, 24.8], [54, 23.4], [59, 22.2], [64, 21.2], [69, 20.3], [76, 19], [30, 19.6], [38, 21], [48, 18.6]], 1.15, '#e9fbff')}
<g fill="none" stroke="#8fd0e6" stroke-width=".4">${[[27, 25.6], [32, 26], [37, 26], [42, 25.6], [47, 24.8], [54, 23.4], [59, 22.2], [64, 21.2], [69, 20.3], [76, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g>`,
  },
  hatchetfish: {
    box: [0, 0, 100, 74],
    svg: `<path d="M36 10L46 0L54 14ZM80 24L100 10L95 27L100 44L80 33Z" fill="#7d98a5"/><path d="M60 41L70 52L74 36Z" fill="#9fb6c0"/>
<path d="M2 26C4 14 18 9 34 10C52 12 68 20 84 25L84 32C72 34 64 39 60 46C56 60 46 73 32 72C15 71 4 50 2 26Z" fill="#b7cbd3"/>
<path d="M8 17C18 10 30 9 40 11C56 13 70 20 84 25L84 28C64 25 40 21 8 24Z" fill="#54707e"/>
<path d="M4 30L13 40L8 45" fill="none" stroke="#41596a" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="15" cy="21" r="7" fill="#e9f1f3"/><circle cx="15.5" cy="18.4" r="4.2" fill="#101c26"/>
${dots([[17, 60], [22, 64.5], [27.5, 67.5], [33, 68.4], [38.5, 67], [43.5, 63.6], [48, 58.6], [51.6, 52.6], [63, 38], [68, 35.6], [73, 33.6]], 2.1, '#d7f6ff')}
<g fill="none" stroke="#86a2ae" stroke-width=".7"><path d="M30 28C30 42 28 54 24 63M42 28C42 42 40 53 37 62M54 30C53 38 51 46 49 52"/></g>`,
  },
  anglerfish: {
    box: [0, 0, 100, 92],
    svg: `<path d="M38 26C32 12 24 6 13 7" fill="none" stroke="#5b4746" stroke-width="2.2" stroke-linecap="round"/><circle cx="11" cy="8" r="9" fill="#bdf3ff" opacity=".35"/><circle cx="11" cy="8" r="4.2" fill="#d9fbff"/>
<path d="M80 46L100 32L96 52L100 72L80 62ZM64 24L74 16L80 33ZM62 80L74 88L78 70Z" fill="#4a3836"/>
<path d="M9 34C20 18 50 14 68 26C82 36 88 48 86 55C83 74 62 88 40 86C22 84 8 74 6 62L22 50Z" fill="#5b4746"/>
<path d="M9 34L30 51L6 62C1 52 2 42 9 34Z" fill="#1b1012"/>
<g fill="#f3efe6"><path d="M10 34l2.4 9 1.8-6ZM15 37l2 11 2-7ZM20.4 41l1.4 8 2-5ZM8 61l1.4-10 2.4 8ZM13 59l2.2-9 2 7ZM19 56l1.6-6 2 4Z"/></g>
<path d="M54 55C60 50 68 52 70 58C66 64 58 63 54 60Z" fill="#3e2e2d"/><circle cx="31" cy="32" r="2.6" fill="#dfe9ea"/><circle cx="31" cy="32" r="1.5" fill="#0f0b0c"/>
<path d="M40 76C54 78 68 70 76 60" fill="none" stroke="#746060" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  vampireSquid: {
    tall: true, box: [0, 0, 70, 100],
    svg: `<path d="M19 20C8 14 1 18 1 25C5 32 14 32 21 28ZM51 20C62 14 69 18 69 25C65 32 56 32 49 28Z" fill="#7e2b31"/>
<path d="M35 1C47 1 53 14 52 28C52 38 60 48 63 64C65 78 64 90 61 98L55 82L52 99L46 84L41 100L35 85L29 100L24 84L18 99L15 82L9 98C6 90 5 78 7 64C10 48 18 38 18 28C17 14 23 1 35 1Z" fill="#6b2027"/>
<path d="M35 4C44 5 48 15 47 27C40 31 30 31 23 27C22 15 26 5 35 4Z" fill="#8f343a"/>
<g fill="none" stroke="#4b1319" stroke-width="1.3" stroke-linecap="round"><path d="M35 46V84M27 45C24 58 24 70 26 83M43 45C46 58 46 70 44 83M20 48C15 60 13 70 15 81M50 48C55 60 57 70 55 81"/></g>
<circle cx="25.5" cy="36.5" r="5.2" fill="#9fd8ea"/><circle cx="25.5" cy="36.5" r="3" fill="#123247"/><circle cx="44.5" cy="36.5" r="5.2" fill="#9fd8ea"/><circle cx="44.5" cy="36.5" r="3" fill="#123247"/>`,
  },
  tripodfish: {
    box: [0, -20, 100, 86],
    svg: `<g fill="none" stroke="#6b6470" stroke-width="1.3" stroke-linecap="round"><path d="M28 21C27 36 21 50 14 64M31 21C34 36 32 50 33 65M86 19C89 34 93 49 97 63"/></g>
<g fill="none" stroke="#857d8a" stroke-width=".9" stroke-linecap="round"><path d="M22 12C30 0 42-10 54-17M22 12C32 3 44-3 57-8M22 12C33 6 45 3 58 1M23 13C33 10 44 9 56 9"/></g>
<path d="M44 9L50 0L58 10ZM80 13L96 4L93 15L97 24L80 18Z" fill="#3f3a46"/>
<path d="M0 15C5 9 16 7 30 8C52 9 72 12 86 14L86 18C70 20 50 22 30 22C15 22 5 20 0 15Z" fill="#4c4655"/>
<path d="M3 17C20 19 50 18 86 17C70 20 50 22 30 22C16 22 7 20 3 17Z" fill="#615a6b"/>
<path d="M0 15.5C5 17.2 10 17.4 15 16.6" fill="none" stroke="#1d1a22" stroke-width=".9" stroke-linecap="round"/><circle cx="8.5" cy="12.4" r="1" fill="#d8d2e0"/>`,
  },
  dumbo: {
    box: [0, 0, 100, 80],
    svg: `<path d="M31 30C18 24 6 26 2 36C6 47 20 48 32 42ZM69 30C82 24 94 26 98 36C94 47 80 48 68 42Z" fill="#e2a08a"/>
<path d="M50 3C68 3 76 18 75 34C75 44 82 54 88 66C84 72 78 70 74 66C71 74 64 76 60 69C57 78 43 78 40 69C36 76 29 74 26 66C22 70 16 72 12 66C18 54 25 44 25 34C24 18 32 3 50 3Z" fill="#ecb29c"/>
<path d="M50 8C62 8 69 18 69 29C60 34 40 34 31 29C31 18 38 8 50 8Z" fill="#f6cbb9"/>
<g fill="none" stroke="#c98771" stroke-width="1.3" stroke-linecap="round"><path d="M50 50V71M40 50C37 57 34 63 29 68M60 50C63 57 66 63 71 68M30 50C27 56 22 62 17 66M70 50C73 56 78 62 83 66"/></g>
<circle cx="35" cy="41" r="4.8" fill="#fff4ee"/><circle cx="35" cy="41" r="3" fill="#2b1c1a"/><circle cx="65" cy="41" r="4.8" fill="#fff4ee"/><circle cx="65" cy="41" r="3" fill="#2b1c1a"/>`,
  },
  seaPig: {
    box: [0, 0, 100, 72],
    svg: `<g fill="none" stroke="#dba5a5" stroke-width="5.4" stroke-linecap="round"><path d="M26 48L22 68M39 51L37 70M52 52L52 70M65 51L67 70M78 47L83 67"/></g>
<g fill="none" stroke="#edc3c0" stroke-width="3.4" stroke-linecap="round"><path d="M28 21C24 12 18 6 11 4M37 17C35 9 31 4 26 1M80 22C86 14 91 10 97 9"/></g>
<path d="M4 37C5 23 26 15 50 15C76 15 95 23 96 36C96 49 76 56 50 56C24 56 4 50 4 37Z" fill="#edc3c0"/>
<path d="M14 32C26 22 48 20 66 22C78 24 86 27 90 32C74 30 40 28 14 38Z" fill="#f8dfdb"/>
<g fill="none" stroke="#c98a8b" stroke-width="3" stroke-linecap="round"><path d="M7 43L1 48M11 47L6 54M17 50L14 58M5 38L0 40"/></g>`,
  },
  copepod: {
    box: [-2, 0, 102, 74],
    svg: `<g fill="none" stroke="#c96f55" stroke-width="1.5" stroke-linecap="round"><path d="M13 28C9 18 16 9 30 6C46 3 62 4 76 2M13 44C9 54 16 63 30 66C46 69 62 68 76 70"/></g>
<path d="M10 36C10 25 26 20 42 22C56 24 66 29 70 33L70 39C66 43 56 48 42 50C26 52 10 47 10 36Z" fill="#f0b59c"/>
<path d="M22 36C30 31 46 32 58 36C46 40 30 41 22 36Z" fill="#dc6a4a" opacity=".75"/>
<g fill="none" stroke="#c27a62" stroke-width=".9"><path d="M36 22C38 31 38 41 36 50M46 23C48 32 48 40 46 49M55 25C57 32 57 40 55 47M63 29C64 33 64 39 63 43"/></g>
<path d="M70 33L82 34.4L82 37.6L70 39Z" fill="#f0b59c" stroke="#c27a62" stroke-width=".7"/><g fill="none" stroke="#c27a62" stroke-width="1.2" stroke-linecap="round"><path d="M82 35L98 28M82 35.6L99 33M82 36.4L99 39M82 37L98 44"/></g><circle cx="13.5" cy="36" r="1.8" fill="#b3251d"/>`,
  },
  mackerel: {
    box: [0, 0, 100, 28],
    svg: `<path d="M30 6L36 0L45 6ZM58 6L63 2L68 7ZM58 21L63 26L68 20ZM30 21L34 27L41 21ZM88 12L100 1L95 14L100 27L88 15Z" fill="#2d5f6b"/>
<path d="M0 14C8 6 22 4 38 5C58 6 76 10 90 12.6L90 14.6C76 18 58 22 38 23C20 23 7 20 0 14Z" fill="#dfe9ec"/>
<path d="M0 14C8 6 22 4 38 5C58 6 76 10 90 12.6C70 14 40 12 18 13C10 13 4 13 0 14Z" fill="#2f7a83"/>
<g fill="none" stroke="#123a44" stroke-width="1.5" stroke-linecap="round"><path d="M27 6l2 3-2 3M34 5.8l2 3-2 3M41 5.8l2 3-2 3M48 6.2l2 3-2 3M55 7l2 2.8-2 2.6M62 8l1.6 2.4-1.6 2M69 9l1.4 2-1.4 1.6M76 10.2l1 1.4-1 1"/></g>
<g fill="#2d5f6b">${[72, 76, 80, 84].map((x) => `<path d="M${x} ${(8.6 + (x - 72) * 0.2).toFixed(1)}l2-1.8 1 2.2ZM${x} ${(19 - (x - 72) * 0.2).toFixed(1)}l2 1.8 1-2.2Z"/>`).join('')}</g>
<path d="M20 6C23 11 23 17 20 22" fill="none" stroke="#8aa6ad" stroke-width=".9"/><circle cx="10" cy="11.6" r="2.4" fill="#f4f7f8"/><circle cx="10" cy="11.6" r="1.4" fill="#0f1b22"/>`,
  },
  moonJelly: {
    box: [0, 0, 100, 92],
    svg: `<g fill="none" stroke="#c9d7ee" stroke-width=".9" stroke-linecap="round">${[6, 13, 20, 28, 36, 44, 52, 60, 68, 76, 84, 91].map((x, i) => `<path d="M${x} ${46 + (i % 2)}C${x - 1} ${54} ${x + 2} ${60} ${x} ${66 + (i % 3) * 2}"/>`).join('')}</g>
<g fill="#cfd9f0" opacity=".85"><path d="M38 44C32 60 36 74 30 90C38 82 42 66 44 46ZM47 45C45 62 49 76 46 92C53 80 53 62 53 45ZM60 44C66 58 62 74 69 88C73 74 70 58 66 43Z"/></g>
<path d="M2 47C2 20 24 3 50 3C76 3 98 20 98 47C84 53 67 50 50 50C33 50 16 53 2 47Z" fill="#dbe5f7" opacity=".92"/>
<g fill="none" stroke="#a58bc4" stroke-width="3.2"><path d="M27 33C24 27 28 21 34 22C40 23 40 31 35 34M43 27C43 20 48 17 53 19C58 22 56 29 51 31M63 33C60 27 64 21 70 23C75 26 74 33 69 35"/></g>`,
  },
  gulper: {
    box: [0, 0, 100, 24],
    svg: `<path d="M22 6C40 4 62 6 80 11C88 13 94 13 99 11" fill="none" stroke="#5a5266" stroke-width="2.6" stroke-linecap="round"/>
<path d="M1 7C6 3 14 2 24 3.5C38 4 56 6 74 10.4C54 11 40 12 31 14C29 21 21 24 13 22C6 20 3 14 1 7Z" fill="#4a4356"/>
<path d="M2 8C10 9 20 10 30 12.6C28 19 21 22 14 20.4C7 18.6 4 13 2 8Z" fill="#6d6480"/>
<path d="M2 8C10 9 20 10 30 12.6" fill="none" stroke="#2a2433" stroke-width=".9"/><path d="M8 12C12 16 18 18 25 17M6.5 10.4C12 12.6 20 14 28 14" fill="none" stroke="#584f69" stroke-width=".6"/>
<path d="M34 5.4C50 5.6 64 7.6 76 10" fill="none" stroke="#a79fb8" stroke-width=".7"/>
<circle cx="4.6" cy="5.9" r=".9" fill="#e9e4f2"/><circle cx="99" cy="11" r="1.9" fill="#f2b9c4" opacity=".55"/><circle cx="99" cy="11" r="1" fill="#ffe3ea"/>`,
  },
  // A grown-up's right hand, 100 units from wrist to fingertip, to show size.
  hand: {
    box: [0, 0, 56, 100], tall: true,
    svg: `<g fill="none" stroke="#dfb394" stroke-linecap="round"><path d="M15 52L10 20" stroke-width="8.4"/><path d="M24.5 50L22.5 8" stroke-width="9"/><path d="M34.5 50L35.5 5" stroke-width="9.2"/><path d="M43.5 54L48 17" stroke-width="8.4"/></g>
<path d="M10.5 50C10 70 13 84 18 99H42C43 88 49 70 48 50C38 44 20 44 10.5 50Z" fill="#dfb394"/><path d="M40 86C50 80 54 68 51.5 58" fill="none" stroke="#dfb394" stroke-width="8.4" stroke-linecap="round"/>
<path d="M18 74C26 68 36 68 44 74M17 62C25 58 33 59 41 63" fill="none" stroke="#c08f6e" stroke-width=".9" stroke-linecap="round"/>`,
  },
};
