// The hand-drawn arrow from "Trellis" in the headline down to its section. Rough.js makes the
// lines sketchy, and the path is measured from the page so it connects at any size.

import rough from "./vendor/rough.js";

const generator = rough.generator();
// Phones get a smaller arrow, at the same width where style.css thins its line.
const phone = matchMedia("(max-width: 48rem)");
const LOOP = [0.36, 0.64]; // the stretch of the line spent on the loop
// Where to sample the line: sparsely, so it looks like a pen stroke, and closely around the loop.
const STEPS = [
  ...[0, 0.12, 0.24],
  ...Array.from({ length: 11 }, (_, i) => LOOP[0] + (i / 10) * 0.28),
  ...[0.76, 0.88, 1],
];

/** Points from `from` to `to`, leaving and arriving vertically, with a loop on the way. */
function route(from, to) {
  const height = to.y - from.y;
  const radius = Math.min(46, Math.max(19, height * 0.12));
  // The closer the two are to lined up, the more the line swings out to the side.
  const swing = height * 0.35 *
    Math.max(0, 1 - Math.abs(to.x - from.x) / (height * 0.6));
  const bend = [
    from,
    { x: from.x + swing, y: from.y + height * 0.55 },
    { x: to.x - swing, y: from.y + height * 0.4 },
    to,
  ];
  const at = (t) => {
    const u = 1 - t;
    const mix = (axis) =>
      u ** 3 * bend[0][axis] + 3 * u * u * t * bend[1][axis] +
      3 * u * t * t * bend[2][axis] + t ** 3 * bend[3][axis];
    return { x: mix("x"), y: mix("y") };
  };

  const points = [];
  for (const t of STEPS) {
    const { x, y } = at(t);
    const next = at(t + 0.01);
    const length = Math.hypot(next.x - x, next.y - y) || 1;
    const along = { x: (next.x - x) / length, y: (next.y - y) / length };
    const turn = Math.min(1, Math.max(0, (t - LOOP[0]) / (LOOP[1] - LOOP[0])));
    const angle = turn * Math.PI * 2;
    const forward = radius * Math.sin(angle);
    const side = radius * (1 - Math.cos(angle));
    points.push([
      x + along.x * forward + along.y * side,
      y + along.y * forward - along.x * side,
    ]);
  }
  return points;
}

/** The sketchy version of a curve through these points, as SVG path data. */
const sketch = (points, seed, scale) =>
  generator.toPaths(
    generator.curve(points, {
      roughness: 1.6 * scale,
      disableMultiStroke: true,
      seed,
    }),
  )[0].d;

/** One side of the arrowhead, drawn out from the tip: nearly straight, with a little wobble. */
const side = (tip, x, y, seed) =>
  generator.toPaths(
    generator.line(tip.x, tip.y, x, y, {
      roughness: 0.5,
      disableMultiStroke: true,
      preserveVertices: true,
      seed,
    }),
  )[0].d;

export function drawArrow(svg, word, target) {
  const [line, left, right] = svg.querySelectorAll("path");
  const area = svg.parentElement;

  const draw = () => {
    const scale = phone.matches ? 0.62 : 1;
    const origin = area.getBoundingClientRect();
    const start = word.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    const from = {
      x: start.left + start.width * 0.5 - origin.left,
      y: start.bottom + 4 - origin.top,
    };
    const to = {
      x: end.left + end.width * 0.5 - origin.left,
      y: end.top - 10 - origin.top,
    };
    line.setAttribute("d", sketch(route(from, to), 7, scale));
    left.setAttribute("d", side(to, to.x - 22 * scale, to.y - 24 * scale, 3));
    right.setAttribute("d", side(to, to.x + 24 * scale, to.y - 22 * scale, 5));
  };

  new ResizeObserver(draw).observe(area);
  line.addEventListener("animationend", () => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      svg.classList.add("is-landed");
      observer.disconnect();
    });
    observer.observe(target);
  });
  document.fonts.ready.then(() => {
    draw();
    svg.classList.add("is-ready");
  });
}
