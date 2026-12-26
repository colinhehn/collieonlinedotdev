// The page-wide ASCII city. It stands on the bottom edge of its canvas at any size, clears a path
// around text marked `data-clear`, and lights its windows near the pointer and where people click.

import skyline, { meta } from "../scenes/skyline.js";

const { cols: COLS, rows: ROWS } = meta;
// The scene stops partway through its last tower. These two columns finish that tower, so the city
// can continue past the scene's edge on wide windows.
const EDGE = [
  "        ┐│┴       ▀    ",
  "          ┐│││││││▀    ",
];
const SPAN = COLS + EDGE.length;
/** Where the moon and its reflection are, so only one city gets them. */
const isMoon = (glyph, column, row) =>
  column < 15 && (row < 7 || (row > 18 && "═=-".includes(glyph)));
const CITY_HEIGHT = 0.54; // of the window, which leaves open sky behind the headline
const FRAME_MS = 1000 / meta.fps;
const GLOW = 150; // CSS pixels around the pointer
const RIPPLE_MS = 1400;
const RIPPLE_SPEED = 620; // CSS pixels a second
const MAX_PIXEL_RATIO = 2;

/** A steady pseudo-random 0–1 for a cell, so lit windows and ragged edges don't flicker. */
const grain = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

// The scene's characters are drawn as shapes, because fonts leave gaps between box-drawing
// characters and differ from one device to the next. Units are fractions of a cell.

/** Lines as [x1, y1, x2, y2]. */
const LINES = {
  "│": [[0.5, 0, 0.5, 1]],
  "─": [[0, 0.5, 1, 0.5]],
  "┌": [[0.5, 1, 0.5, 0.5], [0.5, 0.5, 1, 0.5]],
  "┐": [[0.5, 1, 0.5, 0.5], [0.5, 0.5, 0, 0.5]],
  "╭": [[0.5, 1, 0.5, 0.7], [0.5, 0.7, 0.8, 0.5], [0.8, 0.5, 1, 0.5]],
  "╮": [[0.5, 1, 0.5, 0.7], [0.5, 0.7, 0.2, 0.5], [0.2, 0.5, 0, 0.5]],
  "┴": [[0, 0.5, 1, 0.5], [0.5, 0, 0.5, 0.5]],
  "╨": [[0, 0.5, 1, 0.5], [0.35, 0, 0.35, 0.5], [0.65, 0, 0.65, 0.5]],
  "╱": [[0, 1, 1, 0]],
  "╲": [[0, 0, 1, 1]],
  "╿": [[0.5, 0, 0.5, 1]],
  "╎": [[0.5, 0.1, 0.5, 0.4], [0.5, 0.6, 0.5, 0.9]],
  "┊": [[0.5, 0.1, 0.5, 0.25], [0.5, 0.45, 0.5, 0.6], [0.5, 0.8, 0.5, 0.95]],
  "═": [[0, 0.4, 1, 0.4], [0, 0.6, 1, 0.6]],
  "=": [[0.15, 0.4, 0.85, 0.4], [0.15, 0.6, 0.85, 0.6]],
  "-": [[0.25, 0.5, 0.75, 0.5]],
  "+": [[0.2, 0.5, 0.8, 0.5], [0.5, 0.35, 0.5, 0.65]],
  "*": [[0.1, 0.5, 0.9, 0.5], [0.2, 0.35, 0.8, 0.65], [0.2, 0.65, 0.8, 0.35]],
};

/** Quadrant blocks, as bits: top left 8, top right 4, bottom left 2, bottom right 1. */
const QUADRANTS = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█";

/** Dot radius, as a fraction of the cell width, for the two shades of haze. */
const SHADES = { "░": 0.045, "▓": 0.12 };

