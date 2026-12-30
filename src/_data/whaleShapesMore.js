// More whale drawings, for "Which whale did I see?" on the types of whales page. Drawing: Marine Life Wonders.
// The same plan as whaleShapes.js (100 units long, facing left), kept apart so that the size comparison tool does not
// load drawings it never uses.
const tail = (cy, f, notch = 2) => ` C95.6,${cy - 2.3} 98,${(cy - f + 1.4).toFixed(1)} 100,${cy - f} C99.6,${(cy - f + 1.8).toFixed(1)} ${100 - notch},${cy - 1.4} ${100 - notch},${cy} C${100 - notch},${cy + 1.4} 99.6,${(cy + f - 1.8).toFixed(1)} 100,${cy + f} C97.8,${(cy + f - 1.2).toFixed(1)} 95.6,${cy + 2.3} 93.4,${cy + 1}`;
const draw = (id, body, pale, extras = '') => `<g class="ws ws-${id}"><clipPath id="ws-clip-${id}"><path d="${body}"/></clipPath><path class="ws-b" d="${body}"/>${pale ? `<g clip-path="url(#ws-clip-${id})">${pale}</g>` : ''}${extras}<path class="ws-e" d="${body}"/></g>`;
const shapes = {};
// Bryde's whale and Rice's whale: like a sei whale, with three ridges on top of the head.
{
  const body = 'M0,19.4 C4,16.6 10,13.6 16,12 C24,10.2 32,9.5 40,9.6 C50,9.8 60,10.8 67,12.4 C68.6,11.2 70.6,10 72.8,9.6 C72,10.8 72.2,12.2 73.4,13.6 C80,15 87,16.8 93.4,17.8' + tail(18.8, 6.2) + ' C86,21.2 78,22.8 70,23.8 C58,25.3 46,25.8 36,25.5 C26,25.2 16,24.2 9,22.8 C5,22 1.4,20.8 0,19.4 Z';
  shapes['brydes-whale'] = { box: [0, 7, 100, 25], svg: draw('brydes-whale', body, '<path class="ws-p" d="M-1,20.6 C8,22.6 16,21.8 22,20.4 C34,22.6 50,22.6 66,21.4 C78,20.4 88,19.4 94,19 L94,30 L-1,30 Z"/><path class="ws-pleat" d="M4,22 C14,24 28,24.6 48,23.6"/><path class="ws-pleat" d="M4,17.6 C9,15.2 14,13.6 19,12.8 M5,18.6 C10,16.6 15,15.2 20,14.4 M3,17.4 C8,14.6 12,13 17,12"/>', '<path class="ws-l" d="M0.6,19.8 C6,21.4 13,21 19,19.2"/><path class="ws-eye" d="M20.6,18.8 v.1"/><path class="ws-b" d="M24.1,22.6 C27.7,23.9 31.4,26.4 33.4,29.2 C29.4,28.8 25.8,26.8 23.3,24.2 Z"/>') };
}
// Baird's beaked whale: long, with a bulging forehead, a long beak and a small rounded fin far back.
{
  const body = 'M0,20 C2.4,19.2 5,18.8 7.4,18.6 C8,15.6 10.4,13.4 14,12.6 C22,10.8 34,9.8 46,10.2 C56,10.6 64,11.8 69.6,13 C70.6,11.4 72.2,10.4 74.4,10.2 C74.6,11.6 75,13 76,14.2 C82,15.4 88,17 93.4,18' + tail(19, 7, 0.6) + ' C86,21.8 76,24 64,25.4 C52,26.8 40,26.8 30,26 C20,25.2 12,23.6 7,22 C4,21.4 1.4,20.9 0,20 Z';
  shapes['bairds-beaked-whale'] = { box: [0, 8, 100, 22], svg: draw('bairds-beaked-whale', body, '<path class="ws-scar" d="M26,13 l7,3 M34,18 l8,-3 M44,13 l8,3 M50,19 l8,-2 M58,14 l7,3 M22,18 l6,2"/>', '<path class="ws-l" d="M0.4,20.2 C3.4,20.8 7,20.6 10,19.4"/><path class="ws-eye" d="M12.6,18 v.1"/><path class="ws-b" d="M22,23.6 C24.8,24.6 27.2,26.8 28.2,29 C25.4,28.8 22.8,27 21.4,24.8 Z"/>') };
}
// Northern bottlenose whale: a big bulbous forehead over a short beak, and a hooked fin two thirds back.
{
  const body = 'M0,20.8 C2.2,19.8 4.6,19.4 6.4,19.2 C5.4,15.6 6.4,11.6 10.4,10 C14,8.8 18,9 22,9.6 C32,8.8 42,9 52,10 C57,10.6 61,11.2 64.4,12 C66,10 68.2,8.4 71,8 C70,10 70.2,12 71.6,13.8 C80,15.4 87,17 93.4,18.2' + tail(19.2, 7, 0.6) + ' C86,22.2 76,25 64,26.8 C52,28.4 40,28.4 30,27.6 C20,26.8 11,24.8 6,23 C3.6,22.4 1.2,21.8 0,20.8 Z';
  shapes['northern-bottlenose-whale'] = { box: [0, 6, 100, 25], svg: draw('northern-bottlenose-whale', body, '<path class="ws-p" d="M-1,8 L10,8 C13,12 12,18 9,23 L-1,24 Z"/>', '<path class="ws-l" d="M0.4,21 C3.2,21.6 6.4,21.2 9,20"/><path class="ws-eye" d="M12.4,18.6 v.1"/><path class="ws-b" d="M22,25.2 C24.8,26 27.2,28.2 28.2,30.4 C25.4,30.2 22.8,28.4 21.4,26.2 Z"/>') };
}
// Pygmy right whale: small, with an arched jaw and a small hooked fin three quarters of the way back.
{
  const body = 'M0,20.6 C3,16.6 8,12.8 14,10.8 C22,8.8 32,8.4 42,8.8 C54,9.4 64,11 71,12.8 C72.6,11.2 74.6,10.2 77,10 C76.2,11.4 76.6,12.8 78,14.4 C84,15.8 89,17 93.4,18' + tail(19, 7) + ' C86,22 76,25 64,27 C52,28.8 40,29 30,28.4 C20,27.6 10,26 5,24 C2.4,23 0.6,21.8 0,20.6 Z';
  shapes['pygmy-right-whale'] = { box: [0, 7, 100, 25], svg: draw('pygmy-right-whale', body, '<path class="ws-p" d="M-1,22 C8,25 20,25 32,24.4 C50,24.2 70,22.4 94,19.2 L94,32 L-1,32 Z"/>', '<path class="ws-l" d="M0.6,20.8 C6,15.4 14,14.6 20,18 C21.6,19.2 22.4,20.4 22.8,21.6"/><path class="ws-eye" d="M24,20.6 v.1"/><path class="ws-b" d="M24,25.8 C27.4,27 30.6,29 31.6,31.6 C28,31.4 24.6,29.8 23,27.6 Z"/>') };
}
export default shapes;
