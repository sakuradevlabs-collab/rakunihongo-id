// Aturan suara perangkat. Tidak menyentuh browser, supaya bisa diuji.

// Android menulis ja_JP, Firefox di Android menulis jpn-JPN.
export const isJapanese = lang => /^(ja|jpn)([-_]|$)/i.test(lang);

// Suara yang lebih alami didahulukan. Urutan asli dipertahankan untuk sisanya.
export function japaneseVoices(list) {
  const natural = v => /natural|premium|enhanced|google/i.test(v.name) ? 1 : 0;
  return list.filter(v => isJapanese(v.lang)).sort((a, b) => natural(b) - natural(a));
}

// Partikel は dan へ di akhir kelompok kata dibaca わ dan え. Dalam teks kana, mesin suara sering membacanya sesuai huruf.
export function spoken(text) {
  return text.replace(/[～「」]/g, ' ').split(/([\s、？?…]+)/).map(part =>
    part === 'はは' ? part
      : part.replace(/(.)へ(は|も|の)?$/, (_, before, after = '') => `${before}え${after}`).replace(/(.)は$/, '$1わ')
  ).join('').trim().replace(/\n+/g, '。'); // jeda antarkalimat, hanya untuk suara
}
