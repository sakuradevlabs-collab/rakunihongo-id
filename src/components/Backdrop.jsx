import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import clouds from '../assets/scene/clouds.webp';
import fuji from '../assets/scene/fuji.webp';
import shore from '../assets/scene/shore.webp';
import sakura from '../assets/scene/sakura.webp';

gsap.registerPlugin(ScrollTrigger);

const PETALS = 16;
const CONTROLS = 'a, button, input, select, label, summary, .side, .sheet, .panel, .flash';
// Jarak geser tiap lapisan dalam piksel: yang jauh hampir diam, yang dekat bergerak lebih banyak.
const DEPTH = { clouds: 7, fuji: 4, shore: 9, sakura: 24 };

const Layer = ({ name, src }) => (
  <div className={`layer layer-${name}`} data-layer={name}><img src={src} alt="" draggable="false" /></div>
);

// Pemandangan di belakang halaman: langit, awan, Gunung Fuji, tepi danau, dan pohon sakura. Gambarnya dibuat dengan tools/scene.html.
// Hanya hiasan. Tidak menangkap klik dan diam saat pengguna meminta gerak dikurangi.
export function Backdrop() {
  const root = useRef(null);

  useEffect(() => {
    const scene = root.current;
    const media = gsap.matchMedia(scene);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const layers = gsap.utils.toArray('[data-layer]');
      const images = layers.map(l => l.firstElementChild);

      // Awan berjalan sangat pelan.
      gsap.fromTo('.cloud-drift', { xPercent: -2.5 }, { xPercent: 2.5, duration: 70, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      // Kedalaman saat digulir.
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { start: 0, end: () => window.innerHeight, scrub: true } })
        .to('.layer-clouds', { y: 40 }, 0)
        .to('.layer-fuji', { y: 26 }, 0)
        .to('.layer-sakura', { y: -56 }, 0);

      // Kedalaman saat kursor bergerak.
      const shift = images.map((img, i) => {
        const depth = DEPTH[layers[i].dataset.layer];
        const x = gsap.quickTo(img, 'x', { duration: 1.1, ease: 'power3.out' });
        const y = gsap.quickTo(img, 'y', { duration: 1.1, ease: 'power3.out' });
        return (px, py) => { x(-px * depth); y(-py * depth * 0.4); };
      });
      const move = e => {
        if (e.pointerType !== 'mouse') return;
        const px = e.clientX / window.innerWidth * 2 - 1, py = e.clientY / window.innerHeight * 2 - 1;
        shift.forEach(set => set(px, py));
      };

      // Kelopak gugur dari pohon.
      const { random } = gsap.utils;
      const tweens = new Set();
      const fall = (petal, first) => {
        const w = window.innerWidth, h = window.innerHeight, duration = random(11, 20);
        const line = gsap.timeline({ onComplete: () => { tweens.delete(line); fall(petal, false); } });
        tweens.add(line);
        gsap.set(petal, { x: random(-60, w * 0.55), y: random(h * 0.2, h * 0.5), scale: random(0.55, 1.15), rotation: random(0, 360), autoAlpha: 0 });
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
      <div className="moon" />
      <div className="layer layer-clouds" data-layer="clouds"><div><img className="cloud-drift" src={clouds} alt="" /></div></div>
      <Layer name="fuji" src={fuji} />
      <div className="lake"><img src={fuji} alt="" /></div>
      <Layer name="shore" src={shore} />
      <Layer name="sakura" src={sakura} />
      {Array.from({ length: PETALS }, (_, i) => <i key={i} className="petal" />)}
    </div>
  );
}
