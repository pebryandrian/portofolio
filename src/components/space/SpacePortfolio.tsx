"use client";

import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";
import { FIRE, ROCKET, UFO, drawSprite } from "./pixels";
import { PixelSprite } from "./PixelSprite";
import { createSky, type Sky } from "./sky";
import {
  renderLaunchScene,
  type LaunchSceneEls,
  type LaunchSceneState,
} from "./scene";
import { loadGsap } from "./loadGsap";
import { Loader } from "./Loader";
import { HeroScene } from "./HeroScene";
import { PilotSection } from "./PilotSection";
import { WorksSection } from "./WorksSection";
import { OrbitSection } from "./OrbitSection";
import { MissionLogSection } from "./MissionLogSection";
import { SignalSection } from "./SignalSection";

const SECTION_IDS = [
  "home",
  "pilot",
  "jalur",
  "misi",
  "log",
  "sinyal",
] as const;
const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Pilot", href: "#pilot" },
  { label: "Jalur", href: "#jalur" },
  { label: "Misi", href: "#misi" },
  { label: "Log", href: "#log" },
  { label: "Sinyal", href: "#sinyal" },
];

function boxOf(root: HTMLElement, id: string): HTMLElement | null {
  const el = root.querySelector<HTMLElement>(`#${id}`);
  if (!el) return null;
  return el.parentElement?.classList.contains("pin-spacer")
    ? el.parentElement
    : el;
}

/**
 * Portofolio satu halaman: langit bintang, peluncuran roket, kartu pilot,
 * jalur orbit, pemilih karya, galeri log misi, stasiun sinyal, dan ruang
 * tanpa gravitasi.
 */
