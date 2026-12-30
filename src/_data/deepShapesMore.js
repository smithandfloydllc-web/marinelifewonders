// More of our own drawings for the deep sea creatures and deep sea fish pages, made from written descriptions and measurements
// (see RESEARCH-NOTES.md), never traced. Same rules as deepShapes.js, which adds these to its own: each is 100 units long, or
// 100 units tall where `tall` is set. `body` is the length without the tail fin, for fish that are measured that way.
const dots = (list, r, c) => `<g fill="${c}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));

export default {
  // A person 170 cm (5 ft 7 in) tall, to show size.
  person: {
    tall: true, box: [0, 0, 34, 100],
    svg: `<circle cx="17" cy="7.5" r="7" fill="#f3e6c8"/><path d="M9 17H25C29 17 31 20 31 24V50C31 53.5 26.5 53.5 26.5 50V28H25.200V96C25.2 100.5 18 100.5 18 96V58H16V96C16 100.5 8.8 100.5 8.8 96V28H7.500V50C7.5 53.5 3 53.5 3 50V24C3 20 5 17 9 17Z" fill="#f3e6c8"/>`,
  },
  // Total length, with the two long tentacles hanging straight.
  giantSquid: {
    tall: true, box: [0, 0, 14, 100],
    svg: `<g fill="none" stroke="#c4574a" stroke-linecap="round"><path d="M6.3 22C5.6 40 4.4 62 4.8 91" stroke-width=".55"/><path d="M7.7 22C8.4 40 10 64 9.2 90" stroke-width=".55"/></g>
<path d="M4.8 90C3.7 93 3.7 97 4.7 100C5.8 97 5.9 93 5.2 90ZM9.3 89C8.3 92 8.2 96.5 9.2 99.500C10.3 96.5 10.4 92 9.7 89Z" fill="#d9705f"/>
<g fill="none" stroke="#b34a3f" stroke-width="1" stroke-linecap="round"><path d="M5.2 21C3.4 29 2.4 36 1.6 45M6 21.500C5 31 4.6 38 3.9 47M7 21.500C7 31 6.8 39 7.2 48M8 21.500C9 31 9.6 38 10.4 46.500M8.8 21C10.6 29 11.4 36 12.6 44"/></g>
<path d="M7 0C4.6 2 3.2 4 2.8 5.800C4 7.2 5 7.2 7 7C9 7.2 10 7.2 11.2 5.800C10.8 4 9.4 2 7 0Z" fill="#a8453b"/>
<path d="M7 0C5.2 3 4.5 8 4.5 12C4.5 15 4.8 17.3 5.2 18.300H8.800C9.2 17.3 9.5 15 9.5 12C9.5 8 8.8 3 7 0Z" fill="#cf6354"/><path d="M5.3 18.300H8.700L9 22H5Z" fill="#b9503f"/>
<circle cx="5.3" cy="20" r=".95" fill="#f3efe6"/><circle cx="5.3" cy="20" r=".55" fill="#10181e"/><circle cx="8.7" cy="20" r=".95" fill="#f3efe6"/><circle cx="8.7" cy="20" r=".55" fill="#10181e"/>`,
  },
  colossalSquid: {
    tall: true, box: [0, 0, 46, 100],
    svg: `<g fill="none" stroke="#a63f38" stroke-width="2.6" stroke-linecap="round"><path d="M17 69C13 78 11 84 8 91M20 70C18 80 17 86 15.5 94M23 70V95M26 70C28 80 29 86 30.5 94M29 69C33 78 35 84 38 91"/></g>
