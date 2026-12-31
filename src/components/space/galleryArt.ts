/* ==========================================================================
   Galeri misi: ilustrasi pixel-art yang digambar di <canvas>.
   8 adegan bertema luar angkasa, memakai palet & sprite situs.
   ========================================================================== */

import {
  BIG,
  PAL,
  ROCKET,
  SAT,
  SUIT,
  UFO,
  bay,
  hash,
  noise,
} from "./pixels";

type Ctx = CanvasRenderingContext2D;

const COL = {
  deep: "#05061a",
  space: "#0b0d2a",
  panel: "#151945",
  indigo: "#1b1c55",
  nebula: "#3b1f6b",
  purple: "#4a2272",
  purpleHi: "#5a2a8a",
  magenta: "#7a327f",
  rose: "#b9487f",
  coral: "#ee7570",
  pink: "#ff5ec4",
  pinkSoft: "#ff9be0",
  pinkDark: "#c94bb0",
  plum: "#5a2479",
  cyan: "#4de8ff",
  cyanSoft: "#8ff7ff",
  cyanDeep: "#2f9bd6",
  blueDeep: "#233a8c",
  yellow: "#ffd23f",
  orange: "#ff8a3d",
  white: "#f4f4ff",
  muted: "#b7bbe8",
  gray: "#565b8c",
  grayLight: "#a9adcf",
  grayDark: "#2a2a5a",
  ground: "#1c1548",
  groundHi: "#4a2a7a",
} as const;

export const GALLERY_SIZES: ReadonlyArray<{ w: number; h: number }> = [
  { w: 120, h: 160 }, // 0 peluncuran (potret)
  { w: 120, h: 160 }, // 1 pilot (potret)
  { w: 160, h: 120 }, // 2 orbit (lanskap)
  { w: 120, h: 160 }, // 3 stasiun (potret)
  { w: 160, h: 120 }, // 4 planet (lanskap)
  { w: 120, h: 160 }, // 5 ufo (potret)
  { w: 160, h: 120 }, // 6 komet (lanskap)
  { w: 120, h: 160 }, // 7 fajar (potret)
];

function fill(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

const rgbCache = new Map<string, [number, number, number]>();

function rgb(hex: string): [number, number, number] {
  const cached = rgbCache.get(hex);
  if (cached) return cached;
  const n = parseInt(hex.slice(1), 16);
  const value: [number, number, number] = [
    (n >> 16) & 255,
    (n >> 8) & 255,
    n & 255,
  ];
  rgbCache.set(hex, value);
  return value;
}

/** Langit bergradasi warna bertingkat dengan dithering Bayer. */
function ditherSky(ctx: Ctx, W: number, H: number, stops: string[]): void {
  const img = ctx.createImageData(W, H);
  const data = img.data;
  const levels = stops.length - 1;
  const colors = stops.map(rgb);
  for (let y = 0; y < H; y++) {
    const t = Math.min(levels - 0.0001, (y / H) * levels);
    const k = Math.floor(t);
    const f = t - k;
    for (let x = 0; x < W; x++) {
      const c = colors[f > bay(x, y) ? Math.min(levels, k + 1) : k];
      const p = (y * W + x) * 4;
      data[p] = c[0];
      data[p + 1] = c[1];
      data[p + 2] = c[2];
      data[p + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function stars(
  ctx: Ctx,
  W: number,
  H: number,
  count: number,
  seed: number,
  maxY = H,
): void {
  for (let k = 0; k < count; k++) {
    const x = 1 + Math.floor(hash(k * 1.31 + seed, 1.7) * (W - 2));
    const y = 1 + Math.floor(hash(k * 0.73, seed * 3.1 + 2.2) * (maxY - 2));
    const r = hash(k + seed * 17, 9.3);
    const c =
      r > 0.9
        ? COL.cyan
        : r > 0.82
          ? COL.pinkSoft
          : r > 0.74
            ? COL.yellow
            : COL.white;
    fill(ctx, x, y, 1, 1, c);
    if (r > 0.972) {
      fill(ctx, x - 1, y, 3, 1, c);
      fill(ctx, x, y - 1, 1, 3, c);
    }
  }
}

function disc(ctx: Ctx, cx: number, cy: number, r: number, color: string): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) fill(ctx, cx + x, cy + y, 1, 1, color);
    }
  }
}

function ellipseRing(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thick: number,
  color: string,
  front: boolean,
): void {
  const irx = Math.max(1, rx - thick);
  const iry = Math.max(0.5, ry - thick * 0.55);
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const e = (x * x) / (rx * rx) + (y * y) / (ry * ry);
      const inner = (x * x) / (irx * irx) + (y * y) / (iry * iry);
      if (e <= 1 && inner >= 1 && (y > 0) === front) {
        fill(ctx, cx + x, cy + y, 1, 1, color);
      }
    }
  }
}

type PlanetOpts = {
  ring?: string;
  rx?: number;
  ry?: number;
  thick?: number;
  freq?: number;
};

