import { bay, dot, noise } from "./pixels";

type Star = {
  x: number;
  y: number;
  s: number;
  v: number;
  c: string;
  p: number;
};

export type Sky = {
  resize: () => void;
  draw: (t: number, motion: boolean) => void;
};

/** Langit latar: kabut nebula + bintang berkelap-kelip + bintang jatuh. */
export function createSky(
  neb: HTMLCanvasElement,
  sc: HTMLCanvasElement,
): Sky {
  const sx = sc.getContext("2d");
  const nx = neb.getContext("2d");
  let stars: Star[] = [];
  let SW = 0;
  let SH = 0;
  let shoot: { x: number; y: number; born: number } | null = null;
  let nextShoot = 3000;

  function draw(t: number, motion: boolean) {
    if (!sx) return;
    sx.clearRect(0, 0, SW, SH);

    const off = motion ? window.scrollY : 0;
    stars.forEach((s) => {
      const y = (((s.y - off * s.v) % SH) + SH) % SH;
      sx.globalAlpha = motion && Math.sin(t / 600 + s.p) < -0.7 ? 0.3 : 1;
      dot(sx, Math.round(s.x), Math.round(y), s.c, s.s, s.s);
    });
    sx.globalAlpha = 1;

    if (!motion) return;

    if (!shoot && t > nextShoot) {
      shoot = {
        x: Math.random() * SW * 0.7,
        y: Math.random() * SH * 0.35,
        born: t,
      };
    }
    if (shoot) {
      const age = (t - shoot.born) / 900;
      for (let i = 0; i < 10; i++) {
        sx.globalAlpha = Math.max(0, (1 - i / 10) * (1 - age));
        dot(
          sx,
          Math.round(shoot.x + age * 360 - i * 7),
          Math.round(shoot.y + age * 180 - i * 3.5),
          i ? "#ffd23f" : "#fff",
          4,
          4,
        );
      }
      sx.globalAlpha = 1;
      if (age >= 1) {
        shoot = null;
        nextShoot = t + 2500 + Math.random() * 4000;
      }
    }
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w === SW && h <= SH) return;
    SW = sc.width = w;
    SH = sc.height = h;
    stars = [];

    const k = Math.max(0.5, (w * h) / 1024000);
    const layers: Array<[count: number, size: number, speed: number, color: string]> = [
      [90, 2, 0.06, "#7e84c9"],
      [50, 3, 0.18, "#f4f4ff"],
      [18, 4, 0.4, "#4de8ff"],
    ];
    layers.forEach(([count, size, v, c]) => {
      for (let i = 0; i < count * k; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          s: size,
          v,
          c,
          p: Math.random() * 6.3,
        });
      }
    });

    const nw = (neb.width = Math.ceil(w / 6));
    const nh = (neb.height = Math.ceil(h / 6));
    const cols = [null, "#141349", "#231958", "#361d66"] as const;
    if (nx) {
      for (let j = 0; j < nh; j++) {
        for (let i = 0; i < nw; i++) {
          const a = 1 - Math.hypot((i / nw - 0.92) * 1.3, j / nh - 0.2) / 0.62;
          const b = 1 - Math.hypot((i / nw - 0.06) * 1.3, j / nh - 0.82) / 0.62;
          const v = Math.max(a, b, 0) + (noise(i / 14, j / 14) - 0.5) * 0.6;
          const l = Math.min(3, Math.floor(v * 3 + bay(i, j)));
          if (l > 0) {
            const color = cols[l];
            if (color) dot(nx, i, j, color);
          }
        }
      }
    }

    draw(0, false);
  }

  return { resize, draw };
}