<g fill="none" stroke="#d9705f" stroke-width="1.3" stroke-linecap="round"><path d="M21.5 69C20 82 18.5 90 20.5 99M24.5 69C26 82 27.5 90 25.5 99"/></g>
<path d="M23 0C12 10 1 20 1 31C2 41 13 43 23 41C33 43 44 41 45 31C45 20 34 10 23 0Z" fill="#9c3b36"/>
<path d="M23 0C15 14 11 28 11 41C11 50 13 57 15.5 61H30.500C33 57 35 50 35 41C35 28 31 14 23 0Z" fill="#c25a4e"/><path d="M23 6C19 18 18 34 19 55" fill="none" stroke="#dc8576" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
<path d="M15.5 61H30.500L31 70H15Z" fill="#a8483e"/><circle cx="16.4" cy="65.5" r="3.3" fill="#f3efe6"/><circle cx="16.4" cy="65.5" r="2" fill="#10181e"/><circle cx="29.6" cy="65.5" r="3.3" fill="#f3efe6"/><circle cx="29.6" cy="65.5" r="2" fill="#10181e"/>`,
  },
  // 100 units is the width of the bell. The one long tentacle is drawn curled.
  atolla: {
    box: [-8, 0, 116, 122],
    svg: `<g fill="none" stroke="#e2674a" stroke-width="2.6" stroke-linecap="round">${[4, 13, 23, 34, 45, 56, 67, 78, 88, 97].map((x, i) => `<path d="M${x} ${50 + 7 * Math.sin((x / 100) * Math.PI)}C${x - 7 + i} ${66 + (i % 3) * 3} ${x + 6 - i * 0.6} ${74 + (i % 2) * 5} ${x - 5 + i} ${88 + ((i * 5) % 4) * 3}"/>`).join('')}</g>
<path d="M50 58C46 78 66 82 63 96C60 110 38 104 40 115C42 122 60 121 74 117" fill="none" stroke="#f08a63" stroke-width="3.2" stroke-linecap="round"/>
<path d="M18 34C20 12 34 3 50 3C66 3 80 12 82 34Z" fill="#d7e4ea" opacity=".5"/><path d="M27 34C32 20 42 17 50 17C58 17 68 20 73 34Z" fill="#a32226"/>
<path d="M2 45C6 34 24 30 50 30C76 30 94 34 98 45C97 55 78 61 50 61C22 61 3 55 2 45Z" fill="#c22f27"/><path d="M10 41C22 35 38 34 50 34C62 34 78 35 90 41C78 45 64 46 50 46C36 46 22 45 10 41Z" fill="#8d1a1f"/>
<g fill="none" stroke="#e8654a" stroke-width="1.5">${row(13, (i) => 8 + i * 7).map((x) => `<path d="M${x} ${(47 + 4 * Math.sin((x / 100) * Math.PI)).toFixed(1)}v9"/>`).join('')}</g>`,
  },
  // Bell about 1 m across, four ribbon arms to 10 m.
  phantomJelly: {
    tall: true, box: [0, 0, 22, 100],
    svg: `<g fill="#7a2330"><path d="M8 7C6 22 1 34 3 50C4.5 62 1.5 74 3 92C5 78 7 66 6 52C5 38 9 24 10.5 8Z"/><path d="M12 8C13 24 19 36 18 52C17 66 21 78 18.5 96C16 82 14 68 14.5 54C15 40 12 24 10.5 8Z"/></g>
<g fill="#9c3342"><path d="M9.5 7C10 26 5.5 40 7.5 58C9 70 7 82 9 100C11 84 11.5 72 10.5 58C9.5 42 12.5 26 12 7Z"/><path d="M11.5 7C12.5 20 15.5 34 13.5 47C12 60 14.5 72 13 88C11.5 74 10.5 62 11.5 48C12.5 34 10.5 20 10 7Z"/></g>
<path d="M6.3 8.400C5.8 3.4 8 0 11 0C14 0 16.2 3.4 15.7 8.400C14 9.6 8 9.6 6.3 8.400Z" fill="#b8475a"/><path d="M8 3.500C9 1.8 10.5 1.3 12 1.8" fill="none" stroke="#dc8b98" stroke-width=".7" stroke-linecap="round"/>`,
  },
  enypniastes: {
    tall: true, box: [0, 0, 78, 100],
    svg: `<path d="M17 24C5 20 2 9 8 5C13 2 17 7 22 5C27 1 33 5 39 4C45 5 51 1 56 5C61 7 65 2 70 5C76 9 73 20 61 24C52 28 26 28 17 24Z" fill="#e98f86"/>
