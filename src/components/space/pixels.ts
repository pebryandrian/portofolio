/* ==========================================================================
   Pixel art: palet, sprite, planet, dan noise
   Semua ilustrasi digambar langsung di canvas agar tajam di semua ukuran.
   ========================================================================== */

export const PAL: Record<string, string> = {
  K: "#05061a",
  W: "#f4f4ff",
  G: "#a9adcf",
  D: "#565b8c",
  C: "#4de8ff",
  B: "#2a6fb0",
  P: "#ff5ec4",
  Y: "#ffd23f",
  O: "#ff8a3d",
  H: "#2b1d33",
  S: "#eab58c",
  T: "#c98863",
  E: "#1a1020",
  N: "#3a55b8",
  M: "#25357a",
};

export function drawSprite(cv: HTMLCanvasElement, rows: string[]): void {
  cv.width = rows[0].length;
  cv.height = rows.length;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = PAL[row[i]];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(i, j, 1, 1);
      }
    }
  });
}

function rep(row: string, n: number): string[] {
  const out: string[] = [];
  while (n--) out.push(row);
  return out;
}

const HELM: string[] = [
  "......KKKKKKKK......",
  "....KKWWWWWWWWKK....",
  "...KWWWWWWWWWWWWK...",
  "..KWWWWWWWWWWWWWWK..",
  "..KWKKKKKKKKKKKKWK..",
  ".KWKCCCBBBBBBBBBKWK.",
  ".KWKCCBBBBBBBBBBKWK.",
  ".KWKCBBBBBBBBBBBKWK.",
  ".KWKBBBBBBBBBBBBKWK.",
  ".KWKBBBBBBBBBPBBKWK.",
  ".KWKBBBBBBBBBBBBKWK.",
  ".KWKBBBBBBBBBBBBKWK.",
  "..KWKKKKKKKKKKKKWK..",
  "..KWWWWWWWWWWWWWWK..",
  "...KKGGGGGGGGGGKK...",
];

export const SUIT: string[] = HELM.map((row) => `..${row}..`).concat(
  [
    "...KKWWWWWWWWWWWWWWKK...",
    "..KWWWKWWWWWWWWWWKWWWK..",
    ".KWWWGKWKKKKKKKKWKGWWWK.",
    ".KWWGKWWKPPBBYYKWWKGWWK.",
    ".KWWGKWWKBBCCBBKWWKGWWK.",
    ".KWWGKWWKKKKKKKKWWKGWWK.",
    ".KPPPKWWWWWWWWWWWWKPPPK.",
    ".KWWGKWGGGGGGGGGGWKGWWK.",
    ".KGGGKWWWWWWWWWWWWKGGGK.",
    ".KGGGKWWWWWWWWWWWWKGGGK.",
    "..KKK.KWWWWWWWWWWK.KKK..",
    "......KYYYYYYYYYYK......",
    "......KWWWWWWWWWWK......",
    "......KWWWGKKWWWGK......",
  ],
  rep(".....KWWWGK..KWWWGK.....", 4),
  [".....KGGGGK..KGGGGK....."],
  rep(".....KWWWGK..KWWWGK.....", 3),
  [
    "....KDDDDDK..KDDDDDK....",
    "....KDDDDDK..KDDDDDK....",
    "....KKKKKKK..KKKKKKK....",
  ],
);

/* Astronaut setengah badan (48x50) untuk kartu pilot. Siluetnya disamakan
   dengan potret setengah badan pilot.webp (proporsi konten sama dengan
   sumber: X 186..1765, Y 457..2071) tetapi digambar lebih rinci agar tetap
   terbaca sebagai helm, visor, panel dada, dan bahu saat muncul di sorotan
   hover. */
