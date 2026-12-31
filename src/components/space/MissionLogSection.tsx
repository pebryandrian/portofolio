"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { portfolio, type GalleryItem } from "@/data/portfolio";
import { drawGalleryScene } from "./galleryArt";
import { safeUrl } from "./pixels";

type Slot = {
  /** Posisi pusat kartu di bidang galeri (% lebar/tinggi). */
  x: number;
  y: number;
  /** Posisi khusus layar sempit (<=640px). */
  mx: number;
  my: number;
  rot: number;
  wide?: boolean;
};

/* Kartu tersebar acak seperti foto yang dijatuhkan di meja misi (tidak
   berurutan), tetap berjarak cukup agar tidak saling menumpuk. Urutan slot
   = urutan item galeri = urutan kartu muncul & menghilang (muncul duluan,
   hilang duluan). Slot paling luar ditempatkan lebih awal dan kartu tengah
   paling akhir, supaya saat zoom sudah berjalan sejak awal kartu yang baru
   muncul tetap terlihat di layar sebelum terdorong keluar. */
const SLOTS: Slot[] = [
  { x: 92, y: 48, mx: 79, my: 37, rot: -8 },
  { x: 9, y: 74, mx: 17, my: 13, rot: 6 },
  { x: 74.5, y: 23, mx: 78, my: 63, rot: 7 },
  { x: 17, y: 22, mx: 23, my: 87, rot: -9 },
  { x: 74, y: 79, mx: 68, my: 86, rot: -5, wide: true },
  { x: 37, y: 17, mx: 69, my: 13, rot: -5, wide: true },
  { x: 30, y: 72, mx: 24, my: 62, rot: 5 },
  { x: 54.5, y: 48, mx: 29, my: 37, rot: 4, wide: true },
];

const FALLBACK_TITLES = [
  "Peluncuran",
  "Pilot",
  "Orbit",
  "Ruang kendali",
  "Planet asing",
  "Kontak UFO",
  "Lintasan komet",
  "Fajar di orbit",
];

function ArtCanvas({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) drawGalleryScene(ref.current, index);
  }, [index]);

  return <canvas ref={ref} aria-hidden="true" />;
}

/**
 * Log misi: galeri foto bergaya sebaran polaroid. Saat di-scroll kartu
 * membesar (zoom) lalu memudar satu per satu hingga hilang. Bila `foto`
 * kosong, tiap kartu memakai ilustrasi pixel-art bawaan bertema luar angkasa.
 */
export function MissionLogSection() {
  const items: GalleryItem[] = portfolio.galeri?.length
    ? portfolio.galeri
    : FALLBACK_TITLES.map((judul) => ({ foto: "", judul }));

  return (
    <section className="sec log-sec" id="log" aria-labelledby="log-title">
      <div className="wrap log-wrap">
        <div className="log-head">
          <h2 className="title" id="log-title">
            Log misi
          </h2>
          <p className="sub">Potret perjalanan di antara misi</p>
        </div>
        <div className="log-field">
          <span className="log-ring log-ring-a" aria-hidden="true" />
          <span className="log-ring log-ring-b" aria-hidden="true" />
          {items.slice(0, SLOTS.length).map((item, i) => {
            const s = SLOTS[i];
            const foto = safeUrl(item.foto);
            const judul = item.judul || FALLBACK_TITLES[i] || `Log ${i + 1}`;
            const style: CSSProperties &
              Record<"--x" | "--y" | "--mx" | "--my" | "--rot", string> = {
              "--x": `${s.x}%`,
              "--y": `${s.y}%`,
              "--mx": `${s.mx}%`,
              "--my": `${s.my}%`,
              "--rot": `${s.rot}deg`,
            };
            return (
              <figure
                key={i}
                className={`log-item${s.wide ? " wide" : ""}`}
                style={style}
                aria-label={`${judul} — log misi ${i + 1}`}
              >
                <div className="log-card">
                  <div className="log-shot">
                    {foto ? (
                      // eslint-disable-next-line @next/next/no-img-element -- foto galeri dari data pengguna
                      <img src={foto} alt="" draggable={false} />
                    ) : (
                      <ArtCanvas index={i} />
                    )}
                  </div>
                  <figcaption className="log-cap">
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <span>{judul}</span>
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
