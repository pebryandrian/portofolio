/**
 * Tipe minimal untuk GSAP + ScrollTrigger yang dimuat lewat CDN.
 * Hanya API yang dipakai portofolio ini.
 */

type GsapVars = Record<string, unknown>;

interface GsapTimeline {
  to(target: unknown, vars: GsapVars, position?: number): GsapTimeline;
  fromTo(
    target: unknown,
    fromVars: GsapVars,
    toVars: GsapVars,
    position?: number,
  ): GsapTimeline;
}

interface GsapStatic {
  registerPlugin(plugin: unknown): void;
  timeline(vars?: GsapVars): GsapTimeline;
  from(target: unknown, vars: GsapVars): unknown;
  to(target: unknown, vars: GsapVars): unknown;
  fromTo(target: unknown, fromVars: GsapVars, toVars: GsapVars): unknown;
  utils: { random(min: number, max: number): number };
  context(fn: () => void, scope?: Element): { revert(): void };
}

interface ScrollTriggerStatic {
  create(vars: GsapVars): unknown;
  refresh(): void;
}

declare global {
  interface Window {
    gsap?: GsapStatic;
    ScrollTrigger?: ScrollTriggerStatic;
  }
}

export {};
