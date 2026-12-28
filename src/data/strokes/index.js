// Data goresan dimuat hanya saat dibutuhkan. Sumber dan lisensi ada di baris atas tiap berkas .txt.
const parse = text => Object.fromEntries(text.split('\n').filter(l => l && !l.startsWith('#')).map(l => { const [c, ...paths] = l.split('|'); return [c, paths.map(p => { const [d, at] = p.split('@'); const [x, y] = at.split(' ').map(Number); return { d, x, y }; })]; }));
const files = { kana: () => import('./kana.txt?raw'), kanji: () => import('./kanji.txt?raw') };
const loaded = {};
export const loadStrokes = kind => (loaded[kind] ??= files[kind]().then(m => parse(m.default), e => { delete loaded[kind]; throw e; }));
export const strokeKind = char => /[぀-ヿ]/.test(char) ? 'kana' : 'kanji';