export function createBackground(canvas, { reducedMotion }) {
  const context = canvas.getContext("2d");
  // Neighboring cities run at different moments, so their windows don't match.
  const cities = new Map();
  let drawnAt = 0;
  let scheduled = false;
  let ripples = [];
  const pointer = { x: 0, y: 0, strength: 0, target: 0 };

  function step(city, seconds) {
    city.seconds += seconds;
    city.grid = city.frame(city.seconds).split("\n").map((line, row) => [
      ...line,
      ...EDGE.map((column) => column[row]),
    ]);
  }

  /** The city at this position: 0 is the middle one. */
  function cityAt(index) {
    if (!cities.has(index)) {
      const city = { frame: skyline(), seconds: 0 };
      for (let i = 0; i <= Math.abs(index) * 40 + (index < 0 ? 20 : 0); i++) {
        step(city, 1);
      }
      cities.set(index, city);
    }
    return cities.get(index);
  }

  /** Cells to leave empty so text stays readable. */
  function clearings(columns, cellWidth, cellHeight, left, top) {
    const mask = new Uint8Array(columns * ROWS);
    for (const element of document.querySelectorAll("[data-clear]")) {
      for (const box of element.getClientRects()) {
        const x0 = Math.floor((box.left - left - 8) / cellWidth);
        const x1 = Math.floor((box.right - left + 8) / cellWidth);
        const y0 = Math.floor((box.top - top) / cellHeight);
        const y1 = Math.floor((box.bottom - top) / cellHeight);
        for (let y = Math.max(0, y0); y <= Math.min(ROWS - 1, y1); y++) {
          for (let x = Math.max(0, x0); x <= Math.min(columns - 1, x1); x++) {
            mask[y * columns + x] = 1;
          }
        }
      }
    }
    return mask;
  }

  /** Whether the pointer or a ripple lights the cell centered on this point. */
  function isLit(x, y, column, row, now) {
    const chance = grain(column, row);
    if (pointer.strength > 0.01) {
      const near = 1 - Math.hypot(x - pointer.x, y - pointer.y) / GLOW;
      if (chance < near * 1.6 * pointer.strength) return true;
    }
    return ripples.some((ripple) => {
      const age = now - ripple.start;
      const distance = Math.hypot(x - ripple.x, y - ripple.y);
      const behind = (age / 1000) * RIPPLE_SPEED - distance;
      return behind > 0 && behind < 130 && chance > age / RIPPLE_MS;
    });
  }

  /** An unlit window has more of its tower below it; a star has sky. */
  const isWindow = (grid, glyph, column, row) =>
    glyph === "·" && "·▀─".includes(grid[row + 1]?.[column] ?? " ");

  function draw(now) {
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    } else {
      context.clearRect(0, 0, width, height);
    }

    const h = Math.round((height * CITY_HEIGHT) / ROWS);
    const w = Math.round(h / 2);
    const top = height - h * ROWS;
    // Center one city, then start from the first column in view.
    const middle = Math.round((width - w * COLS) / 2);
    const first = Math.floor(-middle / w);
    const left = middle + first * w;
    const columns = Math.ceil((width - left) / w);
    // Text and the pointer are measured from the window, the drawing from the canvas.
    const origin = canvas.getBoundingClientRect();
    const mask = clearings(
      columns,
      w / ratio,
      h / ratio,
      left / ratio + origin.left,
      top / ratio + origin.top,
    );

    const fills = new Path2D();
    const strokes = new Path2D();
    const dot = (x, y, radius) => {
      fills.moveTo(x + radius, y);
      fills.arc(x, y, radius, 0, Math.PI * 2);
    };

    for (let row = 0; row < ROWS; row++) {
      const y = top + row * h;
      for (let i = 0; i < columns; i++) {
        if (mask[row * columns + i]) continue;
        const x = left + i * w;
        const index = Math.floor((first + i) / SPAN);
        const column = first + i - index * SPAN;
        const { grid } = cityAt(index);
        let glyph = grid[row][column];
        if (glyph === " " || (index && isMoon(glyph, column, row))) continue;

        const window = isWindow(grid, glyph, column, row);
        if (
          (window || glyph === "░") &&
          isLit(
            (x + w / 2) / ratio + origin.left,
            (y + h / 2) / ratio + origin.top,
            i,
            row,
            now,
          )
        ) {
          glyph = window ? "▀" : "▓";
        }

        if (glyph === "·") {
          dot(x + w / 2, y + h / 2, w * 0.07);
        } else if (glyph in SHADES) {
          for (let i = 0; i < 8; i++) {
            dot(
              x + w * (i % 2 ? 0.75 : 0.25),
              y + h * (0.125 + 0.25 * (i >> 1)),
              w * SHADES[glyph],
            );
          }
        } else if (glyph in LINES) {
          for (const [x1, y1, x2, y2] of LINES[glyph]) {
            strokes.moveTo(x + x1 * w, y + y1 * h);
            strokes.lineTo(x + x2 * w, y + y2 * h);
          }
        } else {
          const bits = QUADRANTS.indexOf(glyph);
          const midX = Math.round(w / 2);
          const midY = Math.round(h / 2);
          if (bits & 8) fills.rect(x, y, midX, midY);
          if (bits & 4) fills.rect(x + midX, y, w - midX, midY);
          if (bits & 2) fills.rect(x, y + midY, midX, h - midY);
          if (bits & 1) fills.rect(x + midX, y + midY, w - midX, h - midY);
        }
      }
    }

    const ink = getComputedStyle(canvas).color;
    context.fillStyle = ink;
    context.strokeStyle = ink;
    context.lineWidth = Math.max(ratio, Math.round(w * 0.08));
    context.lineCap = "round";
    context.fill(fills);
    context.stroke(strokes);
  }

  function tick(now) {
    scheduled = false;
    const moving = !reducedMotion.matches;
    const due = now - drawnAt >= FRAME_MS;
    if (moving && due) {
      const seconds = Math.min(now - drawnAt, 250) / 1000;
      drawnAt = now;
      for (const city of cities.values()) step(city, seconds);
    }
    pointer.strength += (pointer.target - pointer.strength) * 0.14;
    ripples = ripples.filter((ripple) => now - ripple.start < RIPPLE_MS);
    draw(now);

    const reacting = ripples.length > 0 ||
      Math.abs(pointer.target - pointer.strength) > 0.01;
    if (reacting) schedule();
    else if (moving) setTimeout(schedule, FRAME_MS - (now - drawnAt));
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(tick);
  }

  new ResizeObserver(schedule).observe(canvas);
  reducedMotion.addEventListener("change", schedule);
  document.fonts.ready.then(schedule);

  addEventListener("pointermove", (event) => {
    if (reducedMotion.matches) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.target = 1;
    schedule();
  }, { passive: true });
  const release = () => {
    pointer.target = 0;
    schedule();
  };
  document.documentElement.addEventListener("pointerleave", release);
  addEventListener(
    "pointerup",
    (event) => event.pointerType !== "mouse" && release(),
  );
  addEventListener("pointercancel", release);
  addEventListener("pointerdown", (event) => {
    if (reducedMotion.matches) return;
    ripples = [
      ...ripples.slice(-3),
      { x: event.clientX, y: event.clientY, start: performance.now() },
    ];
    schedule();
  }, { passive: true });

  schedule();
  canvas.dataset.scene = meta.name;

  return {
    /** Call after the theme changes. */
    redraw: schedule,
  };
}
