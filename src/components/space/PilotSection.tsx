"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { PixelSprite } from "./PixelSprite";
import { BUST, safeUrl } from "./pixels";

/** Kartu pilot: foto utama dengan sorotan astronaut saat kursor hover. */
export function PilotSection() {
  const spotFrameRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [spot, setSpot] = useState(false);
  const [cvStatus, setCvStatus] = useState("");

  const D = portfolio;
  const nama = D.nama || "Pebry Andrian";
  const peran = D.peran || "Web Developer";
  const fokus = D.fokus || "Web Development";
  const lokasi = D.lokasi || "Bandung, Indonesia";
  const bio =
    D.bio ||
    "Membangun aplikasi web yang bersih, cepat, dan mudah digunakan.";
  const cvUrl = safeUrl(D.cv);

  useEffect(
    () => () => {
      if (spotFrameRef.current) cancelAnimationFrame(spotFrameRef.current);
    },
    [],
  );

  /** Titik sorot mengikuti kursor, relatif terhadap kartu pilot (264x440). */
  function aimSpot(e: ReactPointerEvent<HTMLDivElement>) {
    const card = e.currentTarget;
    pointerRef.current = { x: e.clientX, y: e.clientY };
    if (spotFrameRef.current) return;
    spotFrameRef.current = requestAnimationFrame(() => {
      spotFrameRef.current = 0;
      const rect = card.getBoundingClientRect();
      card.style.setProperty(
        "--mx",
        `${Math.round(pointerRef.current.x - rect.left)}px`,
      );
      card.style.setProperty(
        "--my",
        `${Math.round(pointerRef.current.y - rect.top)}px`,
      );
    });
  }

  function dropSpot(e: ReactPointerEvent<HTMLDivElement>) {
    if (spotFrameRef.current) {
      cancelAnimationFrame(spotFrameRef.current);
      spotFrameRef.current = 0;
    }
    e.currentTarget.style.removeProperty("--mx");
    e.currentTarget.style.removeProperty("--my");
  }

  return (
    <section className="sec" id="pilot">
      <div className="wrap pilot">
        <div className="pod">
          <div
            id="suit"
            className={spot ? "spot" : undefined}
            role="img"
            aria-label="Foto pilot. Arahkan kursor untuk melihat astronot."
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              aimSpot(e);
              setSpot(true);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") aimSpot(e);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") {
                dropSpot(e);
                setSpot(false);
              }
            }}
          >
            <span className="stage" id="person" aria-hidden="true">
              {D.foto ? (
                // eslint-disable-next-line @next/next/no-img-element -- foto lokal dari data pengguna
                <img className="photo" src={D.foto} alt="" draggable={false} />
              ) : (
                <PixelSprite className="bust" rows={BUST} />
              )}
            </span>
            <span className="stage" id="spacesuit" aria-hidden="true">
              {D.fotoHover ? (
                // eslint-disable-next-line @next/next/no-img-element -- foto lokal dari data pengguna
                <img className="photo" src={D.fotoHover} alt="" draggable={false} />
              ) : (
                <PixelSprite className="bust" rows={BUST} />
              )}
            </span>
            <span className="pad" />
          </div>
        </div>

        <div className="data">
          <p className="hello">DATA PILOT</p>
          <h2>
            Halo, saya <span id="pname">{nama}</span>
          </h2>
          <p id="bio" className={D.bio ? undefined : "ph"}>
            {bio}
          </p>
          <dl className="px" id="stats">
            <div>
              <dt>Peran</dt>
              <dd>{peran}</dd>
            </div>
            <div>
              <dt>Fokus</dt>
              <dd>{fokus}</dd>
            </div>
            <div>
              <dt>Lokasi</dt>
              <dd>{lokasi}</dd>
            </div>
          </dl>
          <a
            className="btn"
            id="cv"
            href={cvUrl || "#pilot"}
            target={cvUrl && !cvUrl.startsWith("mailto:") ? "_blank" : undefined}
            rel={cvUrl && !cvUrl.startsWith("mailto:") ? "noopener" : undefined}
            onClick={(e) => {
              if (!cvUrl) {
                e.preventDefault();
                setCvStatus("CV belum diisi");
              }
            }}
          >
            VIEW CV
          </a>
          <a className="btn" href="#misi">
            LIHAT MISI
          </a>
          <p className="status" id="cvstatus" role="status">
            {cvStatus}
          </p>
        </div>
      </div>
    </section>
  );
}