<g fill="none" stroke="#f6c3ba" stroke-width="1.7" stroke-linecap="round"><path d="M10 8L15 20M22 7L24 21M33 6L34 22M45 6L44 22M56 7L54 21M68 8L63 20"/></g>
<path d="M18 21C26 26 52 26 60 21C67 36 66 60 58 78C53 90 46 97 39 97C32 97 25 90 20 78C12 60 11 36 18 21Z" fill="#d6565b" opacity=".88"/>
<path d="M27 27C22 44 24 62 30 78C24 66 19 46 22 28Z" fill="#f1a49b" opacity=".75"/>
<path d="M39 28C33 40 46 48 38 58C31 66 46 72 39 84" fill="none" stroke="#6f1f2c" stroke-width="4.6" stroke-linecap="round" opacity=".8"/>
<path d="M20 74C11 74 7 81 9 87C14 85 17 90 22 88C25 93 29 91 32 95L27 86ZM58 74C67 74 71 81 69 87C64 85 61 90 56 88C53 93 49 91 46 95L51 86Z" fill="#e98f86"/>
<g fill="none" stroke="#f3c9c1" stroke-width="2.4" stroke-linecap="round"><path d="M33 23C31 28 28 30 26 33M39 23V32M45 23C47 28 50 30 52 33"/></g>`,
  },
  // Three tubes in a clump; the tallest is 100 units, without its red plume.
  tubeworm: {
    tall: true, box: [0, -9, 24, 109],
    svg: `<g fill="none" stroke="#efeadd" stroke-linecap="butt"><path d="M12 0C11 30 13 60 11.5 100" stroke-width="2.4"/><path d="M6.5 26C6 50 8.5 72 8.5 100" stroke-width="2.2"/><path d="M18.5 38C19 60 15.5 78 15 100" stroke-width="2.2"/></g>
<g fill="none" stroke="#c7bfab" stroke-width=".5"><path d="M10.8 12h2.400M10.9 24h2.400M11.2 38h2.400M11.3 52h2.400M11.1 66h2.400M10.7 80h2.400M5.4 40h2.200M6 56h2.200M7 74h2.200M17.5 54h2.200M16.5 70h2.2"/></g>
<path d="M12 1C9.5-1 9.3-5.5 12-9C14.7-5.5 14.5-1 12 1ZM6.5 27C4.2 25 4 21 6.5 17.500C9 21 8.8 25 6.5 27ZM18.5 39C16.2 37 16 33 18.5 29.500C21 33 20.8 37 18.5 39Z" fill="#c8322b"/><path d="M12 0V-7M6.5 26V19.500M18.5 38V31.5" stroke="#f0907f" stroke-width=".5" fill="none"/>`,
  },

  bristlemouth: {
    box: [0, 0, 100, 20],
    svg: `<path d="M52 3L58 0L66 5ZM50 14L58 18L78 13ZM84 9L100 2L94 9.500L100 18L84 11Z" fill="#6d6058" opacity=".85"/>
<path d="M1 8C6 4 14 2.5 24 3C46 4 68 6.5 86 8.600L86 11.400C68 14 46 16 26 15.500C20 15.3 16 14.5 13 13Z" fill="#4d423d"/><path d="M1 8C8 9 16 10.5 23 13.500L13 17C8 14.5 3 11 1 8Z" fill="#3a302c"/>
<path d="M1.5 8.300C9 9.4 17 11 23 13.6" fill="none" stroke="#17110f" stroke-width=".9"/><g stroke="#f1ece2" stroke-width=".45">${row(10, (i) => `<path d="M${3.5 + i * 1.9} ${(8.7 + i * 0.42).toFixed(1)}l.3 1.7"/>`).join('')}</g>
<circle cx="7" cy="5.9" r="1.15" fill="#dce6e8"/><circle cx="7" cy="5.9" r=".7" fill="#0f0b0a"/><path d="M24 4C26 8 26 12 24 15" fill="none" stroke="#2f2623" stroke-width=".7"/>
${dots(row(16, (i) => [26 + i * 3.5, Number((14.2 - i * 0.16).toFixed(1))]), 0.8, '#bff0df')}`,
  },
  fangtooth: {
    box: [0, 0, 100, 64],
    svg: `<path d="M44 7C54 0 68 3 76 13L70 18ZM60 53C66 61 74 60 79 52L72 45ZM83 27L100 15L95 31L100 48L83 37Z" fill="#3b2c28"/>