function planet(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  cols: [string, string, string],
  opts: PlanetOpts = {},
): void {
  const rx = opts.rx ?? r * 1.7;
  const ry = opts.ry ?? r * 0.42;
  const thick = opts.thick ?? 2;
  const freq = opts.freq ?? 1;
  if (opts.ring) {
    ellipseRing(ctx, cx, cy, rx, ry, thick, opts.ring, false);
  }
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) continue;
      const nx = dx / r;
      const ny = dy / r;
      const v =
        -nx * 0.45 -
        ny * 0.55 +
        Math.sqrt(1 - d) * 0.62 +
        Math.sin(ny * 5.5 * freq + Math.sin(nx * 2.4) * 1.5) * 0.16 +
        (bay(cx + dx, cy + dy) - 0.5) * 0.3;
      fill(ctx, cx + dx, cy + dy, 1, 1, v > 0.7 ? cols[0] : v > 0.28 ? cols[1] : cols[2]);
    }
  }
  if (opts.ring) {
    ellipseRing(ctx, cx, cy, rx, ry, thick, opts.ring, true);
  }
}

function puff(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  cols: [string, string, string],
): void {
  const halfW = Math.ceil(r * 1.55);
  for (let y = -r; y <= r; y++) {
    for (let x = -halfW; x <= halfW; x++) {
      const dx = x / (r * 1.55);
      const dy = y / r;
      const d = dx * dx + dy * dy;
      if (d > 1 || y > r * 0.55) continue;
      const v =
        0.68 -
        (y / r) * 0.55 -
        (x / (r * 1.55)) * 0.18 +
        (bay(cx + x, cy + y) - 0.5) * 0.4;
      fill(ctx, cx + x, cy + y, 1, 1, v > 0.66 ? cols[0] : v > 0.34 ? cols[1] : cols[2]);
    }
  }
}

function terrainY(x: number, baseY: number, amp: number, seed: number): number {
  return Math.round(
    baseY +
      (noise(x / 15, seed) - 0.5) * amp +
      (noise(x / 5, seed + 3.7) - 0.5) * amp * 0.3,
  );
}

function terrain(
  ctx: Ctx,
  W: number,
  H: number,
  baseY: number,
  amp: number,
  seed: number,
  top: string,
  body: string,
): void {
  for (let x = 0; x < W; x++) {
    const y = terrainY(x, baseY, amp, seed);
    fill(ctx, x, y, 1, H - y, body);
    fill(ctx, x, y, 1, 1, top);
    if (hash(x, seed + 11) > 0.88) {
      fill(ctx, x, y + 3 + Math.floor(hash(x, seed) * Math.max(2, (H - y) * 0.4)), 1, 1, top);
    }
  }
}

function crater(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  dark: string,
  rim: string,
): void {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const e = (x * x) / (rx * rx) + (y * y) / (ry * ry);
      if (e > 1) continue;
      fill(ctx, cx + x, cy + y, 1, 1, e > 0.7 && y < 0 ? rim : dark);
    }
  }
}

function drawRows(ctx: Ctx, rows: string[], ox: number, oy: number, s = 1): void {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = PAL[row[i]];
      if (c) fill(ctx, ox + i * s, oy + j * s, s, s, c);
    }
  });
}

function streak(
  ctx: Ctx,
  x: number,
  y: number,
  dx: number,
  dy: number,
  len: number,
  color: string,
): void {
  for (let i = 0; i < len; i++) {
    fill(ctx, Math.round(x + dx * i), Math.round(y + dy * i), 1, 1, i === 0 ? COL.white : color);
  }
}

function pine(ctx: Ctx, x: number, baseY: number): void {
  fill(ctx, x - 1, baseY - 4, 3, 4, "#1c1548");
  for (let layer = 0; layer < 3; layer++) {
    const top = baseY - 6 - (layer + 1) * 4;
    const w = 2 + layer * 2;
    for (let dy = 0; dy < 5; dy++) {
      const half = Math.max(1, Math.round((w * (dy + 1)) / 5));
      fill(ctx, x - half, top + dy, half * 2 + 1, 1, layer === 0 ? "#1f6b6b" : "#144a55");
    }
  }
  fill(ctx, x, baseY - 21, 1, 1, COL.cyan);
}

function crystal(ctx: Ctx, cx: number, baseY: number, w: number, h: number): void {
  for (let t = 0; t < h; t++) {
    const half = Math.max(0, Math.round((w / 2) * ((t + 1) / h)));
    const y = baseY - h + t;
    for (let x = -half; x <= half; x++) {
      if (hash(cx + x * 3.1, y * 1.7) > 0.9) {
        fill(ctx, cx + x, y, 1, 1, COL.white);
        continue;
      }
      const c = x === 0 ? COL.cyanSoft : x < 0 ? COL.cyan : COL.cyanDeep;
      fill(ctx, cx + x, y, 1, 1, c);
    }
  }
  fill(ctx, cx, baseY - h - 1, 1, 1, COL.white);
}

