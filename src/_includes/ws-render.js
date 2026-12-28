/* Whale size comparison: the drawings and sentences, built as text.
   The build runs this (src/_data/whaleTool.js) to put the finished chart in the page, and the page runs the same
   code when a visitor changes something, so the two can never differ. No DOM here: strings in, strings out.
   An animal: { id, name, a ("a blue whale"), the, short, url, typical: { ft, m, who, text }, max: { ft, m, text }, weight: { lb, t or kg, more, text } }.
   m is the length drawn; text, when given, is printed in place of the figure. A figure with text and no m is a range: printed, never drawn.
   A shape: { box: [left, top, width, height] } for a drawing 100 units long (src/_data/whaleShapes.js). */
var WS = (function () {
  var PAD = 0.25, GAP = 0.5;
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var commas = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var r3 = function (n) { return Math.round(n * 1000) / 1000; };
  /* "3.2" below ten, "12" above. */
  var times = function (r) { return r >= 9.95 ? String(Math.round(r)) : String(Math.round(r * 10) / 10); };
  var len = function (o) { return o.text || o.ft + " ft (" + o.m + " m)"; };
  var weight = function (o) { return o.text || (o.more ? "more than " : "") + commas(o.lb) + " lb (" + (o.kg ? commas(o.kg) + " kg" : o.t + " tonnes") + ")"; };
  var kilos = function (o) { return o.kg || o.t * 1000; };
  var tall = function (cm) { var t = Math.round(cm / 2.54); return Math.floor(t / 12) + " ft " + (t % 12) + " in (" + Math.round(cm) + " cm)"; };
  /* A figure can be drawn only if it is one length, not a range. */
  var has = function (a, mode) { return !!(a[mode] && a[mode].m); };

  /* Room a drawing needs to the left of its snout (the narwhal's tusk), in meters. */
  var lead = function (a, L, shapes) { return -shapes[a.id].box[0] * L / 100; };
  /* The shared width of every row, in meters, so that all rows are to one scale. */
  var width = function (items, mode, cm, shapes) {
    var w = 0;
    items.forEach(function (a) { if (has(a, mode)) w = Math.max(w, lead(a, a[mode].m, shapes) + a[mode].m); });
    return r3(w + PAD * 2 + GAP + 0.28 * cm / 100);
  };
  /* One animal with the person beside its tail. */
  var row = function (a, L, W, cm, shapes) {
    var b = shapes[a.id].box, s = L / 100, h = cm / 100, ah = b[3] * s, H = Math.max(ah, h) + 0.3, x = PAD + lead(a, L, shapes);
    return '<svg class="ws-svg" viewBox="0 0 ' + W + " " + r3(H) + '" aria-hidden="true" focusable="false">' +
      '<use href="#ws-' + a.id + '" transform="translate(' + r3(x) + "," + r3(H - 0.15 - ah - b[1] * s) + ") scale(" + r3(s) + ')"/>' +
      '<use href="#ws-person" transform="translate(' + r3(x + L + GAP + 0.14 * h) + "," + r3(H - 0.15) + ") scale(" + r3(h / 100) + ')"/></svg>';
  };
  var label = function (a, mode) {
    var name = a.url ? '<a href="' + a.url + '">' + esc(a.name) + "</a>" : esc(a.name);
    var o = a[mode];
    var fig = o ? len(o) + (o.who ? ", " + esc(o.who) : "") + (o.m ? "" : ". A range, so it is not drawn") : "No reliable figure for a " + (mode === "typical" ? "typical adult" : "maximum");
    return '<p class="ws-name"><b>' + name + "</b>" + (a.tag ? ' <span class="ws-tag">' + esc(a.tag) + "</span>" : "") + " <span>" + fig + "</span></p>";
  };
  /* The rows of the chart, longest first. Animals with no figure of this kind are listed last, without a drawing. */
  var chart = function (items, mode, cm, shapes) {
    var W = width(items, mode, cm, shapes);
    var have = items.filter(function (a) { return has(a, mode); }).sort(function (x, y) { return y[mode].m - x[mode].m; });
    var none = items.filter(function (a) { return !has(a, mode); });
    return have.map(function (a) { return "<li>" + label(a, mode) + row(a, a[mode].m, W, cm, shapes) + "</li>"; }).join("") +
      none.map(function (a) { return '<li class="ws-none">' + label(a, mode) + "</li>"; }).join("");
  };
  /* Two animals, the longer first: the drawing rows and the sentences. Like is compared with like only:
     maximum with maximum first, because every animal has one, then typical adult with typical adult. */
  var fig = function (x, mode) { return x.short + " " + len(x[mode]) + (x[mode].who ? ", " + x[mode].who : ""); };
  var compare = function (a, b, cm, shapes) {
    var mode = has(a, "max") && has(b, "max") ? "max" : has(a, "typical") && has(b, "typical") ? "typical" : null, out = { rows: "", lines: [] };
    if (!mode) { out.lines.push("No reliable pair of figures to compare for these two."); return out; }
    if (b[mode].m > a[mode].m) { var t = a; a = b; b = t; }
    var W = width([a, b], mode, cm, shapes), r = a[mode].m / b[mode].m;
    out.rows = [a, b].map(function (x) { return "<li>" + label(x, mode) + row(x, x[mode].m, W, cm, shapes) + "</li>"; }).join("");
    if (a.id === b.id) { out.lines.push(cap(a.a) + " compared with itself: the same length."); return out; }
    var kind = mode === "max" ? "At their longest, " : "As typical adults, ";
    out.lines.push(r < 1.05 ? kind + a.a + " and " + b.a + " are about the same length." : kind + a.a + " is about " + times(r) + " times as long as " + b.a + ".");
    if (mode === "max") {
      out.lines.push("Maximum lengths: " + fig(a, "max") + "; " + fig(b, "max") + ".");
      var none = [a, b].filter(function (x) { return !x.typical; });
      if (none.length) out.lines.push("Typical adults: no reliable figure for " + none.map(function (x) { return x.the; }).join(" or ") + ".");
      else {
        var rt = has(a, "typical") && has(b, "typical") ? a.typical.m / b.typical.m : 0;
        out.lines.push("Typical adults: " + fig(a, "typical") + "; " + fig(b, "typical") + "." +
          (!rt ? " A range cannot be set against a single figure, so no ratio is given." : rt >= 1.05 ? " That is about " + times(rt) + " times as long." : rt > 0.95 ? " That is about the same." : " By those figures " + b.the + " is the longer."));
      }
    } else out.lines.push("Typical adults: " + fig(a, "typical") + "; " + fig(b, "typical") + ".");
    if (a.weight && b.weight) {
      var rw = kilos(a.weight) / kilos(b.weight);
      out.lines.push("Maximum weights: " + a.short + " " + weight(a.weight) + "; " + b.short + " " + weight(b.weight) + "." + (rw >= 1.05 ? " That is about " + times(rw) + " times as heavy." : rw > 0.95 ? " That is about the same." : " " + cap(b.the) + " is the heavier."));
    }
    var h = cm / 100, which = mode === "max" ? "the longest " : "a typical ";
    var fit = function (x) { return String(Math.round(x[mode].m / h * 10) / 10); };
    out.lines.push("At " + tall(cm) + ", you would fit " + fit(a) + " times along " + which + a.short + " and " + fit(b) + " times along " + which + b.short + ".");
    return out;
  };
  return { len: len, weight: weight, tall: tall, chart: chart, compare: compare, times: times };
})();
