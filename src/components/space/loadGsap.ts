const GSAP_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
const SCROLLTRIGGER_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js";

let pending: Promise<boolean> | null = null;

function injectScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

/**
 * Muat GSAP + ScrollTrigger dari CDN hanya saat dibutuhkan.
 * Resolve `false` bila gagal (offline/blocked) sehingga halaman tetap
 * berfungsi tanpa animasi.
 */
export function loadGsap(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.gsap && window.ScrollTrigger) return Promise.resolve(true);
  if (!pending) {
    pending = (async () => {
      const gsapLoaded = await injectScript(GSAP_URL);
      if (!gsapLoaded) return false;
      const triggerLoaded = await injectScript(SCROLLTRIGGER_URL);
      return triggerLoaded && Boolean(window.gsap && window.ScrollTrigger);
    })();
  }
  return pending;
}
