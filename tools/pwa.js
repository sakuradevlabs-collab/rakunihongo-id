import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]);

// Menambahkan data aplikasi ke index.html, lalu membuat sw.js berisi daftar semua berkas hasil build.
export function pwa() {
  let out;
  return {
    name: 'pwa',
    apply: 'build',
    configResolved(config) { out = resolve(config.root, config.build.outDir); },
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './ikon/ikon-apple-180.png' }, injectTo: 'head' },
    ],
    closeBundle() {
      const list = files(out).map(f => relative(out, f).split(sep).join('/')).filter(f => f !== 'sw.js').sort();
      const hash = createHash('sha256');
      for (const f of list) hash.update(f).update(readFileSync(join(out, f)));
      const source = readFileSync(resolve(import.meta.dirname, 'sw.template.js'), 'utf8');
      writeFileSync(join(out, 'sw.js'), source.replace('__VERSI__', hash.digest('hex').slice(0, 12)).replace('__BERKAS__', JSON.stringify(['./', ...list.filter(f => f !== 'index.html')])));
    },
  };
}