<path d="M5 24C10 9 26 3 42 5C60 8 74 18 85 27L85 37C74 45 60 54 42 58C28 60 15 56 9 47Z" fill="#4a3832"/>
<path d="M5 24L25 35L30 47L9 50C4 42 3 32 5 24Z" fill="#160d0b"/><path d="M9 47C14 44 22 44 31 46C30 54 22 58 15 55C12 53 10 50 9 47Z" fill="#5a453e"/>
<g fill="#f3ede0"><path d="M8 25.500l2.6 14 2.2-12ZM14 29l1.8 9 2-7ZM19.5 31.500l1.4 6 1.8-4.500ZM12 47.500l1.5-17 2.8 16.500ZM18.5 46l1.6-11 2.3 10.500ZM24.5 46l1.3-6 1.7 6Z"/></g>
<circle cx="25" cy="20" r="3" fill="#8fa9b8"/><circle cx="25" cy="20" r="1.7" fill="#0d0a0a"/>
<g fill="none" stroke="#2e211d" stroke-width="1" stroke-linecap="round"><path d="M34 12C40 20 41 36 35 47M30 14L37 24M31 24L39 30"/></g><path d="M40 32C48 29 56 31 60 36C55 42 46 42 40 38Z" fill="#2e211d"/><path d="M42 19C56 19 70 25 84 31" fill="none" stroke="#7a645b" stroke-width="1.1" stroke-linecap="round"/>`,
  },
  viperfish: {
    body: 88, box: [-1, -12, 101, 40],
    svg: `<path d="M20 5C22-6 14-12 3-7" fill="none" stroke="#8fb4bd" stroke-width=".7" stroke-linecap="round"/><circle cx="2.6" cy="-6.8" r="1.5" fill="#d8fbff"/>
<path d="M20 5L25-3L29 5.500ZM74 11L79 8L82 11.500ZM72 16L78 20L83 15.500ZM87 12.500L100 6L95 14L100 23L87 14.500Z" fill="#6f8f98" opacity=".9"/><path d="M34 18L40 26L42 17.500Z" fill="#6f8f98" opacity=".9"/>
<path d="M3 5C6 1 13 1 19 4C38 5 64 8 88 12.300L88 14.700C64 18 40 20 20 18L12 15Z" fill="#33505a"/><path d="M20 13C42 14.5 66 14.5 88 13.800L88 14.700C64 18 40 20 20 18L15 16Z" fill="#8fb4bd"/>
<g fill="none" stroke="#5f828c" stroke-width=".45">${row(11, (i) => 25 + i * 5.5).map((x) => `<path d="M${x} ${(5.5 + (x - 20) * 0.09).toFixed(1)}l2.6 ${(4.5 - (x - 20) * 0.03).toFixed(1)}l-2.6 ${(4.5 - (x - 20) * 0.04).toFixed(1)}"/>`).join('')}</g>
<path d="M3 5L16 11L20 18C15 21 9 20.5 4 18Z" fill="#10191d"/><path d="M1 15.500C7 17 13 17.5 18 16.500L20 18.500C14 22 6 21.5 1.5 18.500Z" fill="#3d5d67"/>
<g fill="none" stroke="#f1f7f7" stroke-width=".8" stroke-linecap="round"><path d="M4.5 5.500C4 10 4.3 13 5.2 16.500M8 7.200l.5 5.500M11 8.700l.5 4M2.2 16C1.4 10 2 5 3.8 1M6 17.300C5.6 13 6 10 7 8M10 17.600l.5-6"/></g>
<circle cx="11" cy="4.8" r="1.9" fill="#dbe9ec"/><circle cx="11" cy="4.8" r="1.2" fill="#0c1518"/>
${dots(row(22, (i) => [22 + i * 2.9, Number((17.3 - i * 0.12).toFixed(1))]), 0.6, '#d8fbff')}`,
  },
  loosejaw: {
    box: [0, 0, 100, 34],
    svg: `<path d="M66 6L76 0L85 6ZM66 18L76 25L85 17ZM87 10L100 4L95 12L100 21L87 14Z" fill="#453a3b"/><path d="M24 15L30 24L33 15Z" fill="#453a3b"/>