function asteroid(ctx: Ctx, cx: number, cy: number, r: number): void {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const edge = r * (0.78 + (hash(cx + dx * 2.3, cy + dy * 1.9) - 0.5) * 0.34);
      if (dx * dx + dy * dy > edge * edge) continue;
      const v = (-dx / r) * 0.5 - (dy / r) * 0.6 + (bay(cx + dx, cy + dy) - 0.5) * 0.5;
      fill(
        ctx,
        cx + dx,
        cy + dy,
        1,
        1,
        v > 0.22 ? COL.grayLight : v > -0.12 ? COL.gray : COL.grayDark,
      );
    }
  }
}

/* 0 — Peluncuran roket dari pad malam hari. */
function sceneLaunch(ctx: Ctx): void {
  const W = 120;
  const H = 160;
  ditherSky(ctx, W, H, [COL.space, "#121640", "#2c1a62", COL.nebula, COL.purple]);
  stars(ctx, W, H, 80, 1, 118);
  planet(ctx, 22, 26, 9, [COL.yellow, COL.orange, "#a33c5b"], {
    ring: COL.cyan,
    rx: 17,
    ry: 5,
    thick: 2,
    freq: 1.2,
  });

  // Bukit & menara peluncuran di kejauhan.
  for (const [x, w, h] of [
    [0, 18, 11],
    [15, 11, 6],
    [90, 14, 9],
    [104, 16, 13],
  ] as const) {
    fill(ctx, x, 133 - h, w, h, "#221850");
  }
  fill(ctx, 26, 92, 3, 41, COL.gray);
  fill(ctx, 42, 92, 3, 41, COL.gray);
  for (let y = 96; y < 130; y += 8) {
    fill(ctx, 26, y, 19, 1, COL.gray);
    fill(ctx, 26, y + 1, 1, 7, COL.gray);
    fill(ctx, 44, y + 1, 1, 7, COL.gray);
  }
  fill(ctx, 24, 88, 7, 4, COL.pink);
  fill(ctx, 26, 80, 1, 8, COL.grayLight);
  fill(ctx, 22, 80, 2, 1, COL.grayLight);
  fill(ctx, 30, 80, 2, 1, COL.grayLight);

  // Pad peluncuran.
  fill(ctx, 34, 132, 62, 5, COL.grayDark);
  fill(ctx, 36, 131, 58, 2, COL.gray);
  fill(ctx, 40, 129, 50, 2, COL.grayLight);

  terrain(ctx, W, H, 138, 14, 2, "#ff7a9a", COL.ground);

  const smoke: [string, string, string] = [COL.white, COL.muted, "#7d5cb4"];
  puff(ctx, 36, 122, 9, smoke);
  puff(ctx, 88, 121, 9, smoke);
  puff(ctx, 48, 116, 8, smoke);
  puff(ctx, 76, 116, 8, smoke);

  // Roket (22x30) + api di bawahnya.
  drawRows(ctx, ROCKET, 49, 54, 2);
  fill(ctx, 55, 84, 10, 3, COL.yellow);
  fill(ctx, 56, 87, 8, 4, COL.orange);
  fill(ctx, 58, 91, 4, 3, COL.yellow);
  fill(ctx, 57, 84, 6, 2, COL.white);
  fill(ctx, 54, 87, 3, 3, COL.orange);
  fill(ctx, 63, 87, 3, 3, COL.orange);

  puff(ctx, 60, 110, 9, [COL.yellow, COL.orange, "#a33c5b"]);
  puff(ctx, 42, 122, 7, [COL.yellow, COL.orange, "#a33c5b"]);
  puff(ctx, 80, 121, 7, smoke);
  puff(ctx, 56, 128, 7, smoke);
  puff(ctx, 69, 127, 7, smoke);
  puff(ctx, 48, 132, 6, smoke);
  puff(ctx, 76, 131, 6, smoke);

  fill(ctx, 60, 70, 1, 1, COL.white);
  streak(ctx, 104, 14, -0.82, 0.57, 12, COL.cyan);
}