export const BUST: string[] = [
  ".....................KKKKKK.....................",
  "...................KKWWWWWWKK...................",
  "..................KWWWWWWWWGGK..................",
  "................KKWWWWWWWWWWWGKK................",
  "...............KKKKKKKKKKKKKKKKKK...............",
  "...............KGGGGGGGGGGGGGGGGK...............",
  "..............KKGKKKKKKKKKKKKKKGKK..............",
  "..............KKGKCCCCCBBBBBBBKGKK..............",
  "...............KGKCCCCCBBBPBBBKGK...............",
  "...............KGKCCCBBBBBBPPPKGK...............",
  "...............KGKCBBBBBBBBPPPKGK...............",
  "...............KGKBBBBBBBBPPBBKGK...............",
  "...............KGKBCCCCCBBBBBBKGK...............",
  "...............KGKKKKKKKKKKKKKKGK...............",
  "...............KGGGGGGGGGGGGGGGGK...............",
  "...............KKKKKKKKKKKKKKKKKK...............",
  "...............KGGGGWWWWWGGGGGGGK...............",
  "................KGGGGGGGGGGGGGGK................",
  ".................KGGGGGGGGGGGGK.................",
  ".................KGGGGGGGGGGGGK.................",
  "..................KDDDDDDDDDDK..................",
  "..................KDDGGGGGGDDK..................",
  "..................KGGGGGGGGGGK..................",
  "..................KGGGGGGGGGGK..................",
  ".................KKKKKKKKKKKKKK.................",
  ".................KDGGGGGGGGGGDK.................",
  "...............KKWWWWWWWWWWWWWWKK...............",
  ".............KKWWWWGWWWWWWWWGWWWWKK.............",
  "...........KKWWWKKKKKKKKKKKKKKKKWWWKK...........",
  "........KKKWWWGWKDDDDDDDDDDDDDDKWGWWWKKK........",
  "......KKWWWWGWWWKDCCCCDBBBDYYYYKWWWGWWWWKK......",
  ".....KGWWWWGWWWWKDCCCCDBBBDYYYYKWWWWGWWWWGK.....",
  "....KGWWWWGWWWWWKDDDDDDDDDDDDDDKWWWWWGWWWWGK....",
  "....KGPKPWGWWWWWKDPPPDCCCCDBBBBKWWWWWGWPKPGK....",
  "...KGPKPWGWWWWWWKDPPPDCCCCDBBBBKWWWWWWGWPKPGK...",
  "...KGPKPWGWWWWWWKDGGGGGGGGGGGGGKWWWWWWGWPKPGK...",
  "...KGPKPWGWWWWWWKDDDDDDDDDDDDDDKWWWWWWGWPKPGK...",
  "..KGWWWWGWWWWWWWKKKKKKKKKKKKKKKKWWWWWWWGWWWWGK..",
  "..KGWWWWGWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWGWWWWGK..",
  "..KGWWWWGWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWGWWWWGK..",
  "..KGWWWWGWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWGWWWWGK..",
  ".KGWWWWGWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWGWWWWGK.",
  ".KGWWWWGWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWGWWWWGK.",
  ".KGWWWWGWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWGWWWWGK.",
  ".KGWWWWGWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWGWWWWGK.",
  ".KGDDDDDDDDDDDDDDDDDDDWWWWDDDDDDDDDDDDDDDDDDDGK.",
  "KGYYYYYYYYYYYYYYYYYYYYWKKWYYYYYYYYYYYYYYYYYYYYGK",
  "KGDDDDDDDDDDDDDDDDDDDDWWWWDDDDDDDDDDDDDDDDDDDDGK",
  "GGWWWWGWWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWWGWWWWGG",
  "GGWWWWGWWWWWWWWWWWWWWWWGGWWWWWWWWWWWWWWWWGWWWWGG",
];

export const ROCKET: string[] = [
  ".....W.....",
  "....WWW....",
  "...WWWWW...",
  "...WWWWW...",
  "..WWWWWWW..",
  "..WWKKKWW..",
  "..WWKCKWW..",
  "..WWKKKWW..",
  "..WWWWWWW..",
  ".GWWWWWWWG.",
  "PPGWWWWWGPP",
  "PPPGGGGGPPP",
  "PP..YYY..PP",
  "....YYY....",
  ".....Y.....",
];