<path d="M4 9C7 4 13 3 20 4C44 4 68 7 88 10.500L88 13.500C68 18 46 19 26 17L18 14Z" fill="#2b2324"/><path d="M4 9L17 13" stroke="#0f0b0b" stroke-width="1.1" fill="none"/>
<path d="M21 14C17 20 11 27 3 32" fill="none" stroke="#3b3031" stroke-width="2" stroke-linecap="round"/><path d="M20 16C16 14 12 13.5 9 12" fill="none" stroke="#8d5a56" stroke-width=".9"/>
<g stroke="#f3ede0" stroke-width=".7" stroke-linecap="round"><path d="M5 9.800l.5 4M8.5 10.800l.4 3M12 11.700l.4 2.600M15 12.600l.3 2.200M4 31L3.4 25.500M8 28.200L6.8 23.500M12 24.600L10.8 20.800M15.5 21L14.5 18"/></g>
<circle cx="11" cy="6.8" r="2" fill="#cbd8da"/><circle cx="11" cy="6.8" r="1.25" fill="#0d0a0a"/><path d="M9.5 9.700C12 9.2 15.5 9.6 17 11C14.5 12.2 11 11.8 9.5 9.700Z" fill="#ef4030"/><ellipse cx="17.6" cy="8" rx="1.5" ry=".9" fill="#7ef0a4"/>
${dots(row(18, (i) => [28 + i * 3.2, Number((16.6 - i * 0.2).toFixed(1))]), 0.45, '#a9c9e8')}`,
  },
  searobin: {
    box: [0, 0, 100, 40],
    svg: `<path d="M38 9L42 0L47 9ZM50 10C58 6 72 9 84 14L52 16ZM88 14.500L100 9L97 16L100 24L88 17.500Z" fill="#e5774f"/><path d="M50 22L62 27L82 18Z" fill="#e5774f"/>
<path d="M0 17L16 14C22 8 32 7 40 9C58 11 74 13 90 14.500L90 17.500C74 21 56 25 40 25C30 26 22 25 15 22L0 20L11 18.500Z" fill="#cf4f33"/>
<path d="M15 22C22 25 30 26 40 25C56 25 74 21 90 17.500L90 16.500C70 19 50 21 34 21Z" fill="#f0b295"/>
<g fill="#f3c5a6" stroke="#9c3522" stroke-width=".35">${row(13, (i) => 36 + i * 4.1).map((x) => { const y = 10 + (x - 36) * 0.09, b = 19.5 - (x - 36) * 0.045; return `<path d="M${x.toFixed(1)} ${(y + 1).toFixed(1)}l3.6-2-.6 3.400ZM${x.toFixed(1)} ${b.toFixed(1)}l3.6-2-.6 3.400Z"/>`; }).join('')}</g>
<path d="M32 18C38 17 52 24 55 34C46 38 34 32 30 24Z" fill="#a83823" stroke="#f0b295" stroke-width=".7"/><g fill="none" stroke="#f0b295" stroke-width=".6"><path d="M32 21L50 35M33 20L54 32M31 23L43 34"/></g>
<g fill="none" stroke="#d9603f" stroke-width="1.3" stroke-linecap="round"><path d="M28 24C26 29 23 33 20 38M30 25C30 31 28 35 26 39"/></g>
<g fill="none" stroke="#f3c5a6" stroke-width=".8" stroke-linecap="round"><path d="M12 21C10 25 7 27 3 28M10.5 24.500L9 29M8 26.500L6 31M15 22C14 27 12 30 9 33M13.5 27L15 31"/></g>
<circle cx="23" cy="12.5" r="3.6" fill="#f3e6c8"/><circle cx="23" cy="12.5" r="2.3" fill="#10141c"/>`,
  },
  // A free-swimming male: slim, no lure, with big nostrils in front of the eyes.
  anglerMale: {
    box: [0, 0, 100, 40],
    svg: `<path d="M56 6L66 0L74 9ZM58 32L68 38L75 27ZM80 14L100 5L95 19L100 34L80 23Z" fill="#6c5753" opacity=".85"/>
<path d="M2 20C6 10 18 5 32 5C52 5 70 11 84 15.500L84 22.500C70 28 52 34 32 34C16 34 5 29 2 20Z" fill="#4c3b38"/><path d="M2 21C8 23 14 23 20 21" fill="none" stroke="#1d1412" stroke-width="1.5" stroke-linecap="round"/>
<g stroke="#f3ede0" stroke-width="1" stroke-linecap="round"><path d="M3 18.500L.5 17M3.5 23L1 24.500M5.5 25L3.5 27"/></g><ellipse cx="9.5" cy="14.5" rx="3.2" ry="2.6" fill="#8d736c"/><ellipse cx="9.5" cy="14.5" rx="1.7" ry="1.3" fill="#2a1e1c"/>
<circle cx="18" cy="14" r="3.7" fill="#cfdadd"/><circle cx="18" cy="14" r="2.4" fill="#100b0b"/><path d="M36 20C42 17 48 19 50 23C46 27 40 27 36 24Z" fill="#6c5753"/>`,
  },
};
