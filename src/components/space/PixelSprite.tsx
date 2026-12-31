"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  PLANET_HEIGHT,
  PLANET_WIDTH,
  drawPlanet,
  drawSprite,
} from "./pixels";

type SpriteProps = {
  rows: string[];
  id?: string;
  className?: string;
  style?: CSSProperties;
};

/** Canvas tunggal yang menggambar sprite pixel dari baris karakter. */
export function PixelSprite({ rows, id, className, style }: SpriteProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) drawSprite(ref.current, rows);
  }, [rows]);

  return (
    <canvas
      ref={ref}
      id={id}
      className={className}
      style={style}
      width={rows[0]?.length ?? 1}
      height={rows.length}
      aria-hidden="true"
    />
  );
}

/** Canvas planet yang warnanya berputar berdasarkan indeks. */
export function PixelPlanet({
  n,
  className,
}: {
  n: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) drawPlanet(ref.current, n);
  }, [n]);

  return (
    <canvas
      ref={ref}
      className={className}
      width={PLANET_WIDTH}
      height={PLANET_HEIGHT}
      aria-hidden="true"
    />
  );
}