export const BIG: string[] = [
  "........KKKK........",
  ".......KPPPPK.......",
  "......KPPPPPPK......",
  "......KPPPPPPK......",
  ".....KPPPPPPPPK.....",
  ".....KWWWWWWGGK.....",
  "....KWWWWWWWWGGK....",
  "....KWWWKKKKWGGK....",
  "....KWWKCCCCKGGK....",
  "....KWWKCCBBKGGK....",
  "....KWWKCBBBKGGK....",
  "....KWWWKKKKWGGK....",
  "....KWWWWWWWWGGK....",
  "....KYYYYYYYYYYK....",
  "....KWWWWWWWWGGK....",
  "....KWWWWWWWWGGK....",
  "....KWWWWWWWWGGK....",
  "....KWWWWWWWWGGK....",
  "...KKWWWWWWWWGGKK...",
  "..KPKWWWWWWWWGGKPK..",
  ".KPPKWWWWPPWWGGKPPK.",
  "KPPPKWWWWPPWWGGKPPPK",
  "KPPPKWWWWPPWWGGKPPPK",
  "KPPPKKKKKPPKKKKKPPPK",
  "KKKKK..KDDDDK..KKKKK",
  ".......KDDDDK.......",
];

export const FIRE: string[][] = [
  [
    "..YYYYYYYY..",
    "..YYWWWWYY..",
    ".YYYWWWWYYY.",
    "..YYWWWWYY..",
    "..OYYWWYYO..",
    "...OYYYYO...",
    "...OOYYOO...",
    "....OYYO....",
    "....OOOO....",
    ".....OO.....",
  ],
  [
    "..YYYYYYYY..",
    ".YYYWWWWYYY.",
    "..YYWWWWYY..",
    ".OYYWWWWYYO.",
    "...YYWWYY...",
    "..OOYYYYOO..",
    "....OYYO....",
    "...OOYYOO...",
    ".....OO.....",
    "............",
  ],
];

export const UFO: string[] = [
  "......CCCC......",
  ".....CWCCCC.....",
  ".....CECCEC.....",
  "...GGGGGGGGGG...",
  ".GGGGGGGGGGGGGG.",
  "GGYGGPGGGGPGGYGG",
  ".DDDDDDDDDDDDDD.",
  "....DD....DD....",
];

export const SAT: string[] = [
  "......KKKK......",
  "BBBBB.GWWG.BBBBB",
  "BCBCB.GWWG.BCBCB",
  "BBBBBGGWWGGBBBBB",
  "BCBCB.GPPG.BCBCB",
  "BBBBB.GGGG.BBBBB",
  ".......GG.......",
  "......YYYY......",
];

export const ICONS: string[][] = [
  [
    "........",
    "..KKKK..",
    ".KCCWCK.",
    "KCCCCWCK",
    "KBCCCCBK",
    ".KBCCBK.",
    "..KBBK..",
    "...KK...",
  ],
  [
    "....YYY.",
    "...YYY..",
    "..YYY...",
    ".YYYYYY.",
    "....YY..",
    "...YY...",
    "..YY....",
    "..Y.....",
  ],
  [
    "..D..D..",
    ".DDDDDD.",
    "DDKKKKDD",
    ".DKPPKD.",
    ".DKPPKD.",
    "DDKKKKDD",
    ".DDDDDD.",
    "..D..D..",
  ],
  [
    "...GG...",
    "...WW...",
    "..GWWG..",
    ".GWWWWG.",
    "GPPPPPPG",
    "GPPWPPPG",
    "GPPPPPPG",
    ".GGGGGG.",
  ],
  [
    "...YY...",
    "...YY...",
    "YYYYYYYY",
    ".YYYYYY.",
    "..YYYY..",
    ".YYYYYY.",
    ".YY..YY.",
    "YY....YY",
  ],
  [
    "BBBBBBB.",
    "BWWWWWBB",
    "BWWWWWBB",
    "BBBBBBBB",
    "BBGGGGBB",
    "BBGKGGBB",
    "BBGKGGBB",
    "BBGGGGBB",
  ],
];

export const MEDAL: string[] = [
  ".PP..CC.",
  ".PP..CC.",
  "..PPCC..",
  "..YYYY..",
  ".YYWWYY.",
  ".YWYYYY.",
  ".YYYYYY.",
  "..YYYY..",
];

const BAYER: number[][] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function bay(i: number, j: number): number {
  return BAYER[j & 3][i & 3] / 16;
}

