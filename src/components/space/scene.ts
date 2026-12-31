import { bay, dot, hash, noise } from "./pixels";

export type LaunchSceneEls = {
  home: HTMLElement;
  dusk: HTMLCanvasElement;
  ground: HTMLCanvasElement;
  cloudL: HTMLCanvasElement;
  cloudR: HTMLCanvasElement;
  rocketbox: HTMLElement;
};

export type LaunchSceneState = { w: number; h: number };

/** Gambar adegan peluncuran: langit senja, tanah, pad roket, dan awan. */
export function renderLaunchScene(
  els: LaunchSceneEls,
  state: LaunchSceneState,
): void {
  const { home, dusk, ground, cloudL, cloudR, rocketbox } = els;
  const w = home.clientWidth;
  const h = home.clientHeight;
  if (w === state.w && Math.abs(h - state.h) < 120) return;
  state.w = w;
  state.h = h;

  const px = w < 700 ? 3 : 4;
  const W = Math.ceil(w / px);
  const H = Math.ceil(h / px);
  let i: number;
  let j: number;

  dusk.width = W;
  dusk.height = H;
  const dx = dusk.getContext("2d");
  if (!dx) return;
  const sky = [
    null,
    "#171550",
    "#2c1a62",
    "#4a2272",
    "#7a327f",
    "#b9487f",
    "#ee7570",
  ] as const;
  for (j = 0; j < H; j++) {
    for (i = 0; i < W; i++) {
      const t = Math.max(0, Math.min(1, (j / H - 0.2) / 0.68));
      const l = Math.min(6, Math.floor(t * t * 5 + t + bay(i, j)));
      if (l > 0) {
        const color = sky[l];
        if (color) dot(dx, i, j, color);
      }
    }
  }

  const box = rocketbox;
  const rx = (box.offsetLeft + box.offsetWidth / 2) / px;
  const rw = box.offsetWidth / px;
  const gy = (x: number) =>
    Math.floor(
      H * 0.86 +
        Math.pow(x / W - 0.5, 2) * H * 0.08 +
        (noise(x / 9, 4) - 0.5) * H * 0.018,
    );

  const c = ground;
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  if (!x) return;

  for (let bx = 0; bx < W; ) {
    const bw = 5 + Math.floor(hash(bx, 1) * 7);
    const bh = 5 + Math.floor(hash(bx, 2) * H * 0.09);
    if (Math.abs(bx + bw / 2 - rx) > rw * 1.4) {
      const top = gy(bx) - bh;
      dot(x, bx, top, "#1c1548", bw, bh + 4);
      dot(x, bx, top, "#4a2a7a", bw, 1);
      for (j = top + 2; j < gy(bx) - 1; j += 3) {
        for (i = bx + 1; i < bx + bw - 1; i += 3) {
          if (hash(i, j) > 0.62) dot(x, i, j, "#ffd23f");
        }
      }
    }
    bx += bw + 2 + Math.floor(hash(bx, 3) * 9);
  }

  for (i = 0; i < W; i++) {
    const g = gy(i);
    dot(x, i, g, "#ff7a9a");
    dot(x, i, g + 1, "#7a327f", 1, 2);
    dot(x, i, g + 3, "#120d2e", 1, H - g);
    for (j = g + 5; j < H; j++) {
      if (noise(i / 6, j / 3) > 0.7) dot(x, i, j, "#221850");
    }
  }

  const pad = gy(Math.floor(rx)) - 3;
  const tw = Math.round(rw * 0.22);
  const th = Math.round(rw * 1.15);
  const tx = Math.round(rx - rw * 0.5 - tw - 3);

  dot(x, Math.round(rx - rw * 0.8), pad, "#a9adcf", Math.round(rw * 1.6), 2);
  dot(
    x,
    Math.round(rx - rw * 0.65),
    pad + 2,
    "#565b8c",
    Math.round(rw * 1.3),
    4,
  );
  dot(x, tx, pad - th, "#565b8c", 2, th);
  dot(x, tx + tw, pad - th, "#565b8c", 2, th);
  for (j = 0; j < th; j++) {
    const m = j % (tw * 2);
    dot(x, tx + (m < tw ? m : tw * 2 - m), pad - th + j, "#565b8c");
  }
  for (j = 0; j < th; j += tw) {
    dot(x, tx, pad - th + j, "#a9adcf", tw + 2, 1);
  }
  dot(
    x,
    tx + tw,
    pad - Math.round(th * 0.62),
    "#a9adcf",
    Math.max(3, Math.round(rw * 0.18)),
    2,
  );
  dot(x, tx, pad - th - 2, "#ff5ec4", 2, 2);

  box.style.bottom = `${h - (pad * h) / H}px`;

  const cloudEls: Array<[HTMLCanvasElement, number]> = [
    [cloudL, 0],
    [cloudR, 1],
  ];
  cloudEls.forEach(([cv, side]) => {
    const cw = Math.ceil(cv.clientWidth / px);
    const ch = Math.ceil(cv.clientHeight / px);
    cv.width = cw;
    cv.height = ch;
    const g2 = cv.getContext("2d");
    if (!g2) return;

    function puff(
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      r: number,
    ) {
      for (let jj = Math.floor(cy - r); jj <= cy + r * 0.6; jj++) {
        for (let ii = Math.floor(cx - r * 1.5); ii <= cx + r * 1.5; ii++) {
          const ddx = (ii - cx) / 1.5;
          const ddy = jj - cy;
          if (ddx * ddx + ddy * ddy > r * r || ddy > r * 0.55) continue;
          const v =
            0.55 - (ddy / r) * 0.6 - (ddx / r) * 0.15 + (bay(ii, jj) - 0.5) * 0.35;
          dot(ctx, ii, jj, v > 0.95 ? "#e3cdf5" : v > 0.5 ? "#b48fd8" : "#7d5cb4");
        }
      }
    }

    for (let k = 0; k < 13; k++) {
      const u = hash(k, side + 5);
      const f = k < 3 ? u * 0.12 : u * 0.62;
      const cx = side ? cw - f * cw : f * cw;
      const cy =
        k < 3
          ? ch * (0.45 + hash(k, side + 9) * 0.2)
          : ch * (0.84 + hash(k, side + 9) * 0.2);
      puff(g2, cx, cy, ch * (k < 3 ? 0.05 : 0.07 + hash(k, side + 13) * 0.08));
    }
  });
}