/* 1 — Pilot di permukaan bulan dengan bendera dan Bumi. */
function scenePilot(ctx: Ctx): void {
  const W = 120;
  const H = 160;
  ditherSky(ctx, W, H, [COL.deep, COL.space, COL.indigo, "#2c1a62"]);
  stars(ctx, W, H, 90, 2, 132);

  planet(ctx, 92, 34, 17, [COL.cyanSoft, COL.cyanDeep, COL.blueDeep], { freq: 1.1 });
  for (const [x, y, w] of [
    [83, 26, 9],
    [92, 36, 11],
    [86, 43, 6],
    [97, 29, 5],
  ] as const) {
    for (let i = 0; i < w; i++) {
      if (hash(x + i * 1.7, y * 2.3) > 0.32) fill(ctx, x + i, y, 1, 1, COL.white);
    }
  }
  planet(ctx, 20, 24, 6, [COL.yellow, COL.orange, "#a33c5b"], { freq: 1.4 });

  terrain(ctx, W, H, 126, 10, 4, "#d7d9f5", "#5d5c88");
  terrain(ctx, W, H, 144, 8, 7, "#a9adcf", "#3d3a68");
  crater(ctx, 18, 149, 10, 3, "#2a2a55", "#a9adcf");
  crater(ctx, 98, 152, 8, 3, "#2a2a55", "#a9adcf");
  crater(ctx, 88, 139, 5, 2, "#3d3a68", "#d7d9f5");

  // Bendera misi.
  fill(ctx, 98, 78, 2, 50, COL.grayLight);
  fill(ctx, 94, 126, 10, 3, COL.gray);
  fill(ctx, 100, 81, 16, 10, COL.pink);
  fill(ctx, 100, 84, 16, 2, COL.white);
  fill(ctx, 100, 88, 16, 1, COL.pinkDark);
  fill(ctx, 109, 83, 2, 2, COL.yellow);

  // Astronot: sprite SUIT 26x50 diperbesar 2x (52x100).
  drawRows(ctx, SUIT, 18, 26, 2);

  for (const [x, y] of [
    [74, 132],
    [79, 135],
    [84, 137],
    [90, 140],
  ] as const) {
    fill(ctx, x, y, 2, 1, "#3d3a68");
  }
  fill(ctx, 5, 146, 10, 4, "#7c7ba6");
  fill(ctx, 6, 145, 7, 1, "#d7d9f5");
  fill(ctx, 6, 142, 1, 1, COL.white);
}

/* 2 — Di orbit: planet bercincin, satelit, dan astronot melayang. */
function sceneOrbit(ctx: Ctx): void {
  const W = 160;
  const H = 120;
  ditherSky(ctx, W, H, [COL.deep, COL.space, COL.indigo, "#2c1a62"]);
  stars(ctx, W, H, 120, 3);

  puff(ctx, 128, 24, 14, [COL.purpleHi, COL.nebula, "#2a1650"]);
  puff(ctx, 146, 40, 10, ["#a33c8b", COL.nebula, "#2a1650"]);

  planet(ctx, 44, 100, 36, [COL.pinkSoft, COL.pinkDark, COL.plum], {
    ring: COL.yellow,
    rx: 58,
    ry: 13,
    thick: 4,
    freq: 0.8,
  });
  planet(ctx, 134, 24, 8, ["#c3f58f", "#3fae7a", "#1c5563"], { freq: 1.1 });

  drawRows(ctx, SAT, 92, 38, 2);
  const scx = 106;
  const scy = 46;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    fill(ctx, Math.round(scx + Math.cos(ang) * 7), Math.round(scy + Math.sin(ang) * 7), 1, 1, COL.cyan);
    if (a % 2 === 0) {
      fill(ctx, Math.round(scx + Math.cos(ang) * 11), Math.round(scy + Math.sin(ang) * 11), 1, 1, COL.cyanSoft);
    }
  }

  // Astronot kecil melayang.
  const ax = 122;
  const ay = 70;
  fill(ctx, ax, ay, 7, 6, COL.white);
  fill(ctx, ax + 1, ay + 1, 5, 3, COL.cyanDeep);
  fill(ctx, ax + 2, ay + 2, 3, 1, COL.cyan);
  fill(ctx, ax - 3, ay + 1, 3, 2, COL.pink);
  fill(ctx, ax + 7, ay + 1, 3, 2, COL.pink);
  fill(ctx, ax + 1, ay + 6, 2, 4, COL.grayLight);
  fill(ctx, ax + 4, ay + 6, 2, 4, COL.grayLight);
  fill(ctx, ax + 2, ay - 3, 3, 1, COL.yellow);
  fill(ctx, ax + 3, ay - 2, 1, 2, COL.yellow);
  for (let i = 0; i < 15; i++) {
    fill(ctx, 118 - i, ay + 9 + Math.round(Math.sin(i / 3) * 2), 1, 1, COL.cyan);
  }

  streak(ctx, 126, 10, 0.85, 0.5, 12, COL.cyan);
}

