// The drawings on the deep-sea pages that a visitor can change: the depth column, the building hung in the water,
// the shrinking balloon and the color test. The build (src/_data/seaTool.js) and the browser run this same file,
// so the finished pictures in the HTML and the ones a visitor makes cannot differ. Nothing is sent or stored.
var SEA = (function () {
  var FT = 0.3048, AVERAGE = 3682, DEEPEST = 10935;
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function num(n, d) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); }
  // Depths that the rest of the site gives as a round number of feet. ft: a landmark's own figure in feet, if it has one.
  var ROUND = { 200: 660, 610: 2000, 1000: 3300, 4000: 13100, 6000: 19700 };
  function feet(m, ft) { return num(ft || ROUND[m] || m / FT); }
  function len(m, unit, ft) { return unit === 'ft' ? feet(m, ft) + ' ft' : num(m) + ' m'; }
  // A depth someone typed: one decimal place below 100, so that 1.5 feet does not read as 2 feet (0 meters).
  function fine(n) { return num(n, n < 100 ? 1 : 0).replace(/\.0$/, ''); }
  function typed(m, unit) { var f = ROUND[Math.round(m)] && Math.abs(m - Math.round(m)) < 0.41 && m >= 200 ? feet(Math.round(m)) : fine(m / FT); return unit === 'ft' ? fine(m / FT) + ' feet (' + fine(m) + ' meters)' : fine(m) + ' meters (' + f + ' feet)'; }
  function both(m, unit, ft) { return unit === 'ft' ? feet(m, ft) + ' feet (' + num(m) + ' meters)' : num(m) + ' meters (' + feet(m, ft) + ' feet)'; }

  // Pressure, by NOAA's rule: one more atmosphere for every 33 feet (10.06 m) of seawater.
  function atm(m) { return 1 + m / 10.06; }

  // How far a balloon of air shrinks. Down to about 1,000 m the gas follows Boyle's law. Deeper, its molecules are
  // packed so close that it resists. Densities of nitrogen (four fifths of air) at 4 degrees C, in kg per cubic meter,
  // from the NIST Chemistry WebBook, at 1, 51, 101 ... 1,101 atmospheres.
  var N2 = [1.2323, 63.686, 125.80, 184.60, 237.91, 284.94, 325.94, 361.64, 392.87, 420.43, 444.95, 466.96, 486.89, 505.07, 521.75, 537.17, 551.48, 564.83, 577.35, 589.12, 600.24, 610.77, 620.76];
  function squeeze(m) { // the share of its surface volume that a balloon keeps
    var a = Math.min(atm(m), 1101), i = Math.min(Math.floor((a - 1) / 50), N2.length - 2), f = (a - 1 - i * 50) / 50;
    return N2[0] / (N2[i] + (N2[i + 1] - N2[i]) * f);
  }
  function fraction(v) { var n = 1 / v; return n < 1.05 ? 'its full volume' : '1/' + num(n, n < 10 && Math.abs(n - Math.round(n)) > 0.06 ? 1 : 0) + ' of its volume'; }
  function balloon(m) {
    var v = squeeze(m), r = 92 * Math.pow(v, 1 / 3), k = Math.max(r / 92, 0.02);
    return '<svg viewBox="0 0 240 224" role="img" aria-label="A balloon of air at this depth, drawn inside a dashed outline of its size at the surface">' +
      '<circle cx="120" cy="112" r="92" fill="none" stroke="#83C5BE" stroke-width="1.6" stroke-dasharray="5 5"/>' +
      '<g transform="translate(120 112) scale(' + k.toFixed(4) + ')"><path d="M0-92C52-92 92-52 92-2C92 46 46 84 9 92L-9 92C-46 84-92 46-92-2C-92-52-52-92 0-92Z" fill="#E58B76"/><path d="M-9 91L9 91L14 106L-14 106Z" fill="#c96f5a"/><path d="M-60-20C-56-46-38-62-18-68" fill="none" stroke="#fbe3dc" stroke-width="9" stroke-linecap="round"/></g></svg>';
  }

  // The depth column: the whole ocean to scale, with landmarks. o: { marks, zones, depth, unit, width, hung }
  function column(o) {
    var W = o.width || 340, H = 760, TOP = 14, k = (H - TOP - 16) / DEEPEST, bar = Math.min(150, W * 0.3), lx = bar + 22, unit = o.unit || 'm';
    var y = function (d) { return TOP + d * k; }, marks = o.marks;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="group" aria-label="The ocean to scale, from sea level to 10,935 meters.">';
    o.zones.forEach(function (z) { s += '<rect x="0" y="' + y(z.from).toFixed(1) + '" width="' + bar + '" height="' + (y(Math.min(z.to, DEEPEST)) - y(z.from)).toFixed(1) + '" fill="' + z.fill + '"/>'; });
    s += '<rect x="0" y="0" width="' + bar + '" height="' + TOP + '" fill="#E7F3F2"/>';
    var ly = [], gap = 19;
    marks.forEach(function (m, i) { var t = y(m.d) + 4; if (i && t < ly[i - 1] + gap) t = ly[i - 1] + gap; ly.push(t); });
    var last = ly.length - 1;
    if (ly[last] > H - 4) { ly[last] = H - 4; for (var j = last; j > 0; j--) if (ly[j - 1] > ly[j] - gap) ly[j - 1] = ly[j] - gap; }
    marks.forEach(function (m, i) {
      var my = y(m.d).toFixed(1), on = Math.abs(m.d - o.depth) < 1;
      s += '<line x1="0" x2="' + bar + '" y1="' + my + '" y2="' + my + '" stroke="' + (m.dashed ? '#E58B76' : 'rgba(231,243,242,.55)') + '" stroke-width="1"' + (m.dashed ? ' stroke-dasharray="4 3"' : '') + '/>' +
        '<path d="M' + bar + ' ' + my + 'L' + (lx - 5) + ' ' + (ly[i] - 4).toFixed(1) + '" stroke="#9fb6bd" fill="none"/>' +
        '<g class="dmark" data-d="' + m.d + '"' + (o.live ? ' tabindex="0" role="button" aria-label="Go to ' + esc(m.name) + '"' : '') + '><text x="' + lx + '" y="' + ly[i].toFixed(1) + '" font-size="13" fill="' + (on ? '#137382' : '#203540') + '" font-weight="' + (on ? 700 : 400) + '">' + len(m.d, unit, m.ft) + ' · ' + esc(m.short || m.name) + '</text></g>';
    });
    if (o.hung) s += '<rect x="' + (bar * 0.2).toFixed(1) + '" y="' + TOP + '" width="7" height="' + Math.max(2, Math.min(o.hung.h, DEEPEST) * k).toFixed(1) + '" fill="#F3ECE0"/>';
    var dy = y(o.depth).toFixed(1);
    return s + '<line x1="0" x2="' + bar + '" y1="' + dy + '" y2="' + dy + '" stroke="#E58B76" stroke-width="3"/><circle cx="' + bar / 2 + '" cy="' + dy + '" r="7" fill="#E58B76" stroke="#fff" stroke-width="2"/></svg>';
  }

  function readout(o) { // the panel beside the column: what it is like at this depth
    var d = o.depth, unit = o.unit || 'm', z = o.zones[0], near = o.marks[0], a = atm(d);
    o.zones.forEach(function (q) { if (d >= q.from) z = q; });
    o.marks.forEach(function (m) { if (m.d <= d) near = m; });
    return '<p class="readout-depth">' + len(d, unit) + '<span>' + len(d, unit === 'ft' ? 'm' : 'ft') + ' · ' + num(d / 1609.344, 1) + ' miles</span></p>' +
      '<dl class="readout-list"><dt>Zone</dt><dd>' + z.name + '</dd><dt>Light</dt><dd>' + z.light + '</dd><dt>Temperature</dt><dd>' + z.temp + '</dd>' +
      '<dt>Pressure</dt><dd>' + num(a) + ' times the surface</dd></dl>' +
      '<p class="readout-note"><strong>' + esc(near.name) + '.</strong> ' + near.note + (near.url ? ' <a href="' + near.url + '">Read more</a>' : '') + '</p>';
  }

  // Something of the visitor's own, hung upside down from the surface. Outlines are one unit tall, foot at 0 and top at 1.
  var OUT = {
    building: 'M-.14 0H.14V.95H.05V1H-.05V.95H-.14Z',
    hill: 'M-.72 0L-.5 .22L-.37 .3L-.2 .66L-.09 .78L0 1L.08 .86L.2 .7L.31 .42L.5 .28L.74 0Z',
    bigben: 'M-.065 0H.065V.6H.075V.74H.06V.8L.03 .87V.91L0 1L-.03 .91V.87L-.06 .8V.74H-.075V.6H-.065Z',
    spire: 'M-.02 0H.02L.002 1H-.002Z',
    statue: 'M-.24 0H.24V.08H.17V.16H.12L.09 .46H.1V.5H.07C.09 .6 .06 .7 .045 .78C.05 .8 .045 .84 .03 .855L.045 .87L.025 .88L.02 .9L.005 .88L-.01 .895L-.015 .87L-.02 .84C-.035 .86-.06 .92-.065 .95L-.05 .96L-.065 1L-.085 .96L-.075 .945C-.075 .9-.06 .83-.04 .79C-.07 .7-.09 .6-.07 .5H-.1V.46H-.09L-.12 .16H-.17V.08H-.24Z',
    shard: 'M-.11 0H.11L.016 1L.004 .955L-.012 .985Z',
    empire: 'M-.145 0H.145V.13H.115V.24H.09V.62H.07V.72H.045V.81H.022V.86H.008L.003 1H-.003L-.008 .86H-.022V.81H-.045V.72H-.07V.62H-.09V.24H-.115V.13H-.145Z',
    eiffel: 'M-.19 0H-.115C-.1 .05-.06 .08 0 .08C.06 .08 .1 .05 .115 0H.19C.15 .1 .115 .18 .1 .2H.105V.22H.09C.065 .3 .058 .34 .055 .36H.06V.38H.05C.03 .56 .02 .75 .016 .85H.024V.89H.01L.003 1H-.003L-.01 .89H-.024V.85H-.016C-.02 .75-.03 .56-.05 .38H-.06V.36H-.055C-.058 .34-.065 .3-.09 .22H-.105V.2H-.1C-.115 .18-.15 .1-.19 0Z',
    burj: 'M-.1 0H.1V.12H.08V.24H.068V.36H.055V.48H.042V.58H.03V.68H.018V.77H.01L.003 1H-.003L-.01 .77H-.018V.72H-.03V.63H-.042V.53H-.055V.42H-.068V.3H-.08V.18H-.1Z',
  };
  var SPANS = [20, 50, 100, 200, 400, 600, 1000, 1500, 2500, 5000, 8000, 11400];
  function hang(o) { // o: { item: { name, h, kind }, marks: [{ d, short, name }], unit, width }
    var W = o.width || 340, H = 430, TOP = 26, h = Math.min(o.item.h, DEEPEST), unit = o.unit || 'm', i, span = SPANS[SPANS.length - 1];
    for (i = 0; i < SPANS.length; i++) if (SPANS[i] >= h * 1.12) { span = SPANS[i]; break; }
    var k = (H - TOP - 10) / span, y = function (d) { return TOP + d * k; }, cx = Math.min(W * 0.27, 190);
    var id = 'hw' + (o.id || ''), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.item.name) + ', ' + both(o.item.h, unit, o.item.ft) + ', hung upside down from the surface of the sea, to scale">';
    s += '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + TOP + '" y2="' + y(1000).toFixed(0) + '"><stop offset="0" stop-color="#7fc4cb"/><stop offset=".2" stop-color="#167D8D"/><stop offset=".6" stop-color="#103B50"/><stop offset="1" stop-color="#071D2B"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + TOP + '" fill="#E7F3F2"/><rect y="' + TOP + '" width="' + W + '" height="' + (H - TOP) + '" fill="url(#' + id + ')"/><text x="' + (W - 8) + '" y="17" text-anchor="end" font-size="13" fill="#203540">Sea surface</text>';
    var prev = TOP + 4;
    o.marks.forEach(function (m) {
      if (!m.d || m.d > span * 0.985) return;
      var my = y(m.d); if (my < prev + 17) return; prev = my;
      s += '<line x1="0" x2="' + W + '" y1="' + my.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="#dceaec" stroke-opacity=".55" stroke-dasharray="3 4"/><text x="' + (W - 8) + '" y="' + (my - 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#fff">' + len(m.d, unit, m.ft) + ' · ' + esc(m.short || m.name) + '</text>';
    });
    var hp = h * k, wide = Math.max(hp, 1);
    if (o.item.kind === 'dive') s += '<line x1="' + cx + '" x2="' + cx + '" y1="' + TOP + '" y2="' + y(h).toFixed(1) + '" stroke="#F3ECE0" stroke-width="2.5"/><circle cx="' + cx + '" cy="' + y(h).toFixed(1) + '" r="6" fill="#E58B76" stroke="#fff" stroke-width="1.5"/>';
    else s += '<path transform="translate(' + cx + ' ' + TOP + ') scale(' + Math.min(wide, o.item.kind === 'hill' ? 78 : cx - 4).toFixed(2) + ' ' + hp.toFixed(2) + ')" d="' + OUT[o.item.kind || 'building'] + '" fill="#F3ECE0"/>';
    var ty = Math.min(y(h) + 17, H - 8);
    return s + '<text x="' + cx + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#ffd9cd" stroke="#071D2B" stroke-width="3" paint-order="stroke">' + len(o.item.h, unit, o.item.ft) + '</text></svg>';
  }
  function hangText(item, unit) {
    var h = item.h, n = item.name;
    if (!(h > 0)) return '';
    if (h > DEEPEST) return '<strong>' + esc(n) + ' would not fit.</strong> At ' + both(h, unit) + (item.kind === 'dive' ? ' it is deeper than the deepest part of the ocean.' : ' it is taller than the deepest part of the ocean is deep.');
    var dive = item.kind === 'dive', zone = h <= 200 ? 'It stays inside the sunlight zone, which ends at ' + len(200, unit) + '.' : h <= 1000 ? 'It passes the end of the sunlight zone at ' + len(200, unit) + ' and stops in the twilight zone.' : h <= 4000 ? 'It passes the last trace of sunlight at ' + len(1000, unit) + '.' : h <= 6000 ? 'It reaches the abyssal zone.' : 'It reaches the hadal zone, found only in trenches.';
    var times = function (d) { var t = d / h; return t < 10 ? num(t, 1) : num(t); };
    var tail = dive ? 'The average seafloor is ' + times(AVERAGE) + ' times deeper, and the Challenger Deep ' + times(DEEPEST) + ' times.'
      : 'You would need ' + times(AVERAGE) + ' of them, end to end, to touch the average seafloor, and ' + times(DEEPEST) + ' to touch the bottom of the Challenger Deep.';
    if (h > AVERAGE) tail = 'It goes past the average seafloor, ' + len(AVERAGE, unit) + ' down.';
    return '<strong>' + esc(n) + ' reaches ' + (h < 30 ? typed(h, unit) : both(h, unit, item.ft)) + ' down.</strong> ' + zone + ' ' + tail;
  }

  // The color test. LIGHT: how fast each wavelength of light is lost, per meter.
  // Austin and Petzold, 1984, Table 6: Jerlov type I (the clearest possible seawater) and coastal type 1.
  var LIGHT = {
    wave: [400, 425, 450, 475, 500, 525, 550, 575, 600, 625, 650, 675, 700],
    ocean: [0.0217, 0.0185, 0.0176, 0.0184, 0.0280, 0.0504, 0.0640, 0.0931, 0.2408, 0.3174, 0.3559, 0.4372, 0.6513],
    coast: [0.2516, 0.2374, 0.2048, 0.1700, 0.1486, 0.1461, 0.1415, 0.1596, 0.3057, 0.3922, 0.4525, 0.5257, 0.6896],
  };
  var sig = function (w, c, s) { return 1 / (1 + Math.exp(-(w - c) / s)); }, bell = function (w, c, s) { return Math.exp(-0.5 * Math.pow((w - c) / s, 2)); };
  var PAINT = { // how much of each wavelength a surface of that color sends back
    red: function (w) { return 0.03 + 0.85 * sig(w, 605, 7); },
    orange: function (w) { return 0.03 + 0.87 * sig(w, 572, 7); },
    yellow: function (w) { return 0.04 + 0.88 * sig(w, 512, 8); },
    green: function (w) { return 0.04 + 0.6 * bell(w, 530, 26); },
    blue: function (w) { return 0.05 + 0.7 * bell(w, 452, 30); },
    white: function () { return 0.92; },
  };
  function xyz(w) { // the eye's response to one wavelength (Wyman, Sloan and Shirley, 2013)
    var g = function (c, a, b) { var t = (w - c) * (w < c ? a : b); return Math.exp(-0.5 * t * t); };
    return [0.362 * g(442, 0.0624, 0.0374) + 1.056 * g(599.8, 0.0264, 0.0323) - 0.065 * g(501.1, 0.049, 0.0382), 0.821 * g(568.8, 0.0213, 0.0247) + 0.286 * g(530.9, 0.0613, 0.0322), 1.217 * g(437, 0.0845, 0.0278) + 0.681 * g(459, 0.0385, 0.0725)];
  }
  function kd(water, w) { var L = LIGHT[water], W = LIGHT.wave, i = 0; while (i < W.length - 2 && w > W[i + 1]) i++; return L[i] + (L[i + 1] - L[i]) * Math.max(0, Math.min(1, (w - W[i]) / (W[i + 1] - W[i]))); }
  function sum(water, z, fn) { var o = [0, 0, 0]; for (var w = 400; w <= 700; w += 10) { var e = Math.exp(-kd(water, w) * z) * fn(w), c = xyz(w); o[0] += e * c[0]; o[1] += e * c[1]; o[2] += e * c[2]; } return o; }
  var one = function () { return 1; };
  function light(water, z) { return sum(water, z, one)[1] / sum(water, 0, one)[1]; } // the share of surface brightness left
  function rgb(water, z, fn) {
    var w0 = sum(water, 0, one), c = sum(water, z, fn), gain = Math.pow(light(water, z), -0.56); // eyes adjust to the dark, but not fully
    var X = c[0] / w0[0] * 0.9505 * gain, Y = c[1] / w0[1] * gain, Z = c[2] / w0[2] * 1.089 * gain;
    var v = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z], low = Math.min(v[0], v[1], v[2]);
    if (low < 0) v = v.map(function (q) { return q - low; });
    var gray = 0.16 * (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]); v = v.map(function (q) { return q * 0.84 + gray; }); // water scatters light, so nothing looks pure
    var top = Math.max(v[0], v[1], v[2], 1);
    return '#' + v.map(function (q) { q /= top; q = q <= 0.0031308 ? 12.92 * q : 1.055 * Math.pow(q, 1 / 2.4) - 0.055; return ('0' + Math.round(Math.max(0, Math.min(1, q)) * 255).toString(16)).slice(-2); }).join('');
  }
  function paint(color, z, water) { return rgb(water || 'ocean', z, PAINT[color]); }
  function sea(z, water) { water = water || 'ocean'; var lo = Math.min.apply(null, LIGHT[water]); return rgb(water, z + 3, function (w) { return 0.34 * lo / kd(water, w); }); }

  // What a color looks like, in words, from how much of its own light is left.
  var BAND = { red: 650, orange: 600, yellow: 575, green: 525, blue: 475 };
  function left(color, z, water) { return Math.exp(-kd(water || 'ocean', BAND[color]) * z); }
  function look(color, z, water) {
    var c = water === 'coast', s = BAND[color] ? left(color, z, water) : 0;
    if (c && light('coast', z) < 0.012) return 'almost too dark to see';
    if (color === 'red') return s > 0.6 ? 'red' : s > 0.3 ? 'dull red' : s > 0.1 ? 'reddish brown' : s > 0.01 ? 'dark brown' : 'black';
    if (color === 'orange') return s > 0.5 ? 'orange' : s > 0.2 ? 'brownish orange' : s > 0.03 ? 'brown' : s > 0.005 ? 'dark grayish brown' : 'black';
    if (color === 'yellow') return s > 0.75 ? 'yellow' : s > 0.5 ? 'yellow-green' : s > 0.05 ? 'green' : c ? 'dark green' : 'blue-green';
    if (color === 'green') return c ? (s > 0.1 ? 'green' : 'dark green') : z < 20 ? 'green' : 'blue-green';
    if (color === 'blue') return !c || s > 0.3 ? 'blue' : s > 0.05 ? 'dull blue' : 'dark blue-green';
    return z < 2 ? 'white' : (z < 10 ? 'pale ' : '') + (c ? 'green' : 'blue');
  }
  function colorText(color, what, z, water, unit) {
    var where = z < 0.5 ? 'At the surface' : 'At ' + both(z, unit || 'ft'), s = BAND[color] ? left(color, z, water) * 100 : 0;
    var thing = (color === 'orange' ? 'an ' : 'a ') + color + ' ' + (what === 'diver' ? 'wetsuit' : 'fish');
    var tail = color === 'white' ? 'White sends back whatever light is left.' : z < 0.5 ? 'All of the ' + color + ' light is still there.' : (s < 1 ? 'Less than 1%' : s < 20 ? 'Only ' + num(s) + '%' : num(s) + '%') + ' of the ' + color + ' light gets this far.';
    return '<strong>' + where + ', ' + thing + ' looks ' + look(color, z, water) + '.</strong> ' + tail;
  }
  function scene(o) { // a fish or a diver in the chosen color, in water the color of that depth
    var z = o.z, water = o.water || 'ocean', p = paint(o.color, z, water), w = paint('white', z, water), bg = sea(z, water), dark = '#0a141b', s;
    s = '<svg viewBox="0 0 360 220" role="img" aria-label="A ' + o.color + ' ' + (o.what === 'diver' ? 'wetsuit' : 'fish') + ' at ' + both(z, 'ft') + ', looking ' + look(o.color, z, water) + '"><rect width="360" height="220" fill="' + bg + '"/>';
    if (o.what === 'diver') s += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M92 122L60 114M96 146L62 156" stroke="' + dark + '" stroke-width="7"/><path d="M62 104L18 92L22 122L60 122ZM62 146L22 154L30 180L68 162Z" fill="' + dark + '" stroke="' + dark + '" stroke-width="3"/>' +
        '<path d="M196 82L262 72" stroke="' + w + '" stroke-width="20"/><path d="M196 88L262 78" stroke="' + dark + '" stroke-width="2.5" opacity=".35"/>' +
        '<path d="M192 116L140 124L84 118M192 122L142 140L88 150" stroke="' + p + '" stroke-width="21"/><path d="M256 104L196 116" stroke="' + p + '" stroke-width="40"/><path d="M250 116L228 150L268 162" stroke="' + p + '" stroke-width="14"/><path d="M272 163L280 165" stroke="' + w + '" stroke-width="12"/></g>' +
        '<circle cx="296" cy="92" r="20" fill="' + p + '"/><path d="M299 80h17q4 0 4 5v9q0 5-5 5h-16Z" fill="' + dark + '"/><path d="M304 84h11v8h-11Z" fill="' + w + '" opacity=".7"/><path d="M306 104h10v6h-10Z" fill="' + dark + '"/>' +
        '<g fill="none" stroke="' + w + '" stroke-width="2" opacity=".8"><circle cx="322" cy="70" r="6"/><circle cx="332" cy="50" r="8"/><circle cx="320" cy="28" r="10"/></g>';
    else s += '<g fill="' + p + '"><path d="M86 110L34 66Q50 110 34 154Z"/><path d="M150 62Q190 20 238 62ZM160 156Q186 190 214 156Z" opacity=".82"/><path d="M78 110C116 52 232 34 312 104Q318 110 312 116C232 186 116 168 78 110Z"/></g>' +
        '<path d="M246 72Q226 110 246 148" fill="none" stroke="' + dark + '" stroke-width="3" opacity=".45"/><path d="M206 112Q180 104 172 124Q190 136 206 122Z" fill="' + dark + '" opacity=".22"/><circle cx="276" cy="94" r="11" fill="' + w + '"/><circle cx="278" cy="94" r="6" fill="' + dark + '"/><path d="M312 114Q300 122 290 118" fill="none" stroke="' + dark + '" stroke-width="2.6" opacity=".6"/>';
    return s + '</svg>';
  }

  return { left: left, look: look, colorText: colorText, scene: scene, FT: FT, AVERAGE: AVERAGE, DEEPEST: DEEPEST, num: num, len: len, both: both, typed: typed, fine: fine, atm: atm, squeeze: squeeze, fraction: fraction, balloon: balloon, column: column, readout: readout, hang: hang, hangText: hangText, paint: paint, sea: sea, light: light, colors: Object.keys(PAINT) };
})();
