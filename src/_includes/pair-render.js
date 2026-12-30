/* Compare two animals: the picture and the sentences, built as text. The build runs this (src/_data/pairTool.js) for the
   pair in the page, and the page runs the same code when a visitor picks, so the two cannot differ. No DOM here.
   An animal: { id, name, figs: [{ id, cls, sex, m, text, label, mid, rec, part, art }] } and arts: { key: [width, height, ref] }.
   What cls, sex, mid, rec and part mean is in src/_data/fauna.js. */
var PAIR = (function () {
  var one = function (n) { return n >= 9.95 ? String(Math.round(n)) : String(Math.round(n * 10) / 10); };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var tall = function (cm) { var t = Math.round(cm / 2.54); return Math.floor(t / 12) + " ft " + (t % 12) + " in (" + Math.round(cm) + "\u00a0cm)"; };
  var low = function (n) { return /^(North (Atlantic|Pacific)|Kemp|Dall|Risso|Baird|Bryde|Cuvier|Hector|Rice|California|Austral|New Zealand|Hawaiian|Steller|Indo|Atlantic|Pacific|West Indian|Antarctic)/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1); };
  var hold = function (s) { return s.replace(/ (c?m\))/g, "\u00a0$1"); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  /* The figures that compare like with like best: the same kind first, then the same sex, then usual before longest. */
  var best = function (a, b) {
    var top = null;
    a.figs.forEach(function (x) { b.figs.forEach(function (y) {
      var s = (x.cls === y.cls ? 100 : 0) + (x.sex === y.sex ? 10 : x.sex && y.sex ? -10 : 0) + (x.cls === "usual" ? 8 : 0) + (y.cls === "usual" ? 8 : 0);
      if (!top || s > top.s) top = { s: s, x: x, y: y };
    }); });
    return [top.x, top.y];
  };
  var fig = function (a, id) { for (var i = 0; i < a.figs.length; i++) if (a.figs[i].id === id) return a.figs[i]; return null; };
  var wide = function (f, arts) { var s = arts[f.art]; return s[0] * f.m / s[2]; };
  var img = function (key, w, W, arts) { var s = arts[key]; return '<img src="/img/art/' + key + '.svg" alt="" width="' + Math.round(s[0] * 6) + '" height="' + Math.round(s[1] * 6) + '" style="width:' + r2(w / W * 100) + '%">'; };
  var cap2 = function (a, f) { return '<p class="pair-name"><b>' + a.name + "</b> <span>" + f.label + ": " + hold(f.text) + (f.mid ? ". Drawn at the middle of that" : "") + "</span></p>"; };
  var picture = function (a, f, b, g, cm, arts) {
    var h = cm / 100, W = Math.max(wide(f, arts), wide(g, arts), h * 3.4);
    return cap2(a, f) + '<div class="pair-row">' + img(f.art, wide(f, arts), W, arts) + '</div><div class="pair-row pair-you">' + img("person", 0.28 * h, W, arts) + "<span>You, " + tall(cm) + '</span></div><div class="pair-row">' + img(g.art, wide(g, arts), W, arts) + "</div>" + cap2(b, g);
  };
  var kind = function (f) { return f.cls === "usual" ? "a usual size" : f.rec ? "a record" : "the longest it can reach"; };
  var it = function (a, f) { return low(a.name) + (f.part ? "'s shell" : ""); };
  var lines = function (a, f, b, g, cm) {
    var out = [], h = cm / 100, r = Math.max(f.m, g.m) / Math.min(f.m, g.m), A = f.m >= g.m ? [a, f, b, g] : [b, g, a, f];
    if (a.id === b.id && f.id === g.id) out.push("That is the same animal twice. Pick another.");
    else out.push(r < 1.05 ? "At these sizes the " + it(A[0], A[1]) + " and the " + it(A[2], A[3]) + " are about the same length." : "At these sizes the " + it(A[0], A[1]) + " is about " + one(r) + " times as long as the " + it(A[2], A[3]) + ".");
    out.push([[a, f], [b, g]].map(function (p, i) { var n = p[1].m / h; return (i ? "the " : "The ") + it(p[0], p[1]) + " is " + (n >= 1.05 ? one(n) + " times your height" : n > 0.95 ? "about your height" : Math.round(n * 100) + "% of your height"); }).join(", and ") + ".");
    if (f.part && !g.part || g.part && !f.part) out.push("The turtle's length is its shell alone. The drawing adds the head and flippers.");
    else if (f.part) out.push("Both lengths are the shell alone.");
    return out;
  };
  /* What is not alike about the two figures, or nothing. */
  var warn = function (a, f, b, g) {
    var w = [];
    if (f.cls !== g.cls) w.push("Not like with like. The " + low(a.name) + "'s figure is " + kind(f) + " and the " + low(b.name) + "'s is " + kind(g) + ".");
    if (f.sex && g.sex && f.sex !== g.sex) w.push("This sets a " + f.sex + " against a " + g.sex + ".");
    return w.join(" ");
  };
  return { best: best, fig: fig, picture: picture, lines: lines, warn: warn, tall: tall, low: low, hold: hold, cap: cap, wide: wide, img: img };
})();