/* 3 — Ruang kendali stasiun: jendela panorama + monitor. */
function sceneStation(ctx: Ctx): void {
  const W = 120;
  const H = 160;

  // Pemandangan luar jendela (x 14..106, y 28..94).
  ditherSky(ctx, W, H, [COL.deep, COL.space, COL.indigo, "#2c1a62"]);
  stars(ctx, W, H, 75, 5, 120);
  planet(ctx, 76, 64, 19, [COL.pinkSoft, COL.pinkDark, COL.plum], {
    ring: COL.yellow,
    rx: 31,
    ry: 8,
    thick: 2,
    freq: 0.9,
  });

  const wall = "#141743";
  const wallHi = "#1d2160";
  const seam = "#0b0d2a";
  // Dinding di sekeliling jendela.
  fill(ctx, 0, 0, W, 28, wall);
  fill(ctx, 0, 28, 14, 66, wall);
  fill(ctx, 106, 28, 14, 66, wall);
  fill(ctx, 0, 94, W, 66, wall);
  fill(ctx, 0, 0, W, 8, wallHi);
  fill(ctx, 0, 8, W, 1, seam);
  for (let x = 8; x < W; x += 16) {
    fill(ctx, x, 12, 1, 12, seam);
    fill(ctx, x + 2, 16, 2, 2, COL.cyan);
  }
  for (let y = 44; y < 92; y += 24) {
    fill(ctx, 2, y, 8, 1, seam);
    fill(ctx, 110, y, 8, 1, seam);
  }

  // Bingkai jendela + kaca.
  fill(ctx, 11, 25, 98, 4, COL.grayLight);
  fill(ctx, 11, 93, 98, 4, COL.grayLight);
  fill(ctx, 11, 25, 4, 72, COL.grayLight);
  fill(ctx, 105, 25, 4, 72, COL.grayLight);
  fill(ctx, 12, 29, 96, 1, COL.gray);
  fill(ctx, 58, 29, 3, 64, COL.grayLight);
  fill(ctx, 59, 29, 1, 64, COL.gray);
  for (let i = 0; i < 18; i++) {
    fill(ctx, 23 + i, 34 + i, 1, 1, i % 3 === 0 ? COL.white : "rgba(244,244,255,0.3)");
  }
  fill(ctx, 84, 34, 1, 5, COL.white);
  fill(ctx, 86, 36, 1, 4, COL.white);

  // Meja konsol.
  fill(ctx, 0, 122, W, 5, COL.grayLight);
  fill(ctx, 0, 127, W, 4, COL.gray);
  fill(ctx, 0, 131, W, 29, "#10133a");
  fill(ctx, 0, 131, W, 1, COL.grayDark);
  for (let x = 10; x < W; x += 22) fill(ctx, x, 135, 1, 20, seam);

  // Monitor 1: grafik batang.
  fill(ctx, 14, 96, 32, 24, COL.grayLight);
  fill(ctx, 17, 99, 26, 18, "#081032");
  fill(ctx, 20, 108, 3, 7, COL.cyan);
  fill(ctx, 25, 104, 3, 11, COL.cyan);
  fill(ctx, 30, 111, 3, 4, COL.cyan);
  fill(ctx, 35, 102, 3, 13, COL.pink);

  // Monitor 2: garis gelombang.
  fill(ctx, 52, 99, 26, 21, COL.grayLight);
  fill(ctx, 55, 102, 20, 15, "#1a0c2e");
  for (let i = 0; i < 16; i++) {
    fill(ctx, 57 + i, 112 - Math.round(Math.sin(i * 0.55) * 4) - 2, 1, 1, COL.yellow);
  }
  fill(ctx, 57, 108, 2, 2, COL.pink);
  fill(ctx, 70, 106, 2, 2, COL.cyan);

  // Monitor 3: radar.
  fill(ctx, 84, 98, 26, 22, COL.grayLight);
  fill(ctx, 87, 101, 20, 16, "#081032");
  disc(ctx, 97, 109, 5, COL.cyanDeep);
  disc(ctx, 96, 108, 3, COL.cyan);
  fill(ctx, 92, 112, 10, 1, COL.pink);

  // Tanaman & mug di meja.
  fill(ctx, 6, 116, 6, 5, COL.gray);
  fill(ctx, 7, 110, 3, 6, "#3fae7a");
  fill(ctx, 5, 112, 1, 2, "#3fae7a");
  fill(ctx, 12, 111, 1, 3, "#3fae7a");
  fill(ctx, 113, 116, 5, 6, COL.white);
  fill(ctx, 118, 117, 2, 3, COL.pink);
  fill(ctx, 114, 114, 2, 1, COL.muted);

  for (const [x, c] of [
    [24, COL.pink],
    [30, COL.cyan],
    [36, COL.yellow],
    [42, COL.pink],
    [48, COL.cyan],
  ] as const) {
    fill(ctx, x, 132, 3, 2, c);
  }

  // Lantai & lampu gantung.
  fill(ctx, 0, 148, W, 12, "#080a24");
  fill(ctx, 0, 148, W, 1, COL.purpleHi);
  fill(ctx, 104, 0, 1, 12, COL.gray);
  fill(ctx, 99, 12, 11, 3, COL.yellow);
  fill(ctx, 101, 15, 7, 2, "#ffe89a");
}

