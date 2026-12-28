import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

// Gulir halus untuk roda mouse. Sentuhan tetap memakai gulir bawaan HP, dan semuanya mati saat pengguna meminta gerak dikurangi.
export function startSmoothScroll() {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    lenis = new Lenis({ lerp: 0.12 });
    const tick = time => lenis?.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  });
  return () => media.revert();
}

export function scrollToTop() {
  if (!lenis) return window.scrollTo(0, 0);
  lenis.resize(); // tinggi halaman baru belum diketahui Lenis, tanpa ini gulir pertama berhenti di tinggi halaman lama
  lenis.scrollTo(0, { immediate: true, force: true });
}
