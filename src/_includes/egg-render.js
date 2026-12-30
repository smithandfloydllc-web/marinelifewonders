/* "Follow one egg": works out the ranges for one egg. The build runs this once for the example on the page, and the page
   runs the same code when a visitor picks a species or a date, so the two cannot differ. Every answer is a range.
   k = { days: [min, max], sea: [min, max] | null, first: [min, max], ... } from src/_data/turtleLife.js. */
var EGG = (function () {
  var M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function add(iso, days) { var p = iso.split("-"), d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); d.setUTCDate(d.getUTCDate() + Math.round(days)); return d; }
  function name(d, year) { return M[d.getUTCMonth()] + " " + d.getUTCDate() + (year ? ", " + d.getUTCFullYear() : ""); }
  function range(a, b) { return name(a, a.getUTCFullYear() !== b.getUTCFullYear()) + " to " + name(b, true); }
  /* Years of age counted from the hatching range, rounded outward to whole years. */
  function years(a, b, ages) {
    var at = function (d, age) { return d.getUTCFullYear() + (d.getUTCMonth() + d.getUTCDate() / 31) / 12 + age; };
    return [Math.floor(at(a, ages[0])), Math.floor(at(b, ages[1]))];
  }
  function follow(k, iso) {
    var from = add(iso, k.days[0]), to = add(iso, k.days[1]), first = years(from, to, k.first), sea = k.sea ? years(from, to, k.sea) : null;
    return {
      laid: name(add(iso, 0), true),
      sex: range(add(iso, k.days[0] / 3), add(iso, k.days[1] * 2 / 3)),
      hatch: range(from, to),
      sea: sea ? (sea[0] === sea[1] ? "Until about " + sea[0] : "Until some time from " + sea[0] + " to " + sea[1]) : k.seaText,
      first: first[0] + " to " + first[1]
    };
  }
  return { follow: follow };
})();
