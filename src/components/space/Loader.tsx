"use client";

import { useEffect, useRef, useState } from "react";
import { ROCKET } from "./pixels";
import { PixelSprite } from "./PixelSprite";

/** Layar loading pixel: roket kecil + meter progres. Klik untuk melewati. */
export function Loader() {
  const boxRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const pctRef = useRef<HTMLParagraphElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    let raf = 0;
    let begin: number | null = null;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      box?.classList.add("up");
      window.setTimeout(() => setDone(true), 550);
    };

    const tick = (t: number) => {
      if (finished) return;
      if (begin === null) begin = t;
      const p = Math.min(1, (t - begin) / 1000);
      if (fillRef.current) {
        fillRef.current.style.width = `${Math.floor(p * 20) * 5}%`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(p * 100)}%`;
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    raf = requestAnimationFrame(tick);
    box?.addEventListener("click", finish);

    return () => {
      cancelAnimationFrame(raf);
      box?.removeEventListener("click", finish);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className="loader"
      id="loader"
      ref={boxRef}
      role="status"
      aria-label="Memuat"
    >
      <PixelSprite id="lrocket" rows={ROCKET} />
      <div className="meter">
        <i id="lfill" ref={fillRef} />
      </div>
      <p id="lpct" ref={pctRef}>
        0%
      </p>
    </div>
  );
}