/* 4 — Planet asing: kristal, rover, dan planet bercincin. */
function scenePlanet(ctx: Ctx): void {
  const W = 160;
  const H = 120;
  ditherSky(ctx, W, H, ["#150c30", "#2a1650", COL.nebula, COL.purpleHi, COL.rose]);
  stars(ctx, W, H, 55, 6, 64);

  planet(ctx, 118, 30, 21, [COL.pinkSoft, COL.pinkDark, COL.plum], {
    ring: COL.cyan,
    rx: 35,
    ry: 9,
    thick: 3,
    freq: 0.85,
  });
  disc(ctx, 32, 22, 5, COL.white);
  disc(ctx, 34, 23, 3, COL.grayLight);
  disc(ctx, 52, 38, 3, COL.cyanSoft);

  // Pegunungan jauh.
  for (let x = 0; x < W; x++) {
    const y = Math.round(
      84 - (noise(x / 18, 3.3) * 22 + Math.abs(Math.sin(x / 13)) * 6),
    );
    fill(ctx, x, y, 1, 86 - y, "#2a1650");
    if (hash(x, 5.5) > 0.72) fill(ctx, x, y, 1, 1, "#7a327f");
  }

  terrain(ctx, W, H, 88, 8, 6, COL.pinkSoft, "#3b1f6b");

  // Kristal cyan (digambar sebelum bukit depan agar pangkalnya tertutup).
  crystal(ctx, 112, 107, 8, 18);
  crystal(ctx, 122, 108, 12, 30);
  crystal(ctx, 133, 107, 9, 16);
  crystal(ctx, 143, 108, 10, 24);

  // Jejak & rover kecil.
  terrain(ctx, W, H, 104, 8, 8, COL.magenta, "#221850");
  for (let x = 2; x < 28; x += 4) {
    fill(ctx, x, 90 + Math.round(Math.sin(x * 0.4) * 1.5), 2, 1, COL.grayDark);
    fill(ctx, x + 1, 92 + Math.round(Math.sin(x * 0.4) * 1.5), 2, 1, COL.grayDark);
  }
  fill(ctx, 30, 74, 24, 10, COL.white);
  fill(ctx, 30, 79, 24, 2, COL.pink);
  fill(ctx, 34, 76, 8, 4, COL.cyanDeep);
  fill(ctx, 35, 77, 6, 2, COL.cyan);
  fill(ctx, 46, 76, 5, 3, COL.gray);
  fill(ctx, 52, 66, 1, 8, COL.grayLight);
  fill(ctx, 51, 64, 3, 2, COL.yellow);
  fill(ctx, 28, 76, 2, 3, COL.yellow);
  fill(ctx, 26, 77, 2, 1, "rgba(255,210,63,0.7)");
  disc(ctx, 36, 86, 4, COL.deep);
  disc(ctx, 36, 86, 2, COL.grayLight);
  disc(ctx, 50, 86, 4, COL.deep);
  disc(ctx, 50, 86, 2, COL.grayLight);

  // Kerikil & kilau pasir.
  for (let k = 0; k < 16; k++) {
    const x = Math.floor(hash(k * 3.1, 8.2) * W);
    const y = 96 + Math.floor(hash(k * 1.7, 2.4) * 22);
    fill(ctx, x, y, 2, 1, k % 3 === 0 ? COL.pinkSoft : COL.magenta);
  }
  fill(ctx, 24, 104, 3, 1, COL.grayDark);
  fill(ctx, 90, 112, 4, 1, COL.grayDark);
  fill(ctx, 66, 100, 2, 1, COL.pinkSoft);
}

