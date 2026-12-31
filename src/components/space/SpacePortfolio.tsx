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
import { SignalSection } from "./SignalSection";

const SECTION_IDS = ["home", "pilot", "misi", "jalur", "sinyal"] as const;
const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Pilot", href: "#pilot" },
  { label: "Misi", href: "#misi" },
  { label: "Jalur", href: "#jalur" },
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
 * pemilih karya, jalur orbit, stasiun sinyal, dan ruang tanpa gravitasi.
 */
export function SpacePortfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef(false);
  const skyRef = useRef<Sky | null>(null);
  const [showLoader, setShowLoader] = useState(false);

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

    function onScroll() {
      let active = 0;
      SECTION_IDS.forEach((id, i) => {
        const el = boxOf(root!, id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          active = i;
        }
      });
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= max - 4) active = SECTION_IDS.length - 1;

      if (active !== current) {
        current = active;
        dockLinks.forEach((link, i) => link.classList.toggle("on", i === active));
        moveUfo();
      }

      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      const w = document.documentElement.clientWidth;
      if (ship) ship.style.left = `${8 + p * (w - 42)}px`;
      if (trail) trail.style.width = `${p * (w - 42)}px`;
      if (!motionRef.current) skyRef.current?.draw(0, false);
    }

    const loop = (t: number) => {
      skyRef.current?.draw(t, motionRef.current);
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

        const onRailChange = () => {
          setupRail();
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
        <WorksSection motionRef={motionRef} />
        <OrbitSection />
        <SignalSection motionRef={motionRef} />
      </main>
    </div>
  );
}
