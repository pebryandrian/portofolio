"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  portfolio,
  type ContactKey,
} from "@/data/portfolio";
import { PixelSprite } from "./PixelSprite";
import { CHANNEL_ICONS, ICONS, SAT, hash, safeUrl } from "./pixels";
import type { MotionRef } from "./types";

const CHANNELS: Array<{ key: ContactKey; label: string; base: string }> = [
  { key: "instagram", label: "Instagram", base: "https://instagram.com/" },
  { key: "github", label: "GitHub", base: "https://github.com/" },
  { key: "linkedin", label: "LinkedIn", base: "https://www.linkedin.com/in/" },
  { key: "tiktok", label: "TikTok", base: "https://www.tiktok.com/@" },
  { key: "email", label: "Email", base: "mailto:" },
];

const STORAGE_KEY = "buku-tamu";

type Message = { n: string; t: string; d: string };

type Chip = {
  el: HTMLDivElement;
  i: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  held: boolean;
  gx: number;
  gy: number;
  lx: number;
  ly: number;
};

const EMPTY_MESSAGES: Message[] = [];
let cachedMessages: Message[] | null = null;
const messageListeners = new Set<() => void>();

function readMessages(): Message[] {
  if (cachedMessages) return cachedMessages;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedMessages = Array.isArray(parsed) ? (parsed as Message[]) : [];
  } catch {
    cachedMessages = [];
  }
  return cachedMessages;
}

function subscribeMessages(listener: () => void): () => void {
  messageListeners.add(listener);
  return () => {
    messageListeners.delete(listener);
  };
}

function saveMessages(next: Message[]): void {
  cachedMessages = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage bisa diblokir; daftar tetap tampil untuk sesi ini.
  }
  for (const listener of messageListeners) listener();
}

function channelHref(key: ContactKey, base: string): string {
  const raw = safeUrl(portfolio.kontak?.[key] || "");
  if (!raw) return "";
  if (raw.indexOf("http") === 0) return raw;
  return base + raw.replace(/^@/, "");
}