/* 5 — UFO di atas bukit pinus dengan berkas cahaya dan api unggun. */
function sceneUfo(ctx: Ctx): void {
  const W = 120;
  const H = 160;
  ditherSky(ctx, W, H, [COL.deep, COL.space, COL.indigo, "#2c1a62", COL.nebula]);
  stars(ctx, W, H, 85, 9, 126);

  puff(ctx, 86, 34, 22, [COL.purpleHi, COL.nebula, "#1c1848"]);
  puff(ctx, 104, 54, 14, ["#a33c8b", COL.nebula, "#1c1848"]);
  puff(ctx, 18, 60, 10, [COL.purpleHi, COL.nebula, "#1c1848"]);

  // Bulan sabit.
  for (let y = -11; y <= 11; y++) {
    for (let x = -11; x <= 11; x++) {
      if (x * x + y * y > 121) continue;
      const ox = x - 5;
      const oy = y + 4;
      if (ox * ox + oy * oy > 81) fill(ctx, 22 + x, 28 + y, 1, 1, COL.white);
    }
  }

  // Berkas cahaya UFO (trapesium dither).
  for (let y = 52; y < 142; y++) {
    const t = (y - 52) / 90;
    const half = 13 + t * 28;
    const x0 = Math.ceil(60 - half);
    const x1 = Math.floor(60 + half);
    for (let x = x0; x <= x1; x++) {
      if (x < 0 || x >= W) continue;
      if (bay(x, y) < 0.46) {
        fill(ctx, x, y, 1, 1, t < 0.35 ? "rgba(77,232,255,0.4)" : "rgba(77,232,255,0.22)");
      }
    }
    for (const ex of [Math.round(60 - half), Math.round(60 + half)]) {
      if (ex >= 0 && ex < W) fill(ctx, ex, y, 1, 1, "rgba(143,247,255,0.65)");
    }
  }

  terrain(ctx, W, H, 134, 14, 11, COL.groundHi, "#141238");

  pine(ctx, 12, terrainY(12, 134, 14, 11) + 2);
  pine(ctx, 106, terrainY(106, 134, 14, 11) + 2);
  pine(ctx, 95, terrainY(95, 134, 14, 11) + 1);

  // Api unggun.
  const fx = 34;
  const fy = terrainY(fx, 134, 14, 11) + 1;
  fill(ctx, fx - 5, fy, 10, 2, COL.grayDark);
  fill(ctx, fx - 3, fy - 2, 7, 2, "#5a2a1a");
  fill(ctx, fx - 3, fy - 4, 6, 3, COL.orange);
  fill(ctx, fx - 2, fy - 6, 4, 3, COL.yellow);
  fill(ctx, fx - 1, fy - 8, 2, 3, COL.yellow);
  fill(ctx, fx - 1, fy - 5, 2, 2, COL.white);
  for (const [dx, dy] of [
    [-8, -9],
    [5, -12],
    [2, -15],
    [-4, -13],
  ] as const) {
    fill(ctx, fx + dx, fy + dy, 1, 1, dx < 0 ? COL.yellow : COL.orange);
  }

  // Teleskop.
  const tx = 84;
  const ty = terrainY(tx, 134, 14, 11) + 1;
  fill(ctx, tx - 1, ty - 7, 1, 7, COL.grayLight);
  fill(ctx, tx - 7, ty, 1, 1, COL.grayLight);
  fill(ctx, tx + 5, ty, 1, 1, COL.grayLight);
  for (let i = 0; i < 4; i++) {
    fill(ctx, tx - 3 - i, ty - 7 - i * 2, 1, 1, COL.grayLight);
    fill(ctx, tx + 3 + i, ty - 7 - i * 2, 1, 1, COL.grayLight);
  }
  for (let i = 0; i < 8; i++) {
    fill(ctx, tx - 8 + i, ty - 13 - Math.round(i * 0.6), 2, 3, i < 2 ? COL.cyanSoft : i < 6 ? COL.cyan : COL.grayLight);
  }
  fill(ctx, tx + 1, ty - 16, 1, 1, COL.white);

  // UFO: sprite 14x8 diperbesar 3x (42x24).
  drawRows(ctx, UFO, 39, 36, 3);
  for (const [x, c] of [
    [46, COL.cyan],
    [54, COL.yellow],
    [62, COL.pink],
    [70, COL.cyan],
  ] as const) {
    fill(ctx, x, 61, 2, 1, c);
  }
  fill(ctx, 41, 64, 1, 1, ACCENT_YELLOW);
  fill(ctx, 78, 64, 1, 1, ACCENT_YELLOW);

  // Rumput & batu depan.
  for (let k = 0; k < 12; k++) {
    const x = Math.floor(hash(k * 2.7, 4.4) * W);
    const y = 145 + Math.floor(hash(k * 1.3, 7.7) * 12);
    fill(ctx, x, y, 1, 2, k % 2 ? "#2a1650" : COL.groundHi);
  }
}

const ACCENT_YELLOW = "rgba(255,210,63,0.7)";

/* 6 — Lintasan komet di ladang asteroid. */
function sceneComet(ctx: Ctx): void {
  const W = 160;
  const H = 120;
  ditherSky(ctx, W, H, [COL.deep, COL.space, COL.indigo, "#2c1a62", COL.nebula]);
  stars(ctx, W, H, 115, 13);

  puff(ctx, 38, 94, 20, [COL.nebula, "#221850", "#151945"]);
  puff(ctx, 112, 72, 16, ["#3b2a7b", "#221850", "#151945"]);

  // Ekor komet: dari kepala (116,30) meliuk ke kiri bawah.
  const hx = 116;
  const hy = 30;
  for (let i = 0; i < 98; i++) {
    const t = i / 97;
    const cx = Math.round(hx - i * 1.02);
    const cy = Math.round(hy + t * 46 + Math.sin(t * 7) * 3);
    const half = 1 + Math.round(Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.5) * 9 * (1 - t * 0.3));
    for (let j = -half; j <= half; j++) {
      const edge = Math.abs(j) / half;
      const density = (1 - edge * 0.75) * (1 - t * 0.55);
      if (hash(i * 1.7 + 0.3, j * 2.3 + 7) > 0.42 + (1 - density) * 0.45) continue;
      const c = edge < 0.3 ? (t < 0.3 ? COL.white : COL.yellow) : edge < 0.62 ? COL.cyan : COL.pink;
      const yy = cy + j;
      if (yy >= 0 && yy < H) fill(ctx, cx, yy, 1, 1, c);
    }
  }
  disc(ctx, hx, hy, 8, COL.orange);
  disc(ctx, hx, hy, 7, COL.yellow);
  disc(ctx, hx - 1, hy - 1, 4, COL.white);
  fill(ctx, hx - 3, hy - 2, 3, 2, "#fffbe0");

  asteroid(ctx, 24, 24, 6);
  asteroid(ctx, 46, 98, 8);
  asteroid(ctx, 128, 92, 9);
  asteroid(ctx, 148, 106, 5);
  asteroid(ctx, 70, 30, 4);
  asteroid(ctx, 144, 58, 4);
  planet(ctx, 22, 70, 6, ["#c3f58f", "#3fae7a", "#1c5563"]);

  // Pesawat: sprite BIG 20x26 diperbesar 2x (40x52).
  drawRows(ctx, BIG, 60, 42, 2);
  fill(ctx, 77, 94, 6, 4, COL.cyanSoft);
  fill(ctx, 79, 98, 4, 4, COL.cyan);
  fill(ctx, 80, 102, 2, 5, COL.cyanDeep);
  fill(ctx, 81, 107, 1, 2, COL.blueDeep);
  for (let i = 0; i < 6; i++) {
    if (hash(i, 3) > 0.4) fill(ctx, 62 + i * 4, 96 + i * 3, 1, 1, COL.cyan);
  }
}

