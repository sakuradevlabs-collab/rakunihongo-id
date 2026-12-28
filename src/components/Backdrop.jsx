import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import pagoda from '../assets/scene/pagoda.webp';
import pagodaPhone from '../assets/scene/pagoda-hp.webp';

gsap.registerPlugin(ScrollTrigger);

const PETALS = 16;
const CONTROLS = 'a, button, input, select, label, summary, .side, .sheet, .panel, .flash';
// Pemandangan di belakang halaman: pagoda, Gunung Fuji, dan sakura saat matahari terbit. Gambarnya dari pemilik proyek.
// Hanya hiasan. Tidak menangkap klik dan diam saat pengguna meminta gerak dikurangi.
export function Backdrop() {
  const root = useRef(null);

  useEffect(() => {
    const scene = root.current;
    const media = gsap.matchMedia(scene);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Gambar bergeser pelan saat digulir dan saat kursor bergerak. Sisinya dilebihkan di CSS supaya tepinya tidak terlihat.
      gsap.fromTo('.scene', { yPercent: 0 }, { yPercent: -2, ease: 'none', scrollTrigger: { start: 0, end: () => window.innerHeight, scrub: true } });
      const x = gsap.quickTo('.scene img', 'x', { duration: 1.2, ease: 'power3.out' });
      const y = gsap.quickTo('.scene img', 'y', { duration: 1.2, ease: 'power3.out' });
      const move = e => {
        if (e.pointerType !== 'mouse') return;
        const px = e.clientX / window.innerWidth * 2 - 1, py = e.clientY / window.innerHeight * 2 - 1;
        x(-px * 12);
        y(-py * 6);
      };

      // Kelopak gugur.
      const { random } = gsap.utils;
      const tweens = new Set();
      const fall = (petal, first) => {
        const w = window.innerWidth, h = window.innerHeight, duration = random(11, 20);
        const line = gsap.timeline({ onComplete: () => { tweens.delete(line); fall(petal, false); } });
        tweens.add(line);
        gsap.set(petal, { x: random(-60, w * 0.8), y: random(-20, h * 0.45), scale: random(0.55, 1.15), rotation: random(0, 360), autoAlpha: 0 });
        line.to(petal, { y: h + 30, duration, ease: 'none' }, 0)
          .to(petal, { x: `+=${random(120, 420)}`, duration, ease: 'sine.inOut' }, 0)
          .to(petal, { rotation: `+=${random(180, 620)}`, rotationX: random(180, 540), duration, ease: 'none' }, 0)
          .to(petal, { autoAlpha: 1, duration: 1.2 }, 0);
        if (first) line.progress(random(0, 0.9));
      };
      gsap.utils.toArray('.petal').forEach(p => fall(p, true));

      // Ketuk pemandangan: kelopak berhamburan dari titik itu.
      const press = e => {
        if (!(e.target instanceof Element) || e.target.closest(CONTROLS)) return;
        for (let i = 0; i < 9; i++) {
          const petal = document.createElement('i');
          petal.className = 'petal burst';
          scene.append(petal);
          const angle = random(0, Math.PI * 2), reach = random(50, 150);
          gsap.timeline({ onComplete: () => petal.remove() })
            .set(petal, { x: e.clientX - 8, y: e.clientY - 8, scale: random(0.5, 1.1), rotation: random(0, 360) })
            .to(petal, { x: `+=${Math.cos(angle) * reach}`, y: `+=${Math.sin(angle) * reach - 40}`, rotation: `+=${random(-200, 200)}`, duration: 0.7, ease: 'power3.out' })
            .to(petal, { y: `+=${random(140, 260)}`, x: `+=${random(20, 90)}`, rotation: `+=${random(120, 320)}`, autoAlpha: 0, duration: 1.8, ease: 'sine.in' });
        }
      };
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', press, { passive: true });
      return () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', press);
        tweens.forEach(t => t.kill());
        scene.querySelectorAll('.burst').forEach(p => p.remove());
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div className="backdrop" aria-hidden="true" ref={root}>
      <picture className="scene">
        <source media="(max-width: 899px) and (orientation: portrait)" srcSet={pagodaPhone} />
        <img src={pagoda} alt="" draggable="false" />
      </picture>
      {Array.from({ length: PETALS }, (_, i) => <i key={i} className="petal" />)}
    </div>
  );
}