export function SpacePortfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef(false);
  const skyRef = useRef<Sky | null>(null);
  const [showLoader, setShowLoader] = useState(true);

  const peran = portfolio.peran || "Web Developer";
  const lokasi = portfolio.lokasi || "Bandung, Indonesia";
  const roleLine = `${peran} · ${lokasi}`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const home = root.querySelector<HTMLElement>("#home");
    const dusk = root.querySelector<HTMLCanvasElement>("#dusk");
    const ground = root.querySelector<HTMLCanvasElement>("#ground");
    const cloudL = root.querySelector<HTMLCanvasElement>("#cloudL");
    const cloudR = root.querySelector<HTMLCanvasElement>("#cloudR");
    const rocketbox = root.querySelector<HTMLElement>("#rocketbox");
    const neb = root.querySelector<HTMLCanvasElement>("#neb");
    const stars = root.querySelector<HTMLCanvasElement>("#stars");
    const ship = root.querySelector<HTMLElement>("#ship");
    const trail = root.querySelector<HTMLElement>("#trail");
    const ufo = root.querySelector<HTMLElement>("#ufo");
    const dockLinks = Array.from(
      root.querySelectorAll<HTMLAnchorElement>(".dock a"),
    );

    let disposed = false;
    let raf = 0;
    let current = -1;
    let gsapContext: { revert(): void } | null = null;
    let railContext: { revert(): void } | null = null;
    let railCleanup: (() => void) | null = null;
    let logContext: { revert(): void } | null = null;

    const sky =
      neb && stars ? createSky(neb, stars) : null;
    skyRef.current = sky;

    const sceneState: LaunchSceneState = { w: 0, h: 0 };
    const sceneEls: LaunchSceneEls | null =
      home && dusk && ground && cloudL && cloudR && rocketbox
        ? { home, dusk, ground, cloudL, cloudR, rocketbox }
        : null;

    function renderScene() {
      if (sceneEls) renderLaunchScene(sceneEls, sceneState);
    }

    function moveUfo() {
      const link = dockLinks[current];
      if (!link || !ufo) return;
      if (window.matchMedia("(min-width: 900px)").matches) {
        ufo.style.left = `${link.offsetLeft + link.offsetWidth - 12}px`;
        ufo.style.top = `${link.offsetTop + link.offsetHeight / 2 - 10}px`;
      } else {
        ufo.style.left = `${link.offsetLeft + link.offsetWidth / 2 - 20}px`;
        ufo.style.top = "-21px";
      }
    }

    // Handler scroll di-throttle ke satu kali per frame agar tidak memicu
    // layout thrash puluhan kali per frame (penyebab utama scroll tersendat).
    let scrollQueued = false;

    function applyScroll() {
      scrollQueued = false;
      if (disposed) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      let active = 0;
      SECTION_IDS.forEach((id, i) => {
        const el = boxOf(root!, id);
        if (el && el.getBoundingClientRect().top <= vh * 0.45) {
          active = i;
        }
      });
      const max =
        document.documentElement.scrollHeight - vh;
      if (y >= max - 4) active = SECTION_IDS.length - 1;

      if (active !== current) {
        current = active;
        dockLinks.forEach((link, i) => link.classList.toggle("on", i === active));
        moveUfo();
      }

      const p = max > 0 ? Math.min(1, y / max) : 0;
      const w = document.documentElement.clientWidth;
      // Transform (compositor-only) alih-alih left/width yang memicu layout.
      if (ship) ship.style.transform = `translate3d(${8 + p * (w - 42)}px,0,0)`;
      if (trail) trail.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    function onScroll() {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(applyScroll);
    }

    // Langit bintang digambar ~30fps (cukup untuk kedipan & bintang jatuh)
    // agar tidak membebani compositor tiap frame saat scroll.
    let lastSky = 0;
    const loop = (t: number) => {
      if (t - lastSky >= 30) {
        lastSky = t;
        skyRef.current?.draw(t, motionRef.current);
      }
      raf = requestAnimationFrame(loop);
    };

    function startLoop() {
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function start() {
      if (motionRef.current) return;
      motionRef.current = true;
      document.documentElement.classList.add("anim");
      setShowLoader(true);
      startLoop();

      loadGsap().then((ok) => {
        if (disposed) return;
        const gsap = window.gsap;
        const ScrollTrigger = window.ScrollTrigger;
        if (!ok || !gsap || !ScrollTrigger) {
          document.documentElement.classList.remove("anim");
          return;
        }

        gsap.registerPlugin(ScrollTrigger);

        const stage = root!.querySelector<HTMLElement>(".works-stage");
        const grid = root!.querySelector<HTMLElement>("#grid");

        /** Panggung karya menempel satu layar (judul + planet + rel kartu
         *  tetap terlihat) selama scroll ke bawah menggeser kartu ke samping.
         *  Dibuat ulang tiap kategori berganti karena jumlah kartu bisa
         *  berubah; kalau semua kartu muat, tidak perlu pin. */
        const setupRail = () => {
          railContext?.revert();
          railContext = null;
          if (!stage || !grid) return;
          stage.classList.remove("pinnable");
          if (!window.matchMedia("(min-width: 900px)").matches) return;
          const railDistance = () =>
            Math.max(0, grid.scrollWidth - grid.clientWidth);
          if (railDistance() <= 0) return;
          stage.classList.add("pinnable");
          railContext = gsap.context(() => {
            gsap.to(grid, {
              scrollLeft: railDistance,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: () => `+=${railDistance()}`,
                pin: true,
                scrub: 0.5,
                invalidateOnRefresh: true,
              },
            });
          }, root!);
        };

        /** Galeri log misi: kartu muncul satu per satu (tidak sekaligus),
         *  lalu seluruh bidang galeri membesar (zoom kamera) sehingga kartu
         *  terdorong ke tepi layar dan memudar hingga hilang.
         *  Di desktop bagian menempel satu layar (pin) agar efeknya dramatis;
         *  di layar sempit efek tetap jalan tanpa pin. */
        const setupLog = () => {
          logContext?.revert();
          logContext = null;
          const sec = root!.querySelector<HTMLElement>("#log");
          const field = root!.querySelector<HTMLElement>(".log-field");
          const cards = Array.from(
            root!.querySelectorAll<HTMLElement>(".log-item"),
          );
          const inners = cards
            .map((card, order) => ({
              el: card.querySelector<HTMLElement>(".log-card"),
              order,
            }))
            .filter(
              (x): x is { el: HTMLElement; order: number } => x.el !== null,
            );
          inners.forEach((x) => {
            x.el.style.transform = "";
            x.el.style.opacity = "";
            x.el.style.visibility = "";
          });
          if (field) field.style.transform = "";
          if (!sec || !field || !inners.length) return;

          const desktop = window.matchMedia("(min-width: 900px)").matches;
          sec.classList.toggle("pinnable", desktop);

          // Zoom kamera sudah berjalan sejak awal scroll (tidak menunggu
          // semua kartu muncul): mula-mula pelan lalu makin cepat mendekat.
          // Di tengah zoom kartu tetap muncul satu per satu, dan kartu yang
          // lebih dulu muncul lebih dulu memudar perlahan (FIFO) sehingga
          // kartu baru muncul sementara kartu lama menghilang.
          const enter = 0.02;
          const stagger = desktop ? 0.04 : 0.035;
          const pop = desktop ? 0.07 : 0.06;
          const zoomPow = desktop ? 1.5 : 1.6;
          const zoomMax = desktop ? 2.85 : 2.3;

          const fadeStart = desktop ? 0.26 : 0.26;
          const fadeDur = desktop ? 0.18 : 0.16;
          const fadeStep =
            (1 - fadeDur - fadeStart) / Math.max(1, inners.length - 1);

          const last = inners.map(() => ({ t: "", o: "", v: "" }));
          const paint = (p: number) => {
            const zoomT = Math.pow(Math.max(0, Math.min(1, p)), zoomPow);
            const fieldTf = `scale(${(1 + (zoomMax - 1) * zoomT).toFixed(3)})`;
            if (field.style.transform !== fieldTf) {
              field.style.transform = fieldTf;
            }

            for (const item of inners) {
              const start = enter + item.order * stagger;
              const appear = Math.max(0, Math.min(1, (p - start) / pop));
              const shown = 1 - Math.pow(1 - appear, 2);
              const baseScale = 0.55 + 0.45 * shown;

              // Giliran pudar mengikuti giliran muncul (FIFO), sudah mulai
              // saat kartu terakhir masih berdatangan.
              const fStart = fadeStart + item.order * fadeStep;
              const ft = Math.max(0, Math.min(1, (p - fStart) / fadeDur));
              const fade = 1 - Math.pow(ft, 1.5);
              const opacity = shown * fade;

              const tf = `scale(${baseScale.toFixed(3)})`;
              const op = opacity.toFixed(3);
              const vis = appear <= 0 || opacity <= 0.001 ? "hidden" : "visible";
              if (last[item.order].t !== tf) {
                item.el.style.transform = tf;
                last[item.order].t = tf;
              }
              if (last[item.order].o !== op) {
                item.el.style.opacity = op;
                last[item.order].o = op;
              }
              if (last[item.order].v !== vis) {
                item.el.style.visibility = vis;
                last[item.order].v = vis;
              }
            }
          };

          logContext = gsap.context(() => {
            const state = { p: 0 };
            const trigger = desktop
              ? {
                  trigger: sec,
                  start: "top top",
                  end: "+=130%",
                  pin: true,
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                }
              : {
                  trigger: field ?? sec,
                  start: "top 92%",
                  end: "bottom 30%",
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                };
            gsap.to(state, {
              p: 1,
              ease: "none",
              scrollTrigger: trigger,
              onUpdate: () => paint(state.p),
            });
            paint(0);
          }, root!);
        };

        gsapContext = gsap.context(() => {
          if (!home || !rocketbox) return;

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: home,
              start: "top top",
              end: "+=240%",
              pin: true,
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self: { progress: number }) => {
                rocketbox.classList.toggle(
                  "fire",
                  self.progress > 0.02 && self.progress < 0.9,
                );
                rocketbox.classList.toggle(
                  "shake",
                  self.progress > 0.02 && self.progress < 0.26,
                );
              },
            },
          });

          tl.to("#hint", { opacity: 0, duration: 0.06 }, 0)
            .to("#intro", { autoAlpha: 0, y: -70, duration: 0.18 }, 0.14)
            .to(
              rocketbox,
              {
                y: () => -(home.clientHeight * 1.25),
                duration: 0.62,
                ease: "power2.in",
              },
              0.14,
            )
            .to("#cloudL", { xPercent: -105, yPercent: 30, duration: 0.55 }, 0.22)
            .to("#cloudR", { xPercent: 105, yPercent: 30, duration: 0.55 }, 0.22)
            .to("#ground", { yPercent: 45, autoAlpha: 0, duration: 0.5 }, 0.3)
            .to("#dusk", { autoAlpha: 0, duration: 0.45 }, 0.32)
            .fromTo(
              "#welcome .c",
              {
                autoAlpha: 0,
                y: -90,
                rotation: (i: number) => (i % 2 ? 60 : -60),
              },
              {
                autoAlpha: 1,
                y: 0,
                rotation: 0,
                stagger: 0.01,
                duration: 0.14,
                ease: "back.out(2)",
              },
              0.66,
            )
            .fromTo(
              "#floater",
              {
                x: () => home.clientWidth * 0.7,
                rotation: 200,
              },
              { x: 0, rotation: 0, duration: 0.26, ease: "power2.out" },
              0.68,
            )
            .to({}, { duration: 0.2 });

          gsap.from(".pod", {
            x: -80,
            opacity: 0.1,
            duration: 0.6,
            ease: "steps(6)",
            scrollTrigger: { trigger: ".pilot", start: "top 75%" },
          });

          gsap.from(".data > *", {
            y: 30,
            opacity: 0.1,
            duration: 0.4,
            ease: "steps(4)",
            stagger: 0.08,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".data", start: "top 80%" },
          });

          const rnd = gsap.utils.random;
          gsap.from("#assemble span", {
            x: () => rnd(-200, 200),
            // Batasi lemparan ke atas supaya huruf tidak menabrak kartu pilot.
            y: () => rnd(-90, 130),
            rotation: () => rnd(-220, 220),
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "#assemble",
              start: "top 80%",
              end: "top 22%",
              scrub: 0.5,
            },
          });

          gsap.from(".world", {
            scale: 0.2,
            opacity: 0.1,
            duration: 0.55,
            ease: "steps(6)",
            stagger: 0.15,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: "#trio", start: "top 88%" },
          });

          gsap.fromTo(
            "#pathfill",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: "#orbitbox",
                start: "top 70%",
                end: "bottom 70%",
                scrub: true,
              },
            },
          );

          root!.querySelectorAll<HTMLElement>("#orbit li").forEach((li) => {
            ScrollTrigger.create({
              trigger: li,
              start: "top 76%",
              onEnter: () => li.classList.add("on"),
              onLeaveBack: () => li.classList.remove("on"),
            });
          });
        }, root!);

        setupRail();
        setupLog();

        const onRailChange = () => {
          setupRail();
          // Pin galeri dihitung ulang: kategori karya yang berganti mengubah
          // tinggi pin rel di atasnya, jadi pin #log harus dibuat ulang agar
          // posisi mulainya tidak tertinggal dan menabrak bagian karya.
          setupLog();
          ScrollTrigger.refresh();
        };
        window.addEventListener("rail:change", onRailChange);

        const desktop = window.matchMedia("(min-width: 900px)");
        const onDesktopChange = () => onRailChange();
        desktop.addEventListener("change", onDesktopChange);

        const cleanupRail = () => {
          window.removeEventListener("rail:change", onRailChange);
          desktop.removeEventListener("change", onDesktopChange);
          railContext?.revert();
          railContext = null;
          stage?.classList.remove("pinnable");
          logContext?.revert();
          logContext = null;
          root!.querySelector<HTMLElement>("#log")?.classList.remove("pinnable");
        };
        railCleanup = cleanupRail;

        if (document.fonts) {
          document.fonts.ready.then(() => {
            if (disposed) return;
            ScrollTrigger.refresh();
            onScroll();
          });
        }
      });
    }

    /* --- inisialisasi tampilan --- */
    sky?.resize();
    renderScene();
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      sky?.resize();
      renderScene();
      current = -1;
      onScroll();
    };
    window.addEventListener("resize", onResize);

    const onAnchorClick = (e: Event) => {
      const target = e.currentTarget as HTMLAnchorElement;
      const id = target.getAttribute("href")?.slice(1);
      if (!id) return;
      const el = boxOf(root, id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY,
        behavior: motionRef.current ? "smooth" : "auto",
      });
    };
    const anchors = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    ).filter((a) => a.id !== "cv");
    anchors.forEach((a) => a.addEventListener("click", onAnchorClick));

    onScroll();

    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          moveUfo();
          onScroll();
        }
      });
    }

    /* api meluncur (roket penanda scroll) */
    let flameFrame = 0;
    const flameTimer = window.setInterval(() => {
      const box = root.querySelector<HTMLElement>("#rocketbox");
      const flame = root.querySelector<HTMLCanvasElement>("#flame");
      if (box?.classList.contains("fire") && flame) {
        flameFrame = 1 - flameFrame;
        drawSprite(flame, FIRE[flameFrame]);
      }
    }, 100);

    // Animasi selalu berjalan otomatis saat halaman pertama dibuka.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    start();

    return () => {
      disposed = true;
      motionRef.current = false;
      current = -1;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      anchors.forEach((a) => a.removeEventListener("click", onAnchorClick));
      window.clearInterval(flameTimer);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      railCleanup?.();
      railCleanup = null;
      gsapContext?.revert();
      gsapContext = null;
      document.documentElement.classList.remove("anim");
      skyRef.current = null;
    };
  }, []);

  return (
    <div ref={rootRef}>
      <canvas id="neb" aria-hidden="true" />
      <canvas id="stars" aria-hidden="true" />

      {showLoader && <Loader />}

      <div className="prog" aria-hidden="true">
        <div id="trail" />
        <div id="ship">
          <i />
          <PixelSprite id="shipc" rows={ROCKET} />
        </div>
      </div>

      <nav className="dock" id="dock" aria-label="Menu">
        <PixelSprite id="ufo" rows={UFO} />
        {NAV_ITEMS.map((item, i) => (
          <a
            key={item.href}
            href={item.href}
            className={i === 0 ? "on" : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <main>
        <HeroScene roleLine={roleLine} />
        <PilotSection />
        <OrbitSection />
        <WorksSection motionRef={motionRef} />
        <MissionLogSection />
        <SignalSection motionRef={motionRef} />
      </main>
    </div>
  );
}