/* 7 — Fajar di orbit: matahari terbit di balik lengkung Bumi. */
function sceneSunrise(ctx: Ctx): void {
  const W = 120;
  const H = 160;
  ditherSky(ctx, W, H, [
    COL.deep,
    COL.space,
    COL.indigo,
    "#2c1a62",
    COL.nebula,
    COL.magenta,
    COL.rose,
  ]);
  stars(ctx, W, H, 65, 15, 86);

  // Pendar + matahari terbit.
  for (let y = 94; y < 126; y++) {
    for (let x = 64; x < 104; x++) {
      const d = Math.hypot(x - 84, y - 112);
      if (d > 10 && d < 18 && bay(x, y) < 0.5) {
        fill(ctx, x, y, 1, 1, d < 13 ? "rgba(255,210,63,0.55)" : "rgba(255,138,61,0.35)");
      }
    }
  }
  disc(ctx, 84, 112, 10, COL.orange);
  disc(ctx, 84, 112, 9, COL.yellow);
  disc(ctx, 84, 112, 6, "#fff3b0");
  disc(ctx, 83, 111, 2, COL.white);

  // Lengkung Bumi raksasa.
  const cx = 60;
  const cy = 204;
  const r = 92;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) continue;
      const nx = dx / r;
      const ny = dy / r;
      const v =
        -nx * 0.35 -
        ny * 0.6 +
        Math.sqrt(1 - d) * 0.6 +
        Math.sin(ny * 7 + Math.sin(nx * 2.5) * 1.4) * 0.16 +
        (bay(x, y) - 0.5) * 0.3;
      let color =
        v > 0.72
          ? "#bff8ff"
          : v > 0.4
            ? COL.cyanDeep
            : v > 0.12
              ? "#255fb0"
              : COL.blueDeep;
      if (noise(x / 13, y / 9) > 0.68 && noise(x / 5, y / 4 + 3) > 0.5) {
        color = COL.white;
      }
      if (Math.abs(x - 84) < 5 && y < 132 && bay(x, y) < 0.68) {
        color = y < 121 ? COL.yellow : COL.orange;
      }
      fill(ctx, x, y, 1, 1, color);
    }
  }

  // Garis atmosfer.
  for (let x = 0; x < W; x++) {
    const dx = x - cx;
    if (Math.abs(dx) >= r) continue;
    const yTop = cy - Math.sqrt(r * r - dx * dx);
    if (yTop > H + 3) continue;
    if (bay(x, 2) > 0.25) fill(ctx, x, Math.round(yTop) - 2, 1, 1, COL.cyanSoft);
    fill(ctx, x, Math.round(yTop) - 1, 1, 1, COL.pink);
    if (bay(x, 4) > 0.35) {
      fill(ctx, x, Math.round(yTop) - 3, 1, 1, "rgba(143,247,255,0.5)");
    }
  }

  // Satelit kecil + bintang jatuh.
  drawRows(ctx, SAT, 10, 34, 1);
  streak(ctx, 34, 26, 0.86, 0.5, 10, COL.cyan);
  fill(ctx, 104, 104, 1, 1, COL.white);
  fill(ctx, 110, 110, 1, 1, COL.yellow);
  fill(ctx, 98, 108, 1, 1, COL.white);
}

const SCENES: Array<(ctx: Ctx) => void> = [
  sceneLaunch,
  scenePilot,
  sceneOrbit,
  sceneStation,
  scenePlanet,
  sceneUfo,
  sceneComet,
  sceneSunrise,
];

/** Gambar ilustrasi galeri ke canvas sesuai indeks (berulang bila lebih). */
export function drawGalleryScene(cv: HTMLCanvasElement, index: number): void {
  const n = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  const { w, h } = GALLERY_SIZES[n];
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  SCENES[n](ctx);
}