/** Stasiun sinyal: kontak, buku tamu lokal, dan benda melayang tanpa gravitasi. */
export function SignalSection({ motionRef }: { motionRef: MotionRef }) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<Chip[]>([]);

  const messages = useSyncExternalStore(
    subscribeMessages,
    readMessages,
    () => EMPTY_MESSAGES,
  );
  const nameRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const nama = portfolio.nama || "Pebry Andrian";

  const onSubmit = useCallback((e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = nameRef.current?.value.trim() || "";
    const text = textRef.current?.value.trim() || "";
    if (!name || !text) return;

    const entry: Message = {
      n: name,
      t: text,
      d: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };

    saveMessages([entry, ...readMessages()].slice(0, 30));
    if (textRef.current) textRef.current.value = "";
  }, []);

  /* Benda melayang: memantul, bisa digeser dan dilempar. */
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const els = Array.from(arena.querySelectorAll<HTMLDivElement>(".chip"));
    const chips: Chip[] = els.map((el, i) => ({
      el,
      i,
      x: 0,
      y: 0,
      vx: (hash(i, 7) - 0.5) * 1.4 || 0.5,
      vy: (hash(i, 11) - 0.5) * 1.1 || 0.4,
      held: false,
      gx: 0,
      gy: 0,
      lx: 0,
      ly: 0,
    }));
    chipsRef.current = chips;

    function place(o: Chip) {
      o.el.style.transform = `translate(${Math.round(o.x)}px,${Math.round(o.y)}px)`;
    }

    function leftEdge() {
      return window.innerWidth >= 900 ? 112 : 4;
    }

    function spread() {
      const cols = arena!.clientWidth < 600 ? 4 : 8;
      const L = leftEdge();
      const W = arena!.clientWidth;
      chips.forEach((o) => {
        const c = o.i % cols;
        const r = Math.floor(o.i / cols);
        o.x = L + ((c + 0.5) / cols) * (W - L) - o.el.offsetWidth / 2;
        o.y = 24 + r * 76 + (c % 2) * 30;
        place(o);
      });
    }

    function floatChips() {
      const W = arena!.clientWidth;
      const H = arena!.clientHeight;
      const L = leftEdge();
      chips.forEach((o) => {
        if (o.held) return;
        const mx = W - o.el.offsetWidth - 4;
        const my = H - o.el.offsetHeight - 110;
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < L) {
          o.x = L;
          o.vx = Math.abs(o.vx);
        }
        if (o.x > mx) {
          o.x = mx;
          o.vx = -Math.abs(o.vx);
        }
        if (o.y < 6) {
          o.y = 6;
          o.vy = Math.abs(o.vy);
        }
        if (o.y > my) {
          o.y = my;
          o.vy = -Math.abs(o.vy);
        }
        if (Math.abs(o.vx) + Math.abs(o.vy) > 1.6) {
          o.vx *= 0.985;
          o.vy *= 0.985;
        }
        place(o);
      });
    }

    const cleanups: Array<() => void> = [];

    chips.forEach((o) => {
      const onDown = (e: PointerEvent) => {
        o.held = true;
        o.gx = e.clientX - o.x;
        o.gy = e.clientY - o.y;
        o.lx = e.clientX;
        o.ly = e.clientY;
        o.el.setPointerCapture(e.pointerId);
        e.preventDefault();
      };
      const onMove = (e: PointerEvent) => {
        if (!o.held) return;
        o.x = e.clientX - o.gx;
        o.y = e.clientY - o.gy;
        o.vx = Math.max(-12, Math.min(12, e.clientX - o.lx));
        o.vy = Math.max(-12, Math.min(12, e.clientY - o.ly));
        o.lx = e.clientX;
        o.ly = e.clientY;
        place(o);
      };
      const onUp = () => {
        o.held = false;
      };

      o.el.addEventListener("pointerdown", onDown);
      o.el.addEventListener("pointermove", onMove);
      o.el.addEventListener("pointerup", onUp);
      o.el.addEventListener("pointercancel", onUp);
      cleanups.push(() => {
        o.el.removeEventListener("pointerdown", onDown);
        o.el.removeEventListener("pointermove", onMove);
        o.el.removeEventListener("pointerup", onUp);
        o.el.removeEventListener("pointercancel", onUp);
      });
    });

    let lastInner = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastInner) {
        lastInner = window.innerWidth;
        spread();
      }
    };

    spread();
    window.addEventListener("resize", onResize);

    let cancelled = false;
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (!cancelled) spread();
      });
    }

    // Loop fisika hanya berjalan saat arena benar-benar terlihat: membaca
    // getBoundingClientRect tiap frame saat offscreen memaksa layout ulang
    // dan membuat scroll seluruh halaman tersendat.
    let raf = 0;
    let visible = false;
    const loop = () => {
      raf = 0;
      if (!visible || !motionRef.current) return;
      floatChips();
      raf = requestAnimationFrame(loop);
    };
    const startLoop = () => {
      if (!raf && visible && motionRef.current) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((en) => en.isIntersecting);
        if (visible) startLoop();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(arena);
    startLoop();

    return () => {
      cancelled = true;
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      cleanups.forEach((fn) => fn());
    };
  }, [motionRef]);

  return (
    <section className="sec" id="sinyal">
      <div className="wrap">
        <h2 className="title">Kirim sinyal</h2>
        <p className="sub">Hubungi saya atau tinggalkan pesan</p>
        <div className="station">
          <div>
            <div className="dish" aria-hidden="true">
              <i className="wave" />
              <i className="wave" />
              <PixelSprite id="sat" rows={SAT} />
            </div>
            <div
              className="channels"
              id="channels"
              style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
            >
              {CHANNELS.filter((ch) => (portfolio.kontak?.[ch.key] || "").trim()).map((ch) => {
                const value = portfolio.kontak?.[ch.key] || "";
                const href = channelHref(ch.key, ch.base);
                const icon = CHANNEL_ICONS[ch.key];
                // Ikon saja (tanpa teks); label & nilai tetap dibacakan untuk aksesibilitas.
                const aria = `${ch.label}${value ? `: ${value}` : ""}`;
                const tileStyle = {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "18px 10px",
                } as const;
                const iconEl = icon ? (
                  <PixelSprite
                    rows={icon}
                    style={{
                      width: "min(72px, 62%)",
                      height: "auto",
                      aspectRatio: "1 / 1",
                      flex: "none",
                      imageRendering: "pixelated",
                    }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    style={{ font: "13px/1 var(--display)", color: "var(--cyan)" }}
                  >
                    {ch.label.slice(0, 2).toUpperCase()}
                  </span>
                );

                return href ? (
                  <a
                    key={ch.key}
                    className="px"
                    href={href}
                    style={tileStyle}
                    title={aria}
                    aria-label={aria}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={href.startsWith("mailto:") ? undefined : "noopener"}
                  >
                    {iconEl}
                  </a>
                ) : (
                  <div key={ch.key} className="px" style={tileStyle} title={aria} aria-label={aria}>
                    {iconEl}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px term">
            <h3>RADIO LOG</h3>
            <form id="guest" onSubmit={onSubmit}>
              <input
                id="gname"
                ref={nameRef}
                maxLength={40}
                placeholder="Nama kamu"
                aria-label="Nama kamu"
                required
              />
              <textarea
                id="gtext"
                ref={textRef}
                rows={2}
                maxLength={200}
                placeholder="Tulis pesan"
                aria-label="Pesan"
                required
              />
              <button className="btn" type="submit">
                KIRIM
              </button>
            </form>
            <ul className="msgs" id="msgs">
              {messages.length ? (
                messages.map((m, i) => (
                  <li key={`${m.d}-${m.n}-${i}`}>
                    <time>{m.d}</time>
                    <b>{m.n}</b>
                    <p>{m.t}</p>
                  </li>
                ))
              ) : (
                <li className="ph">Belum ada pesan. Jadi yang pertama.</li>
              )}
            </ul>
            <p className="small">
              Mode contoh: pesan hanya tersimpan di browser ini.
            </p>
          </div>
        </div>
      </div>

      <div className="zerog" id="zerog" ref={arenaRef}>
        <div className="horizon" />
        <p className="bigname" id="fname">
          {nama}
        </p>
        {(portfolio.skill || []).map((s, i) => (
          <div className="chip" key={i}>
            <PixelSprite rows={ICONS[i % ICONS.length]} />
            {s || null}
          </div>
        ))}
      </div>
      <footer>
        © 2026 <span id="copyname">{nama}</span>
      </footer>
    </section>
  );
}
