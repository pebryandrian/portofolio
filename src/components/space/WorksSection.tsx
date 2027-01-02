"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  portfolio,
  type AwardItem,
  type ProjectItem,
} from "@/data/portfolio";
import { PixelPlanet } from "./PixelSprite";
import { MEDAL, drawSprite, safeUrl } from "./pixels";
import type { MotionRef } from "./types";

type Kind = "proyek" | "sertifikat" | "penghargaan";

type CardData = {
  nama?: string;
  deskripsi?: string;
  teknologi?: string;
  penerbit?: string;
  tahun?: string;
  link?: string;
  gambar?: string;
};

const CATS: Array<{ key: Kind; label: string }> = [
  { key: "proyek", label: "Proyek" },
  { key: "sertifikat", label: "Sertifikat" },
  { key: "penghargaan", label: "Penghargaan" },
];

const TITLE = "PORTOFOLIO";

function Medal({ size }: { size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) drawSprite(ref.current, MEDAL);
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      width={MEDAL[0].length}
      height={MEDAL.length}
      style={{ width: size, height: size }}
    />
  );
}

function WorkCard({
  kind,
  item,
  index,
  motionRef,
  draggingRef,
}: {
  kind: Kind;
  item: CardData;
  index: number;
  motionRef: MotionRef;
  draggingRef: { current: boolean };
}) {
  const ref = useRef<HTMLElement>(null);
  const link = safeUrl(item.link);
  const isProject = kind === "proyek";
  const namePh = `[Nama ${kind} ${index + 1}]`;

  return (
    <article
      ref={ref}
      className="px card"
      onPointerMove={(e) => {
        const el = ref.current;
        if (!motionRef.current || e.pointerType !== "mouse" || !el) return;
        if (draggingRef.current) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(800px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      <div className="shot">
        {item.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element -- gambar proyek dari data pengguna
          <img src={item.gambar} alt={item.nama || ""} draggable={false} loading="lazy" decoding="async" />
        ) : isProject ? (
          <PixelPlanet n={index + 1} />
        ) : (
          <Medal size={80} />
        )}
      </div>

      <CardHeading text={item.nama || ""} placeholder={namePh} />

      {isProject ? (
        <>
          <CardText
            text={item.deskripsi || ""}
            placeholder="[Deskripsi singkat]"
            className="desc"
          />
          <CardText
            text={item.teknologi || ""}
            placeholder="[Teknologi yang dipakai]"
            className="tech"
          />
        </>
      ) : (
        <>
          <CardText text={item.penerbit || ""} placeholder="[Penyelenggara]" />
          <CardText text={item.tahun || ""} placeholder="[Tahun]" />
        </>
      )}

      {link ? (
        <a
          className="go-link"
          href={link}
          target="_blank"
          rel={link.startsWith("mailto:") ? undefined : "noopener"}
          draggable={false}
        >
          DETAILS ▶
        </a>
      ) : (
        <span className="go ph">Link belum diisi</span>
      )}
    </article>
  );
}

function CardHeading({
  text,
  placeholder,
}: {
  text: string;
  placeholder: string;
}) {
  return (
    <h3 className={text ? undefined : "ph"}>{text || placeholder}</h3>
  );
}

function CardText({
  text,
  placeholder,
  className,
}: {
  text: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <p className={[className, text ? "" : "ph"].filter(Boolean).join(" ")}>
      {text || placeholder}
    </p>
  );
}

/** Planet pemilih kategori karya + rel kartu horizontal sesuai kategori. */
export function WorksSection({ motionRef }: { motionRef: MotionRef }) {
  const [kind, setKind] = useState<Kind>("proyek");
  const gridRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const draggingRef = useRef(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const D = portfolio;

  const items: CardData[] = D[kind] as Array<ProjectItem | AwardItem>;

  const updateArrows = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    setAtStart(grid.scrollLeft <= 2);
    setAtEnd(grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    grid.scrollLeft = 0;
    grid.dataset.kind = kind;
    updateArrows();
    // Minta induk menghitung ulang pin rel (jumlah kartu berubah).
    if (motionRef.current) window.dispatchEvent(new Event("rail:change"));
  }, [kind, motionRef, updateArrows]);

  useEffect(() => {
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows]);

  /** Geser rel satu kartu (lebar kartu pertama + jarak antar kartu). */
  function page(dir: 1 | -1) {
    const grid = gridRef.current;
    if (!grid) return;
    const first = grid.querySelector<HTMLElement>(".card");
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 24;
    const step = first ? first.offsetWidth + gap : grid.clientWidth * 0.8;
    grid.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const grid = e.currentTarget;
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startLeft: grid.scrollLeft,
    };
    draggingRef.current = false;
    grid.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) return;
    const grid = e.currentTarget;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 5) {
      drag.moved = true;
      draggingRef.current = true;
      grid.classList.add("dragging");
    }
    if (drag.moved) grid.scrollLeft = drag.startLeft - dx;
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const grid = e.currentTarget;
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (grid.hasPointerCapture(e.pointerId)) {
      grid.releasePointerCapture(e.pointerId);
    }
    window.setTimeout(() => {
      draggingRef.current = false;
    }, 0);
    grid.classList.remove("dragging");
  }

  function onClickCapture(e: ReactMouseEvent<HTMLDivElement>) {
    // Setelah menyeret, jangan sampai klik pada kartu/link ikut terpicu.
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  }

  return (
    <section className="sec" id="misi">
      <div className="wrap">
        <div className="works-stage" id="works-stage">
          <div className="stage-top">
            <h2 className="assemble" id="assemble" aria-label="Portofolio">
              {TITLE.split("").map((ch, i) => (
                <span key={i} aria-hidden="true">
                  {ch}
                </span>
              ))}
            </h2>
            <p className="sub">Pilih planet untuk membuka isinya</p>

            <div className="trio" id="trio">
              {CATS.map((cat, n) => {
                const count = (D[cat.key] || []).length;
                const pressed = kind === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    className="world"
                    aria-pressed={pressed}
                    data-k={cat.key}
                    onClick={() => setKind(cat.key)}
                  >
                    <i className="l" />
                    <i className="r" />
                    <PixelPlanet n={n} />
                    <b>{count}</b>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rail">
            <button
              type="button"
              className="rail-btn prev"
              aria-label="Kartu sebelumnya"
              disabled={atStart}
              onClick={() => page(-1)}
            >
              {"◀"}
            </button>
            <div
              className="grid"
              id="grid"
              ref={gridRef}
              tabIndex={0}
              role="region"
              aria-label={`Daftar ${CATS.find((c) => c.key === kind)?.label.toLowerCase() || kind}`}
              aria-live="polite"
              onScroll={updateArrows}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClickCapture={onClickCapture}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  page(1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  page(-1);
                }
              }}
            >
              {items.length ? (
                items.map((item, i) => (
                  <WorkCard
                    key={`${kind}-${i}`}
                    kind={kind}
                    item={item}
                    index={i}
                    motionRef={motionRef}
                    draggingRef={draggingRef}
                  />
                ))
              ) : (
                <p>Belum ada isi.</p>
              )}
            </div>
            <button
              type="button"
              className="rail-btn next"
              aria-label="Kartu berikutnya"
              disabled={atEnd}
              onClick={() => page(1)}
            >
              {"▶"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