export function hash(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function noise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return (
    (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) +
    (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
  );
}

export function dot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

type PlanetDef = {
  colors: [string, string, string];
  ring: string | null;
  freq: number;
};

const PLANETS: PlanetDef[] = [
  { colors: ["#ffd23f", "#ff8a3d", "#a33c5b"], ring: "#4de8ff", freq: 0.55 },
  { colors: ["#8ff7ff", "#2f9bd6", "#233a8c"], ring: null, freq: 0.8 },
  { colors: ["#ff9be0", "#c94bb0", "#5a2479"], ring: "#ffd23f", freq: 0.4 },
  { colors: ["#c3f58f", "#3fae7a", "#1c5563"], ring: null, freq: 0.35 },
];

export const PLANET_WIDTH = 56;
export const PLANET_HEIGHT = 40;

export function drawPlanet(cv: HTMLCanvasElement, n: number): void {
  const P = PLANETS[n % PLANETS.length];
  const c = P.colors;
  const ring = P.ring;
  const W = PLANET_WIDTH;
  const H = PLANET_HEIGHT;
  const r = ring ? 14 : 17;

  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const dx = i + 0.5 - W / 2;
      const dy = j + 0.5 - H / 2;
      const d = (dx * dx + dy * dy) / (r * r);
      const e = (dx * dx) / 729 + (dy * dy) / 30;

      if (ring && e <= 1 && e >= 0.55 && (dy > 0 || d > 1)) {
        dot(ctx, i, j, ring);
      } else if (d <= 1) {
        const v =
          (-dx / r) * 0.45 -
          (dy / r) * 0.55 +
          Math.sqrt(1 - d) * 0.65 +
          Math.sin(dy * P.freq + Math.sin(dx * 0.3) * 1.6) * 0.17 +
          (bay(i, j) - 0.5) * 0.3;
        dot(ctx, i, j, v > 0.72 ? c[0] : v > 0.3 ? c[1] : c[2]);
      }
    }
  }
}

/** Logo kanal kontak (Kirim sinyal): Instagram, GitHub, LinkedIn, TikTok, Email. */
export const CHANNEL_ICONS: Record<string, string[]> = {
  instagram: [
    "............",
    "..PPPPPPPP..",
    ".PPPPPPPPPP.",
    ".P......Y.P.",
    ".P...WW...P.",
    ".P..WWWW..P.",
    ".P..WWWW..P.",
    ".P...WW...P.",
    ".P........P.",
    ".PPPPPPPPPP.",
    "..PPPPPPPP..",
    "............",
  ],
  github: [
    "..W......W..",
    "..WW....WW..",
    "..WWW..WWW..",
    "..WWWWWWWW..",
    ".WWWWWWWWWW.",
    ".WWWWWWWWWW.",
    ".WWWWWWWWWW.",
    "..WWWWWWWW..",
    "...WW..WW...",
    "...WW..WW...",
    "............",
    "............",
  ],
  linkedin: [
    ".NNNNNNNNNN.",
    "NNNNNNNNNNNN",
    "NNWWNNNNNNNN",
    "NNWWNNNNNNNN",
    "NNNNNWWWWWWN",
    "NNWWNWWNNWWN",
    "NNWWNWWNNWWN",
    "NNWWNWWNNWWN",
    "NNWWNWWNNWWN",
    "NNNNNNNNNNNN",
    "NNNNNNNNNNNN",
    ".NNNNNNNNNN.",
  ],
  tiktok: [
    "......PPP...",
    ".....PPPPP..",
    ".....PP.PP..",
    ".....PP..P..",
    ".....PP.....",
    ".....PP.....",
    "..PPPP......",
    ".PPPPPP.....",
    ".PPPPPP.....",
    "..PPPP......",
    "............",
    "............",
  ],
  email: [
    "............",
    "............",
    ".CCCCCCCCCC.",
    ".CCCCCCCCCC.",
    ".CC.CCCC.CC.",
    ".CCC.CC.CCC.",
    ".CCCC..CCCC.",
    ".CCCCCCCCCC.",
    ".CCCCCCCCCC.",
    "............",
    "............",
    "............",
  ],
};

/** Tolak URL berbahaya (javascript:, data:) tetapi biarkan link biasa. */
export function safeUrl(u: string | undefined | null): string {
  return u && !/^\s*(javascript|data):/i.test(u) ? u : "";
}
